# Life Dashboard

Record daily routines and see trends. This is the boilerplate: Next.js (App Router, TypeScript) with Google sign-in through Auth.js. Storage, tracking and charts are not built yet.

## Run locally

1. `npm install`
2. In the [Google Cloud console](https://console.cloud.google.com), create a project and set up the OAuth consent screen (External). While it is in Testing, add your own account as a test user.
3. Create an OAuth client of type **Web application** with this redirect URI:
   `http://localhost:3000/api/auth/callback/google`
4. Copy `.env.example` to `.env.local` and fill in the three values.
5. `npm run dev`, then open http://localhost:3000

## Deploy to Vercel

1. Push the project to a Git repository and import it in Vercel.
2. Add the same three environment variables in the Vercel project.
3. Add `https://YOUR-DOMAIN/api/auth/callback/google` as another redirect URI on the Google client.

Vercel preview deployments get changing URLs, so Google sign-in will only work on URLs you have registered.

## Where things are

- `src/auth.ts`: sign-in configuration
- `src/app/api/auth/[...nextauth]/route.ts`: sign-in endpoints
- `src/app/page.tsx`: the only screen, signed out and signed in
