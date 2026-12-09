#!/usr/bin/env bash

# ==============================================================================
# 1. CONFIGURATION
# ==============================================================================
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
readonly ROOT
readonly OUT="$ROOT/dist"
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
  zola --root "$ROOT" build --force --output-dir "$OUT"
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
}

main "$@"
