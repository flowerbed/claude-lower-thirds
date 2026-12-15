# Claude Lower Thirds

Ask Claude for a lower third, get a broadcast-ready transparent overlay you can drop straight onto your footage.

![demo](docs/demo.gif)

## What it does

- Makes animated **name tags, speaker titles, social handle call-outs and topic titles**, each with a proper animate-in, hold and animate-out.
- Renders **transparent ProRes 4444 `.mov`** files for Premiere, Resolve and Final Cut, plus mp4, gif and alpha webm.
- Four distinct templates: a clean minimal line, frosted glass with an avatar, bold creator-style colour wipes, and social handles with drawn platform glyphs.
- Full control from one JSON spec: position (any corner or centre), safe margins, colours, font, timing, avatar image, platform, CTA button.
- Works for 16:9 and vertical 9:16, and scales automatically with resolution.
- Previews over a generated, blurred "footage-like" backdrop, so you can judge it before it ever touches your timeline.

## Install

**As a plugin (recommended)**

```
/plugin marketplace add flowerbed/claude-lower-thirds
/plugin install lower-thirds@claude-lower-thirds
```

**Manually**

```bash
git clone https://github.com/flowerbed/claude-lower-thirds
cp -r claude-lower-thirds/skills/lower-thirds ~/.claude/skills/
cd ~/.claude/skills/lower-thirds && npm install
```

Needs Node 18+ and `ffmpeg` on your PATH. Claude runs `npm install` for you the first time if you forget.

## Example prompts

- "Make a lower third for my guest: Maya Okafor, Founder of Northlight Studio. Transparent .mov please."
- "Glass-style name tag for Jordan Lee, host of The Long Signal, using this headshot: ~/Desktop/jordan.png"
- "Bold YouTube-style title in the bottom right that says TOP 5 MISTAKES, green and black."
- "Animate my Instagram handle @maya.makes in the top left for 4 seconds."
- "TikTok follow overlay for a vertical video, handle @northlight, with a Follow button."
- "Make lower thirds for all five speakers in this list, same style, one .mov each."
- "Chapter title in the top right: 'Chapter 2: The Prototype', subtitle 'Building in public'."

## Templates

| Template | Look | Great for |
|---|---|---|
| `minimal` | Thin accent line extends, name rises out from behind it, title drops below | Interviews, docs, corporate, topic titles |
| `glass` | Frosted rounded card, light sheen, avatar circle (image or initials) | Podcasts, tech videos, events |
| `bold` | Solid colour blocks wipe in with a chasing colour bar, chunky italic caps | YouTube creators, energetic edits |
| `social` | Platform badge pops, pill unrolls, handle types on, optional CTA | Follow / subscribe call-outs, shorts |

Platforms for `social`: `youtube`, `x`, `instagram`, `tiktok`, `linkedin`, `website`. All glyphs are simple
original drawings, nothing is downloaded.

## Spec reference (short)

```json
{
  "template": "glass",
  "name": "Jordan Lee",
  "title": "Host, The Long Signal Podcast",
  "image": "assets/avatar.svg",
  "position": "bottom-left",
  "margin": { "x": 115, "y": 108 },
  "theme": { "accent": "#7CF2D2", "accent2": "#6E8BFF" },
  "font": "Inter",
  "in": 1.1, "hold": 3, "out": 0.8,
  "background": "night"
}
```

| Field | Meaning |
|---|---|
| `name`, `title` | The two lines (for `social`: `handle` + optional `title` label, `platform`, `cta`) |
| `position` | `bottom-left`, `bottom-right`, `bottom-center`, `top-left`, `top-right`, `top-center`, `center` |
| `margin` / `safeMargin` | Distance from the frame edge in px, or as a fraction. Defaults to title-safe |
| `theme` | `accent`, `accent2`, `text`, `subtext`, `panel`, `brand` |
| `in` / `hold` / `out` | Seconds for each phase (`out: 0` keeps it on screen) |
| `image`, `avatar` | Avatar for `glass` (relative to the spec file). No image = initials |
| `skew` | Slant for `bold` (0 = straight) |
| `scale`, `font` | Overall size and typeface (Google font name or system font) |
| `background` | Preview backdrop: `studio`, `sunset`, `ocean`, `night`, `forest`, a colour, or an image. Ignored with `--alpha` |

The full schema with defaults is in [`skills/lower-thirds/SKILL.md`](skills/lower-thirds/SKILL.md).

## Rendering CLI

```bash
cd skills/lower-thirds
# preview one frame
node scripts/render.mjs --page templates/minimal.html --spec examples/minimal-interview.json --still 2 --out out/check.png
# transparent overlay for your editor
node scripts/render.mjs --page templates/minimal.html --spec examples/minimal-interview.json --alpha --out out/maya.mov
# mp4 over the preview backdrop
node scripts/render.mjs --page templates/bold.html --spec examples/bold-creator.json --out out/bold.mp4
```

Flags: `--width --height --fps --duration --alpha --still T`.

## Output formats

| Extension | What you get |
|---|---|
| `.mov` + `--alpha` | ProRes 4444 with alpha (`yuva444p10le`), the one to put on your timeline |
| `.mp4` | H.264 over the preview backdrop |
| `.webm` | VP9, keeps transparency with `--alpha` |
| `.gif` | Palette-optimised, render at 960x540 for sharing |
| `.png` + `--still T` | A single frame for checking layout |

## How it works

Each template is a plain HTML page with a `seek(t)` function that sets the entire picture as a pure function
of time: no CSS transitions, no timers. The renderer opens the page in headless Chromium with Playwright,
seeks to every frame, screenshots it (with a transparent page background for `--alpha`) and pipes the
frames into ffmpeg. Same spec in, same video out, every time.

## License

MIT, see [LICENSE](LICENSE).

---

Part of the Claude Motion Skills collection — 10 repos that turn Claude into a motion designer.
