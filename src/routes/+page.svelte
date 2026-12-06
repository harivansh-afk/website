<script>
  import Seo from "#lib/Seo.svelte";

  const work = [
    { name: "boundary", href: "https://boundaryml.com/", when: "2026"},
    { name: "indexable", href: "https://ix.dev", when: "2026" },
    { name: "phia", href: "https://www.phia.com", when: "2025" },
    { name: "dueflow", href: "https://www.dueflow.co/", when: "2025"},
    { name: "unikove", href: "https://unikove.com/", when: "2023" },
    { name: "moglix", href: "https://www.moglix.com/", when: "2022" },
  ];

  const projects = [
    { name: "uva.builders", href: "https://uva.builders" },
    { name: "BAML to Rust", 
      href: "https://boundaryml.com/blog/compiling-baml-to-rust",
      repo: "https://github.com/BoundaryML/baml/pulls?q=is%3Apr+state%3Amerged+author%3Aharivansh-afk"
    },
    {
      name: "agent-computer",
      href: "https://agentcomputer.ai",
      repo: "https://github.com/AgentComputerAI",
    },
    {
      name: "touchtips", tag: "iOS",
      href: "https://touchtips.app/ios",
      repo: "https://github.com/harivansh-afk/TouchTips",
    },
    {
      name: "mixbridge", tag: "iOS",
      href: "https://apps.apple.com/us/app/mixbridge/id6755342141",
      repo: "https://github.com/harivansh-afk/mixbridge-ios",
    },
    {
      name: "crypto prediction", tag: "Research",
      href: "/papers/crypto-lstm",
      repo: "https://github.com/harivansh-afk/CryptoCurrencyPredictionLSTM",
    },
    {
      name: "deduplicating vm disks", tag: "Research",
      href: "/writing/the-costs-and-benefits-of-deduplicating-vm-disks",
      repo: "https://github.com/harivansh-afk/cas",
    },
  ];

  const ext = { target: "_blank", rel: "external noopener noreferrer" };
</script>

<Seo
  title="hari"
  ogTitle="Harivansh Rathi"
  description=""
/>

<main class="home">
  <section class="blk first" style:--off="8.333%" style:--w="83.333%" style:--gap="6.5rem">
    <p class="lede">I love carefully designing things of beauty that bring joy to others</p>
    <p class="aside">i'm currently 20 y/o and a 4th year at <a href="https://www.virginia.edu" {...ext}>UVA</a> where i study <br>computer science</p>
  </section>

  <section class="blk" style:--off="29%" style:--w="62%" style:--gap="8rem">
    <h2 class="label red">previously</h2>
    <p class="say">
      i was a founding engineer at <a href="https://ix.dev" {...ext}>indexable</a> (YC F26), where we tackled <br>the
      problems of compute overscheduling and VM inefficiency.
    </p>
    <p class="say">
      just before that, i was an early employee at <a href="https://www.phia.com" {...ext}>phia</a>, where i led
      the development <br>of applied ai & automation.<br />in my 9 months there, we went from 0 &rarr; 1M users and raised ~$40M.
    </p>
    <div class="attached">{@render rows(work)}</div>
  </section>

  <section class="blk" style:--off="5%" style:--w="58.333%" style:--gap="5.5rem">
    <h2 class="label">about</h2>
    <p class="say">i enjoy solving difficult problems and building impactful products</p>
    <p class="aside">lately through compilers and proactive agents</p>
  </section>

  <section class="blk" style:--off="45%" style:--w="47%" style:--gap="7rem">
    <h2 class="label amber">projects</h2>
    {@render rows(projects)}
  </section>

  <section class="blk quiet" style:--off="13.333%" style:--w="58.333%" style:--gap="8rem" aria-label="more about me">
    <p>
      i grew up building robots. <br> in 2019 i represented my country at the
      <a
        href="https://www.facebook.com/roboclubonline/posts/roboclub-team-supercalifragilisticexpialidocious-at-the-first-lego-league-nation/1565656036804624/"
        {...ext}>FIRST world championship</a
      > where my team placed 9th.
    </p>
  </section>
</main>

{#snippet rows(items)}
  <ul class="rows">
    {#each items as item}
      <li>
        {#if item.repo}
          <div class="row split">
            <span class="name"
              ><a class="bare site" href={item.href} {...ext}>{item.name}</a></span
            ><span class="end">{#if item.tag}<span class="tag">{item.tag}</span>{/if}<a
                class="bare gh"
                href={item.repo}
                aria-label="{item.name} on github"
                {...ext}
                ><svg viewBox="0 0 16 16" aria-hidden="true"
                  ><path
                    fill="currentColor"
                    d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"
                  /></svg
                ></a
              >{#if item.when}<span class="fig">{item.when}</span>{/if}</span
            >
          </div>
        {:else}
          <a class="row bare" href={item.href} {...ext}
            ><span class="name">{item.name}</span>{#if item.tag}<span class="tag">{item.tag}</span>{/if}{#if item.when}<span class="fig">{item.when}</span>{/if}</a
          >
        {/if}
      </li>
    {/each}
  </ul>
{/snippet}

<style>
  .lede {
    max-width: 66ch;
    font-size: var(--text);
    line-height: 1.4;
    color: var(--fg);
    text-wrap: pretty;
  }
  .say {
    max-width: 64ch;
    font-size: var(--text);
    line-height: 1.4;
    color: var(--fg);
  }
  .say + .say {
    margin-top: 0.9rem;
  }
  .aside {
    max-width: 64ch;
    margin-top: 0.35rem;
    font-size: var(--text);
    line-height: 1.4;
  }
  .rows {
    font-size: var(--text);
  }
  .attached {
    margin-top: 2.25rem;
    max-width: calc(64ch + 1rem);
  }

  .rows li {
    position: relative;
  }
  .site::after {
    content: "";
    position: absolute;
    z-index: 1;
    inset: 0;
    border-radius: 0.1875rem;
  }
  .site:focus-visible {
    outline: none;
  }
  .site:focus-visible::after {
    outline: 1px solid var(--fg);
  }
  .gh {
    position: relative;
    z-index: 2;
    margin: -0.375rem;
    padding: 0.375rem;
    color: var(--faint);
    transition: color 0.15s;
  }
  .gh:is(:hover, :focus-visible) {
    color: var(--fg);
  }
  .end {
    display: flex;
    align-items: center;
    gap: 0.6rem;
  }
  .gh svg {
    display: block;
    width: 16px;
    height: 16px;
    transition: scale 0.3s var(--ease);
  }
  @media (hover: hover) and (prefers-reduced-motion: no-preference) {
    .rows li:hover .gh svg { scale: 1.4 }
  }

  .tag {
    font-family: var(--pixel);
    font-size: var(--pixel-size);
    letter-spacing: 0.03em;
    color: var(--faint);
  }
  .quiet {
    max-width: 42ch;
    font-size: var(--text);
    line-height: 1.4;
  }
</style>
