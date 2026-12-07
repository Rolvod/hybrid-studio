#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
node -e 'const [a,b]=process.versions.node.split(".").map(Number);if(a<22||(a===22&&b<12))throw Error("Node >=22.12 required")'
if [[ $(uname -m) != x86_64 ]]; then echo 'This installer supports Linux x86_64 only'; exit 1; fi
for cmd in curl unzip sha256sum; do command -v "$cmd" >/dev/null || { echo "Missing $cmd"; exit 1; }; done
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm install
version=$(node -p 'require("./node_modules/electron/package.json").version')
archive="electron-v${version}-linux-x64.zip"
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
base="https://github.com/electron/electron/releases/download/v${version}"
curl -fL "$base/$archive" -o "$tmp/$archive"
curl -fL "$base/SHASUMS256.txt" -o "$tmp/SHASUMS256.txt"
(
  cd "$tmp"
  awk -v file="$archive" '
    { sub(/\r$/, "") }
    $2 == file || $2 == "*" file { print; matches++ }
    END { if (matches != 1) { print "Expected one checksum for " file > "/dev/stderr"; exit 1 } }
  ' SHASUMS256.txt | sha256sum --strict -c -
)
mkdir -p "$tmp/dist"
unzip -q "$tmp/$archive" -d "$tmp/dist"
"$tmp/dist/electron" --version
rm -rf node_modules/electron/dist
mv "$tmp/dist" node_modules/electron/dist
printf electron > node_modules/electron/path.txt
npm audit || true
