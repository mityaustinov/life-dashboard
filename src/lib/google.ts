import "server-only";
import { cookies, headers } from "next/headers";
import { getToken } from "next-auth/jwt";

// Lets the app see only files it created or the user opened with it.
export const DRIVE_SCOPE = "https://www.googleapis.com/auth/drive.file";

type GoogleTokens = {
  accessToken?: string;
  refreshToken?: string;
  expiresAt?: number; // seconds since epoch
  scope?: string;
};

/** The user has to sign in again and allow Drive access. */
export class DriveAccessError extends Error {}

/**
 * Returns an access token for the signed-in user, read from their own session
 * cookie. Nothing the browser sends in a request can select another user.
 */
export async function getAccessToken(): Promise<string> {
  const names = (await cookies()).getAll().map((c) => c.name);
  const session = await getToken({
    req: { headers: await headers() },
    secret: process.env.AUTH_SECRET,
    // Auth.js uses the __Secure- cookie name on HTTPS and the plain one on localhost.
    secureCookie: names.some((n) => n.startsWith("__Secure-authjs.")),
  });
  const google = session?.google as GoogleTokens | undefined;

  if (!google?.accessToken || !google.scope?.split(" ").includes(DRIVE_SCOPE)) {
    throw new DriveAccessError("Drive access has not been granted");
  }

  const stillValid = (google.expiresAt ?? 0) > Date.now() / 1000 + 60;
  return stillValid ? google.accessToken : refresh(google.refreshToken);
}

async function refresh(refreshToken?: string): Promise<string> {
  if (!refreshToken) throw new DriveAccessError("No refresh token");

  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    cache: "no-store",
    body: new URLSearchParams({
      client_id: process.env.AUTH_GOOGLE_ID!,
      client_secret: process.env.AUTH_GOOGLE_SECRET!,
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
  });
  const body = await response.json().catch(() => null);

  if (body?.error === "invalid_grant") {
    throw new DriveAccessError("Refresh token expired or revoked");
  }
  if (!response.ok || !body?.access_token) {
    throw new Error(`Token refresh failed with status ${response.status}`);
  }
  return body.access_token;
}
