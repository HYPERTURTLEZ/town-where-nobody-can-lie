# Patryk Town

A 39-second vertical (1080×1920) cartoon: a boy mayor builds a whole town out of cabbages to impress his rabbit, who ignores all of it.

The finished video is [`patryk-town.mp4`](patryk-town.mp4).

- `voice.py`: the script. `{P}` marks each place where the recorded "Patryk" clip plays instead of the AI voice (Kokoro)
- `scene.js`: the 3D town, characters, shots, captions and counters
- `audio.py`: music and sound effects
- `build.sh`: rebuilds everything into `out/patryk-town.mp4`

The recorded clip itself is not in the repository. To rebuild, save it here as `patryk.wav` (mono, 48 kHz, trimmed to the word).
