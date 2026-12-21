# GitHub Pages release

Public address https://yashgu4-stack.github.io/yash-portfolio/

The current release uses GitHub Pages from main at the repository root. The .nojekyll marker keeps GitHub from replacing the application with the README. The generated index.html, _next directory, routes and assets are copied from pages-site/out. Do not edit compiled pages manually. The separate manual Actions deployment is unnecessary in branch mode.

## Preview and update
Use Node 24, npm ci, then npm run build:pages. For a local test serve pages-site/out at /yash-portfolio/ on 127.0.0.1 port 4194. Install Playwright Chromium and run node pages-site/check.mjs. See .github/workflows/checks.yml for the setup. Review the build before publishing. On a development branch, replace only the generated web files in the root, including .nojekyll and _next, from pages-site/out. Keep source files and history. Review the diff before updating main. Revert the release commit to roll back.

## Content
Update data/content.json and public assets, then rebuild. The static site uses direct email, has no backend and does not sync to the server CMS. Keep private data, secrets and client drafts outside this public repository. The server app can still be run independently as described in DEPLOYMENT.md.
