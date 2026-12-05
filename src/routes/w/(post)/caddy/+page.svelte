<script>
  import Seo from "#lib/Seo.svelte";
  import Views from "#lib/Views.svelte";

  let { data } = $props();

  const title = "what i learned about caddy";
</script>

<Seo {title} type="article" description="ive been using caddy for the better part of a year now." />

<main class="thought caddy">
  <article>
    <header>
      <h1>{title}</h1>
      <p class="meta"><span>December 2026</span><span>~{data.minutes} min read</span><Views /></p>
    </header>
    {@html data.html}
  </article>
</main>
