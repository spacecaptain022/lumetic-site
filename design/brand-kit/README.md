# Lumetic brand kit

Brand guidelines and a ready-to-post social set, built from the same tokens, type and imagery as lumetic.io.

## What's in `export/`

| Folder | Size | Contents |
| --- | --- | --- |
| `Lumetic-Brand-Guidelines.pdf` | 1920 × 1080, 11 pages | Essence, voice, logo, misuse, colour, type, pixel language, the resolve, social system |
| `guidelines/` | 1920 × 1080 | The same pages as PNGs, for slides or sharing |
| `instagram/` | 1080 × 1350 (4:5) | 9 posts, including a 6-slide practices carousel |
| `stories/` | 1080 × 1920 | 3 stories, with Instagram's top and bottom UI zones kept clear |
| `banners/` | 1500 × 500, 1584 × 396 | X header, LinkedIn banner |
| `avatars/` | 1080 × 1080 | The mark on ink, paper and mauve |
| `Lumetic-Brand-Kit-Overview.jpg` | 2400 wide | Everything on one sheet |

## Suggested captions

1. **Clarity. Over. Noise.**: One signal in a crowd of a thousand. That's the job. Branding studio, USA / Hong Kong. lumetic.io
2. **Four practices (carousel)**: Brand, web, motion, Web3 & AI. One studio from first idea to launch day. Swipe through, then pick one, or all four.
3. **One week**: The Launch Sprint. Brand identity, a one-pager and a launch-ready site, brief on Monday and live by Sunday.
4. **Three ways in**: Launch Sprint, 1 week. Full Brand Build, 1.5 to 2 weeks. Studio Partnership, ongoing. Fixed scope, fast timelines.
5. **Brief us in two minutes**: Pick what you need, tell us about it, and hear back within one business day. lumetic.io/#contact
6. **30+**: Brand systems delivered since 2025. Six industries. Every one built for one brand.
7. **Lead, not follow**: What we create matters. What we make possible matters more.
8. **Noise vs. clarity**: Five logos, eleven fonts and a website from 2019, or one system. We build the second one.
9. **Good question**: How long does a project take? One week for a Launch Sprint, two at most for a Full Brand Build.

Note: the day-by-day plan on the Launch Sprint post (post 3) and the deliverable tags on the carousel are illustrative. Check that they match how you actually run projects before you post them.

## Editing and re-rendering

Every artboard is an HTML file in `templates/`, styled by `kit.css`. `kit.js` draws the pixel glyphs, the pixel numerals, the mark, and the mosaic "resolve" image treatment.

- Change copy or layout in a template, then run `./render.sh` (or, for example, `./render.sh post-03`) to re-export. It needs Google Chrome and runs offline.
- Each template sets its size and output path with `<meta name="artboard">` and `<meta name="export">`. The carousel and avatars render several variants from one file through `<meta name="variants">`.
- Image treatment attributes:
  - `data-bands="8,14,26,0"` steps an image from coarse to sharp. `0` means sharp.
  - `data-focus="x,y,w,h"` cuts a sharp window out of a `data-cols` mosaic.
  - `data-pos` sets the crop's focal point.
- Fonts in `assets/fonts/` are Inter and Instrument Sans, both from Google Fonts under the SIL Open Font License.
