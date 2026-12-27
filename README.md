# Life Dashboard

Record daily routines and see trends. This is the boilerplate: Next.js (App Router, TypeScript) with Google sign-in through Auth.js, and a CSV file created in the user's own Google Drive. Recording events and charts are not built yet.

## Run locally

1. `npm install`
2. In the [Google Cloud console](https://console.cloud.google.com), create a project and set up the OAuth consent screen (External). While it is in Testing, add your own account as a test user.
3. Enable the **Google Drive API** for the project (APIs & Services > Library). Under Google Auth Platform > Data Access, add the scope `https://www.googleapis.com/auth/drive.file`.
4. Create an OAuth client of type **Web application** with this redirect URI:
   `http://localhost:3000/api/auth/callback/google`
5. Copy `.env.example` to `.env.local` and fill in the three values.
6. `npm run dev`, then open http://localhost:3000

## Deploy to Vercel

1. Push the project to a Git repository and import it in Vercel.
2. Add the same three environment variables in the Vercel project.
3. Add `https://YOUR-DOMAIN/api/auth/callback/google` as another redirect URI on the Google client.

Vercel preview deployments get changing URLs, so Google sign-in will only work on URLs you have registered.

## Your data

The app creates a `Life Dashboard` folder with `events.csv` in the signed-in user's Drive. You can rename or move either one. The `drive.file` scope means the app can't see other files. Data passes through the server running the app, and Google tokens are kept in an encrypted, httpOnly cookie.

## Where things are

- `src/auth.ts`: sign-in configuration
- `src/lib/google.ts`: gets the signed-in user's Google access token
- `src/lib/drive.ts`: finds and creates the folder and CSV
- `src/app/actions.ts`: server actions
- `src/app/api/auth/[...nextauth]/route.ts`: sign-in endpoints
- `src/app/page.tsx`: the only screen, signed out and signed in
