# NairobiHub — Vercel deployment recovery

Recovered directly from the live production deployment at https://nairobihub.vercel.app on 2026-12-17.

## Contents
- `pages/`: complete HTML responses captured from the live production routes.
- `assets/site.css`: deployed stylesheet.
- `assets/app.js`: deployed client-side favourites handler.
- `assets/next-*.js`: JavaScript chunks referenced by deployed Next.js pages.
- `sitemap.xml` and `robots.txt`: live SEO files.

## Recovery limitation
These are deployed/rendered artifacts, not the original editable React/Next.js source files. Vercel's deployment source-file API did not expose the omitted application source directories. HTML snapshots preserve the exact markup served for the captured routes; assets preserve the browser-side files that could be fetched. They do not recover server component source, build-time data, backend code, environment variables, or original component boundaries.

This commit does not deploy to Vercel or alter production.

## Captured routes
- `/` → `pages/index.html`
- `/favourites/` → `pages/favourites.html`
- `/advertise/` → `pages/advertise.html`
- `/agencies/` → `pages/agencies.html`
- `/escorts-in-kenya-short-nude-and-sexy-videos/` → `pages/videos.html`
- `/trending-short-nudes-and-sexy-videos-in-kenya/` → `pages/trending.html`
- `/nairobi-escorts-and-call-girls-from-nairobi/` → `pages/nairobi-county.html`
- `/kilimani-escorts-and-call-girls-from-kilimani/` → `pages/kilimani-area.html`
- `/baba-dogo-escorts-and-call-girls-from-baba-dogo/` → `pages/baba-dogo-area.html`
- `/model/apply/` → `pages/model-apply.html`

## Observed production state
- Homepage and captured directory pages respond successfully.
- `/model/apply/` responds successfully as a standalone HTML form.
- `/create-account` returned 404 during inspection; `/signin` was not an active captured route.
- The captured shared header is the deployed legacy header and does not contain the newer shared account-icon/sidebar implementation discussed in project requirements.
