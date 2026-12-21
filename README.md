> For the separate GitHub Pages build and local preview, see [PAGES.md](PAGES.md). The instructions below cover the full server application.

# Yash Gupta | Video portfolio
React JSX, JavaScript, plain CSS, and Next.js (Pages Router). This is the full source project; it does not require a separate frontend/backend project. It has not been deployed or connected to the existing Wix site.

## Run on Windows or macOS/Linux
1. Extract the ZIP. Open **portfolio** (the folder with `package.json`) in VS Code.
2. Install Node.js 22 or newer. In the VS Code terminal run:
   ```sh
   npm ci
   npm run dev
   ```
3. Open `http://localhost:3000`. If PowerShell blocks npm's script wrapper, run `npm.cmd ci` and `npm.cmd run dev` or use Command Prompt.

For production: `npm run build` then `npm start`. Six public pages are server-rendered; use a **Node-capable host**, not GitHub Pages or a static-only hosting plan. See [Deployment and testing](DEPLOYMENT.md).

## Your content
- Your résumé PDF is already included at `public/Yash-Gupta-Resume.pdf` and linked. Replace it in the CMS or by updating that file. The bundled PDF still links to the original Wix portfolio; review/update that link in the résumé before retiring the Wix site.
- Review the 13 imported Wix videos and add your approved portrait and showreel. The YG graphic is a typographic fallback, not a generated portrait.
- **No-code edits:** copy `.env.example` to `.env.local`, set `SITE_URL`, `ADMIN_USER` and a unique `ADMIN_PASSWORD` (24+ characters), then restart and open `/admin`. Browser sign-in uses HTTPS in production. Add videos, preview embeds, choose categories, set a primary category, set orientation, control orders (lower number first), and mark them Featured and/or Published. Save changes; you can also upload a portrait, thumbnail or résumé. Export backs up JSON but not uploaded media; back up the entire content directory as well.
- **Edit in code:** `data/content.json` is the initial content; `lib/profile.js` holds the résumé-backed biography, roles, education and skills; `lib/catalog.js` holds the category order. A saved CMS catalog overrides the JSON seed. For a sample record, see [guide analysis](GUIDE-ANALYSIS.md).
- **Try the layout before adding videos:** add `DEMO_MODE=1` to `.env.local`, then restart. Samples are clearly marked and appear only if the CMS has no video records. The portrait-layout sample exercises 9:16 framing; it is not an assertion that the source video is a Short. Use three of your own clips for final acceptance. Remove DEMO_MODE in production.

## What to edit
| File | Purpose |
|---|---|
| `pages/[[...route]].jsx` | Home, About, Work, Experience, Skills, Contact |
| `components/Layout.jsx` | Navigation, metadata, résumé, footer |
| `components/Galleries.jsx` | Quick View, category ribbon, two-row gallery and All collage |
| `components/VideoModal.jsx` / `lib/youtube.js` | Accessible in-page player and the YouTube IFrame API |
| `lib/catalog.js` | YouTube URL validation, ordering and queue rules |
| `styles/site.css` | All responsive visual styles and tokens |
| `pages/admin.jsx` / `pages/api/admin` | Authenticated CMS and file uploads |
| `pages/api/contact.js` | Contact endpoint with server validation, abuse controls and email delivery |
| `data/content.json` / `lib/profile.js` | Content defaults and verified profile data |
| `DEPLOYMENT.md` / `GUIDE-ANALYSIS.md` | Setup, launch checks and decisions from the brief |

## Tests
```sh
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```
The end-to-end suite covers the six pages over seven widths, responsive navigation, filter history, résumé access, access controls, contact validation and player state transitions. It stubs YouTube events to make sequencing deterministic. This is not a substitute for testing your actual embedded videos and delivery credentials on a real HTTPS staging domain.

See [current status](STATUS.md) for verification and launch requirements.
