# Yash Gupta | Senior Video Editor & Motion Graphics Designer

**[Watch selected work](https://yashgu4-stack.github.io/yash-portfolio/work/?category=all) · [Portfolio](https://yashgu4-stack.github.io/yash-portfolio/) · [Résumé (PDF)](https://yashgu4-stack.github.io/yash-portfolio/Yash_Gupta_Resume_2027.pdf) · [LinkedIn](https://www.linkedin.com/in/yashgupta321/)**

I edit product explainers, brand films and performance ads for FinTech and EdTech audiences. Over 6+ years, my work has ranged from explaining QR payments to animating classroom concepts. I use Premiere Pro, After Effects and generative AI to take projects from storyboard to final cut.

## Selected work

[![Kiosk Payment Machine Ads](public/posters/enxDHDAmjJU.jpg)](https://youtu.be/enxDHDAmjJU) | [![GETePAY Brand Video](public/posters/PepZTfesv0k.jpg)](https://youtu.be/PepZTfesv0k) | [![Superhero Tomato](public/posters/Qs3LSpT_at4.jpg)](https://youtu.be/Qs3LSpT_at4)
:---: | :---: | :---:
[Kiosk Payment Machine Ads](https://youtu.be/enxDHDAmjJU) | [GETePAY Brand Video](https://youtu.be/PepZTfesv0k) | [Superhero Tomato](https://youtu.be/Qs3LSpT_at4)

Explore [animation](https://yashgu4-stack.github.io/yash-portfolio/work/?category=manual-animation), [short explainers](https://yashgu4-stack.github.io/yash-portfolio/work/?category=explainer-shorts) and [promotional work](https://yashgu4-stack.github.io/yash-portfolio/work/?category=ads-promotions) in the 53-video collection.

[Experience](https://yashgu4-stack.github.io/yash-portfolio/experience/) · [Skills and tools](https://yashgu4-stack.github.io/yash-portfolio/skills/) · [Contact me](https://yashgu4-stack.github.io/yash-portfolio/contact/)

---

## Website development

The live portfolio uses a static Next.js export on GitHub Pages. See [GitHub Pages setup](PAGES.md) for publishing and preview instructions. The same React components also support a separate Node.js server with an optional CMS.

## Run on Windows or macOS/Linux
1. Extract the ZIP. Open the project directory (the folder with `package.json`) in VS Code.
2. Install Node.js 22 or newer. In the VS Code terminal run:
   ```sh
   npm ci
   npm run dev
   ```
3. Open `http://localhost:3000`. If PowerShell blocks npm's script wrapper, run `npm.cmd ci` and `npm.cmd run dev` or use Command Prompt.

Build the static site with `npm run build:pages`. The output is in `pages-site/out` and uses the `/yash-portfolio/` base path. The server version uses `npm run build` and `npm start` on a Node-capable host.

## Content updates

- Edit `data/content.json` for video links, categories, display order, contact details and the Home introduction. Update `lib/profile.js` for experience, skills and education.
- The current résumé is `public/Yash_Gupta_Resume_2027.pdf`. Keep `public/Yash-Gupta-Resume.pdf` in sync for older links. The portrait is `public/yash-gupta.webp`.
- Rebuild and publish after editing the static site. The hosted gallery uses YouTube and Vimeo embeds. The contact link opens the visitor’s email app.

### Optional server CMS

- **Server setup** copy `.env.example` to `.env.local`, set `SITE_URL`, `ADMIN_USER` and a unique `ADMIN_PASSWORD` (24+ characters), then restart and open `/admin`. Browser sign-in uses HTTPS in production. Add videos, preview embeds, choose categories, set a primary category, set orientation, control orders (lower number first), and mark them Featured and/or Published. Save changes; you can also upload a portrait, thumbnail or résumé. Export backs up JSON but not uploaded media; back up the entire content directory as well.
- **Content sources** `data/content.json` is the initial content; `lib/profile.js` holds the résumé-backed biography, roles, education and skills; `lib/catalog.js` holds the category order. A saved CMS catalog overrides the JSON seed. For a sample record, see [guide analysis](GUIDE-ANALYSIS.md).
- **Demo mode** add `DEMO_MODE=1` to `.env.local`, then restart. Samples are clearly marked and appear only if the CMS has no video records. The portrait-layout sample exercises 9:16 framing; it is not an assertion that the source video is a Short. Use three of your own clips for final acceptance. Remove DEMO_MODE in production.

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
