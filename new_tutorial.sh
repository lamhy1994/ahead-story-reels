#!/bin/bash
# Starts a tutorial video (formats/tutorial/TUTORIAL.md): copies the kit to tutorials/NNN-slug/.   Usage: ./new_tutorial.sh 002-futures-first-trade
set -e; cd "$(dirname "$0")"; D=tutorials/$1; [ -e "$D" ] && { echo "$D exists"; exit 1; }
mkdir -p tutorials; cp -a formats/tutorial "$D"; rm -f "$D/TUTORIAL.md" "$D/pages.json" "$D/web/data.js"; rm -rf "$D/web/pics" "$D/audio" "$D/render" "$D/out" "$D/upload" "$D/__pycache__" "$D"/frames_*; mkdir -p "$D/web/pics"
echo "made $D: pull the site pages first (python3 pull_page.py <page> ...), then write script.py (TUTORIAL.md, \"Making one\")"
