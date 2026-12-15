---
name: lower-thirds
description: Make broadcast-quality animated lower thirds, name tags, speaker titles, social handle call-outs (YouTube, X, Instagram, TikTok, LinkedIn) and topic/chapter titles, rendered as transparent overlays (ProRes 4444 .mov with alpha) or as mp4/gif/webm with a preview background. Use whenever the user says "make a lower third", "add a name tag", "name and title graphic", "speaker label", "chyron", "subscribe/follow overlay", "social handle animation", "put my @ on screen", "topic title", "chapter title overlay", "animated title bar for my interview/podcast/YouTube video", or wants an overlay graphic to drop on top of footage in Premiere, Resolve or Final Cut.
---

# Lower Thirds

Animated overlays with a clean **animate-in → hold → animate-out**. Each template is an HTML page driven
by a pure `seek(t)` function, rendered frame-by-frame with Playwright and encoded with ffmpeg, so output is
deterministic and frame-accurate.

## When to use
- Name + title for an interview, podcast guest or presenter.
- Social handle call-outs ("Follow @me", "Subscribe") with a drawn platform glyph.
- Topic / chapter / segment titles that sit in a corner.
- Anything the user will place **on top of footage** → render with `--alpha`.

## One-time setup
The skill folder is the directory containing this SKILL.md (call it `$SKILL`).
```bash
cd "$SKILL" && npm install        # installs Playwright; ffmpeg must be on PATH
```
If Chromium is missing: `npx playwright install chromium`.

## Templates
| template | look | best for |
|---|---|---|
| `minimal` | thin accent line extends, name rises out from behind it, title drops below | interviews, documentaries, corporate, topic titles |
| `glass` | frosted rounded card with backdrop blur, sheen sweep, optional avatar circle (image or auto initials) | podcasts, tech/creator videos, events |
| `bold` | solid colour blocks wipe in (colour wipe leads, block chases), chunky italic caps, optional skew | YouTube creator style, energetic edits, "Top 5" titles |
| `social` | platform badge pops in, pill unrolls, handle types on with caret, optional CTA button | "follow me" / "subscribe" call-outs, end of shorts |

Pick by tone: calm/premium → `minimal`; modern/soft → `glass`; loud/fun → `bold`; handles → `social`.

## Spec (JSON) — every field
```jsonc
{
  "template": "glass",              // minimal | glass | bold | social (used to choose the page, see commands)
  "name": "Jordan Lee",             // main line (topic text for topic titles). social: fallback for handle
  "title": "Host, The Long Signal", // second line. social: small label above handle (default "Follow on <Platform>")
  "position": "bottom-left",        // bottom-left | bottom-right | bottom-center | top-left | top-right | top-center | center
  "margin": { "x": 115, "y": 108 }, // px from the frame edge (default 6% of width, 10% of height = title-safe)
  "safeMargin": 0.08,               // alternative to margin: one fraction of width/height used for both
  "scale": 1,                       // overall size multiplier (sizes are designed at 1080p and auto-scale to min(w,h))
  "font": "Inter",                  // any Google font name (loaded if online) or system font; default Inter
  "theme": {                        // colours, any CSS colour
    "accent": "#FF8A3D",            // line / dot / name block (bold) / avatar ring
    "accent2": "#6E8BFF",           // glass: 2nd ring colour; bold: wipe colour + side tab
    "text": "#ffffff",              // name colour
    "subtext": "rgba(255,255,255,.75)", // title colour (bold: text on the title block)
    "panel": "rgba(22,26,38,.38)",  // glass card / social pill / bold title block fill
    "brand": "#FF0033"              // social only: override the platform badge colour
  },
  "in": 0.9,                        // seconds of animate-in
  "hold": 3,                        // seconds fully on screen
  "out": 0.7,                       // seconds of animate-out (0 = stay on, no out)
  "lead": 0.3,                      // empty seconds before the in starts
  "tail": 0.4,                      // empty seconds after the out ends
  "duration": null,                 // force total length (default lead+in+hold+out+tail)
  "image": "assets/avatar.png",     // glass: avatar image (path relative to the spec file, absolute, or URL)
  "avatar": true,                   // glass: false hides the avatar circle; no image => initials
  "initials": "JL",                 // glass: override initials
  "platform": "youtube",            // social: youtube | x | instagram | tiktok | linkedin | website
  "handle": "@yourhandle",          // social: typed on letter by letter
  "cta": "Subscribe",               // social: optional button that pops after the handle
  "skew": 9,                        // bold: slant in degrees (0 = straight blocks)
  "background": "studio",           // preview backdrop (ignored with --alpha): studio | sunset | ocean | night | forest
                                    //   | any CSS colour | an image path (blurred with backgroundBlur)
  "backgroundBlur": 0,              // px blur for an image background
  "grain": true,                    // film grain on generated backdrops (false = smaller GIFs)
  "backgroundZoom": true,           // slow push-in on the backdrop (false = static, much smaller GIFs)
  "seed": 7,                        // changes the generated backdrop layout
  "width": 1920, "height": 1080, "fps": 30
}
```
Complete examples live in `examples/` (one per template plus right/top/center positions, alpha, and a 1080x1920 vertical).

