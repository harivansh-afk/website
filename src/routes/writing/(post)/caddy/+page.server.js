import { Marked } from "marked";
import { createCodeRenderer } from "#lib/highlight.server.js";
import source from "./post.md?raw";

const images = import.meta.glob("./*.{png,svg}", { eager: true, query: "?url", import: "default" });

const slug = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const renderer = {
  heading({ tokens, depth, text }) {
    const id = slug(text);
    return `<h${depth} id="${id}"><a class="bare" href="#${id}">${this.parser.parseInline(tokens)}</a></h${depth}>\n`;
  },
  paragraph({ tokens }) {
    if (tokens.length === 1 && tokens[0].type === "image") return this.parser.parseInline(tokens);
    return `<p>${this.parser.parseInline(tokens)}</p>\n`;
  },
  image({ href, text }) {
    const src = images[href];
    if (!src) throw new Error(`post.md: no image at ${href}`);
    const img = `<img src="${src}" alt="${text}" loading="lazy" decoding="async" />`;
    if (!href.endsWith(".svg")) return `<figure>${img}</figure>\n`;
    return `<figure><div class="diagram-scroll" tabindex="0" role="region" aria-label="${text}">${img}</div></figure>\n`;
  },
};

export async function load() {
  const code = await createCodeRenderer();
  const marked = new Marked({ renderer: { ...renderer, code: ({ text, lang }) => code(text, { lang }) } });
  return {
    html: marked.parse(source),
    minutes: Math.max(1, Math.round(source.split(/\s+/).length / 230)),
  };
}
