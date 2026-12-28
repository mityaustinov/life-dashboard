import { Suspense } from "react";
import { connection } from "next/server";
import { auth } from "@/auth";
import { DriveNotEnabledError, FILE_NAME, FOLDER_NAME } from "@/lib/drive";
import { CsvFormatError } from "@/lib/csv";
import { loadRecent } from "@/lib/events";
import { DriveAccessError } from "@/lib/google";
import type { Entry } from "@/lib/metrics";
import { signInWithGoogle, signOutOfApp } from "./actions";
import { CreateFileForm } from "./create-file-form";
import { Tracker } from "./tracker";
import { StorageMessage } from "@/components";
import { Status }from "@/components";

type Props = { searchParams: Promise<{ error?: string }> };

export default function Home({ searchParams }: Props) {
  return (
    <main className="shell">
      <h1>Life Dashboard</h1>
      {/* The session is read per request */}
      <Suspense fallback={<Status>Loading…</Status>}>
        <Account searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Account({ searchParams }: Props) {
  // Render per request: Auth.js generates random values, which can't be prerendered.
  await connection();
  const [session, { error }] = await Promise.all([auth(), searchParams]);

  if (!session?.user) {
    return (
      <>
        <p>Record your daily routines and see how they change over time.</p>
        {error && <p role="alert">Google sign-in didn&apos;t complete. Try again.</p>}
        <form action={signInWithGoogle}>
          <button type="submit">Sign in with Google</button>
        </form>
      </>
    );
  }

  return (
    <>
      <p>Signed in as {session.user.email}</p>
      <Storage />
      <form action={signOutOfApp}>
        <button type="submit" className="secondary">
          Sign out
        </button>
      </form>
    </>
  );
}

type StorageState = { status: "ready"; link?: string; entries: Entry[] } | { status: "missing" | "no-access" | "not-enabled" | "bad-format" | "failed" };

async function getStorageState(): Promise<StorageState> {
  try {
    const recent = await loadRecent();
    return recent ? { status: "ready", ...recent } : { status: "missing" };
  } catch (error) {
    if (error instanceof DriveAccessError) return { status: "no-access" };
    if (error instanceof DriveNotEnabledError) return { status: "not-enabled" };
    if (error instanceof CsvFormatError) return { status: "bad-format" };
    console.error("Could not read from Drive:", error);
    return { status: "failed" };
  }
}

async function Storage() {
  const state = await getStorageState();

  switch (state.status) {
    case "ready":
      return (
        <>
          <Tracker initialEntries={state.entries} />
          <StorageMessage role="status">
            Your data is stored in your Google Drive:{" "}
            <a href={state.link} target="_blank" rel="noreferrer">
              {FILE_NAME}
            </a>
          </StorageMessage>
        </>
      );
    case "missing":
      return (
        <>
          <StorageMessage role="status">
            Your data will be stored in {FILE_NAME}, in a folder called {FOLDER_NAME} in your Google Drive. The app can&apos;t see your other files.
          </StorageMessage>
          <CreateFileForm />
        </>
      );
    case "no-access":
      return (
        <>
          <StorageMessage role="alert">
            The app needs permission to store its file in your Google Drive. On Google&apos;s screen, tick the Drive box if you see one.
          </StorageMessage>
          <form action={signInWithGoogle}>
            <button type="submit">Allow Drive access</button>
          </form>
        </>
      );
    case "not-enabled":
      return (
        <StorageMessage role="alert">
          The Google Drive API is turned off for this app. Enable it in the Google Cloud console, wait a few minutes and reload.
        </StorageMessage>
      );
    case "bad-format":
      return (
        <StorageMessage role="alert">
          The app can&apos;t read {FILE_NAME}, so it won&apos;t change it. Check that the first line still has the original column names, separated by commas.
          You can restore an earlier version in Google Drive.
        </StorageMessage>
      );
    case "failed":
      return <StorageMessage role="alert">Google Drive didn&apos;t respond as expected. Reload the page.</StorageMessage>;
  }
}
