# Casa Barradonna

A bilingual Astro website for a future two-bedroom holiday apartment in Los Alcázares. The public pages are statically generated; Sanity is the editing layer. Booking requests use separate Cloudflare Pages Functions and are **closed by default**.

See [the project roadmap](ROADMAP.md) for prioritized TODOs, launch requirements, and later improvements.

**Live site:** [casabarradonna.com](https://casabarradonna.com/) shows a Dutch coming soon page; the full site in progress is at [/en/](https://casabarradonna.com/en/) and [/nl/](https://casabarradonna.com/nl/). Cloudflare Pages builds from the `main` branch of [ReneDrie/Casa-Barradonna](https://github.com/ReneDrie/Casa-Barradonna) on every push; `casa-barradonna.pages.dev` serves the same build. Search indexing and booking requests are disabled until launch.

## Current preview

- English and Dutch pages: home, apartment, Los Alcázares, about, request.
- Reusable Sanity sections: hero, facts, introduction, image and text, feature cards, gallery, quote, FAQ, call to action, booking form.
- The ten English and Dutch page documents are published in Sanity. Local seed content remains as a fallback if a core page is missing.
- The owners' ceramic tile logo is the site mark. Its original file is in `assets/brand/cbd-logo.png`; the supplied transparent website version is `public/brand/casa-barradonna-tiles-transparent.webp`. The colors, tile trim, and subtle plaster texture are drawn from that logo.
- Five supplied artist impressions in `public/images/development-*.webp` show the planned complex and shared pool. Their finished appearance may differ; no apartment interior is pictured. The two `coastal-*.webp` files are generated mood artwork. Replace both kinds of preview imagery with approved property photos after handover.
- Handover is expected at the end of Q1 2027. April 1, 2027 and a three-night minimum are planning defaults, not confirmed rental terms.
- No contact details or Airbnb listing are available yet. The request form cannot submit in the preview.

## Run locally

```sh
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:4321/en/` or `/nl/`. Run `npm run check`, `npm run build`, `npm run test:booking`, and `npm run test:auth` before a release.

## Component structure

- `src/layouts/SiteLayout.astro` owns the HTML document, SEO metadata, preview strip, and main slot.
- `src/components/site/` contains the reusable header and footer. Shared English and Dutch labels live in `src/lib/site-copy.ts`.
- `src/components/PageSections.astro` selects a component for each Sanity section in page order. The individual blocks live in `src/components/blocks/`; the booking form remains in `src/components/BookingForm.astro`.
- `src/lib/types.ts` defines the section data, `studio/schemaTypes/index.ts` defines the editor fields, and `src/data/seed.ts` supplies fallback page content.

To add a page block, add its data shape to `Section`, its Sanity schema, a component in `src/components/blocks/`, and a case in `PageSections.astro`. Then add content in both languages and regenerate `studio/seed.ndjson` if the seed changes.

## Connect Sanity

1. The Sanity project `b5rbq1la` and its public `production` dataset are connected in `.env.example`. Copy that file to `.env` for local development, and set the same project ID and dataset in the hosting build environment. The project ID is not a secret key; editors sign in to Sanity separately. The dataset contains the ten prepared page documents.
2. Start the editor locally with `npm run studio`. Sanity sign-in is required for editing. The Studio source is in `sanity.config.ts` and `studio/`: the schema in `studio/schemaTypes/`, and the navigation in `studio/structure.ts`, which lists pages under **English**, **Nederlands** and **All pages** (sorted by page key, so both language versions sit together). A new page created from a language list starts with that language filled in.
3. The editor is published at [casa-barradonna.sanity.studio](https://casa-barradonna.sanity.studio/). To redeploy after changing Studio code or schemas, sign in to the Sanity CLI with a member account that can deploy to project `b5rbq1la`, then run `npm run studio:deploy`. The CLI project, dataset, and deployed app ID are set in `sanity.cli.ts`. The Cloudflare Pages website build does not publish the Studio.
4. The ten prepared page documents are in `production`, with IDs such as `page-en-home`. Never use a dot in a document ID: Sanity hides such documents from unauthenticated reads even in a public dataset, so the website would silently fall back to its local seed copy. (The first import used `page.en.home`-style IDs; they were moved to dashed IDs on 21 December 2026.) For a **new, empty dataset only**, import them with `npx sanity dataset import studio/seed.ndjson DATASET_NAME`. The seed can be regenerated from the local copy with `npm run cms:seed:export`. Do not reimport into `production`: doing so could overwrite editors' work.
5. The website fetches published Sanity content at build time. If a core page is not yet in Sanity, its local seed copy remains available. Studio changes therefore require a new site build before they appear publicly.
6. Publishing rebuilds the site: the Sanity webhook **Rebuild site on Cloudflare** (dataset `production`, create/update/delete, filter `_type in ["page", "siteSettings"]`, drafts and versions off, POST) calls the Cloudflare Pages Deploy Hook **Sanity publish** on branch `main`. A rebuild takes 1 to 2 minutes. Keep the hook URL private: anyone with it can start builds; if it leaks, delete the hook in Cloudflare, create a new one and paste it into the webhook. Check deliveries with `npx sanity hook logs "Rebuild site on Cloudflare"`. A Cloudflare notification emails the developer when a production build fails. [Cloudflare's Deploy Hook documentation](https://developers.cloudflare.com/pages/configuration/deploy-hooks/) describes this flow.

The five core URLs are defined in `src/lib/routes.ts` and should stay fixed. Editors can create new pages by choosing a new stable `pageKey` and a unique slug in each language. Use the same `pageKey` for the English and Dutch versions so the language switch links them. New pages are generated on the next build. Links to new pages can be added through CMS call-to-action fields; adding them to the main navigation requires a code change.

### Sanity backup

Every Monday at 03:00 UTC the GitHub Action `.github/workflows/sanity-backup.yml` exports the published content of `production` (pages, site settings and photos) and stores it as `production.tar.gz` on the branch `sanity-backups`. That branch holds one commit with only the latest backup: each run replaces it with a force push, and the commit date shows when the last backup succeeded. Start a backup by hand under **Actions → Sanity backup → Run workflow**.

- **Drafts are left out on purpose.** This repository is public, and published content is public anyway because the site reads it without a token. The workflow fails rather than commit an export that contains drafts, and it keeps the previous backup if the export contains no pages.
- **Token:** the repository secret `SANITY_BACKUP_TOKEN` is a Sanity API token with the **Viewer** role (sanity.io/manage → project → API → Tokens, named "GitHub backup"). If it leaks, delete it in Sanity, create a new one and update the secret.
- **When a run fails** GitHub emails whoever last changed the workflow's schedule. In a public repository GitHub disables scheduled workflows after 60 days without repository activity and emails a warning first; re-enable it under **Actions** if that happens.
- **Not covered:** unpublished drafts, document history, the mailbox and the Cloudflare settings.

To restore, download the backup and import it into a new dataset first, to check it:

```bash
git fetch origin sanity-backups
git show origin/sanity-backups:production.tar.gz > production.tar.gz
npx sanity dataset create restore-check --visibility private
npx sanity dataset import production.tar.gz restore-check
```

Then, only if production itself needs it: `npx sanity dataset import production.tar.gz production --missing` adds documents that were deleted, and `--replace` instead of `--missing` also overwrites documents with the backed-up version, which discards edits made since the backup. Documents created after the backup are kept either way. Delete the check dataset afterwards with `npx sanity dataset delete restore-check`.

## Deploy the public site

Cloudflare Pages uses this repository with build command `npm run build` and output directory `dist`. The `functions/api/` directory supplies the two booking endpoints. `PUBLIC_SITE_URL` is set to `https://casabarradonna.com`, the main address, for production; `www` redirects there. Cloudflare runs the domain's DNS and Vimexx stays the registrar and mail host; the steps are in [ROADMAP.md](ROADMAP.md) under "Hosting, search, and quality".

The site is deliberately marked `noindex` and its generated `robots.txt` blocks crawlers while `PUBLIC_SITE_LIVE=false`. Change this to `true` only after the real domain, content, photos, and required rental details have been approved. The sitemap and language alternates are generated with the build.

### The root page: coming soon or the site

What `casabarradonna.com/` shows is set in the Studio under **Site settings → Toon "Binnenkort online"-pagina**:

- **On** (the default, also when the settings document or the CMS is missing): the Dutch coming soon page from [`src/pages/index.astro`](src/pages/index.astro). Its text is in that file, not in Sanity.
- **Off**: the build writes a small root page marked `<meta name="casa-root" content="language-redirect">`. [`functions/_middleware.ts`](functions/_middleware.ts) sees the marker and answers `/` with a 302 to `/en/` when the browser's `Accept-Language` prefers English over Dutch, and to `/nl/` otherwise (also when it names neither). The page itself falls back to a meta refresh to `/nl/` and a script that picks `/en/` for English browsers, for hosts without the middleware.

Publishing the switch rebuilds the site through the webhook, so it takes effect in 1 to 2 minutes. It does not touch the password protection or indexing: while `SITE_PASSWORD` is set, switching the coming soon page off sends visitors to the login prompt. The settings document has the fixed ID `siteSettings`; the Studio offers only Publish, Discard and Restore for it, never Delete or Unpublish.

### Password protection while building

[`functions/_middleware.ts`](functions/_middleware.ts) asks for a username and password with HTTP Basic Auth on every path except the coming soon page at `/` and the files it loads (`/_astro/`, `/brand/`, its background photo and `robots.txt`). It runs on `casabarradonna.com`, `casa-barradonna.pages.dev` and preview deployments alike. Protection is on only when `SITE_PASSWORD` is set:

1. In the Pages project, open **Settings → Variables and Secrets** and add `SITE_PASSWORD` as a **Secret** for Production and Preview. Optionally add `SITE_USERNAME`; it defaults to `casa`.
2. Redeploy. Visiting `/en/` or `/nl/` then shows the browser's login prompt.
3. Share the username and password only with people reviewing the site. To change the password, update the secret and redeploy.

The same middleware also redirects Let's Encrypt validation requests (`/.well-known/acme-challenge/…`) on `casabarradonna.com` and `www` to `http://mail.casabarradonna.com`. Vimexx's certificate for the mail server always includes the bare domain and checks it over HTTP; without this redirect that check would reach Cloudflare and fail. Keep this redirect when the password protection is removed at launch.

Locally, `npm run dev` is not protected. To test the prompt, run `npm run build` and then `npx wrangler pages dev dist --binding SITE_PASSWORD=local-test`. At launch, delete the `SITE_PASSWORD` secret and redeploy, then remove the password code from the middleware but keep the Let's Encrypt redirect.

### Analytics

The site uses [Cloudflare Web Analytics](https://developers.cloudflare.com/web-analytics/), which sets no cookies and stores nothing in the browser, so no consent banner is needed. The beacon is added to every page only when `PUBLIC_CF_WEB_ANALYTICS_TOKEN` is set at build time. To set it up:

1. In the Cloudflare dashboard, open **Web Analytics** (under Analytics & Logs), choose **Add a site**, enter the production domain (`casabarradonna.com`), and copy the token from the JavaScript snippet. Do not use the Pages project's one-click Web Analytics toggle: it would also count preview deployments.
2. In the Pages project, add `PUBLIC_CF_WEB_ANALYTICS_TOKEN` under **Settings → Variables and Secrets** for the **Production** environment only, then redeploy.
3. No change is needed when the real domain goes live. The token also reports visits to `casa-barradonna.pages.dev`; it can take a few minutes for visits to appear. Use the hostname filter in the dashboard to separate preview traffic from traffic on the real domain.

Keep the site free of other trackers and third-party embeds; see the cookieless rule in [ROADMAP.md](ROADMAP.md).

## Open booking requests

The form is request-to-book, not instant booking. It sends one owner notification through Resend; the owners check the dates and reply personally. There is no online payment or automatic confirmation.

Before changing the flags to `true`:

1. Confirm the first rentable date, minimum stay, guest capacity, pricing, house rules, cancellation terms, and required rental registration information.
2. Add the real contact address and a reviewed privacy notice for the booking form.
3. Verify a sending domain with Resend and set `RESEND_API_KEY`, `BOOKING_TO_EMAIL`, and `BOOKING_FROM_EMAIL` as Cloudflare environment secrets.
4. Create a Cloudflare Turnstile widget and set `PUBLIC_TURNSTILE_SITE_KEY` at build time and `TURNSTILE_SECRET_KEY` as a server secret.
5. Set `PUBLIC_BOOKING_REQUESTS_ENABLED=true` at build time and `BOOKING_REQUESTS_ENABLED=true` on the Cloudflare Pages Function. Both switches must be enabled.
6. Set `PUBLIC_FIRST_REQUEST_DATE` to the approved first date. The server uses the same value if it is configured there; otherwise it defaults to `2027-04-01`.
7. Complete the central reservation integration and launch checks in the roadmap before enabling sales on the website, Airbnb, and Booking.com together. The existing server-only `AIRBNB_ICAL_URL` is an optional interim lookup, not the target integration. Expose only availability status to public visitors, never guest data or private feed URLs.
8. Test a real request end to end using controlled test data, including delivery and a calendar conflict, before accepting guests.

The existing Airbnb iCal lookup is only an indicative preview feature. The planned booking architecture connects the website, Airbnb, and Booking.com through one central PMS/channel manager with supported API connections. Multi-channel sales require verified shared inventory, reservation lifecycle handling, monitoring, and recovery tests. See the central reservations launch gate in [ROADMAP.md](ROADMAP.md). Calendar feeds alone do not meet that gate; [Airbnb documents a three-hour import cycle](https://www.airbnb.com/help/article/99).

## Planned stay price calculation

Before priced requests open, guests should be able to choose dates and guest count and see a full EUR breakdown on the request page in English or Dutch. Use the selected central booking system's quote API or booking engine, including applicable mandatory costs, discounts, taxes, and selected extras. A refundable security deposit is shown separately; an advance payment is part of the total. Prices for the direct website may follow different approved channel rules from Airbnb or Booking.com.

The server must revalidate the quote and availability when a request is submitted, ask the guest to review changes, and save the reviewed breakdown with the enquiry and owner notification. A price quote does not reserve nights. Missing or expired pricing must never appear as a zero-price stay. Actual tariffs, fees, validity, and payment terms still require owner approval. See the P1 pricing section in [ROADMAP.md](ROADMAP.md) for implementation order and acceptance checks; this feature is not implemented yet.

## Future booking portal

Use the selected PMS/channel manager as the central reservation calendar for the website, Airbnb, and Booking.com. Direct requests may initially be handled by the owners through that provider's dashboard, but confirmed reservations and manual blocks must all use its shared inventory. Sanity holds website content only.

Provider selection and connection are P1 launch work in [the roadmap](ROADMAP.md). Verify supported API access, one-apartment mapping, direct reservation/hold creation, changes and cancellations, sync health, and recovery before opening simultaneous sales. [Booking.com Connectivity access requires partner onboarding](https://developers.booking.com/connectivity/docs); this project does not yet have a direct Booking.com integration. Neither an iCal feed nor a local database can guarantee atomic booking across external platforms.

A custom authenticated owner portal can follow later if the provider dashboard is insufficient. It should use the provider's reservation API rather than maintain a second writable calendar. Monitoring and an outage procedure are required because [Booking.com also documents residual overbooking risks](https://developers.booking.com/connectivity/docs/con-faq-reservations-troubleshooting-overbookings).

## Artwork prompts

The two `coastal-*.webp` mood assets were generated with the built-in image generation tool and converted to WebP for this project. The five `development-*.webp` images came from the owner-supplied artist impressions and were converted to WebP without changing their composition.

- `coastal-hero.webp`: a wide, contemporary hand-painted illustration inspired by the Mar Menor, with calm sea, pale sand, palms, whitewashed architecture, turquoise pool motif, and generous left-side space for a headline; no people, logos, text, or claim to show the real property.
- `coastal-still-life.webp`: a contemporary hand-painted Mediterranean holiday still life with striped towel, oranges, ceramic jug, book, sunglasses, and distant sea; no people, text, logos, or apartment interior.
