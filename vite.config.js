import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    sveltekit({
      adapter: adapter({
        pages: process.env.SITE_OUT ?? "dist",
        assets: process.env.SITE_OUT ?? "dist",
        fallback: undefined,
        precompress: false,
        strict: true,
      }),
      prerender: {
        entries: ["*", "/404"],
      },
      inlineStyleThreshold: 40000,
      paths: {
        relative: false,
      },
    }),
  ],
});
