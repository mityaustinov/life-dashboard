import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { DRIVE_SCOPE } from "@/lib/google";

// Reads AUTH_SECRET, AUTH_GOOGLE_ID and AUTH_GOOGLE_SECRET from the environment.
export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Google({
      authorization: {
        params: {
          scope: `openid email profile ${DRIVE_SCOPE}`,
          // Both are needed for Google to return a refresh token on every sign-in.
          access_type: "offline",
          prompt: "consent",
        },
      },
    }),
  ],
  pages: { signIn: "/", error: "/" },
  callbacks: {
    // `account` is only set at sign-in. The tokens go into the encrypted,
    // httpOnly session cookie. Never copy them into the session object:
    // /api/auth/session returns that to the browser.
    jwt({ token, account }) {
      if (account) {
        token.google = {
          accessToken: account.access_token,
          refreshToken: account.refresh_token,
          expiresAt: account.expires_at,
          scope: account.scope,
        };
      }
      return token;
    },
  },
});
