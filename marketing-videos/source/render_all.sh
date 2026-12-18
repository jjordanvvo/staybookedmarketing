#!/bin/bash
# usage: go2.sh W H tag   (2 parallel workers at 2x, resumable: finished frames are kept)
cd "$(dirname "$0")"
O=..; D=frames_$3; N=600
SS=2 node render.js $1 $2 frames:$D:0:300 > log_$3_a.txt 2>&1 &
SS=2 node render.js $1 $2 frames:$D:300:$N > log_$3_b.txt 2>&1 &
wait
[ $(ls $D/*.jpg | wc -l) -ge $N ] || { echo "missing frames"; exit 1; }
ffmpeg -v error -y -framerate 30 -i $D/%05d.jpg -i soundtrack.wav -map 0:v -map 1:a \
  -vf "scale=$1:$2:flags=lanczos,noise=alls=2:allf=t" -c:v libx264 -preset slow -crf 15 -maxrate 30M -bufsize 60M -profile:v high -pix_fmt yuv420p \
  -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart $O/staybooked-ad-$3.mp4 && echo DONE $3
