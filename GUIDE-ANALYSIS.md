> Historical document from the original ZIP. See STATUS.md for this revision.

# Developer guide analysis and implementation decisions
Source: the 14-page PDF provided in this chat. The mockups informed layout, not factual data. The supplied Helvetica résumé was used to cross-check titles, metrics, contacts and career details.

| Guide | Interpretation and implementation |
|---|---|
| pp. 1–2: scope and visual rules | Six public navigation routes in the requested order. Charcoal surfaces, orange accents, Helvetica/Arial, subtle card depth and no gradients/glow. Sticky desktop header and mobile menu. |
| pp. 3–4: Home and About | Shared Quick View, résumé download, impact numbers from the résumé, biography, education, capability areas, and showreel when configured. A typographic mark keeps the layout usable until an approved portrait is added. |
| pp. 5–6: categories | Work defaults to AI + Animation. Quick View stays above the lower ribbon. The lower gallery uses two horizontal rows, and only All opens the mixed-category collage. Shareable filter query and Back/Forward navigation. |
| pp. 7–8: career and tools | Expandable role timeline, skills and tool grid. No invented numbers, calculated tenure or skill percentages; tool and employer names use text labels. |
| p. 9: contact | Public contact details use the résumé. The form has client and server validation, throttling and a honeypot. It does not say “sent” until the mail provider acknowledges the request. It falls back to a direct email link until configured. |
| pp. 10–12: playback | Click a site-owned white play icon to open a modal with YouTube native controls. No automatic redirects, no automatic playback from the carousel itself. Escape/close/route change removes the active player, restoring focus on close. |
| pp. 11–12: queue ambiguity | A named category never queues unrelated clips. The PDF says All and Quick View use their own order but also says “never switch category.” The default preserves each tab’s order **within the clicked video’s primary category**. In the CMS, switch to “Follow gallery order” if mixed-category autoplay on All or Quick View is desired. Gallery content does not change when this setting changes. |
| pp. 10–12: mobile and branding | A 328px-wide 16:9 frame would be about 185px tall, below YouTube's 200px minimum. The iframe remains at least 200px in each direction and the video may letterbox. The custom button is **outside** the iframe; YouTube can still display its UI, links and ads. Fully unbranded playback would require hosting original files you have rights to use. |
| pp. 12–13: CMS and deployment | Password-protected CMS with validated URLs/IDs, drafts, ordering, uploaded media, data export and explicit delete confirmation. Content lives on a persistent disk. Public pages have server-rendered metadata; production origin activates canonical URLs, Open Graph and sitemap. |
| p. 14: launch | Run the checks in DEPLOYMENT.md. Real clips, rights, playback, thumbnails and mail delivery require owner assets and hosting details. No live website or Wix changes are included. |

### Example catalog record
Set the values in the CMS or replace the placeholder values when adding a record to `data/content.json`. The ID must be unique; the sample is intentionally not playable.
```json
{
  "id": "ai-showcase-01",
  "title": "Your project title",
  "youtubeId": "<actual 11-character YouTube ID>",
  "categoryIds": ["ai-animation"],
  "primaryCategoryId": "ai-animation",
  "description": "",
  "thumbnailUrl": "",
  "aspectRatio": "16:9",
  "durationSeconds": null,
  "featured": true,
  "featuredOrder": 0,
  "sortOrder": 0,
  "published": false,
  "credits": "",
  "rights": ""
}
```

Technical references: [YouTube player parameters](https://developers.google.com/youtube/player_parameters), [IFrame Player API](https://developers.google.com/youtube/iframe_api_reference), [minimum functionality](https://developers.google.com/youtube/terms/required-minimum-functionality).
