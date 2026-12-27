import "server-only";
import { DriveAccessError, getAccessToken } from "@/lib/google";

export const FOLDER_NAME = "Life Dashboard";
export const FILE_NAME = "events.csv";
const CSV_HEADER = "id,timestamp,metric,value,unit,source,note\n";

const FILES_URL = "https://www.googleapis.com/drive/v3/files";
const UPLOAD_URL = "https://www.googleapis.com/upload/drive/v3/files";
const FIELDS = "id,name,webViewLink";

export type DriveFile = { id: string; name: string; webViewLink?: string };

/** The Drive API is not enabled in the app's Google Cloud project. */
export class DriveNotEnabledError extends Error {}

async function drive<T>(url: string, init: RequestInit = {}): Promise<T> {
  const token = await getAccessToken();
  const response = await fetch(url, {
    ...init,
    cache: "no-store",
    headers: { ...init.headers, Authorization: `Bearer ${token}` },
  });
  if (response.ok) return response.json();

  const body = await response.json().catch(() => null);
  const reason: string = body?.error?.errors?.[0]?.reason ?? "unknown";
  if (response.status === 401 || reason === "insufficientPermissions") {
    throw new DriveAccessError(reason);
  }
  if (reason === "accessNotConfigured") throw new DriveNotEnabledError(reason);
  throw new Error(`Drive request failed: ${response.status} ${reason}`);
}

// Items are found by a private tag rather than by name, so the user can rename
// or move them in Drive. If there are ever two, the oldest always wins.
async function findByRole(role: "folder" | "events"): Promise<DriveFile | null> {
  const params = new URLSearchParams({
    q: `appProperties has { key='role' and value='${role}' } and 'me' in owners and trashed = false`,
    orderBy: "createdTime",
    pageSize: "1",
    fields: `files(${FIELDS})`,
  });
  const { files } = await drive<{ files: DriveFile[] }>(`${FILES_URL}?${params}`);
  return files[0] ?? null;
}

export function findEventsFile() {
  return findByRole("events");
}

/** Creates the folder and CSV if they are missing. Safe to call again. */
export async function ensureEventsFile(): Promise<DriveFile> {
  const existing = await findEventsFile();
  if (existing) return existing;

  const folder = (await findByRole("folder")) ?? (await createFolder());
  return createEventsFile(folder.id);
}

function createFolder() {
  return drive<DriveFile>(`${FILES_URL}?fields=${FIELDS}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: FOLDER_NAME,
      mimeType: "application/vnd.google-apps.folder",
      appProperties: { role: "folder" },
    }),
  });
}

function createEventsFile(folderId: string) {
  const metadata = {
    name: FILE_NAME,
    mimeType: "text/csv",
    parents: [folderId],
    appProperties: { role: "events" },
  };
  const boundary = crypto.randomUUID();
  const body = [
    `--${boundary}`,
    "Content-Type: application/json; charset=UTF-8",
    "",
    JSON.stringify(metadata),
    `--${boundary}`,
    "Content-Type: text/csv; charset=UTF-8",
    "",
    CSV_HEADER,
    `--${boundary}--`,
  ].join("\r\n");

  return drive<DriveFile>(
    `${UPLOAD_URL}?uploadType=multipart&fields=${FIELDS}`,
    {
      method: "POST",
      headers: { "Content-Type": `multipart/related; boundary=${boundary}` },
      body,
    },
  );
}
