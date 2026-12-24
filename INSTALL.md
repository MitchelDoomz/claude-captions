# Installing Claude Captions with Claude Code

**For Claude.** The user pasted this repo's link and asked you to install it. Follow these steps in order. Speak plainly: the user may not be technical.

## 1. Ask the setup questions first (one round)

1. **Where should finished caption videos go?** Default: `~/Movies/Captions/` (Windows `%USERPROFILE%\Videos\Captions\`).
2. **Do you have a clip to caption now?** "Yes, here's the file" (get the path) / "Not yet".
3. **May I install missing free tools for you** (Node.js, ffmpeg, Whisper) with the system package manager or pip? Default: yes, ask before each one.

## 2. Download

```
git clone https://github.com/MitchelDoomz/claude-captions.git ~/claude-captions
```

Already there from before? Run `git -C ~/claude-captions pull` instead.

No git? Download and unzip `https://github.com/MitchelDoomz/claude-captions/archive/refs/heads/main.zip`.

## 3. Check and install the tools

| Tool | Check | Install |
|---|---|---|
| Python 3.9+ | `python3 --version` | python.org |
| Node.js 18+ | `node --version` | Mac `brew install node` · Windows `winget install OpenJS.NodeJS.LTS` · nodejs.org |
| ffmpeg + ffprobe | `ffmpeg -version` | Mac `brew install ffmpeg` · Windows `winget install ffmpeg` · Linux `sudo apt install ffmpeg` |
| Whisper | `whisper --help` | Mac with Homebrew `brew install openai-whisper` · otherwise `python3 -m pip install -U openai-whisper` |

Install only what's missing, and only with the user's OK. Tell them the first transcription downloads a speech model (about 460 MB). The Real Estate style also uses `npx hyperframes remove-background`, which installs itself on first use.

**If something fails**

- `CERTIFICATE_VERIFY_FAILED` on the first transcription (common with python.org Python on Mac): run "Install Certificates.command" from the Applications > Python folder. Still failing: `python3 -m pip install certifi`, then `export SSL_CERT_FILE=$(python3 -m certifi)` and retry.
- `externally-managed-environment` from pip: use `brew install openai-whisper`.

## 4. Install the skill

1. Create `~/.claude/skills/captions/` (Windows: `%USERPROFILE%\.claude\skills\captions\`).
2. Copy everything in `~/claude-captions/skill/captions/` into it.
3. Make the scripts executable: `chmod +x ~/.claude/skills/captions/scripts/*.sh` (Mac/Linux).
4. In the copied `SKILL.md`, replace `default ~/Movies/Captions/` with the folder from question 1.

## 5. First test

If they gave a clip, follow the skill from step 1: show the menu, let them pick, render the 10-second test. If not, tell them what to say next time:

- *"Caption <path to video>"*: shows the menu, then a 10-second test.
- *"Use the Hormozi Pop style on the whole video"*: after they approve a test.

Keep it short. Point them to [`PROMPTS.md`](PROMPTS.md). Everything stays on their computer.
