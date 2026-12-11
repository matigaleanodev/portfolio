# Scheduled blog publication

Prepare posts in `content/posts/<slug>/index.md` with `date: 2026-10-15` and `draft: false` when ready. Keep `draft: true` during review: drafts never publish automatically. `date` is a calendar day in `America/Argentina/Buenos_Aires`, not a per-post time. Future posts are excluded until local midnight; a push/manual deploy on that day can publish before the daily run.

The content build uses one cutoff per run and excludes future posts/drafts from the index, detail JSON, RSS, sitemap, chat knowledge, and release manifest. Prerender consumes the filtered index. Generated detail JSON is cleared before regeneration to remove stale files when rescheduling. `/blog/:slug` remains a generic Angular route; unpublished posts have no generated page/content and direct navigation shows the existing unavailable/error state. No browser-clock gate is required.

## Editorial cadence

The habit is one post every other Tuesday. It is a calendar convention, not a technical rule: the build does not validate weekdays or intervals, and a day without a post (for example, a date reserved for an article that does not exist yet) needs no file or special handling. Reserve a date in the private editorial calendar, never with an empty or placeholder Markdown file in `content/posts/`.

## Local preview of drafts and scheduled posts

`npm start` generates content with `node ./scripts/build-content.mjs --preview` and then starts `ng serve`. In that mode the listing and `/blog/:slug` show every post (published, scheduled and drafts), with their images and diagrams, without changing `date` or `draft`. Unpublished posts carry a discreet «Programado» or «Borrador» label next to the date; their URL, title and canonical URL do not change.

Preview is opt-in and only exists with that explicit option: `npm run build:content`, `npm run build`, CI and the deploy workflow always generate production. Even in preview, RSS, sitemap and chat knowledge only contain published posts. Each run records its mode in `.generated/content-mode.json`. `build:app` and `build:release-manifest` run `scripts/assert-production-content.mjs` before compiling or preparing the email notice, and fail if the last run was a preview or if indexes, details or images of unpublished posts remain. The fix is to run `npm run build:content`, which regenerates everything from scratch: it clears the details, `public/diagrams/` and `public/blog-media/`.

After `npm start`, `src/assets/blog/posts.json`, the details and `public/` reflect the preview: do not commit them that way. Run `npm run build:content` before committing. Local Playwright tests generate production content and start `ng serve` directly.

## Post images

A post's own images live next to its `index.md` and are referenced with a relative path (`![Alt](./capture.webp)`, also `coverImage: ./cover.webp`). `build:content` copies them only for the posts included in that run to `public/blog-media/<slug>/<name>.<hash>.<ext>` (git-ignored output), rewrites the paths and declares `width`/`height` by reading the PNG, JPEG or WebP header. A missing image or one outside the post folder fails the build. The hash allows Hosting's immutable cache.

## Deployment and recovery

`build-and-deploy.yml` validates the commit and runs daily at 12:17 UTC (09:17 Argentina), on pushes to `main`, or through Run workflow on `main`. The daily run generates content, then compares its posts-index hash and source commit against `/publication-state.json` from the live site. If both match, it skips Angular compilation and Firebase deployment. A changed eligible post set or commit triggers a full deploy; the commit check also recovers failed code deployments with unchanged post metadata. Pushes/manual runs always deploy. A missing, invalid, or unreachable state triggers deployment rather than silently skipping publication. The first deploy installs the state file, served without caching; no extra secret or storage service is required.

Cloud steps still run after successful deployment or verification that the same content/code is live, so a mail/knowledge failure can retry without redeploying Firebase. Deploy runs are serialized. GitHub schedules can be delayed: publication happens after Firebase deploy completes, not at an exact minute. Scheduling starts when the workflow is merged into the default `main` branch. Existing Firebase/AWS secrets and variables are reused.

Order: build → Firebase → `process-release` (OG and email) → `publish-chat-knowledge`. Lambda invocation metadata and response status are checked; partial failures fail the workflow. Chat knowledge is published even when `process-release` fails, provided the AWS identity was verified, so an incomplete notification cannot let it expire; both responses are uploaded for diagnosis. The CLI invokes `process-release` once, with a 70-second read timeout: a retry would overlap two publications, and the next run resumes pending work. After resolving a failure, run the workflow on the head of `main`; runs of older revisions do not publish (see [retries and rollback](./deploy-workflow.md#current-revision-retries-and-rollback)). The cutoff includes overdue posts; persisted `notifiedAt` skips completed notifications. Per-recipient deduplication relies on the `portfolio-api-cloud` send ledger; with a deployed version that lacks it, retrying after a partial delivery may duplicate emails.

Cloud rejects future/invalid dates before processing a release, sending dated notifications, or publishing chat knowledge. The API also filters future/invalid posts from editorial context, including local fallback artifacts. Normal publication depends on the deployed frontend manifest, not on the API clock.

Deploy cloud and API protections first, then merge/deploy the frontend workflow and content. Validate the public post URL, index, RSS and cloud results after the first scheduled run. Local tests do not deploy or send email.

Setting `draft: true` or a future `date` removes an existing post on the next deploy, but cannot undo emails or views. Changing the date of an already-notified slug does not resend its announcement. New posts with past/current dates publish on the normal `main` deploy. Repository history and image assets are not a private draft store; future text is excluded from site artifacts, not hidden from readers of the source repository.
