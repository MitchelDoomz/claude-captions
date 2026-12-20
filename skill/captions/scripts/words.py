#!/usr/bin/env python3
"""Print word indices + timings with layout cuts marked. Use it to author src/pages.ts and check sync.
usage: words.py <workdir>"""
import json, os, sys

wd = sys.argv[1]
toks = json.load(open(os.path.join(wd, "src", "tokens.json")))
lay = json.load(open(os.path.join(wd, "src", "layout.json")))
cuts = list(lay["cuts"])
for i, t in enumerate(toks):
    while cuts and t["startMs"] >= cuts[0]:
        print(f"---- CUT @ {cuts.pop(0)} ms ----")
    print(f"{i:4d}  {t['startMs']:7d}-{t['endMs']:<7d} {t['text']}")
