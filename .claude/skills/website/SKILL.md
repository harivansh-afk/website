---
name: website
description: Build and verify static HTML, CSS, and minimal JS sites with semantic markup, tokens, and layout checks.
---

# Website

Build the site so that correct layout is a property of the code, then prove it with a check that fails. A rule with no check is marked `[review]` and kept short. Run all checks against `zola build --base-url http://127.0.0.1:4173` output. Setup and commands are in `README.md`.

Check names: `[stylelint]` `.stylelintrc.json`, `[html-validate]` `.htmlvalidate.json`, `[pw]` `tests/layout.spec.js` and `tests/behavior.spec.js`, `[axe]` `axe-core` inside `tests/behavior.spec.js`, `[visual]` `tests/visual.spec.js`.

## HTML

- Start every page from one base template with doctype, `lang`, charset, viewport, a unique `<title>`, and a meta description. `[html-validate]` `[axe html-has-lang, document-title]`
- One `<h1>` per page, headings never skip a level, chosen for outline and not for size. `[html-validate]`
- Use landmarks once each: `header`, `nav` with `aria-label`, one `main`, `footer`; add a skip link as the first focusable element. `[html-validate unique-landmark]` `[axe landmark-one-main, region]`
- Use the native element: `button` for actions, `a href` for navigation, `ul` for lists, `figure` for captioned media. No `div` with a click handler. `[html-validate prefer-native-element]`
- Every `img` has `alt` (empty only for decoration), `width`, and `height` set to the intrinsic size. `[html-validate]` `[pw]`
- No inline `style`, no inline event handlers, no ids used for styling. `[html-validate]` `[stylelint selector-max-id]`
- Keep lists you strip with `list-style: none` as `role="list"` so Safari VoiceOver keeps the semantics. `[review]`
- Content must be complete in the HTML. JS may enhance, never supply, text or links. `[pw no-JS test]`

## CSS: structure and cascade

- Declare the layer order once, first: `@layer reset, tokens, base, layout, components, utilities;`. Every rule lives in a layer. `[pw layer test]`
- Layers replace specificity fights. No `!important`, no ids in selectors, specificity at most `0,3,0`, at most 3 compound selectors. `[stylelint]`
- Nest at most 2 levels with native nesting; media and container at-rules do not count. `[stylelint max-nesting-depth]`
- Classes name roles in kebab-case (`card`, `cluster`, `stack`). Compose layout from a few primitives (`stack`, `cluster`, `grid`, `wrapper`) and keep the exceptions in `[data-*]` or one-off classes (CUBE: composition, utility, block, exception). `[stylelint selector-class-pattern]`
- Style the element first (`h1`, `a`, `figure`), classes only where elements are not enough. Inherit instead of repeating. `[review]`
- Use `:has()`, container queries, and `:where()` before reaching for JS or extra wrapper classes. Wrap anything below Baseline widely in `@supports` or a plain fallback rule first. `[review]`
- Start from a small reset: `border-box`, zero margins, `img { display: block; max-inline-size: 100% }`, form controls inherit font, `text-wrap: balance` on headings and `pretty` on paragraphs, `:target` scroll margin. `[review]`

## CSS: layout and spacing

- Spacing comes from one scale of custom properties in `tokens.css` (`--space-3xs` to `--space-xl`). Raw lengths in `margin`, `padding`, and `gap` are rejected. `[stylelint declaration-property-value-allowed-list]`
- Space siblings with `gap` on the parent (flex or grid), not margins on children. One owner per space. `[pw equal gaps]`
- Size by tolerance: `min()`, `max-inline-size`, `ch`, `fr`, `minmax()`. No fixed widths wider than the smallest viewport. `[pw overflow at 360, 768, 1280]`
- Center with `margin-inline: auto` on a width-capped wrapper, or `place-items`. `main` and any `[data-center]` must sit within 1px of the center. `[pw]`
- Mark a column or row whose gaps must match with `data-equal-gaps="block|inline"`; the test fails above 1px difference. `[pw]`
- Use logical properties and values (`inline-size`, `margin-block`, `inset-inline-start`). `[stylelint logical-css plugin]`
- Prefer `svh` over `vh` for full height, never `100vw` for width. Keep measure at 45 to 75ch. `[review]`
- Reserve space for anything that loads: image dimensions, `aspect-ratio` for embeds. Layout shift under 0.01 on load. `[pw CLS test]`
- Every pointer target is at least 24 by 24 CSS px; aim for 44 on primary controls. Inline links in prose are exempt. `[pw]`

