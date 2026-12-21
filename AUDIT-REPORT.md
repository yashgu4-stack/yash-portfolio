> Historical document from the original ZIP. See STATUS.md for this revision.

# Yash Gupta portfolio | Engineering audit v1.1

## What was reviewed
The supplied 14-page developer guide, including the later “Guide(2)” file, the delivered React/Next.js source, and the separate private portfolio preview. The later guide has the same extracted requirements. The dark/orange design, résumé-backed content, navigation order, and YouTube choice were retained.

## Findings and changes
| Priority | Finding | Change |
|---|---|---|
| High | An event from a replaced player could update the current modal during rapid next/retry/close actions. | The modal invalidates the old player generation synchronously, ignores stale callbacks and duplicate end events, clears timers, and destroys the old iframe. An explicit play action handles autoplay blocking. |
| High | A stale CMS tab could save over already-published newer edits. | Conditional saves check the current catalog revision. A serialized, atomic write handles the comparison and save on a single instance. A stale save returns a conflict with recovery instructions. |
| High | The old source archive's Git ignore rules used literal newline escapes. | Replaced with real rules covering local environment variables, uploaded content, dependencies, builds and test outputs. The ZIP is built from an allowlist. |
| Medium | Mixed portrait/landscape cards left gaps in the All gallery; a large gallery could lose the restored horizontal offset when revisited. | Two compact independent-width rows now share one scroll viewport. The rendered batch size is restored along with each category's scroll position. |
| Medium | Some controls had different visible and accessible labels, and clipped outer mobile carousel cards could remain focusable. | Accessible names now use the visible card text and action prefix. Hidden outer cards are not focusable on mobile; route changes restore a useful focus target. |
| Medium | Broken custom thumbnails had no fallback; every YouTube thumbnail used the same resolution. | Added sized lazy YouTube images, a fallback thumbnail source and a stable placeholder. Preview samples remain clearly labeled. |
| Medium | Staging could accidentally be indexable and invalid social URLs could disappear on CMS save. | Indexing is opt-in on a production HTTPS origin. The CMS reports malformed or duplicate social links instead of silently dropping them. |
| Medium | A quick double submit could queue two contact requests, and HTTP success alone was treated as a delivery acknowledgement. | Added a synchronous in-flight guard. Retries keep the idempotency key for unchanged fields. A provider message ID is required before the form says sent. |
| Low | A missing route fell back to a generic framework 404. | Added a branded page with links back to Home and Work. |

## Still required for launch
- Add your approved portrait, showreel and actual YouTube IDs with category/order/rights details. No demo clips appear in the default production catalog.
- Check those exact embedded clips on a real HTTPS staging site, especially iPhone Safari and a genuine portrait Short. Queue, error and blocked-autoplay behavior are covered by deterministic browser tests, not by testing playback of your real videos.
- Configure the verified sender and test delivery to the actual inbox. The private preview has no live form or admin.
- Sign off branding/consent, real-world accessibility and performance, and hosting. Automated Axe results do not certify WCAG compliance. No production Lighthouse or Core Web Vitals score is claimed.
- Update the original Wix link in the résumé once the new production address is approved. The Wix website itself was not changed.
