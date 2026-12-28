import "server-only";
import { appendRow, parseCsv, type Row } from "@/lib/csv";
import { findEventsFile, readFile, writeFile } from "@/lib/drive";
import type { Entry } from "@/lib/metrics";

export class FileMissingError extends Error {}

/** Returns the file's link and recent entries, or null if there is no file yet. */
export async function loadRecent(): Promise<{ link?: string; entries: Entry[] } | null> {
  const file = await findEventsFile();
  if (!file) return null;

  // Two days always covers "today", whatever the user's time zone is.
  const since = Date.now() - 48 * 60 * 60 * 1000;
  const entries = parseCsv(await readFile(file.id))
    .rows.filter((row) => Date.parse(row.timestamp) > since)
    .map(({ id, timestamp, metric }) => ({ id, timestamp, metric }));

  return { link: file.webViewLink, entries };
}

/**
 * Drive can't append to a file, so this reads it, adds the row and writes it
 * back. Two devices saving at the same moment can lose one of the entries.
 */
export async function addEvent(row: Row): Promise<void> {
  const file = await findEventsFile();
  if (!file) throw new FileMissingError();

  const before = await readFile(file.id);
  const after = appendRow(before, row);
  if (after !== before) await writeFile(file.id, after);
}
