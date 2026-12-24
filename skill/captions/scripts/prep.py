#!/usr/bin/env python3
"""Prepare a caption job: trim clip, word-level transcript, layout cuts, Remotion project.

usage: prep.py <video> <workdir> [--start SEC] [--dur SEC] [--model small.en]
  --dur 10   -> the 10-second test clip (default: whole video)
Writes <workdir>/ (Remotion project) with public/clip.mp4, src/tokens.json, src/layout.json.
"""
import argparse, json, os, re, shutil, subprocess, sys

SKILL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TEMPLATE = os.path.join(SKILL, "assets", "remotion-template")


def run(cmd, **kw):
    try:
        return subprocess.run(cmd, check=True, text=True, capture_output=True, **kw)
    except FileNotFoundError:
        sys.exit(f"'{cmd[0]}' is not installed or not on PATH. See the README for setup.")
    except subprocess.CalledProcessError as e:
        sys.exit(f"{cmd[0]} failed:\n{(e.stderr or e.stdout or '').strip()[-1500:]}")


def probe(path):
    out = run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
               "stream=width,height,r_frame_rate:format=duration", "-of", "json", path]).stdout
    j = json.loads(out)
    s = j["streams"][0]
    num, den = s["r_frame_rate"].split("/")
    return s["width"], s["height"], round(int(num) / int(den)), float(j["format"]["duration"])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video"); ap.add_argument("workdir")
    ap.add_argument("--start", type=float, default=0.0)
    ap.add_argument("--dur", type=float, default=None)
    ap.add_argument("--model", default="small.en")
    ap.add_argument("--scene", type=float, default=0.25, help="scene-cut threshold")
    a = ap.parse_args()

    wd = os.path.abspath(a.workdir)
    if not os.path.exists(os.path.join(wd, "package.json")):
        shutil.copytree(TEMPLATE, wd, dirs_exist_ok=True)
    os.makedirs(os.path.join(wd, "public"), exist_ok=True)
    clip = os.path.join(wd, "public", "clip.mp4")

    trim = ["-ss", str(a.start)] + (["-t", str(a.dur)] if a.dur else [])
    print("trim ->", clip)
    run(["ffmpeg", "-y", "-loglevel", "error", *trim, "-i", a.video, "-c:v", "libx264", "-preset", "fast", "-crf", "14",
         "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", clip])
    w, h, fps, dur = probe(clip)

    print("transcribe (whisper", a.model, ")")
    tmp = os.path.join(wd, ".whisper"); os.makedirs(tmp, exist_ok=True)
    wav = os.path.join(tmp, "a.wav")
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", clip, "-vn", "-ac", "1", "-ar", "16000", wav])
    print("first run downloads the speech model (about 460 MB); progress shows below", flush=True)
    # not captured, so the download progress and any error are visible
    if subprocess.run(["whisper", wav, "--model", a.model, "--language", "en", "--word_timestamps", "True",
                       "--output_format", "json", "--output_dir", tmp], stdout=subprocess.DEVNULL).returncode:
        sys.exit("Whisper failed. If the error says CERTIFICATE_VERIFY_FAILED, see INSTALL.md, 'If something fails'.")
    data = json.load(open(os.path.join(tmp, "a.json")))
    tokens = [{"text": wd_["word"].strip(), "startMs": round(wd_["start"] * 1000), "endMs": round(min(wd_["end"], dur) * 1000)}
              for seg in data["segments"] for wd_ in seg.get("words", []) if wd_["start"] < dur and wd_["word"].strip()]
    json.dump(tokens, open(os.path.join(wd, "src", "tokens.json"), "w"))

    print("detect layout cuts")
    log = subprocess.run(["ffmpeg", "-hide_banner", "-i", clip, "-vf", f"select='gt(scene,{a.scene})',showinfo", "-f", "null", "-"],
                         text=True, capture_output=True).stderr
    cuts, last = [], -1e9
    for m in re.finditer(r"pts_time:([0-9.]+)", log):
        ms = round(float(m.group(1)) * 1000)
        if ms - last > 300:  # merge double-detections
            cuts.append(ms)
        last = ms
    default_y = round(h * 0.75)
    bounds = [0] + cuts + [round(dur * 1000)]
    zones = [{"from": bounds[k], "to": bounds[k + 1], "y": default_y, "note": "CHECK FRAMES, then set y"} for k in range(len(bounds) - 1)]
    layout = {"fps": fps, "width": w, "height": h, "durationInFrames": int(dur * fps), "cuts": cuts, "zones": zones, "defaultY": default_y}
    json.dump(layout, open(os.path.join(wd, "src", "layout.json"), "w"), indent=1)

    if not os.path.isdir(os.path.join(wd, "node_modules", "remotion")):
        print("npm install")
        run(["npm", "install", "--no-audit", "--no-fund"], cwd=wd)

    print(json.dumps({"workdir": wd, "size": f"{w}x{h}", "fps": fps, "seconds": round(dur, 2), "words": len(tokens), "cuts_ms": cuts}))


if __name__ == "__main__":
    sys.exit(main())
