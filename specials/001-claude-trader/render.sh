#!/bin/bash
# Films web/index.html with the episode renderer (two workers, 240-frame segments), joins the segments and adds audio/final_mix.wav.
# Usage: ./render.sh <name>      (run tts_wave.py, vo_proc.sh, cues.mjs, audio_wave.py and master.sh first: README.md)
set -e; cd "$(dirname "$0")"; NAME=${1:-claude-trader}; TPL=../../template
NF=$(python3 -c "import json,math; print(math.ceil((json.load(open('audio/timing.json'))['duration']+1.25)*30))")
NS=$(( (NF + 239) / 240 )); mkdir -p render out
worker() { for seg in "$@"; do f0=$((seg*240)); f1=$((f0+240)); [ $f1 -gt $NF ] && f1=$NF; out=$(printf "render/seg_%02d.mp4" $seg); ROOT=web node $TPL/render.mjs seg $f0 $f1 $out 2>&1 | grep -E "SEG_|PAGEERROR" || true; done; }
EV=""; OD=""; for ((i=0;i<NS;i++)); do if ((i%2==0)); then EV="$EV $i"; else OD="$OD $i"; fi; done
worker $EV & worker $OD & wait
: > render/list.txt; for ((i=0;i<NS;i++)); do f=$(printf "seg_%02d.mp4" $i); [ -f render/$f ] || { echo "missing render/$f"; exit 1; }; echo "file '$f'" >> render/list.txt; done
ffmpeg -hide_banner -loglevel error -y -f concat -safe 0 -i render/list.txt -c copy -movflags +faststart render/video_only.mp4
ffmpeg -hide_banner -loglevel error -y -i render/video_only.mp4 -i audio/final_mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 48000 -movflags +faststart out/$NAME.tmp.mp4
mv out/$NAME.tmp.mp4 out/$NAME.mp4
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate -of default=nw=1 out/$NAME.mp4
