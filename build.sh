#!/usr/bin/env sh
set -eu
cd "$(dirname "$0")"

stamp=$(
  { git ls-files -coz --exclude-standard; [ -f node_modules/.package-lock.json ] && printf 'node_modules/.package-lock.json\0'; } \
    | xargs -0 sha256sum | sha256sum | cut -d' ' -f1
)
if [ "${FORCE:-}" != 1 ] && [ -d dist ] && [ "$(cat .build-stamp 2>/dev/null)" = "$stamp" ]; then
  echo "no changes since the last build, refreshing view counts only"
  node tools/views.mjs || echo "views generation failed" >&2
  exit 0
fi

rm -rf .build
SITE_OUT=.build npm run build

if [ -d dist ]; then
  if [ -d dist/_app/immutable ]; then
    cp -rn --preserve=timestamps dist/_app/immutable/. .build/_app/immutable/
    find .build/_app/immutable -type f -mtime +14 -delete
  fi
  [ -f dist/views.json ] && cp dist/views.json .build/
fi

chmod -R a+rX .build

if [ -d dist ]; then
  mv --exchange -T .build dist
  rm -rf .build
else
  mv .build dist
fi
echo "$stamp" > .build-stamp

node tools/views.mjs || echo "views generation failed, shipping without counts" >&2
