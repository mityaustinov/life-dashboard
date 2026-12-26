import { Suspense } from "react";
import { connection } from "next/server";
import { auth, signIn, signOut } from "@/auth";

type Props = { searchParams: Promise<{ error?: string }> };

export default function Home({ searchParams }: Props) {
  return (
    <main className="shell">
      <h1>Life Dashboard</h1>
      {/* The session is read per request, so it streams in after the static shell. */}
      <Suspense fallback={<p>Loading…</p>}>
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
        {error && (
          <p role="alert">Google sign-in didn&apos;t complete. Try again.</p>
        )}
        <form
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: "/" });
          }}
        >
          <button type="submit">Sign in with Google</button>
        </form>
      </>
    );
  }

  return (
    <>
      <p>Signed in as {session.user.email}</p>
      <p>Nothing to track yet.</p>
      <form
        action={async () => {
          "use server";
          await signOut({ redirectTo: "/" });
        }}
      >
        <button type="submit">Sign out</button>
      </form>
    </>
  );
}
