# APK Download Host — Cloudflare build test + Vercel static hosting

This repository is designed for the Kotlin `ArtifactDownloadUrlTest` workflow:

- Cloudflare Workers Builds deploys a small diagnostic Worker so the test can trigger a build and print its build logs.
- Vercel serves `public/index.html` and `public/app-release.apk` as static files.
- The Kotlin test checks the configured Vercel URL after the Cloudflare Worker build succeeds.

## Required real artifact

Copy a real Android APK to:

`public/app-release.apk`

That binary is intentionally not included in this starter archive. Build it from the Android source project first. Do not upload signing keystores, `.env` files, API tokens, service-account JSON, or other private credentials. Since this repo/deployment is public, anyone can download the APK.

## GitHub

Use repository `MAYURESH-300/apk-download-host`. Extract these files into the repository root, add `public/app-release.apk`, commit and push to `main`.

## Vercel

Import this Git repository as a new Vercel project. Choose Framework Preset `Other`, Root Directory `.`, leave the Build Command and Install Command empty, and set Output Directory to `public`. Deploy. The actual APK URL is the production domain shown in Vercel followed by `/app-release.apk`.

## Cloudflare Workers Builds

Connect this same GitHub repository to a new Worker named `apk-download-host`. Keep root directory `/`, Build command empty/None, and Deploy command `npx wrangler deploy`. Select a newly created/valid Workers Builds build token in Worker settings; this is separate from the user-owned API token used by the Kotlin test. Create a new deploy hook for the `main` production branch.

The Worker code is in `src/index.js`. It provides a simple `/health` endpoint and is intentionally separate from the Vercel static APK host. The Worker name in the Cloudflare dashboard must match `name` in `wrangler.jsonc`.

## Android Studio test `.env`

In the separate Android Studio project, configure:

```dotenv
CLOUDFLARE_ACCOUNT_ID=YOUR_ACCOUNT_ID
CLOUDFLARE_API_TOKEN=YOUR_USER_OWNED_API_TOKEN
CLOUDFLARE_DEPLOY_HOOK=YOUR_NEW_DEPLOY_HOOK_URL
CLOUDFLARE_DOWNLOAD_URL=https://YOUR-VERCEL-PRODUCTION-DOMAIN/app-release.apk
CLOUDFLARE_BUILD_TIMEOUT_SECONDS=1200
CLOUDFLARE_POLL_INTERVAL_SECONDS=5
```

Use actual values, not placeholders. The Cloudflare API token must be user-owned and have Workers Builds Configuration Edit. Workers Scripts Read is needed only for API calls that retrieve the Worker tag. The Workers Builds deployment/build token is a separate credential selected in Cloudflare Worker > Settings > Builds > API token.

## Test flow

1. A push to GitHub causes Vercel to deploy the latest `public/` files and Cloudflare to build/deploy the Worker (after both integrations are connected).
2. The Kotlin test calls the Cloudflare deploy hook.
3. Cloudflare returns a build UUID; the Kotlin test polls status and retrieves logs.
4. If the Worker build succeeds, the Kotlin test checks the Vercel production URL for `app-release.apk` and validates its ZIP signature.

Running the Kotlin test triggers Cloudflare; it does not trigger Vercel or compile a new Android APK. Vercel is redeployed on Git pushes. To publish a new APK, replace `public/app-release.apk` with a newly built APK and push the change. Automating Gradle compilation requires a separate workflow in the actual Android source repository.
