# Private review build • 21 December 2026

Start with README.md. Use the supplied Next.js Pages Router, React JSX and CSS. GitHub stores the source. A single Node server with persistent storage preserves admin edits. GitHub Pages cannot run these routes. Dockerfile and DEPLOYMENT.md describe hosting. No provider selected, purchase made or live site changed. CI checks only, no automatic publication.

## Content review
The original ZIP contained a working site structure with no video records. The public Wix homepage HTML yielded one video list with 13 unique IDs. All 13 titles and thumbnails were retrieved and added to the local catalog. See Inventory.csv. The linked about-9 response yielded no additional videoUrls list. Live Wix interaction failed in Chromium, so other galleries may exist. Categories, five featured choices, order and default landscape layouts are provisional. Preserve source titles until the owner approves copy changes. No verified Explainer Shorts assignment. Quick View and All use their own ordered queues. The six filters stay within their category. The showreel plays alone once configured.

The attached resume replaces the old download and supplies professional contact details. The YG monogram and Explore My Work link remain until an approved portrait and showreel URL are provided. Confirm publication rights, category assignments, orientation and public contact details before release. Keep the repo private during review.

## Verification and launch
Local production build, eight unit checks, and 12 screenshots across six routes at 390 and 1440 pixels. The initial All gallery overflow was fixed and checked with imported content. The browser suite uses isolated data and simulated YouTube events. The real KIOSK player attempt returned the YouTube load error and showed retry controls. Real streaming and autoplay remain unconfirmed. Verify on HTTPS staging with actual embeds and physical phones. No Lighthouse or field performance scores, real email delivery, live CMS, GitHub push, hosted staging or production deployment verified. Check the resume Wix link before switching domains.

Configure private admin credentials, persistent volume and mail delivery using .env.example. Back up the data directory before any change. Review staging with the owner before enabling indexing or publishing. Never commit runtime secrets. To restore the original version retain the original supplied ZIP and restore its matching data backup.
Final run passed all 11 Playwright tests on Chromium, including 320 to 1920 pixel layout checks, CMS writes and uploads, accessibility scans and mocked playback.

## 3.1 follow-up
The real KIOSK embed loaded its title and 49-second duration, but media time stayed at zero. Verify streaming and autoplay from the intended HTTPS host before release. A script failure now leaves an ordinary embedded player with manual navigation when embeds are available. It cannot fix unavailable media. Mobile category links scroll the filter strip horizontally. About and Experience now include faster turnaround from the resume.
Build and 8 unit tests passed. 12 of 13 browser tests passed initially. The mobile test was measuring the fold as well as horizontal clipping. After scrolling vertically to the category strip, both mobile regression tests passed on rerun. Windows launcher untested. No publication.

## 3.2 • local GitHub Pages review
The Node build and separate static export passed. All 8 unit and 13 Chromium tests passed locally. The static preview passed the 390 and 1440 px route checks, category and history navigation, 13 cards, mail link and resume response. No live streaming or production launch verified. See PAGES.md. GitHub denied remote branch creation, so this package contains the local commit.

## GitHub development branch
This revision retains the resume already in main. The local 3.2 package includes a different PDF. No deployment requested.

## GitHub Pages release
The approved static portfolio is prepared for main branch root publishing. See PAGES.md for updates. The existing public resume is preserved. Live YouTube streaming depends on embed availability.
