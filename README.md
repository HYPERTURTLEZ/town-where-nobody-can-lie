# town-where-nobody-can-lie

A 49-second vertical (1080×1920) animated short: "In this town, nobody can lie." Except Milo.

The finished video is [`nobody-can-lie.mp4`](nobody-can-lie.mp4).

## Files

- `voice.py`: the script, character voices (AI-generated with Kokoro) and word timings
- `scene.js`: the 3D town, characters and every shot, built with three.js
- `audio.py`: music, sound effects and captions
- `render.mjs`: renders the frames in headless Chromium
- `build.sh`: runs all of the above

## Rebuild

Needs Python 3, Node.js, ffmpeg, and Playwright with Chromium installed globally.

```
pip install -r requirements.txt
./build.sh
```

The first run downloads a voice model of about 350 MB. The result goes to `out/nobody-can-lie.mp4`.
To change the story, edit the lines in `voice.py`. Shots in `scene.js` and effects in `audio.py` refer to those lines by ID and word number, so update them to match.
