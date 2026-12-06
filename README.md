# website

Static site for `https://hari.cafe`, built with `zola` and `d2`.

## Commands

1. `./build.sh diagrams` compiles `diagrams/<slug>/*.d2` into `static/generated/diagrams/`.
2. `zola serve` runs local preview with live reload.
3. `./build.sh` builds into `dist/`.
4. `./ci/check.sh` runs all checks.

## Layout

- `zola.toml`: site URL and Giallo syntax highlighting config.
- `syntax/`: BAML TextMate grammar and Cozybox light/dark highlighting themes.
- `content/`: Markdown pages, frontmatter, and co-located assets.
- `data/`: `home.toml` and `software.toml`.
- `diagrams/`: D2 sources importing `diagrams/theme.d2`.
- `templates/`: Tera layouts extending `base.html`, plus `components.html` and `signature.html`.
- `static/`: `style.css`, `site.js`, `fonts/`, `software/` (posters and clips), `papers/`, `writing/`, `icon.svg`, `og.png`.
- `.forgejo/workflows/ci.yml`: checks PRs and deploys `main` to `/srv/hari.cafe/dist`.
