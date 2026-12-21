# Portfolio 3.2 • review branch

Based on yashgu4-stack/yash-portfolio main at acef7de9. The site is configured for the project path /yash-portfolio/. Keep the existing public site unchanged until the owner approves deployment.

## Preview locally
Run npm ci and npm run build:pages from the repository root with Node 24. Serve pages-site/out under /yash-portfolio/ on a local HTTP server. The included static preview archive already has the correct directory name. Extract it, open a terminal in the folder containing yash-portfolio and run:

    python -m http.server 4194 --bind 127.0.0.1

Open http://127.0.0.1:4194/yash-portfolio/ and use Ctrl+C to stop. Use HTTP for navigation and YouTube embeds. With Playwright Chromium installed, run node pages-site/check.mjs from the repository in a second terminal.

## Hosting choices
The static build uses published entries from data/content.json and public assets at build time. It has email links, a privacy page and no admin or backend. It has noindex for review. Keep drafts, private videos and sensitive records out of any public repository. Check all 13 clips, the resume and public contact details before release. The Next.js server build still supports the CMS and email endpoint as described in DEPLOYMENT.md. Changes saved in the CMS do not sync to GitHub Pages.

## Release only after approval
The current branch-based Jekyll configuration cannot serve the Next.js project. After approval, switch the repository Pages source to GitHub Actions before merging. Review the branch and workflow permissions. After merging, run Portfolio Pages on main. The publish box defaults to off. Only check it for the approved deployment. Verify project routes, mobile, playback, and resume. To roll back, restore the last known good revision and rerun the approved deployment. No production settings are changed by preparing this branch.
