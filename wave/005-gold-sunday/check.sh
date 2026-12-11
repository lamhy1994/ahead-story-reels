#!/bin/bash
# After ./render.sh NAME:  ./check.sh NAME   -> the listening check on the final mix and the numeric video checks
cd "$(dirname "$0")"; NAME=$1
NF=$(python3 -c "import json,math; print(math.ceil((json.load(open('audio/timing.json'))['duration']+1.25)*30))")
ffmpeg -loglevel error -y -i out/$NAME.mp4 -vn -ac 1 -ar 48000 /tmp/$NAME.wav
~/.venvs/tts/bin/python ../../template/hearcheck.py /tmp/$NAME.wav audio/timing.json 2>&1 | grep "not heard"
python3 ../../template/qa.py out/$NAME.mp4 $NF 2>&1 | tail -8
