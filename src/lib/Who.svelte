<script>
  import { onMount } from "svelte";
  import { MediaQuery } from "svelte/reactivity";

  const REST = 0.015;
  const PEAK = 0.04;
  const GROW = 0.3;
  const LIFT = 0.2;
  const REACH = 1.2;
  const EASE = 0.22;
  const BAND = 80;
  const ROOM = PEAK / 2 + GROW * 0.26;
  const GAP = 0.582;

  const motion = new MediaQuery("(hover: hover) and (prefers-reduced-motion: no-preference)");

  let { text = "hari", class: cls = "who" } = $props();
  let link, dot = $state(), base = $state();
  const letters = $derived([...text]);
  const spans = [];
  const k = $derived(letters.map(() => 0));

  let rest = null;
  let cursor = null;
  let raf = 0;

  function cut() {
    const i = spans[spans.length - 1];
    const r = i.getBoundingClientRect();
    const fromTop = (base.getBoundingClientRect().bottom - r.top) / r.height - GAP;
    i.style.setProperty("--cut", `${fromTop}em`);
  }

  function measure() {
    if (base) cut();
    const box = link.getBoundingClientRect();
    const em = parseFloat(getComputedStyle(link).fontSize);
    let shift = 0;
    rest = {
      em,
      y: box.top + scrollY + box.height / 2,
      band: Math.max(BAND, box.height),
      reach: REACH * box.height,
      x: spans.map((s, n) => {
        const r = s.getBoundingClientRect();
        const m = ROOM * k[n] * em;
        const x = r.left + r.width / 2 - shift - m;
        shift += 2 * m;
        return x;
      }),
    };
  }

  function frame() {
    raf = 0;
    if (!rest) return;
    const near = cursor && Math.abs(cursor.y - (rest.y - scrollY)) < rest.band;
    let shift = 0;
    let moving = false;
    for (let n = 0; n < spans.length; n++) {
      const m = ROOM * k[n] * rest.em;
      const x = rest.x[n] + shift + m;
      shift += 2 * m;
      const target = near ? Math.exp(-(((cursor.x - x) / rest.reach) ** 2)) : 0;
      if (Math.abs(target - k[n]) < 0.001) k[n] = target;
      else {
        k[n] += (target - k[n]) * EASE;
        moving = true;
      }
    }
    spans.forEach((s, n) => {
      const e = k[n];
      s.style.webkitTextStrokeWidth = e ? `${REST + PEAK * e}em` : "";
      s.style.scale = e ? `${1 + GROW * e}` : "";
      s.style.marginInline = e ? `${ROOM * e}em` : "";
    });
    const e = k[spans.length - 1];
    if (dot) dot.style.translate = e ? `0 ${-LIFT * e}em` : "";
    if (moving) raf = requestAnimationFrame(frame);
  }
  const wake = () => (raf ||= requestAnimationFrame(frame));

  function onpointermove(e) {
    if (!motion.current || e.pointerType !== "mouse") return;
    cursor = { x: e.clientX, y: e.clientY };
    wake();
  }
  function onpointerout(e) {
    if (e.relatedTarget || !cursor) return;
    cursor = null;
    wake();
  }

  onMount(() => {
    document.fonts.ready.then(measure);
    return () => cancelAnimationFrame(raf);
  });
</script>

<svelte:window {onpointermove} {onpointerout} onresize={measure} />

<a class="{cls} bare" href="/" aria-label={text} bind:this={link}
  >{#each letters as l, n}{#if l === "i"}<span class="l i" bind:this={spans[n]}
        ><span class="stem">i</span><span class="dot" bind:this={dot} aria-hidden="true">i</span><span
          class="base"
          bind:this={base}
        ></span></span
      >{:else}<span class="l" bind:this={spans[n]}>{l}</span>{/if}{/each}</a
>

<style>
  .l {
    position: relative;
    display: inline-block;
    line-height: 1;
    transform-origin: 50% 78%;
  }
  .i {
    --cut: 0.174em;
  }
  .stem {
    display: inline-block;
    clip-path: inset(var(--cut) -0.2em -0.2em -0.2em);
  }
  .dot {
    position: absolute;
    left: 0;
    top: 0;
    clip-path: inset(-0.2em -0.2em calc(100% - var(--cut)) -0.2em);
  }
  .base {
    display: inline-block;
    width: 0;
    height: 0;
  }
</style>
