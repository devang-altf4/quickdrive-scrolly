#!/usr/bin/env bash
set -euo pipefail

site="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
input="$site/../assets/flow-videos"
output="$site/public/film"

for tool in ffmpeg ffprobe; do
  command -v "$tool" >/dev/null || { printf '%s is required\n' "$tool" >&2; exit 1; }
done
for segment in {1..5}; do
  file="$input/scroll-s$segment.mp4"
  [[ -f "$file" ]] || { printf 'Missing %s\n' "$file" >&2; exit 1; }
done

mkdir -p "$site/public"
stage="$(mktemp -d "$site/.film-build.XXXXXXXX")"
case "$stage" in
  "$site"/.film-build.*) ;;
  *) printf 'Invalid staging path: %s\n' "$stage" >&2; exit 1 ;;
esac
trap 'rm -rf -- "$stage"' EXIT
mkdir -p "$stage/film/landscape" "$stage/film/portrait"

step="${FRAME_STEP:-2}"  # keep every Nth frame (24fps source -> 12fps scrub halves the download)
starts=""
filters=""
streams=""
count=0
inputs=()
for segment in {1..5}; do
  file="$input/scroll-s$segment.mp4"
  inputs+=(-i "$file")
  frames="$(ffprobe -v error -select_streams v:0 -count_frames -show_entries stream=nb_read_frames -of default=nw=1:nk=1 "$file")"
  frames="${frames%$'\r'}"
  [[ "$frames" =~ ^[0-9]+$ && "$frames" -gt 1 ]] || { printf 'Cannot count frames in %s\n' "$file" >&2; exit 1; }
  starts+="${starts:+,}$(( (count + step - 1) / step ))"
  index=$((segment - 1))
  skip=0
  if (( segment > 1 )); then skip=1; fi
  filters+="[$index:v]trim=start_frame=$skip,setpts=PTS-STARTPTS,crop=trunc(iw*0.88/2)*2:trunc(ih*0.88/2)*2:0:trunc(ih*0.06/2)*2,scale=1600:900:flags=lanczos,setsar=1[s$index];"
  streams+="[s$index]"
  count=$((count + frames - skip))
done

ffmpeg -hide_banner -loglevel error "${inputs[@]}" \
  -filter_complex "${filters}${streams}concat=n=5:v=1:a=0,select='not(mod(n\,$step))',setpts=N/(12*TB),split[l][p];[p]crop=ih*9/16:ih:exact=1,scale=720:1280,setsar=1[portrait]" \
  -map '[l]' -vsync 0 -c:v libwebp -quality 72 "$stage/film/landscape/f_%04d.webp" \
  -map '[portrait]' -vsync 0 -c:v libwebp -quality 72 "$stage/film/portrait/f_%04d.webp"

count=$(( (count + step - 1) / step ))
for orientation in landscape portrait; do
  frames=("$stage/film/$orientation"/f_*.webp)
  [[ "${#frames[@]}" -eq "$count" ]] || { printf 'Unexpected %s frame count\n' "$orientation" >&2; exit 1; }
done
cp "$stage/film/landscape/f_0001.webp" "$stage/film/poster.webp"
cat > "$stage/film/manifest.json" <<EOF
{
  "landscape": {"count": $count, "w": 1600, "h": 900, "chapterStarts": [$starts]},
  "portrait": {"count": $count, "w": 720, "h": 1280, "chapterStarts": [$starts]},
  "poster": "/film/poster.webp"
}
EOF

if [[ -e "$output" ]]; then mv -- "$output" "$stage/previous"; fi
if ! mv -- "$stage/film" "$output"; then
  if [[ -e "$stage/previous" ]] && ! mv -- "$stage/previous" "$output"; then
    trap - EXIT
    printf 'Previous film preserved at %s\n' "$stage/previous" >&2
  fi
  exit 1
fi
printf 'Exported %s frames per orientation\n' "$count"
