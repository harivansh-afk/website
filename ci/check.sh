#!/usr/bin/env bash

# ==============================================================================
# 1. CONFIGURATION
# ==============================================================================
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
readonly ROOT
readonly STAGE="$ROOT/.build"
readonly MAX_HOME_GZ=14336
readonly MAX_JS_GZ=4096

# ==============================================================================
# 2. CHECKS
# ==============================================================================
check_build() {
  "$ROOT/build.sh" diagrams
  rm -rf "$STAGE"
  zola --root "$ROOT" build --base-url http://127.0.0.1:4173 --output-dir "$STAGE"
  zola --root "$ROOT" check --skip-external-links
}

check_shell() {
  shellcheck -x "$ROOT/build.sh" "$ROOT/ci/check.sh"
  shfmt -d -i 2 -ci "$ROOT/build.sh" "$ROOT/ci/check.sh"
}

check_css_and_js() {
  node --check "$ROOT/static/site.js"

  if rg -n '!important|transition:\s*all' "$ROOT/static/style.css"; then
    echo "banned CSS rule found (!important or transition: all)" >&2
    exit 1
  fi

  if rg -n '^[[:space:]]*#[a-zA-Z]' "$ROOT/static/style.css"; then
    echo "ID selector found in CSS" >&2
    exit 1
  fi

  if rg -n '/\*|^[[:space:]]*//' "$ROOT/static/style.css" "$ROOT/static/site.js"; then
    echo "code comment found in CSS or JS" >&2
    exit 1
  fi
}

check_html() {
  local file
  while IFS= read -r -d '' file; do
    if rg -q '<[^>]+ style=' "$file"; then
      echo "inline style attribute in $file" >&2
      exit 1
    fi

    if rg -q '<[^>]+ on[a-z]+=' "$file"; then
      echo "inline event handler in $file" >&2
      exit 1
    fi

    local h1_count main_count
    h1_count=$(rg -o '<h1(\s|>)' "$file" | wc -l)
    main_count=$(rg -o '<main(\s|>)' "$file" | wc -l)
    if [[ "$h1_count" -ne 1 || "$main_count" -ne 1 ]]; then
      echo "$file must have exactly one <h1> ($h1_count) and one <main> ($main_count)" >&2
      exit 1
    fi

    local img
    while IFS= read -r img; do
      if [[ "$img" != *'alt='* || "$img" != *'width='* || "$img" != *'height='* ]]; then
        echo "img missing alt/width/height in $file: $img" >&2
        exit 1
      fi
    done < <(rg -o '<img [^>]+>' "$file" || true)
  done < <(find "$STAGE" -name '*.html' -print0)
}

check_budgets() {
  local home_gz js_gz
  if rg -l '<link rel="stylesheet"' "$STAGE" --glob '*.html'; then
    echo "stylesheet link found; CSS must be inlined" >&2
    exit 1
  fi

  home_gz=$(gzip -9 -c "$STAGE/index.html" | wc -c)
  js_gz=$(gzip -9 -c "$STAGE/site.js" | wc -c)

  printf 'budget: / (inline css) = %d B gz (max %d B)\n' "$home_gz" "$MAX_HOME_GZ"
  printf 'budget: site.js      = %d B gz (max %d B)\n' "$js_gz" "$MAX_JS_GZ"

  if ((home_gz > MAX_HOME_GZ)); then
    echo "home page exceeds 1-RTT budget ($home_gz > $MAX_HOME_GZ)" >&2
    exit 1
  fi

  if ((js_gz > MAX_JS_GZ)); then
    echo "site.js exceeds budget ($js_gz > $MAX_JS_GZ)" >&2
    exit 1
  fi
}

# ==============================================================================
# 3. MAIN
# ==============================================================================
main() {
  trap 'rm -rf "$STAGE"' EXIT
  check_shell
  check_css_and_js
  check_build
  check_html
  check_budgets
}

main "$@"
