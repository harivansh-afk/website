<script>
  import { POSTER_V, clipSrc } from "#lib/media.js";

  let { piece, onzoom } = $props();

  const at = $derived(piece.canvas);
  const poster = $derived(`/software/${piece.name}.webp?v=${POSTER_V}`);

  let active = $state(false);
  let playing = $state(false);

  function start() {
    if (at.clip && !at.sound) active = true;
  }
  function stop() {
    active = false;
    playing = false;
  }
  function enlarge(e) {
    const frame = e.currentTarget;
    onzoom(frame, {
      src: poster,
      alt: piece.alt,
      video: at.clip ? clipSrc(piece.name) : undefined,
      sound: at.sound,
      radius: getComputedStyle(frame).borderRadius,
    });
  }
</script>

<figure
  class="piece"
  class:phone={at.phone}
  style:--col={at.col}
  style:--drop="{at.drop}rem"
  style:--x="{at.x ?? 0}rem"
  onpointerenter={(e) => e.pointerType === "mouse" && start()}
  onpointerleave={stop}
  onfocusin={start}
  onfocusout={stop}
>
  <button class="frame" type="button" aria-label="enlarge {piece.name}" onclick={enlarge}>
    <img src={poster} width={at.w} height={at.h} alt={piece.alt} loading="lazy" decoding="async" />
    {#if at.sound}
      <span class="play" aria-hidden="true"></span>
    {:else if active}
      <video
        src={clipSrc(piece.name)}
        class:on={playing}
        muted
        loop
        playsinline
        autoplay
        preload="auto"
        aria-hidden="true"
        onplaying={() => (playing = true)}
      ></video>
    {/if}
  </button>
  <figcaption>
    <a class="name" href={piece.href} target="_blank" rel="noopener noreferrer">{piece.name}</a>
    {#if piece.status}<span class="fig">{piece.status}</span>{/if}
    <span class="break"></span>
    <span class="note">{piece.note}</span>
  </figcaption>
</figure>

<style>
  .piece {
    margin: 0;
    min-width: 0;
    pointer-events: none;
  }
  .frame,
  figcaption > :is(a, span) {
    pointer-events: auto;
  }
  .frame {
    position: relative;
    display: block;
    width: 100%;
    padding: 0;
    border: 0;
    font: inherit;
    color: inherit;
    cursor: zoom-in;
    overflow: hidden;
    border-radius: 0.375rem;
    background: var(--fill);
  }
  .frame::after {
    content: "";
    position: absolute;
    inset: 0;
    z-index: 1;
    border-radius: inherit;
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--fg) 12%, transparent);
    pointer-events: none;
  }
  .phone {
    --fw: 62%;
  }
  .phone .frame {
    width: var(--fw);
    border-radius: 14% / 6.45%;
  }
  .phone figcaption {
    padding-left: calc(var(--fw) * 0.07);
  }
  .play {
    position: absolute;
    top: 50%;
    left: 50%;
    z-index: 2;
    width: 3.5rem;
    height: 3.5rem;
    translate: -50% -50%;
    border: 0;
    border-radius: 50%;
    background: rgb(0 0 0 / 0.6);
  }
  .play::after {
    content: "";
    position: absolute;
    top: 50%;
    left: 54%;
    translate: -50% -50%;
    border-style: solid;
    border-width: 0.6rem 0 0.6rem 1rem;
    border-color: transparent transparent transparent #fff;
  }
  .frame:hover .play {
    background: rgb(0 0 0 / 0.8);
  }
  img,
  video {
    display: block;
    width: 100%;
    height: auto;
  }
  .frame video {
    position: absolute;
    inset: 0;
    height: 100%;
    object-fit: cover;
    opacity: 0;
    transition: opacity 0.2s ease;
  }
  .frame video.on {
    opacity: 1;
  }
  figcaption {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.15rem 1rem;
    margin-top: 0.75rem;
  }
  figcaption .fig {
    margin-left: auto;
  }
  .break {
    flex-basis: 100%;
    height: 0;
  }
  .note {
    max-width: 46ch;
    font-size: var(--text-small);
  }

  @media (min-width: 640px) {
    .piece.phone {
      grid-row: span 2;
    }
    .phone {
      --fw: 70%;
    }
  }
  @media (min-width: 1152px) {
    .piece {
      grid-column: var(--col);
      margin-top: var(--drop);
      translate: var(--x) 0;
    }
    .piece.phone {
      grid-row: auto;
    }
    .phone {
      --fw: 100%;
    }
  }
</style>
