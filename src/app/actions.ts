"use server";

import { revalidatePath } from "next/cache";
import { signIn, signOut } from "@/auth";
import { ensureEventsFile } from "@/lib/drive";
import { addEvent } from "@/lib/events";
import { METRICS, type Entry } from "@/lib/metrics";

export async function signInWithGoogle() {
  await signIn("google", { redirectTo: "/" });
}

export async function signOutOfApp() {
  await signOut({ redirectTo: "/" });
}

// Takes no input on purpose: whose Drive to use comes only from the session cookie.
export async function createFile(): Promise<{ failed: boolean }> {
  try {
    await ensureEventsFile();
  } catch (error) {
    console.error("Could not create the events file:", error);
    return { failed: true };
  }
  revalidatePath("/");
  return { failed: false };
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const LOCAL_TIMESTAMP = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d[+-]\d\d:\d\d$/;

/** Saves one cup. The input comes from the browser, so check all of it. */
export async function recordCup(entry: Entry): Promise<{ saved: boolean }> {
  const metric = METRICS.find((m) => m.id === entry?.metric);
  if (
    !metric ||
    !UUID.test(entry.id) ||
    !LOCAL_TIMESTAMP.test(entry.timestamp) ||
    Number.isNaN(Date.parse(entry.timestamp))
  ) {
    return { saved: false };
  }

  try {
    await addEvent({
      id: entry.id,
      timestamp: entry.timestamp,
      metric: metric.id,
      value: "1",
      unit: metric.unit,
      source: "manual",
    });
    return { saved: true };
  } catch (error) {
    console.error("Could not save the entry:", error);
    return { saved: false };
  }
}
