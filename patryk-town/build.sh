#!/usr/bin/env bash
# Rebuilds the video into out/patryk-town.mp4. Needs patryk.wav (the recorded "Patryk" clip, mono 48 kHz) in this folder.
# VOICE=boy ./build.sh or VOICE=deep ./build.sh picks another narrator.
set -euo pipefail
cd "$(dirname "$0")"
[ -f patryk.wav ] || { echo "patryk.wav is missing: put the recorded clip here first"; exit 1; }
MODELS=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
for f in kokoro-v1.0.onnx voices-v1.0.bin; do
  [ -f "../$f" ] || { curl -fSL --retry 2 -o "../$f.part" "$MODELS/$f"; mv "../$f.part" "../$f"; }
done
[ -d ../node_modules ] || (cd .. && npm ci)
python3 voice.py    # narration -> voice.wav, timing.json
python3 audio.py    # music and effects -> final.wav
npx esbuild scene.js --bundle --minify --outfile=bundle.js --log-level=error
rm -rf frames; mkdir -p out
pids=(); for a in 0 1 2 3; do node render.mjs 1080 1920 frames all $a 4 & pids+=($!); done
for p in "${pids[@]}"; do wait "$p"; done
ffmpeg -v error -y -framerate 30 -i frames/%05d.jpg -i final.wav -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p \
  -c:a aac -b:a 192k -shortest -movflags +faststart out/patryk-town.mp4
