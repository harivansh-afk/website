# website

Static site for `https://hari.cafe`, built with `zola`

## Commands

1. Run `./build.sh diagrams` to compile `diagrams/<slug>/*.d2` into `static/generated/diagrams/`.
2. Run `zola serve` for local preview with live reload.
3. Run `./build.sh` to build into `dist/` via atomic swap.
4. Run `./ci/check.sh` and expect exit 0 before pushing.

## Layout

- `zola.toml` configures Giallo dual-theme highlighting (`themes/cozybox-dark.json`, `themes/cozybox-light.json`) and `grammars/baml.tmLanguage.json`.
- `data/` holds `home.toml`, `software.toml`, and `writing.toml` (external posts), read by templates with `load_data()`.
- `content/` holds Markdown pages and co-located images or source files.
- `diagrams/` holds D2 sources importing `diagrams/theme.d2`.
- `templates/` holds Tera layouts extending `templates/base.html`, and `components.html` for the components posts use.
- `static/css/` holds `tokens.css`, `site.css`, `writing.css`, and `software.css`.
- `static/js/site.js` holds all client enhancements.
- `.forgejo/workflows/ci.yml` runs `./ci/check.sh` on PRs and deploys `main` to `/srv/hari.cafe/dist`.
