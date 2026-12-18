# Casa Barradonna roadmap

Updated 18 December 2026. This is the working backlog for the website and booking workflow. Check items off when the stated outcome is verified, and revise the defaults as the apartment and rental plans become definite. The expected handover is the end of Q1 2027; the first rentable date is still to be confirmed.

## Already in the preview

- [x] Bilingual English and Dutch Astro pages for home, apartment, Los Alcázares, about, and booking requests.
- [x] Responsive design using the owners' ceramic tile logo, tile details, plaster texture, and illustrative mood artwork.
- [x] Reusable Sanity page sections and local content that works before a Sanity project is connected.
- [x] Static builds with page metadata, language alternates, sitemap, and prelaunch search blocking.
- [x] A request-to-book form and server endpoints prepared behind disabled launch switches.
- [x] Optional Airbnb iCal availability lookup prepared for when a listing exists.

The preview artwork is illustrative. The current apartment facts, booking dates, and contact information are planning content, not approved guest information.

### Nearby apartment research

The [Casa La Marena listing](https://www.madecostablanca.com/vakantiehuis/casa-la-marena/) is for another apartment in the same complex. It supports the shared-pool context and describes a beach about 900 metres away, consistent with our owner-provided “less than a kilometre” estimate. Its descriptions of a garden beside the pool, two bathrooms, four-person capacity, air conditioning, kitchen equipment, BBQ, and gated private parking belong to **that apartment** and must not be published as Casa Barradonna features without owner confirmation. Its map explicitly says the location may differ, so it is not a verified address or walking route for us. The [Los Alcázares tourism site](https://turismo.losalcazares.es/) is the source for the broader area guide (promenade, beaches and activities). We have not reused the listing's images, wording, or design.

## P0 · Next content and design iteration

- [ ] **Owner + developer — Confirm property facts.** Record maximum guests, bed sizes and configuration, bathrooms, floor and lift access, air conditioning/heating, kitchen equipment, outdoor space, accessibility, parking arrangements, Wi-Fi, and pool rules. Specifically check whether any amenities seen in the neighbouring Casa La Marena listing also apply to our unit. Publish only verified details in both languages.
- [ ] **Owner — Supply original media after handover.** Gather a clear exterior/arrival photo, each bedroom, bathroom, kitchen/living area, pool, and nearby beach. Confirm usage rights and identify what each image actually depicts. Replace illustrations where property photography is needed; keep any illustration only where its role is obvious.
- [ ] **Owner + developer — Approve brand and copy.** Review the logo at small sizes, the warm English/Dutch wording, and the story behind Casa, Barra, and Donna. Resolve whether the family names and personal details should appear publicly.
- [ ] **Owner — Verify location claims.** Confirm the address, distance to the beach, pool access, parking, and the attractions mentioned on the site. Decide whether to publish an exact map pin or a broader location until booking.
- [ ] **Developer — Complete the media pass.** Add image alt text, responsive crops, dimensions, and compressed formats for approved photos. Check mobile composition and page speed after replacing artwork.

**Done when:** both language versions match the verified property, and the owners approve the logo, text, and images.

## P1 · CMS and publishing setup

- [x] **Owner/client — Create the Sanity project.** Project `b5rbq1la` has a public `production` dataset, and its ID is in the local configuration template.
- [ ] **Owner/client — Set up editor access.** Give each editor an individual login and the access needed for content updates.
- [ ] **Developer — Import the prepared seed into an empty dataset.** Import once, then review every page in Studio. Avoid reimporting over editorial changes.
- [ ] **Developer — Connect publishing to deployment.** Add the Sanity publish webhook and Cloudflare Pages Deploy Hook. Verify that an edit in either language reaches the public site after a successful rebuild.
- [ ] **Developer + editors — Test the editing workflow.** Change text, image, FAQ, and a reusable section; publish and check desktop/mobile output. Write a short editor guide covering paired EN/NL pages, image credits, and safe publishing.
- [ ] **Developer — Decide on editorial preview.** Add a protected preview or staging view if editors need to review unpublished pages before publishing; keep draft content out of public static builds.

**Done when:** the client can edit and publish a page without developer help, and a failed build is visible to the site manager.

## P1 · Central reservations for website, Airbnb, and Booking.com

**Target:** manage the apartment as one bookable unit with inventory of one across all three channels. Use one central property management system (PMS) with a channel manager as the authoritative reservation calendar. Every direct reservation, owner stay, maintenance closure, and cleaning buffer must be recorded there. Sanity remains the content editor.

```mermaid
flowchart LR
  Website[Website requests / booking engine] <--> Central[Central PMS and channel manager]
  Airbnb[Airbnb] <--> Central
  Booking[Booking.com] <--> Central
  Owners[Owner calendar and manual blocks] --> Central
```

This is a planned architecture; the current website only has an optional Airbnb iCal availability lookup. Booking.com and the central system are not connected yet.

### Provider selection and connection

- [ ] **Owner + developer — Select the central system before opening multiple booking channels.** Compare providers with supported API connections to both Airbnb and Booking.com, a direct booking engine or documented API, owner access, reservation changes/cancellations, manual blocks, temporary holds, availability/rate/restriction updates, complete direct-stay quotes (see pricing plan below), recovery tools, support, data export, and costs for one apartment. Verify actual connection capabilities and latency with the provider; approval of a subscription remains a separate decision.
- [ ] **Developer — Verify access before designing the integration.** Use the selected provider's supported integration. Booking.com Connectivity API access has partner onboarding requirements; direct access from this website is not assumed. Verify Airbnb connectivity eligibility and listing settings too. Prefer the provider's booking engine if its API cannot safely create direct reservations or holds.
- [ ] **Owner + developer — Connect both listings to the same unit.** Create/verify Airbnb and Booking.com listings; map every room and rate plan to the single apartment and the shared inventory. Agree which prices, minimum stays, arrival restrictions, and cancellation rules are centrally managed. Import and reconcile existing reservations and owner blocks before making any channel bookable.
- [ ] **Developer — Replace the website's iCal-only availability lookup.** Query central availability on the server or integrate the provider's booking engine. Keep guest details and credentials server-side. A displayed available date is indicative until the central system accepts a hold or reservation; stale or failed availability checks must show unknown and prevent automatic direct confirmation.

### Direct reservation and synchronisation rules

- [ ] **Developer + owners — Define the request-to-book flow.** A website enquiry has a durable ID and does not reserve nights by itself. Before offering a guaranteed stay, create an exclusive central hold if the provider supports one, with an agreed expiry and verified blocking behaviour on all channels. Otherwise keep the enquiry explicitly unconfirmed. Create and confirm a reservation only through the central system's supported workflow after rechecking availability; email alone must never allocate nights.
- [ ] **Developer — Handle simultaneous requests and uncertain responses.** Require the provider to enforce inventory atomically for direct booking/hold creation. Use idempotency keys or the provider's equivalent; reconcile timeouts before retrying so one request cannot create two bookings. Do not use a separate website database lock as proof that external channels have been blocked. Local records are a request/audit mirror, not an independently writable availability calendar.
- [ ] **Developer — Process the full reservation lifecycle.** Record channel and external reservation IDs. Handle new reservations, amendments, cancellations, expired holds, and manual blocks. Deduplicate repeated events and reconcile out-of-order updates using provider-supported versions or authoritative reads. Release nights only after verifying all remaining reservations, holds, and blocks.
- [ ] **Owner + developer — Check Booking.com reopening behaviour.** Verify all rate mappings and the effect of cancellation/auto-replenishment, including the “Reopen closed rooms” setting. Ensure a cancellation does not unintentionally reopen an owner block or an occupied date. Agree any setting changes with the provider and Booking.com support.
- [ ] **Developer — Monitor each connection.** Record last successful reservation import and availability update per channel, pending updates, failures, and conflicts. Use supported notifications plus scheduled reconciliation, bounded retries, and alerts to the manager. Define acceptable sync age and response times from verified provider capabilities before launch.
- [ ] **Owner + developer — Write the outage procedure.** Stop automatic direct confirmation when central availability is unknown or sync health is unsafe. Request stop-sell/closure on affected external channels through supported tools, verify success, and alert the owners if closure cannot be confirmed. Existing external bookings remain real reservations: preserve their records, flag conflicts immediately, and resolve with the platform. An outage can also prevent closure, so never claim that this removes all risk.

### Acceptance checks before enabling bookings

- [ ] **Developer + owners — Run controlled integration tests using provider/platform-approved test procedures.** Verify a reservation from each of the three channels blocks the same nights on the other two; repeat for amendments and cancellations, owner stays, maintenance, cleaning buffers, and expired holds.
- [ ] **Developer — Test races and recovery.** Exercise two direct requests for the same nights, a direct request concurrent with an external booking, duplicate/out-of-order notifications, API timeout after creation, a missed notification, expired credentials, and an unavailable provider. Verify no duplicate local creations, prompt conflict detection, retries/reconciliation, alerts, and safe direct-booking behaviour. External cross-channel races remain a residual risk.
- [ ] **Developer — Verify date boundaries and live operation.** Use property-local dates with checkout exclusive, test adjacent stays, daylight-saving changes, every Booking.com rate plan, and cancellation reopening. Measure actual propagation per channel, agree the alert thresholds, and complete a controlled live rehearsal before opening sales.

**Done when:** owners have one calendar containing all reservations and blocks, all three booking channels use the same inventory, propagation/recovery tests pass, and monitoring and the outage procedure are verified. Reduce double-booking risk as far as practical; do not promise zero risk or real-time global locking across independent platforms.

**iCal fallback:** calendar feeds may be used temporarily for indicative availability or manual reconciliation. They do not satisfy the multi-channel launch gate. Airbnb documents a three-hour import cycle. Booking.com documents that outages, delayed availability updates, mapping errors, and cancellation reopening can still cause overbookings even with connectivity integrations. These limits make the central provider and operational checks necessary.

Sources checked 1 November 2026: [Airbnb calendar sync](https://www.airbnb.com/help/article/99), [Booking.com Connectivity APIs and partner access](https://developers.booking.com/connectivity/docs), [Booking.com overbooking causes and auto-replenishment](https://developers.booking.com/connectivity/docs/con-faq-reservations-troubleshooting-overbookings).

## P1 · Stay pricing before submitting a request

**Target:** after selecting arrival, departure, and guest count, guests see the full price for their selected stay before submitting an enquiry. Show this in English and Dutch on the request page. Prices come from the same central system that manages direct reservations and availability. This is planned work: the current form does not calculate prices.

### Owner decisions and pricing source

- [ ] **Owners — Approve the rate rules.** Supply EUR nightly rates by date/season, minimum/maximum stays, allowed arrival/departure days, maximum guests, and any occupancy-based charges. Decide whether child ages matter before adding age inputs. Confirm which services are included and which optional extras actually exist. Do not publish invented rates or infer them from neighbouring apartments.
- [ ] **Owners — Approve the cost breakdown.** Confirm cleaning, linen, any other mandatory charges, discounts, and taxes if applicable, including whether each amount is included in the nightly rate or added separately. Record per-stay/per-night/per-person rules and approved tax treatment. Confirm any refundable security deposit separately from the stay price, and any advance payment as part of the stay price rather than an extra charge. Define quote validity, payment timing, and cancellation terms.
- [ ] **Owner + developer — Include pricing in provider selection.** Require a supported direct-stay quote API or embeddable booking engine that returns the full breakdown, currency, applicable restrictions, validity, and an identifier usable during request/booking creation. Verify support for the approved fee and tax rules. Direct website prices may differ from Airbnb/Booking.com prices according to approved channel rules; one central system does not require identical channel totals.
- [ ] **Developer — Choose the implementation after verifying provider support.** Prefer the provider's supported booking engine when it cannot expose reliable quotes through an API. Use Sanity for headings and explanatory copy; maintain operational rates and fee rules in the central booking system. Any provisional local calculator would require separate approval and a migration/reconciliation plan to prevent two competing price sources.

### Guest journey on the request page

- [ ] **Developer — Add an accessible price summary beside/below the form.** Ask for dates and guest count before personal contact details. Once the required selection is valid, retrieve current availability and the quote. Show selected dates, nights, guests, accommodation subtotal, discounts, mandatory charges, applicable tax breakdown, selected extras, and the total in EUR. Only offer extras the owners approved, with explicit opt-in and an immediate total update.
- [ ] **Developer — Make the total understandable.** If nightly prices differ, group nights by rate/date range and offer an expandable detail view. Clearly label included amounts so they are not added twice. Show any refundable security deposit and when it is collected/returned separately; show any advance payment and remaining balance as parts of the total. State what is payable now versus later according to the approved terms.
- [ ] **Developer — Handle every quote state.** Provide empty selection, loading, invalid dates/occupancy, stay restriction, unavailable, missing rate, expired quote, and service-error states. Cancel or ignore older responses when dates/guest count/extras change, clear the old total, and prevent submission with a mismatched or incomplete quote. Missing prices must never appear as zero. If offering a separate “ask us for a price” fallback, label it as an unpriced enquiry and require the guest to choose it explicitly.
- [ ] **Developer + owners — Set expectations before sending.** Show whether the amount is a time-limited quote or an estimate, its applicable terms and validity, and that submitting an enquiry neither confirms the stay nor blocks nights. A guaranteed price and a reservation hold are distinct; display each status separately. A price lookup must not create a booking or hold.
- [ ] **Developer — Support both languages and mobile use.** Format dates and EUR amounts for EN/NL, expose loading/error/updated total states to assistive technology, and keep the total visible before the submit action. Do not require name/email merely to view prices.

### Server validation and request record

- [ ] **Developer — Add server-side quote retrieval or integrate the provider engine.** Validate property-local arrival/departure dates, guest count, extras, and restrictions. Use checkout-exclusive nights; do not count elapsed daylight-saving hours as nights. Calculate money in integer minor units or use the provider's documented decimal handling and rounding. Keep API credentials server-side, protect the endpoint against abuse, and key any short-lived cache by all pricing inputs; a cached quote is not final availability.
- [ ] **Developer — Revalidate when submitting.** Accept a quote reference and selection, not a browser-supplied trusted total. Verify ownership of the quote/selection and recheck validity, price, and availability with the central provider. If price, terms, or availability changed, return the updated state and require the guest to review it before retrying. Do not silently substitute a higher price or confirm the stay. Use the provider's supported quote-to-reservation/hold workflow to avoid a separate price or inventory race.
- [ ] **Developer — Preserve the price shown with the enquiry.** Store a durable request ID, quote/provider reference, selected dates/guests/extras, full breakdown, currency, applicable rate/terms version where available, retrieval time, and expiry/estimate status. Include this same snapshot in the owner notification; subsequent repricing produces a new version rather than rewriting the submitted price. Reuse the existing request ID for retries to avoid duplicate enquiries.
- [ ] **Owners + developer — Define confirmation and payment.** Confirm how long an offered price is honoured and when to refresh an expired quote before offering the stay. The first version remains request-to-book with no automatic online payment. Any later payment integration must use the accepted central quote and reservation status, including expired holds and failed payment handling.

### Delivery order and acceptance

1. Approve rates, fees, included services, deposit/payment rules, and quote wording; verify provider capabilities as part of central-system selection.
2. Connect pricing and availability to the central provider, then build the bilingual form summary and server validation (or integrate its booking engine).
3. Store the reviewed quote with the request and owner email, then test before enabling the public form. Existing booking/synchronisation launch gates still apply.

- [ ] **Developer + owners — Verify sample stays against the central system.** Cover a normal stay, crossing seasons, weekly/long-stay discounts if enabled, occupancy changes, all mandatory costs, selected extras, taxes if applicable, refundable deposit, advance payment, and rounding. Confirm component amounts reconcile to the displayed total and balance.
- [ ] **Developer — Test invalid selections and service failures.** Cover missing rates, unsupported dates, minimum stays, excess guests, adjacent stays/DST, provider downtime, fast input changes with late responses, quote expiry, tampered totals, and a price/availability change between display and submission. Verify EN/NL mobile and keyboard/screen-reader output, and that request records and owner emails match the reviewed total.

**Done when:** guests can see a complete, understandable price for their selected stay before sending a priced enquiry; the server verifies it; owners receive the same breakdown; and failures cannot produce a misleading total or a confirmed booking. Enable this alongside the central booking workflow before opening priced requests. Rates and provider selection remain owner decisions; no rates or price API are configured yet.

## P1 · Launch readiness and request-to-book

- [ ] **Owner — Set the first rentable date.** Replace the provisional 1 April 2027 date once handover, furnishing, photography, and any licensing are complete. Decide whether the site should go public earlier as a prelaunch site with requests closed.
- [ ] **Owner — Approve booking terms.** Set maximum guests, minimum/maximum stay, arrival and departure times, prices and any fees, deposit, payment method and timing, cancellation terms, house rules, and response target. Complete the pricing decisions and quote workflow above before opening priced requests. The three-night minimum is only a placeholder.
- [ ] **Owner — Confirm rental obligations.** Check required registration, guest information, tax, insurance, and property disclosures with the appropriate local professionals or authorities. Supply the approved information and legal wording for the site.
- [ ] **Owner — Provide real contact and sender details.** Set the guest-facing email and phone if desired, plus the inbox that receives requests. Confirm who monitors it and who can approve a stay.
- [ ] **Developer — Finish the privacy and form content.** Publish a reviewed privacy notice covering request data and retention; link it from the form. Add clear consent/terms wording as needed and test keyboard and screen-reader use.
- [ ] **Developer — Configure delivery and spam protection.** Verify the sending domain, Resend credentials, and Cloudflare Turnstile keys. Keep secrets on the server. Submit controlled requests and verify owner delivery, validation errors, spam handling, and guest-facing success/error states.
- [ ] **Owner + developer — Define the booking procedure.** Process website requests through the central reservation workflow above. Record any hold or booking centrally before promising dates, check channel propagation, and agree the payment/confirmation sequence. Record phone/email reservations in the same system.
- [ ] **Developer — Add durable request tracking before opening requests.** Store request IDs, delivery status, and links to central holds/reservations so missed email can be recovered. A custom portal can follow later; the central reservation system is required for multi-channel sales.
- [ ] **Owner + developer — Prepare Airbnb and Booking.com when ready.** Complete both listings and connect them to the selected central provider. Follow the mapping, reconciliation, and acceptance checks above before enabling sales on multiple channels.
- [ ] **Developer — Run a launch rehearsal.** Test allowed/blocked/unknown dates, concurrent enquiries, delivery failure, and owner confirmation with test data. Keep the public form closed until the full flow works.

**Done when:** a real guest can review the full stay price and submit a request, the owners receive the same quote and reliably handle it through the central reservation system, and no page suggests that an enquiry is a confirmed reservation. Multi-channel sales also require the central reservations launch gate above.

## P1 · Hosting, search, and quality

- [x] **Developer — Connect GitHub and Cloudflare Pages.** The `main` branch of `ReneDrie/Casa-Barradonna` deploys to `casa-barradonna.pages.dev`.
- [ ] **Owner + developer — Review repository access and backups.** Confirm who can push and who can manage the Cloudflare project.
- [x] **Owner + developer — Choose the domain and email provider.** Decided 18 December 2026: register `casabarradonna.com` and the mailboxes at [Vimexx](https://www.vimexx.nl/email) (Webmail Basic, IMAP). The site stays on Cloudflare Pages because the booking endpoints run as Pages Functions and Sanity publishes trigger rebuilds there. The owners read mail in a normal mail app over IMAP, not inside Gmail: Gmail is ending POP fetching and Gmailify in January 2027.
- [ ] **Owners — Order the domain and mailbox.** Order `casabarradonna.com` with Webmail Basic in an account the owners hold, with the owners as domain registrant. Optionally add `casabarradonna.nl` as a redirect. At Vimexx, Webmail Basic is the same product as Webhosting Basic: search the domain, choose **Webhosting Basic** at the "Kies je pakket" step, and remove the free `.site` domain the checker adds unless it is wanted. Expected cost excluding VAT: .com €7.99 in the first year, then €23.99 a year; the package €0.45 a month in the first year, then €2.99 a month. Keeping everything at one provider was chosen over a cheaper at-cost registrar. Share developer access for DNS management. Status 18 December 2026: `casabarradonna.com` is registered at Vimexx until 18-12-2027 (auto-renewal on 03-11-2027) with package 501409 – Webhosting Basic, managed in DirectAdmin. Still to confirm: the owners are the domain registrant, and the transfer lock is on.
- [ ] **Developer — Set up the mailboxes.** Create `info@` (guest-facing, also `BOOKING_TO_EMAIL`) and any aliases, such as `booking@`. Set up IMAP on each owner's phone and computer, and test sending and receiving. Status 18 December 2026: `info@` is created in DirectAdmin, and sending and receiving work, including in Roundcube webmail. Still to do: any aliases, and IMAP on the owners' phones and computers.
- [x] **Developer — Get mail working on Vimexx DNS first.** Done 18 December 2026: the DirectAdmin records took a few hours to publish on `ns.zxcs.nl`, and a test email was sent and received. These records, as shown in DirectAdmin's DNS Management, are the reference for the move to Cloudflare below: MX `10 mail.casabarradonna.com`; A `mail` → `185.104.29.184`; SPF TXT `v=spf1 a mx ip4:185.104.29.184 ip6:2a06:2ec0:1:0:0:0:0:176 exists:spf-filterout.%{ir}.zxcs.nl ~all`; DKIM TXT `x._domainkey` (copy the key from DirectAdmin as one unbroken value, without the quotes Vimexx shows between its parts); DMARC TXT `_dmarc` → `v=DMARC1; p=none; sp=none;`. Copy the SPF record unchanged: its `a` will point to Cloudflare once the bare domain moves to Pages, but the explicit `ip4` still covers Vimexx's mail server.
- [x] **Developer — Move DNS to Cloudflare.** Decided and done 18 December 2026: Cloudflare runs DNS for the domain (free plan), because Pages can serve the bare domain only when Cloudflare manages its DNS, and it keeps the site, analytics and Turnstile in one account. Vimexx stays the registrar and mail host. The Cloudflare nameservers are `amir.ns.cloudflare.com` and `cass.ns.cloudflare.com`, set at Vimexx as a nameserver group; the Vimexx transfer lock is on. All Vimexx records were copied (A and AAAA for `@`, `www`, `mail`, `pop`, `smtp` and `ftp`, plus MX, SPF, DKIM and DMARC) and checked against Vimexx before the switch, and a test email worked afterwards. Every record except the Pages domains stays **DNS only** (grey cloud), since mail cannot pass through Cloudflare's proxy; ignore Cloudflare's "not fully protected" prompt for them. DirectAdmin's DNS is no longer used: if it ever changes a mail record (for example a new DKIM key), copy that change to Cloudflare by hand. DNSSEC is off; enabling it later means turning it on in Cloudflare and entering its DS record at Vimexx.
- [ ] **Developer — Add booking mail records.** Verify Resend on a separate subdomain such as `send.casabarradonna.com`, so its SPF/DKIM records cannot clash with the mailbox; use an address there as `BOOKING_FROM_EMAIL`. Leave DMARC at `p=none` for now; tighten it only after checking that all legitimate mail, including Resend, passes SPF or DKIM.
- [x] **Developer — Connect the domain to Cloudflare Pages.** Decided 18 December 2026: the bare domain `https://casabarradonna.com` is the main address. It is shorter, matches the email address, and Cloudflare serves it without the CNAME limits other DNS providers have; `www` stays as a redirect. If DNS ever leaves Cloudflare, the bare domain needs a provider that supports CNAME flattening or ALIAS records. Status 18 December 2026: `casabarradonna.com` and `www.casabarradonna.com` are custom domains in the Pages project and serve the site. A redirect rule (template "Redirect from WWW to root") sends `www` to `https://casabarradonna.com` with a 301, keeping the path and query string; ignore the dashboard warning that `www` may not be proxied, because the Pages-managed record is. `PUBLIC_SITE_URL` is `https://casabarradonna.com` for production; canonicals, language alternates, social previews and the sitemap use it. Keep `PUBLIC_SITE_LIVE=false`, so the domain shows the coming soon page and stays out of search results until launch.
- [ ] **Owner + developer — Finish the launch setup.** Set `PUBLIC_SITE_URL` to the production URL; configure production and staging environments, build variables, and server secrets. Verify HTTPS, redirects, both language URL structures, and mail deliverability (SPF/DKIM/DMARC pass) with a test request.
- [ ] **Developer — Perform the public launch check.** Set the real site URL, confirm published content and photos, remove the password protection (delete the `SITE_PASSWORD` secret, redeploy, then delete `functions/_middleware.ts`), then enable indexing. Inspect `robots.txt`, sitemap, canonicals, language alternates, and social previews; submit the sitemap to search tools.
- [ ] **Developer — Check accessibility and performance on real devices.** Review contrast, focus order, form errors, image loading, layout shifts, and Core Web Vitals after final media is added.
- [ ] **Developer — Keep the site cookieless, with no consent banner.** Load nothing that stores or reads data on the visitor's device for non-essential purposes, so EU ePrivacy rules require no cookie banner. No Google Analytics, Meta Pixel or other ad trackers; no embedded Google Maps, YouTube, or Airbnb/Booking.com widgets; no Google Fonts or other assets loaded from third-party servers (self-host fonts). Show a map or video as a static image that links out, or as a click-to-load placeholder. Cloudflare Turnstile is strictly necessary spam protection and needs no consent. Before launch, open the site in a clean browser profile and confirm in DevTools that no cookies or storage entries are set and no unexpected third-party requests are made. Describe the analytics below in the privacy notice. If a later feature needs consent, add a banner then, with reject as easy as accept.
- [x] **Developer — Turn on cookieless traffic analytics.** Done: [Cloudflare Web Analytics](https://developers.cloudflare.com/web-analytics/) runs for `casabarradonna.com`: free, no cookies, and it covers page views, referrers, countries, and Core Web Vitals. The token is set only for Production builds, so branch previews are not counted; checked 18 December 2026 that the coming soon page loads the beacon once. `casa-barradonna.pages.dev` serves the same production build and is counted too: use the hostname filter in the dashboard to see only the real domain.
- [ ] **Developer — Add basic operational monitoring.** Alert the site manager about failed builds and booking endpoint errors; document how to disable requests quickly if email or availability fails.

**Done when:** the production domain is reliable, indexable only when approved, and requests can be shut off without a code release.

## P2 · After launch improvements

- [ ] **Content:** add a useful area guide, beach/pool practicalities, arrival information, seasonal tips, and a guest FAQ. Keep English and Dutch pages paired and fact-checked.
- [ ] **Gallery:** add room-specific galleries and floor plan if available. Use genuine guest reviews only after stays occur and permission is obtained.
- [ ] **Measurement:** keep it cookieless (see the P1 rule above). Count submitted and successfully delivered requests, with language and referrer, on the server in the booking Pages Function, not in the browser. If the form-start funnel or campaign source channels prove worth tracking, add a cookieless tool with custom events, such as Plausible or Umami, and update the privacy notice; do not add a tool that requires a consent banner. Use the data to improve copy and the request flow.
- [ ] **Booking communication:** add an acknowledgement to the guest and owner templates for offer, confirmation, decline, and pre-arrival details. Keep the owner in control of confirmation.
- [ ] **Seasonal operations:** define how rates, closed dates, minimum stays, and cleaning buffers are maintained; document who updates them.

## P3 · Optional custom owner portal

The central reservation system and channel connections are P1 work. A custom portal is optional and can be added later if the provider's owner dashboard does not meet the family's needs.

- [ ] **Scope and security:** agree roles, retention, individual managed logins, and an audit trail. Keep guest records outside Sanity.
- [ ] **Owner dashboard:** show the central calendar, website request queue, source channel, reservation status, and sync health. All reservation mutations must go through the central provider; avoid a second independent reservation ledger.
- [ ] **Owner actions:** allow supported holds, confirmations, cancellations, and manual blocks with conflict checks and clear pending/failed states. Track who made each change and reconcile the result with the provider.
- [ ] **Later options:** add payment workflows, deposits, guest messages, cleaner access, and reporting after validating provider support and the booking procedure. Keep platform-specific payment and cancellation rules intact.

**Decision gate:** build a custom portal only where it adds value beyond the selected provider's dashboard. The website, Airbnb, and Booking.com must already share the central reservation inventory before simultaneous sales are enabled.
