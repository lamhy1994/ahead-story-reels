#!/bin/bash
# The thumbnail (THUMB in script.py): out/thumb.jpg, 1280x720.   Usage: ./thumb.sh
set -e; cd "$(dirname "$0")"; mkdir -p out; D=$(mktemp -d)
VW=1920 VH=1080 QS=thumb=1 Q=95 ROOT=web node ../../template/render.mjs keys 0 "$D" | tail -1
python3 -I -c "
import sys, glob, os
from PIL import Image
im = Image.open(glob.glob(sys.argv[1] + '/k_*.jpg')[0]).resize((1280, 720), Image.LANCZOS); im.save('out/thumb.jpg', quality=90)
print('out/thumb.jpg', os.path.getsize('out/thumb.jpg'), 'bytes (YouTube takes up to 2 MB)')" "$D"
