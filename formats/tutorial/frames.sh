#!/bin/bash
# Check frames before the full render:  ./frames.sh 0,3,9.5,...   -> frames_HHMMSS/k_*.jpg and sheet*.jpg (look at the sheets, and at
# any frame full size when its text is small). With no times it takes one frame in the middle of every beat and one at each scene start.
set -e; cd "$(dirname "$0")"; D=frames_$(date +%H%M%S); mkdir -p "$D"
TIMES=${1:-$(python3 -c "
import json; T=json.load(open('audio/timing.json')); ts={0.0}
for d in T['scenes']:
    ts.add(round(d['t0']+0.45,2))
    for s,e in d['bt']: ts.add(round((s+e)/2,2)); ts.add(round(e-0.05,2))
ts.add(round(T['duration']+1.0,2)); print(','.join(str(x) for x in sorted(ts)))")}
VW=1920 VH=1080 ROOT=web node ../../template/render.mjs keys "$TIMES" "$D" | tail -1
python3 -I - "$D" <<'PY'
import sys, glob
from PIL import Image, ImageDraw
d = sys.argv[1]; fs = sorted(glob.glob(d + '/k_*.jpg')); per = 9
for k in range(0, len(fs), per):
    sub = fs[k:k + per]; sheet = Image.new("RGB", (3 * 646, ((len(sub) + 2) // 3) * 388), (30, 30, 30)); dr = ImageDraw.Draw(sheet)
    for i, f in enumerate(sub):
        x, y = (i % 3) * 646, (i // 3) * 388; sheet.paste(Image.open(f).resize((640, 360)), (x + 3, y + 24)); dr.text((x + 8, y + 6), f.split('k_')[1][:-4] + ' s', fill=(255, 255, 255))
    sheet.save(f"{d}/sheet{k // per}.jpg", quality=88); print(f"{d}/sheet{k // per}.jpg")
PY
