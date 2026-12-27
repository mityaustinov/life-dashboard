"use server";

import { revalidatePath } from "next/cache";
import { signIn, signOut } from "@/auth";
import { ensureEventsFile } from "@/lib/drive";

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
