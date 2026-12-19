# Website

Static site for `hari.cafe` built with `zola`, plain CSS (`static/style.css`), `static/site.js`, and `d2`.

## Rules

- Put D2 diagrams in `diagrams/<slug>/*.d2` importing `../theme.d2`. Never write generated `.svg` files into `content/`.
- Never store view counts in this repo. Baseline counts live in `~/Git/nix/hosts/spark/services/website/baseline.json`.
- Use the components in `templates/components.html` for tabbed code, glossary terms, photos, and D2 diagrams in posts.
- Never edit `dist/` or `static/generated/` by hand.
- No code comments in CSS, JS, HTML, or TOML. Shell scripts keep shebangs and `# ===` section headers.
- Run `./ci/check.sh` and expect exit 0 before finishing.

## Layout

- `zola.toml`: site URL and Giallo highlighting (`syntax/`).
- `content/`: Markdown pages, frontmatter, and co-located assets.
- `data/`: `home.toml`.
- `templates/`: `base.html`, `components.html`, `signature.html`, `index.html`, `writing.html`, `article.html`, `counter.html`, `404.html`.
- `static/`: `style.css` (inlined into every page), `site.js`, `fonts/`, `papers/`. `og.png` is the link preview. The favicon uses `/avatar.png`, served from the public PDS profile by `worker.js`.
- Cloudflare serves `dist/` through the `hari-cafe` Worker (`wrangler.toml`). Hit counting lives in `~/Git/nix/hosts/spark/services/website/`.
