# Deploying the web app to Netlify

Connect this repository to a Netlify project and deploy through its Git build.
The root `netlify.toml` configures the workspace build and the Next.js runtime:

| Setting | Value |
| --- | --- |
| Base directory | Repository root (`.`) |
| Package directory (Netlify UI) | `web` |
| Build command | `pnpm --filter web build` |
| Publish directory (relative to base) | `web/.next` |
| Node.js version | `22` |

The package manager version is read from the root `package.json`. Keep the base
directory at the repository root so pnpm installs the shared workspace package.
The committed build settings override corresponding Netlify UI settings.

## Environment variables

Set these in Netlify's project environment variables before rebuilding:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Required for a production build; use the actual business number with country code. |
| `NEXT_PUBLIC_SITE_URL` | Public HTTPS URL of this site, used for canonical URLs and metadata. |
| `NEXT_PUBLIC_APP_URL` | Client login URL. |
| `NEXT_PUBLIC_GA_ID` | Optional Google Analytics measurement ID. |
| `API_URL` | Public HTTPS URL of the separately hosted Express API. |
| `API_KEY` | Server-only key matching the API service's `API_KEY`. |

Make `API_URL` and `API_KEY` available to the Next.js runtime/functions as well as
the build. Do not prefix the key with `NEXT_PUBLIC_`. `localhost:4000` is only for
local development and cannot reach your API from Netlify.

The Express app in `api/` still needs its own Node.js hosting and MongoDB
configuration. Netlify's Next.js runtime hosts the web app; it does not start
`api/src/server.js`.

## Redeploying after a Netlify 404

Push the configuration, check that the package directory is `web`, and trigger
a new deploy. The deploy log should show the web build and Next.js runtime
processing. Check `/`, `/plans`, and `/proposal` directly after deployment.

This app uses Server Actions and dynamic proposal pages. Deploy it with Netlify's
Next.js runtime rather than uploading the source folder, `web/public`, or a raw
`.next` folder as a static site. A catch-all rewrite to `/index.html` is not
appropriate for this application.
