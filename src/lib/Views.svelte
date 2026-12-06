<script>
  import { page } from "$app/state";
  import { viewsOf, formatCount } from "#lib/views.svelte.js";

  let { href } = $props();

  const n = $derived(viewsOf(href ?? page.url.pathname));
</script>

{#if n !== undefined}<span class="views">{formatCount(n)} {n === 1 ? "view" : "views"}</span>{/if}
