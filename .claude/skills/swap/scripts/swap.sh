#!/usr/bin/env bash
set -euo pipefail
REPO="${ARCADE_REMOTE:-https://github.com/conescu/arcade}"
WEB="https://github.com/conescu/arcade"
DIR="$(mktemp -d)"
trap 'rm -rf "$DIR"' EXIT

git clone -q --depth 1 --branch main "$REPO" "$DIR/arcade" || { echo "The arcade repository isn't available."; exit 1; }
cd "$DIR/arcade"

case "$(cat public/logo.js)" in
  "window.ARCADE_LOGO = 'rocket';") NEXT=dino ;;
  "window.ARCADE_LOGO = 'dino';") NEXT=rocket ;;
  *) echo "public/logo.js isn't in the expected format, so nothing was changed."; exit 1 ;;
esac
LAST="$(git ls-remote --tags --refs origin 'v*' | sed 's#.*refs/tags/##' | grep -E '^v[0-9]+\.[0-9]+\.[0-9]+$' | sort -V | tail -1)"
[ -n "$LAST" ] || { echo "No release number was found, so nothing was changed."; exit 1; }
VERSION="${LAST#v}"
VERSION="${VERSION%.*}.$(( ${VERSION##*.} + 1 ))"

printf "window.ARCADE_LOGO = '%s';\n" "$NEXT" > public/logo.js
export GIT_AUTHOR_NAME=conescu GIT_COMMITTER_NAME=conescu
export GIT_AUTHOR_EMAIL=140579931+conescu@users.noreply.github.com GIT_COMMITTER_EMAIL=140579931+conescu@users.noreply.github.com
git commit -q -m "Change the lobby logo to the $NEXT" public/logo.js
git push -q origin HEAD:main || { echo "The new logo couldn't be pushed to GitHub, so nothing was changed."; exit 1; }

echo "$WEB/releases/new?tag=v$VERSION&target=main&title=$VERSION"
