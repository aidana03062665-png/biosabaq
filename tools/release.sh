#!/usr/bin/env bash
# Қосымша файлын «latest» релизіне қауіпсіз ауыстыру: алдымен жаңасы бөлек атпен жүктеледі,
# сосын ғана ескісі өшіріліп, жаңасының аты ауысады. Сілтеме бірнеше минутқа 404 болып қалмайды.
# Қолдану: GH_TOKEN=… bash tools/release.sh файл [файл…]
set -euo pipefail
R="repos/$GITHUB_REPOSITORY"; export GH_REPO="$GITHUB_REPOSITORY"
gh release view latest >/dev/null 2>&1 || gh release create latest --title "БиоСабақ — соңғы нұсқа" --notes "Android, Windows және Mac қосымшалары. Жүктеп алып, орнатыңыз."
id(){ gh api "$R/releases/tags/latest" --jq ".assets[]|select(.name==\"$1\")|.id"; }
for f in "$@"; do
  n=$(basename "$f"); t="new-$n"; d=$(mktemp -d); cp "$f" "$d/$t"
  gh release upload latest "$d/$t" --clobber
  new=$(id "$t"); old=$(id "$n")
  [ -n "$new" ]
  if [ -n "$old" ]; then gh api -X DELETE "$R/releases/assets/$old"; fi
  for k in 1 2 3 4 5; do gh api -X PATCH "$R/releases/assets/$new" -f name="$n" --jq .name && break; [ "$k" = 5 ] && exit 1; sleep 2; done
done
