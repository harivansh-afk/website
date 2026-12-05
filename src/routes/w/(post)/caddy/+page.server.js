import { Marked } from "marked";
import source from "./post.md?raw";

const images = import.meta.glob("./*.png", { eager: true, query: "?url", import: "default" });

const slug = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const marked = new Marked({
  renderer: {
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
      return `<figure><img src="${src}" alt="${text}" loading="lazy" decoding="async" /></figure>\n`;
    },
  },
});

export function load() {
  return {
    html: marked.parse(source),
    minutes: Math.max(1, Math.round(source.split(/\s+/).length / 230)),
  };
}
