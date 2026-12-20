# Caption style catalog

Show the user the **menu** (table below) every time captions come up. ✅ = built in the template (composition id = style id). 🔨 = recipe only; build it in `src/` the first time it's picked, then mark ✅ here.

Sources: the CapCut styles were measured frame by frame from Patrik Key's tutorial "How To Create 10 VIRAL Caption Styles Using CapCut" (youtube.com/watch?v=Q04FF5KZyt4) and rebuilt as code. "Ref frame" numbers below point to the matching moment in that study; no frames are included here. The Hormozi set follows the guidance in the `caption-animation` skill by iart.ai (github.com/iart-ai/tiktok-video-skills).

## Menu

| # | Style id | Name | Look in one line | Paging | Best for | Status |
|---|---|---|---|---|---|---|
| 1 | `slide-up` | Multiple Word Slide Up | Clean white sentence-case words slide up one by one into a line, below the chin | auto | Client work, tutorials, polished/professional | ✅ |
| 2 | `viral-3d` | 3D Viral Text | Tilted 3D stacks, mixed word sizes, yellow power word, white glow, 0.3s zoom-in per word | directed | Hooks, teasers, high-energy reels | ✅ |
| 3 | `real-estate` | Real Estate Captions | Giant cyan italic power word BEHIND the speaker's head, small stacked white words + serif italic accent in front | directed + cutout | Premium/editorial talking heads, hooks | ✅ |
| 4 | `hormozi-pop` | Hormozi Pop | 2–3 ALL-CAPS words, thick black outline, each word springs in, spoken word turns yellow | auto | Fast talking-head shorts | ✅ |
| 5 | `active-box` | Active Word Box | Same as Hormozi Pop but a rounded orange box pops behind the spoken word | auto | Branded shorts (set the box colour to your brand) | ✅ |
| 6 | `single-word` | Single Word | One huge word at a time, bouncy pop, key words yellow | auto | Punchy 15–30s clips | ✅ |
| 7 | `apple` | Apple Style | Smooth springy bounce into place (4-keyframe Y overshoot), soft blue/white gradient type | directed | Product/tech, clean brand | 🔨 |
| 8 | `pop-up` | Pop Up | Words pop up from below with a clipped bottom edge (no "ghost" tail) | auto | General shorts | 🔨 |
| 9 | `highlighter` | Highlighter | Dashed outline or solid colour bar wipes on behind a key word | auto + emphasis | Educational, list points | 🔨 |
| 10 | `shine` | Shine Effect | Light streak sweeps across a bold coloured word + glow | title words | Titles, CTAs, prices | 🔨 |
| 11 | `flicker` | Flicker | Text blinks on (on/off every frame ×6), often with gradient fill | title words | Hooks, reveals | 🔨 |
| 12 | `gradient` | Gradient | Two-tone white→grey (or brand) split-mask gradient fill | modifier | Combine with any style | 🔨 |
| 13 | `premium` | Premium | Purple text, 1px white rim (hard shadow, angle top-right) + soft radial white glow | title words | Luxury/premium offers | 🔨 |

Not offered: plain ffmpeg/ASS subtitle burn-in (Word Pop, Sweep, Karaoke, Bounce). Tested and rejected; it looks flat next to these.

**auto** = paged automatically from the transcript (cheap for full videos). **directed** = Claude lays out every phrase in `src/pages.ts` (more work on long videos — say so when quoting a full run). **cutout** = needs `scripts/cutout.sh` (adds a few minutes per 10s on CPU).

## Build notes for the ✅ styles

- **slide-up** — `auto.tsx` `SlideUp`. Pages ≤5 words / 1.8s. Inter 700, 56–70px, white, soft shadow. Each word: slideUp(600ms, 38px). Patrik: 0.6s, words overlapped so they animate fast, block placed below the chin.
- **viral-3d** — `directed.tsx` `Viral3D` + `STACKS` in pages.ts. Roboto Condensed 800 lowercase, letter-spacing −0.03em (CapCut "character −1/−2"), line-height 0.84. One stack per phrase; small/big/small sizes; one yellow (#FFE100) word; rotZ ±6–9° alternating; rotateY ±16° for the "Layer 3" 3D; glow = two white/yellow text-shadows. Ref frames 0–90, 960–1000.
- **real-estate** — `directed.tsx` `RealEstate` + `RE_PAGES`. Power word Inter 900 italic, −0.055em, cyan #3FE6EE with 7px/3px scan-line gradient (CapCut "adjustment curves" look), drawn BEFORE `<Subject/>`. In 9:16 the head is huge: put the power word at the TOP of the head (y≈170–200 full-face) so the hair overlaps only the bottom-middle letters. Small words Inter 600/800 in stepped rows, slide up 450ms. Accent = Playfair Display italic, #D9D3B0, in front. Ref frames 1010–1120.
- **hormozi-pop / active-box / single-word** — `auto.tsx` `AutoCaptions`. Montserrat 800/900 uppercase, 12px stroke with paint-order stroke-fill, spring pop. Box colour #FF4A1C (change `BOX_COLOR` in auto.tsx to your brand). `emphasis` prop = words to colour yellow in single-word.

## Recipes for 🔨 styles (CapCut step → Remotion equivalent)

- **apple** (ref ~frame 1290): CapCut = 4 transform keyframes (0, +4f, +9f, +13f): start high, dip below, small rise past centre, settle; ease all. Remotion: per word `translateY` keyframes [−80, +18, −6, 0] at [0, 4, 9, 13] frames with `Easing.bezier(.2,.8,.2,1)`; type = SF-like (Inter 600), fill = linear-gradient(#6E8BFF→#9AD0FF) via background-clip text; second line duplicated beside it.
- **pop-up**: CapCut "Pop up" 0.8s + opacity keyframe 0→100 one frame in to hide the tail. Remotion: scale 0.6→1.08→1 + translateY 30→0 over 0.8s with `overflow:hidden` on the word box (clips the bottom part), opacity 0→1 in the first frame.
- **highlighter**: rectangle behind the word, (a) stroke-only dashed 3px red or (b) solid fill (blue); revealed by a split mask moving L→R with ~15px feather, finishing BEFORE the text fade-in ends. Remotion: absolutely-positioned div behind the word, `clipPath: inset(0 ${100-p}% 0 0)` animated over ~250ms, dashed = `border: 3px dashed`.
- **shine** (ref ~frame 1430): coloured text + white duplicate on top masked by a feathered film-strip band (feather ~30) that sweeps L→R; add glow. Remotion: duplicate text with `WebkitMaskImage: linear-gradient(100deg, transparent ${x-12}%, #000 ${x}%, transparent ${x+12}%)`, animate x −20→120 over ~500ms, plus `filter: drop-shadow(0 0 18px rgba(255,255,255,.7))`.
- **flicker** (ref ~frame 1560): opacity 0,100,0,100… one frame each, 6 cycles. Remotion: `opacity = frameSinceStart < 12 ? frameSinceStart % 2 : 1`. Combine with gradient fill. Keep under 3 flashes/sec of large bright area for accessibility.
- **gradient**: white layer over grey layer with a split mask (rotatable, feather). Remotion: `background: linear-gradient(<angle>, #fff 45%, #9a9a9a 55%)` + background-clip text.
- **premium**: fill #7B4BFF; shadow white, blur 0, opacity 100, distance ~1, angle so the rim sits top/right; white duplicate on top masked by a feathered circle = soft radial highlight. Remotion: `textShadow: "1px -1px 0 #fff"` + overlay copy with `WebkitMaskImage: radial-gradient(circle at 70% 30%, #000 0 20%, transparent 55%)`.