## Render commands
Run from `$SKILL`. The page is `templates/<template>.html`.
```bash
# still preview of one frame (t in seconds) - do this first
node scripts/render.mjs --page templates/glass.html --spec examples/glass-podcast.json --still 1.8 --out out/check.png
# transparent overlay for editing (ProRes 4444 with alpha)
node scripts/render.mjs --page templates/glass.html --spec examples/glass-podcast.json --alpha --out out/lower-third.mov
# mp4 over the preview backdrop
node scripts/render.mjs --page templates/glass.html --spec examples/glass-podcast.json --out out/lower-third.mp4
# gif (render smaller) / webm (VP9, keeps alpha with --alpha)
node scripts/render.mjs --page templates/glass.html --spec my.json --width 960 --height 540 --out out/lt.gif
node scripts/render.mjs --page templates/glass.html --spec my.json --alpha --out out/lt.webm
```
Overrides: `--width --height --fps --duration`. A spec with `"alpha": true` (or `--alpha`) must be written to `.mov` or `.webm`. Vertical video: set `"width":1080,"height":1920` and a larger
`margin.y` (e.g. 360) to clear the app UI.

## Workflow
1. Write the spec to a new JSON file next to any images it references (e.g. `out/specs/guest.json`).
2. Render stills at three key times: mid-in (`lead + in*0.5`), hold (`lead + in + 0.5`), mid-out
   (`lead + in + hold + out*0.5`). **Read the PNGs** and check: text not clipped, spacing generous,
   colours readable over a busy backdrop, nothing off the safe area.
3. Fix the spec (shorter text, `scale`, `margin`, colours) and re-check.
4. Render the final: `--alpha` `.mov` when it goes on top of footage, `.mp4` for a standalone preview.
5. For a batch (several guests), write one spec per person and loop over them.

Tips for good results: keep names under ~24 characters and titles under ~40; long titles → `scale` 0.85.
For `bold`, short punchy words look best. Use brand colours in `theme.accent`. With `--alpha` the
background is always transparent, so the `glass` card switches to a denser fill to stay readable.

## Editor tips
- **Premiere Pro**: import the `.mov`, drop it on V2 above your footage. Alpha is read automatically.
- **DaVinci Resolve**: put it on a track above the clip; composite mode Normal. Alpha works out of the box.
- **Final Cut Pro**: drag onto the primary storyline as a connected clip above the footage.
- To trim the hold, cut in the middle of the hold section and close the gap, or re-render with a new `hold`.
- ProRes 4444 files are large; that's normal. Use `.webm --alpha` for web players that support VP9 alpha.
