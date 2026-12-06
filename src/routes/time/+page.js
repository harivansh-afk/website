import { redirect } from "@sveltejs/kit";

export function load() {
  redirect(308, "https://cal.com/harivansh-rathi-9psfls", { external: true });
}
