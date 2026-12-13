#!/bin/bash
# Check frames before the full render:  ./frames.sh 0,0.6,1.1,2.5,3.0,...   -> frames/k_*.jpg and frames/sheet*.jpg (look at the sheets)
set -e; cd "$(dirname "$0")"; D=frames_$(date +%H%M%S); mkdir -p "$D"
ROOT=web node ../../template/render.mjs keys "$1" "$D" | tail -1
python3 -I - "$D" <<'EOF'
import sys, glob
from PIL import Image, ImageDraw
d = sys.argv[1]; fs = sorted(glob.glob(d + '/k_*.jpg')); per = 7
for k in range(0, len(fs), per):
    sub = fs[k:k + per]; ims = [Image.open(f).resize((270, 480)) for f in sub]
    sheet = Image.new("RGB", (276 * len(ims), 504), (30, 30, 30)); dr = ImageDraw.Draw(sheet)
    for i, im in enumerate(ims): sheet.paste(im, (i * 276, 24)); dr.text((i * 276 + 5, 5), sub[i].split('k_')[1][:-4] + ' s', fill=(255, 255, 255))
    sheet.save(f"{d}/sheet{k // per}.jpg", quality=86); print(f"{d}/sheet{k // per}.jpg")
EOF