## CSS: type and color

- Type and space are fluid with `clamp()` between a small and a large scale (Utopia), defined as tokens: `--text-xs` to `--text-xl`. `[stylelint unit-disallowed-list bans px]`
- Use `rem` for type and space so user font size and zoom work. `px` only for borders, outlines, and shadows. `[stylelint]`
- Colors are tokens (`--color-text`, `--color-accent`) set in `tokens.css`; components never hold literals or named colors. `[stylelint]`
- Support `prefers-color-scheme` by redefining color tokens only, with `color-scheme: light dark` on `:root`. `[axe contrast runs in both schemes]`
- Text contrast is at least 4.5:1, UI components and focus rings 3:1. `[axe color-contrast]`
- Use system fonts first. If a web font is added, self-host WOFF2, `font-display: swap`, preload the one critical file, and `size-adjust` the fallback. `[review]`

## JS and motion

- Site works with JS off; the script is `defer`, one small file, no framework, no global state. `[pw no-JS test]`
- Gate enhancement on the feature (`"IntersectionObserver" in window`) and on `prefers-reduced-motion`. Add the hiding class from JS (`.js`), never in the default CSS.
- Animate only `transform` and `opacity` (and `translate`, `scale`, `rotate`). Never `width`, `height`, `top`, `left`, `margin`, or `transition: all`. `[stylelint transition rule]` `[pw keyframes test]`
- Reduced motion is honored by CSS: durations collapse and smooth scrolling is off under `prefers-reduced-motion: reduce`. `[pw reduced-motion test]`
- Use CSS transitions and the Web Animations API (`element.animate`) before any library. Cap animations at 600ms and keep them decorative. `[review]`
- Use View Transitions as progressive enhancement only: `@view-transition { navigation: auto }` or feature-detect `document.startViewTransition`. Navigation must read fine without them. `[review]`
- `will-change` only after measuring a problem, never on layout properties. `[stylelint will-change ban on layout properties]`

## Performance

- Ship one stylesheet for site code plus tokens, no `@import` chains, no CSS or JS framework for a static site. `[review]`
- Images: modern format, explicit dimensions, `loading="lazy"` below the fold, never on the LCP image, `fetchpriority="high"` on it. `[review]`
- Zero third-party requests by default. `[review]`
- Core Web Vitals targets: LCP under 2.5s, CLS under 0.1, INP under 200ms, checked with Lighthouse before launch. `[review]`

## Accessibility

- Focus is always visible: a `:focus-visible` outline of at least 2px with 3:1 contrast and an offset. Never `outline: none` without a replacement. `[pw focus test]`
- Everything works by keyboard in DOM order; no positive `tabindex`. `[pw focus test]` `[axe tabindex]`
- Links and buttons have text or an accessible name; link text makes sense out of context. `[axe]` `[html-validate]`
- Zoom to 200 percent and a 360px viewport lose nothing. `[pw overflow]`
- WCAG 2.2 AA tags run on every page in light and dark. `[axe]`

## Verification

- Ban in lint what you can: `npx stylelint "static/css/*.css"` and `npx html-validate "public/**/*.html"`.
- Assert layout in a browser: `npx playwright test` at 360, 768, and 1280, centering and gaps within 1px.
- Guard looks with `toHaveScreenshot` baselines created by `--update-snapshots` and reviewed in the diff. Baselines come from one platform, the CI image.
- A new rule needs a failing example. Add it to the broken sample and see the check go red before trusting it. `[sample-broken]`
- Zero failures is the only passing state. Do not loosen a threshold to get green; change the code or write down why.
