---
name: captions
description: Animated captions for talking-head and short-form video, built in code with Remotion, word-level Whisper timing and an optional speaker cut-out. Shows a menu of caption styles (CapCut-style 3D Viral Text, Real Estate captions behind the speaker, Multiple Word Slide Up, Hormozi pop, active-word box, single word, plus recipes for Apple, Pop Up, Highlighter, Shine, Flicker, Gradient, Premium), renders a 10-second test of the picked styles, and only after the user approves one renders the whole video. Use whenever the user asks for captions, subtitles, animated text, "caption this video", "add captions", CapCut-style captions, karaoke or word-by-word text, or names any style in the menu.
---

# Captions

The workflow is fixed: **menu → pick → 10s test → approve → full video.** Never caption a whole video before a 10-second test of that style is approved.

`S` below is this skill's `scripts/` folder (for example `~/.claude/skills/captions/scripts`). `<workdir>` is a scratch folder for the job. Renders go to `<output folder>`: ask the user where they want them on the first run (default `~/Movies/Captions/`).

## 1. Show the menu (always first)

Read `references/style-catalog.md` and show the user the **Menu** table: number, name, one-line look, best for, ✅ built / 🔨 recipe. Ask which to test. Suggest 3 that fit the video and say why.

## 2. Prep the 10-second test

```bash
python3 $S/prep.py "<video>" <workdir> --dur 10     # trims, Whisper words, layout cuts, Remotion project
python3 $S/words.py <workdir>                        # word indices + cut markers
$S/cutout.sh <workdir>                               # ONLY for real-estate (or any behind-speaker style); run in the background
```

**3D Viral Text and Real Estate are laid out for vertical (1080x1920) video only.** For landscape or square clips, offer the auto styles.

Then **look at the clip**: render a contact sheet (`ffmpeg -i <workdir>/public/clip.mp4 -vf "fps=1.5,scale=180:-1,tile=15x1" -frames:v 1 sheet.png`; for longer videos raise the second tile number) and read it. For every layout segment (`layout.json` zones, split at detected cuts) set `y` to a clear band: clear of the face, of on-screen graphics or text baked into the edit, and of the bottom ~280px (platform UI). On full-frame talking heads that is about 62% down (over the shirt); on split screens use the gap between panels. Edit `src/layout.json`.

For **directed** styles (viral-3d, real-estate, apple…) rewrite `src/pages.ts` for this clip. The file holds a worked example; follow its pattern: one stack/page per phrase, never across a cut, power words chosen from meaning, alternating tilt, nothing over the face.

For 🔨 styles, build the composition in `src/` from the recipe in the catalog, register it in `src/index.tsx`, then flip it to ✅ in the catalog.

## 3. Check stills, then encode

```bash
$S/check.sh <workdir> "<style ids>" 0.8 3 5 8.5        # pick times that cover every layout segment
```

Read every `out/check_<style>.png`. Fix before encoding: the right word on screen for the time (no drift), nothing over eyes, mouth or graphics, nothing clipped, power words readable. Then:

```bash
$S/render.sh <workdir> <style-id> "<output folder>/Caption Tests/<Clip> 10s <Style Name>.mp4"
```

Re-check one frame of the finished MP4. Hand over the file paths, one line per style on what it does, and ask which to approve.

## 4. Approved → full video

Re-run `prep.py` on the full video into a new workdir (no `--dur`), redo the zones (more cuts = more zones). For directed styles author `pages.ts` for every phrase; tell the user up front this is the slow part on long videos (auto styles are near-instant). Run `cutout.sh` if needed, check stills across the whole length (at least one per zone), and render to `<output folder>/<Video> captioned <Style>.mp4`.

## Rules

- Word timing comes from Whisper (`prep.py`). Never split a line evenly.
- One accent colour per style. Captions inside the 9:16 safe area. Readable muted on a phone.
- The user's own spelling wins over Whisper: fix the text in `src/tokens.json` if they correct a word.
- Remotion's transparent WebM does not composite here, so cut-outs are PNG sequences (`public/subj/%05d.png`), which `cutout.sh` handles.
- Tools: ffmpeg, the `whisper` CLI (`pip install openai-whisper`), Node 18+ with npx (Remotion 4 installs itself), and for cut-outs `npx hyperframes remove-background`. ffmpeg builds without libass/drawtext are fine; nothing here needs them.
- Don't offer plain ffmpeg/ASS subtitle burn-in as a style. It looks flat next to these.
- After the user approves or rejects a style, note it in the catalog's Best-for column so the menu learns their taste.
