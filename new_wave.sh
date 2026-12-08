#!/bin/bash
# Starts a wave video (WAVE.md): copies the kit formats/wave/ to wave/NNN-slug/.   Usage: ./new_wave.sh 002-grid-bot
set -e; cd "$(dirname "$0")"; D=wave/$1; [ -e "$D" ] && { echo "$D exists"; exit 1; }
mkdir -p wave; cp -a formats/wave "$D"; rm -f "$D/WAVE.md"; echo "made $D: edit script.py first, then web/index.html (WAVE.md, \"Making one\")"
