#!/bin/sh
# Rebuild "The Green Rush" (what does the square on toothpaste mean?) from this folder: sh build.sh
# LIB = the Lemo-Opuscar library (core tools, three.js, sample libraries); OUT = where everything is written (nothing is written into this folder).
# Without a GPU (cloud Linux), run with LEMO_ANGLE=swiftshader. The picture is rendered in resumable 1 s chunks (some-crazy-thingzz/tools/render_chunks.mjs).
# Q=fast gives the review draft (about 4 s a frame per worker); the master uses Q=ssaa=1.5.
set -e
LIB=${LIB:-/home/user/lemo-opuscar}
D="$(cd "$(dirname "$0")" && pwd)"
OUT=${OUT:-$HOME/green-rush-build}; mkdir -p "$OUT"; OUT="$(cd "$OUT" && pwd)"
export LIB OUT
PY="$LIB/.venv/bin/python"; SZ=1080x1920; Q=${Q:-ssaa=1.5}
cd "$LIB"
echo "== 0. voices (Kokoro, offline), a tail trim on one line, a speech-to-text check of every line, the reaction sounds"
$PY core/tts/tts.py "$D/lines.json" "$OUT/voices"
$PY "$D/trim_voices.py" "$OUT/voices"
$PY core/tts/asr_check.py "$D/lines.json" "$OUT/voices" --lang en
$PY core/tts/tts.py "$D/extras.json" "$OUT/extras"
# story.json (caption groups, C7 reading times) and voices.json (lip-sync envelopes) in this folder were made from these voices by timing.py;
# after changing lines.json, run:  $PY "$D/timing.py" "$OUT/voices"   (it rewrites those two files)
echo "== 1. sound events from the page"
node core/render/events.mjs "$D" --size $SZ --q fast --out "$OUT/events.json"
echo "== 2. score (sampled comedy band) and mix (voices, foley, room beds)"
$PY "$D/music/score.py"
$PY "$D/mix.py"
echo "== 3. subtitles file (the captions are also burned in)"
$PY "$D/subs.py"
echo "== 4. picture: all frames at 24 fps, in chunks"
node "$LIB/some-crazy-thingzz/tools/render_chunks.mjs" "$D" --fps 24 --workers ${WORKERS:-3} --size $SZ --q "$Q" --out "$OUT/video24.mp4"
echo "== 5. mux and master (−14 LUFS)"
sh core/render/mux.sh "$OUT/video24.mp4" "$OUT/mix.wav" "$OUT/green-rush.mp4" 24 0 || sh "$D/master6.sh" "$OUT/video24.mp4" "$OUT/mix.wav" "$OUT/green-rush.mp4"
echo "== 6. cover (no captions; the headline and a MYTH? stamp)"
node core/render/still.mjs "$D" 0.4 --size $SZ --q "ssaa=2&nocap&thumb" --prefix cover_ --out "$OUT"
echo "done: $OUT/green-rush.mp4"
