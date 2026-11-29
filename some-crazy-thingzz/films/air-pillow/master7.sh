#!/bin/sh
# Fallback master when core/render/mux.sh refuses an ffmpeg older than 7. Two-pass loudnorm to −14 LUFS, then a transparent peak limiter (at loudnorm's 192 kHz, i.e. oversampled) and a 16 kHz low-pass (the saturated hits' top end made AAC overshoot by ~2.5 dB) so the
# true peak stays under −1.5 dBTP even where the loudest hits sit near full scale; AAC 192k, picture copied.
# sh master7.sh video.mp4 mix.wav out.mp4
set -e
J=$(ffmpeg -hide_banner -i "$2" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/{/,/}/p')
v() { echo "$J" | grep "\"$1\"" | grep -o '[-0-9.]*' | tail -1; }
ffmpeg -loglevel error -y -i "$1" -i "$2" -map 0:v -map 1:a -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(v input_i):measured_TP=$(v input_tp):measured_LRA=$(v input_lra):measured_thresh=$(v input_thresh):offset=$(v target_offset):linear=true,alimiter=limit=0.75:attack=1:release=60:level=false,aresample=48000,lowpass=f=16000" \
  -c:a aac -b:a 192k -shortest -movflags +faststart "$3"
ffmpeg -hide_banner -i "$3" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):"
