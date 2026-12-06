# Website

Static site for `hari.cafe` built with `zola`, plain CSS, `static/js/site.js`, and `d2`. No Node, npm, bundler, or frontend framework.

## Rules

- Put human-written D2 diagrams in `diagrams/<slug>/*.d2` importing `../theme.d2`. Never write generated `.svg` files into `content/`.
- Keep view seeds in `data/writing.toml` and article frontmatter (`extra.seed`), never in `~/Git/nix`.
- Never edit `dist/` or `static/generated/` by hand.
- Keep zero code comments in CSS, JS, HTML, and TOML. Shell scripts keep shebangs and `# ===` numbered section headers.
- Run `./ci/check.sh` and expect exit 0 before finishing any change.

## Layout

- `zola.toml`: site URL, Giallo class-mode dual themes (`themes/cozybox-*.json`), `grammars/baml.tmLanguage.json`.
- `data/`: `home.toml`, `software.toml`, `writing.toml`.
- `content/`: Markdown pages and co-located assets.
- `templates/`: `base.html`, `index.html`, `writing.html`, `article.html`, `software.html`, `counter.html`, `404.html`.
- `static/css/`: `tokens.css`, `site.css`, `writing.css`, `software.css`.
- `static/js/site.js`: hit beacon, signature reveal, letter swell, view counts, lightbox zoom, software hover clips, article TOC scrollspy and copy.
- Serving and hit counting live in `~/Git/nix/hosts/spark/services/website.nix`. Merges to `main` deploy to `/srv/hari.cafe/dist` via `.forgejo/workflows/ci.yml`.
