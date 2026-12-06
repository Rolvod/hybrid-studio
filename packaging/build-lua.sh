#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
curl --retry 3 -fsSL https://www.lua.org/ftp/lua-5.4.8.tar.gz -o "$work/lua.tgz"
(cd "$work" && echo '4f18ddae154e793e46eeab727c59ef1c0c0c2b744e7b94219710d76f530629ae  lua.tgz' | sha256sum -c - && tar xzf lua.tgz)
src="$work/lua-5.4.8/src"
out="$PWD/out/runtime"
mkdir -p "$out"
sources=()
for f in "$src"/*.c; do
  [[ ${f##*/} == luac.c ]] || sources+=("$f")
done
case "$(uname -s)" in
  Linux) exe="$out/lua"; flags=(-DLUA_USE_POSIX -DLUA_USE_DLOPEN -Wl,-E -ldl -lm) ;;
  MINGW*|MSYS*) exe="$out/lua.exe"; flags=(-static-libgcc) ;;
  *) echo 'Unsupported build platform' >&2; exit 1 ;;
esac
"${CC:-gcc}" -O2 -o "$exe" "${sources[@]}" "${flags[@]}"
sed -n '/Copyright (C).*Lua.org, PUC-Rio/,$p' "$src/lua.h" | tail -n 28 > "$out/Lua-LICENSE.txt"
grep -q 'Permission is hereby granted' "$out/Lua-LICENSE.txt"
"$exe" -e 'assert(_VERSION=="Lua 5.4"); print(_VERSION)'
