import { redirect } from "@sveltejs/kit";
import { software } from "#lib/software.js";

export function load() {
  redirect(308, software.find((entry) => entry.name === "einstein").href, { external: true });
}
