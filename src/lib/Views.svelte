<script>
  // "1,204 views" for a thought's href, or for the current page when none is
  // given. renders nothing until views.json answers
  import { page } from "$app/state";
  import { viewsOf, formatCount } from "#lib/views.svelte.js";

  let { href } = $props();

  const n = $derived(viewsOf(href ?? page.url.pathname));
</script>

{#if n !== undefined}<span class="views">{formatCount(n)} {n === 1 ? "view" : "views"}</span>{/if}
