#!/usr/bin/env bash

# ==============================================================================
# 1. CONFIGURATION
# ==============================================================================
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
readonly ROOT
readonly OUT="${SITE_OUT:-$ROOT/dist}"
readonly STAGE="${OUT}.next"
readonly GENERATED="$ROOT/static/generated/diagrams"

# ==============================================================================
# 2. BUILD
# ==============================================================================
build_diagrams() {
  local src rel dest
  rm -rf "$GENERATED"
  while IFS= read -r -d '' src; do
    rel="${src#"$ROOT/diagrams/"}"
    dest="$GENERATED/${rel%.d2}.svg"
    mkdir -p "$(dirname "$dest")"
    d2 --no-xml-tag "$src" "$dest" >/dev/null
  done < <(find "$ROOT/diagrams" -mindepth 2 -name '*.d2' -print0)
}

build_site() {
  rm -rf "$STAGE"
  zola --root "$ROOT" build --output-dir "$STAGE"
  chmod -R a+rX "$STAGE"
}

swap_output() {
  if [[ -d "$OUT" ]]; then
    mv --exchange -T "$STAGE" "$OUT"
    rm -rf "$STAGE"
  else
    mkdir -p "$(dirname "$OUT")"
    mv "$STAGE" "$OUT"
  fi
}

# ==============================================================================
# 3. MAIN
# ==============================================================================
main() {
  build_diagrams
  if [[ "${1:-}" == "diagrams" ]]; then
    return 0
  fi
  build_site
  swap_output
}

main "$@"
