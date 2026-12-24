#!/usr/bin/env bash
# Rebuilds the video from scratch into out/nobody-can-lie.mp4
set -euo pipefail
cd "$(dirname "$0")"
MODELS=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
for f in kokoro-v1.0.onnx voices-v1.0.bin; do
  [ -f "$f" ] || { curl -fSL --retry 2 -o "$f.part" "$MODELS/$f"; mv "$f.part" "$f"; }
done
[ -d node_modules ] || npm ci
mkdir -p fonts out
find node_modules/@expo-google-fonts/fredoka -name 'Fredoka_700Bold.ttf' -exec cp {} fonts/ \;
python3 voice.py    # narration -> voice.wav, timing.json
python3 audio.py    # music, effects, captions -> final.wav, cap.ass
npx esbuild scene.js --bundle --minify --outfile=bundle.js --log-level=error
rm -rf frames
pids=(); for a in 0 1 2 3; do node render.mjs 1080 1920 frames all $a 4 & pids+=($!); done
for p in "${pids[@]}"; do wait "$p"; done
ffmpeg -v error -y -framerate 24 -i frames/%05d.jpg -i final.wav -vf "ass=cap.ass:fontsdir=fonts" \
  -c:v libx264 -preset fast -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart out/nobody-can-lie.mp4
