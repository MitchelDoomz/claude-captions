# Claude Captions

Animated captions for your videos, made by Claude Code, without opening CapCut. Pick a style from the menu, get a 10-second test on your own clip, and only when you like it does Claude caption the whole video.

The styles come from a frame-by-frame study: Claude went through 1,749 frames of a CapCut caption tutorial, measured how each style moves (timing, easing, sizes, colours, tilt) and rebuilt them as code in [Remotion](https://www.remotion.dev). No frames from that video are included here, only the rules. Word timing comes from Whisper, so every word lands when it's spoken.

![Hormozi Pop, Active Word Box and Slide Up on a test clip](docs/auto-styles.png)

| # | Style | Looks like | Good for |
|---|---|---|---|
| 1 | **Slide Up** | Clean sentence-case words slide up one by one under the chin | Client work, tutorials |
| 2 | **3D Viral Text** | Tilted 3D stacks, mixed word sizes, one yellow power word, white glow | Hooks, teasers, reels |
| 3 | **Real Estate** | A giant cyan power word *behind* the speaker's head, small stacked words in front | Premium talking heads |
| 4 | **Hormozi Pop** | 2 to 3 all-caps words with a thick outline; the spoken word turns yellow | Fast talking-head shorts |
| 5 | **Active Word Box** | Hormozi Pop with a coloured box behind the spoken word | Branded shorts |
| 6 | **Single Word** | One huge word at a time with a bouncy pop | Punchy 15 to 30 second clips |
| 7 to 13 | Apple, Pop Up, Highlighter, Shine, Flicker, Gradient, Premium | Written recipes. Claude builds each one the first time you pick it | Titles, CTAs, list points |

The full menu with build notes is in [`skill/captions/references/style-catalog.md`](skill/captions/references/style-catalog.md).

## Install with Claude Code (easiest)

Paste this into Claude Code:

```
Install https://github.com/MitchelDoomz/claude-captions
```

Claude reads [`INSTALL.md`](INSTALL.md), checks you have the free tools it needs (it can install them for you) and adds a `captions` skill. After that, in any Claude Code chat, say *"caption ~/Desktop/clip.mp4"* and it shows you the menu. More prompts are in [`PROMPTS.md`](PROMPTS.md).

## Install by hand

You need these, all free:

- **Python 3** ([python.org](https://www.python.org/downloads/))
- **Node.js 18 or newer** ([nodejs.org](https://nodejs.org), pick LTS). Remotion installs itself the first time you run it.
- **ffmpeg**. Mac: `brew install ffmpeg`. Windows: `winget install ffmpeg`. Linux: `sudo apt install ffmpeg`.
- **Whisper**: `python3 -m pip install -U openai-whisper`. The first run downloads the speech model (about 460 MB for `small.en`).
- Only for the Real Estate style: the speaker cut-out uses `npx hyperframes remove-background`, which installs on first use.

Then copy `skill/captions/` to `~/.claude/skills/captions/` and start a new Claude Code chat.

## How it works

1. **Menu.** Claude shows the styles and suggests three that fit your video.
2. **10-second test.** It trims your first 10 seconds, transcribes every word with timings, and detects cuts in your edit.
3. **Placement.** It looks at your frames and sets the caption height for each shot so text never covers the face, graphics already in your edit, or the bottom of the screen where TikTok and Reels put their buttons.
4. **Check, then render.** It renders still frames first and checks them for timing drift or clipped words. Then it encodes an MP4 of each style for you to compare.
5. **Full video.** You approve a style and it captions the whole thing. Auto styles (Slide Up, Hormozi Pop, Active Box, Single Word) are near-instant. The art-directed ones (3D Viral, Real Estate) are laid out phrase by phrase, so they take longer on long videos.

You can also run the scripts yourself:

| Command | Does |
|---|---|
| `python3 scripts/prep.py video.mp4 job/ --dur 10` | trim + transcribe + detect cuts + set up the Remotion project |
| `python3 scripts/words.py job/` | list every word with its index and timing |
| `scripts/check.sh job/ "hormozi-pop slide-up" 1 3 5 8` | render still frames of each style into `job/out/` |
| `scripts/render.sh job/ hormozi-pop out.mp4` | render the captioned MP4 |
| `scripts/cutout.sh job/` | cut the speaker out (Real Estate style) |

(`scripts/` is `skill/captions/scripts/`.)

## What's inside

```
skill/captions/SKILL.md                       the workflow Claude follows (menu -> test -> approve -> full)
skill/captions/references/style-catalog.md    every style: look, build notes, recipes for the 🔨 ones
skill/captions/scripts/                       prep, words, check, render, cutout
skill/captions/assets/remotion-template/      the Remotion project each job starts from
  src/auto.tsx       auto-paged styles (Hormozi Pop, Active Box, Single Word, Slide Up)
  src/directed.tsx   art-directed styles (3D Viral Text, Real Estate)
  src/pages.ts       per-video layout for the directed styles (holds a worked example)
```

## Good to know

- English only for now.
- The 3D Viral Text and Real Estate styles are for vertical (9:16) video. The auto styles work on any shape.
- Each job folder uses a few hundred MB; delete old ones when you are done.

- Everything runs on your computer. Your video is never uploaded.
- Change the brand colour of the Active Word Box in `src/auto.tsx` (`BOX_COLOR`).
- If Whisper mishears a word, tell Claude the right spelling. It fixes the transcript before rendering.
- Remotion is free for individuals and small teams. Larger companies need a Remotion company license; see [remotion.dev/license](https://www.remotion.dev/license).

## Credits

CapCut styles measured from Patrik Key's tutorial [How To Create 10 VIRAL Caption Styles Using CapCut](https://www.youtube.com/watch?v=Q04FF5KZyt4). The Hormozi-style set follows the [caption-animation](https://github.com/iart-ai/tiktok-video-skills) skill by iart.ai.

## License

MIT (see `LICENSE`).

Made by [Mitchel Dumlao](https://github.com/MitchelDoomz) / Creative Haven. More free tools: [CH Review Player](https://github.com/MitchelDoomz/chreviewplayer) · [Claude Logo Animation](https://github.com/MitchelDoomz/claude-logo-animation) · [Creative OS](https://github.com/MitchelDoomz/creativeos) · [Command Center](https://github.com/MitchelDoomz/chcommandcenter).
