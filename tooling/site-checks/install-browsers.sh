#!/usr/bin/env bash
# Playwright 1.65.0 Linux x64 release archives from its published browser registry.
set -euo pipefail
: "${PLAYWRIGHT_BROWSERS_PATH:?supply a new empty test browser directory}"
test "$(uname -m)" = x86_64
mkdir -p "$PLAYWRIGHT_BROWSERS_PATH"
test -z "$(ls -A "$PLAYWRIGHT_BROWSERS_PATH")"
. /etc/os-release
case "$ID:$VERSION_ID" in
  ubuntu:24.04)
    suffix=ubuntu-24.04
    firefox_digest=189ce3e09c61776010ab8a7cbffaa016b8b1914d3c9b50cb5ab6d0c5db4c368f
    webkit_digest=4375ca56620d92f4bc8710b6f0cddc8afd2f50c4cca616a50355d63d715c7803 ;;
  debian:13)
    suffix=debian-13
    firefox_digest=9d55253a66d141afceb1459221d915d06ff923eb0df2309274dfac87939fabc1
    webkit_digest=632d78dbf3d42a0575df4b8e2100cb0694c7089a204c6518d72f16fbe8a94d8c ;;
  *) exit 1 ;;
esac
temp=$(mktemp -d)
trap 'rm -rf "$temp"' EXIT
pnpm exec playwright install --dry-run --only-shell chromium firefox webkit > "$temp/registry"
fetch() {
  local dest=$1 path=$2 digest=$3
  local url="https://cdn.playwright.dev/$path"
  grep -Fqx "  Download url:        $url" "$temp/registry"
  grep -Fqx "  Install location:    $PLAYWRIGHT_BROWSERS_PATH/$dest" "$temp/registry"
  curl --fail --silent --show-error --location --proto '=https' --proto-redir '=https' \
    --retry 2 --max-time 120 "$url" -o "$temp/archive.zip"
  echo "$digest  $temp/archive.zip" | sha256sum --check
  unzip -q "$temp/archive.zip" -d "$PLAYWRIGHT_BROWSERS_PATH/$dest"
  echo "Verified $dest $digest $url"
}
fetch chromium_headless_shell-1254 builds/cft/158.0.8127.18/linux64/chrome-headless-shell-linux64.zip \
  18352d22cb0cdf520cbff2ad8c41391f0e02a72886cb53b0fde4bdfc4bd075d6
fetch firefox-1572 "dbazure/download/playwright/builds/firefox/1572/firefox-$suffix.zip" "$firefox_digest"
fetch webkit-2388 "dbazure/download/playwright/builds/webkit/2388/webkit-$suffix.zip" "$webkit_digest"
