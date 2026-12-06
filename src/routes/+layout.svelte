<script>
  import "../style.css";
  import { onMount } from "svelte";
  import { afterNavigate, beforeNavigate, onNavigate } from "$app/navigation";
  import { page, updated } from "$app/state";
  import CodeDefs from "#lib/CodeDefs.svelte";
  import Dots from "#lib/Dots.svelte";
  import Who from "#lib/Who.svelte";
  import Signature from "#lib/Signature.svelte";

  let { children } = $props();

  function hit(entry) {
    const url = `/counter/hit?p=${encodeURIComponent(location.pathname)}${entry ? "&e=1" : ""}`;
    if (navigator.sendBeacon?.(url)) return;
    fetch(url, { method: "POST", credentials: "same-origin", keepalive: true }).catch(() => {});
  }
  onMount(() => {
    if (document.readyState === "complete") hit(true);
    else addEventListener("load", () => hit(true), { once: true });
  });

  const root = () => document.documentElement;
  beforeNavigate(({ willUnload, to }) => {
    if (updated.current && !willUnload && to?.url) location.href = to.url.href;
  });
  onNavigate(({ from, to }) => {
    root().classList.add("navigated");
    if (from?.url.pathname !== to?.url.pathname) root().style.scrollBehavior = "auto";
  });
  afterNavigate(({ type }) => {
    root().style.scrollBehavior = "";
    if (type !== "enter") hit(false);
  });

  const sections = [
    { name: "writing", color: "var(--blue)" },
    { name: "software", color: "var(--amber)" },
  ];
  const inThought = $derived(page.route.id?.startsWith("/writing/(post)/"));

  const speculation = `<script type="speculationrules">${JSON.stringify({
    prefetch: [{ where: { href_matches: "/*" }, eagerness: "moderate" }],
  })}</` + "script>";
</script>

<svelte:head>
  {@html speculation}
  <link rel="preload" href="/fonts/SuisseIntl-Light.woff2" as="font" type="font/woff2" crossorigin="anonymous" />
  <link rel="preload" href="/fonts/DepartureMono-Regular.woff2" as="font" type="font/woff2" crossorigin="anonymous" />
</svelte:head>

<div class="site">
  <header class="top" class:home={page.route.id === "/"}>
    <Who />
    <nav aria-label="site">
      {#each sections as section}
        <a
          class="bare"
          href="/{section.name}/"
          aria-current={page.url.pathname.startsWith(`/${section.name}/`) ? "page" : undefined}
          style:--c={section.color}
          ><Dots glyph="lb" />{#if section.name === "writing" && inThought}<span
              class="back"><Dots glyph="back" label="back to" /></span
            >{/if}{section.name}<Dots glyph="rb" /></a
        >
      {/each}
    </nav>
  </header>

  {@render children()}

  <footer class="blk foot" style:--off="16.667%" style:--w="66.667%">
    <nav class="elsewhere" aria-label="elsewhere">
      <a href="https://github.com/harivansh-afk" target="_blank" rel="noopener noreferrer">github</a>
      <a href="https://linkedin.com/in/harivansh-rathi" target="_blank" rel="noopener noreferrer">linkedin</a>
      <a href="https://x.com/HarivanshRathi" target="_blank" rel="noopener noreferrer">x.com</a>
      <a href="mailto:me@hari.cafe" target="_blank">email</a>
    </nav>
    <p class="colophon">© 2026 <Signature /></p>
  </footer>
</div>

<CodeDefs />
