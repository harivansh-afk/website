(() => {
  const REDUCED = matchMedia("(prefers-reduced-motion: reduce)");
  const HOVER = matchMedia("(hover: hover)");

  function initHit() {
    const send = () => {
      const url = `/counter/hit?p=${encodeURIComponent(location.pathname)}&e=1`;
      if (navigator.sendBeacon?.(url)) return;
      fetch(url, { method: "POST", credentials: "same-origin", keepalive: true }).catch(() => {});
    };
    if (document.readyState === "complete") send();
    else addEventListener("load", send, { once: true });
  }

  function initSignature() {
    const sig = document.querySelector("[data-signature]");
    if (!sig || !("IntersectionObserver" in window) || REDUCED.matches) return;
    document.documentElement.classList.add("js");
    const observer = new IntersectionObserver((entries) => {
      if (!entries[0]?.isIntersecting) return;
      sig.classList.add("play");
      observer.disconnect();
    });
    observer.observe(sig);
  }

  function initViews() {
    const targets = [...document.querySelectorAll("[data-views]")];
    if (!targets.length) return;
    const render = (views) => {
      for (const el of targets) {
        const seed = Number(el.dataset.seed || 0);
        const hits = views[el.dataset.views];
        if (!seed && typeof hits !== "number") continue;
        const count = seed + (typeof hits === "number" ? hits : 0);
        const label = count === 1 ? "view" : "views";
        el.textContent = `${count.toLocaleString("en-US")} ${label}`;
      }
    };
    fetch("/views.json")
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => render(data.views ?? {}))
      .catch(() => render({}));
  }

  function initWho() {
    const el = document.querySelector("[data-who]");
    if (!el) return;
    const letters = [...el.querySelectorAll(".who-letter")];
    if (!letters.length) return;

    const GROW = 0.28;
    const REACH = 1.2;
    const EASE = 0.22;
    const BAND = 80;
    const values = letters.map(() => 0);

    let rest = null;
    let cursor = null;
    let raf = 0;

    function measure() {
      const box = el.getBoundingClientRect();
      const em = parseFloat(getComputedStyle(el).fontSize);
      const xs = letters.map((node) => {
        const r = node.getBoundingClientRect();
        return r.left + r.width / 2;
      });
      rest = { em, y: box.top + scrollY + box.height / 2, band: Math.max(BAND, box.height), reach: REACH * box.height, xs };
    }

    function step() {
      raf = 0;
      if (!rest) return;
      const near = cursor && Math.abs(cursor.y - (rest.y - scrollY)) < rest.band;
      let moving = false;
      let offset = 0;
      const shifts = [];

      for (let i = 0; i < letters.length; i++) {
        const target = near ? Math.exp(-(((cursor.x - rest.xs[i]) / rest.reach) ** 2)) : 0;
        if (Math.abs(target - values[i]) < 0.001) {
          values[i] = target;
        } else {
          values[i] += (target - values[i]) * EASE;
          moving = true;
        }
        const pad = values[i] * rest.em * 0.1;
        shifts.push(offset + pad);
        offset += pad * 2;
      }

      const center = offset / 2;
      for (let i = 0; i < letters.length; i++) {
        const k = values[i];
        letters[i].style.transform = k ? `translateX(${(shifts[i] - center).toFixed(2)}px) scale(${(1 + GROW * k).toFixed(4)})` : "";
      }

      if (moving) raf = requestAnimationFrame(step);
    }

    const wake = () => {
      if (!raf) raf = requestAnimationFrame(step);
    };

    document.fonts.ready.then(measure);
    addEventListener("resize", measure);
    addEventListener("pointermove", (e) => {
      if (!HOVER.matches || REDUCED.matches || e.pointerType !== "mouse") return;
      cursor = { x: e.clientX, y: e.clientY };
      wake();
    });
    addEventListener("pointerout", (e) => {
      if (e.relatedTarget || !cursor) return;
      cursor = null;
      wake();
    });
  }

  function createZoom() {
    let dialog = null;
    let source = null;

    function destroy() {
      if (source) source.style.visibility = "";
      source = null;
      if (dialog) {
        dialog.remove();
        dialog = null;
      }
    }

    function computeBox(rect) {
      const pad = innerWidth < 640 ? 12 : 40;
      const width = Math.min(innerWidth - 2 * pad, ((innerHeight - 2 * pad) * rect.width) / rect.height);
      const height = (width * rect.height) / rect.width;
      return {
        x: (innerWidth - width) / 2,
        y: (innerHeight - height) / 2,
        width,
        height,
      };
    }

    function open(trigger, media) {
      if (dialog) return close();
      const rect = trigger.getBoundingClientRect();
      const box = computeBox(rect);
      const from = `translate(${rect.left}px, ${rect.top}px) scale(${rect.width / box.width})`;
      const to = `translate(${box.x}px, ${box.y}px) scale(1)`;

      dialog = document.createElement("dialog");
      dialog.className = media.solid ? "zoom solid" : "zoom";
      dialog.setAttribute("aria-label", media.alt || "enlarged view");

      const node = media.video ? buildVideo(media) : buildImage(media);
      node.className = "zoom-media";
      node.style.width = `${box.width}px`;
      node.style.height = `${box.height}px`;
      node.style.borderRadius = media.radius || "4px";
      node.style.transform = to;

      dialog.append(node);
      document.body.append(dialog);
      source = trigger;
      source.style.visibility = "hidden";
      dialog.showModal();

      const closeOnGesture = (e) => {
        if (media.sound && e.target === node) return;
        close(from, to, node);
      };
      dialog.addEventListener("click", closeOnGesture);
      dialog.addEventListener("cancel", (e) => {
        e.preventDefault();
        close(from, to, node);
      });
      dialog.addEventListener("wheel", (e) => {
        e.preventDefault();
        close(from, to, node);
      }, { passive: false });

      requestAnimationFrame(() => dialog?.classList.add("on"));
      if (!REDUCED.matches) {
        node.animate([{ transform: from }, { transform: to }], { duration: 320, easing: "cubic-bezier(0.2, 0.7, 0.1, 1)" });
      }
    }

    function close(from, to, node) {
      if (!dialog) return;
      dialog.classList.remove("on");
      if (REDUCED.matches || !node || !from) return destroy();
      const anim = node.animate([{ transform: to }, { transform: from }], { duration: 240, easing: "cubic-bezier(0.2, 0.7, 0.1, 1)", fill: "forwards" });
      anim.onfinish = destroy;
      anim.oncancel = destroy;
    }

    return { open };
  }

  function buildImage(media) {
    const img = document.createElement("img");
    img.src = media.src;
    img.alt = media.alt || "";
    return img;
  }

  function buildVideo(media) {
    const video = document.createElement("video");
    video.src = media.video;
    video.poster = media.src;
    video.muted = !media.sound;
    video.loop = !media.sound;
    video.controls = Boolean(media.sound);
    video.playsInline = true;
    video.autoplay = true;
    video.play().catch(() => {});
    return video;
  }

  function initSoftware(zoom) {
    const canvas = document.querySelector("[data-canvas]");
    if (!canvas) return;

    function startPreview(piece) {
      const clip = piece.dataset.clip;
      if (!clip || piece.dataset.sound === "true") return;
      const frame = piece.querySelector(".piece-frame");
      if (!frame || frame.querySelector("video")) return;
      const video = document.createElement("video");
      video.src = clip;
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.autoplay = true;
      video.setAttribute("aria-hidden", "true");
      video.addEventListener("playing", () => video.classList.add("on"), { once: true });
      frame.append(video);
    }

    function stopPreview(piece) {
      piece.querySelector(".piece-frame video")?.remove();
    }

    canvas.addEventListener("pointerover", (e) => {
      if (e.pointerType !== "mouse") return;
      const piece = e.target.closest("[data-piece]");
      if (piece) startPreview(piece);
    });

    canvas.addEventListener("pointerout", (e) => {
      const piece = e.target.closest("[data-piece]");
      if (!piece || piece.contains(e.relatedTarget)) return;
      stopPreview(piece);
    });

    canvas.addEventListener("click", (e) => {
      const frame = e.target.closest(".piece-frame");
      if (!frame) return;
      const piece = frame.closest("[data-piece]");
      const img = frame.querySelector("img");
      zoom.open(frame, {
        src: img.currentSrc || img.src,
        alt: img.alt,
        video: piece.dataset.clip || "",
        sound: piece.dataset.sound === "true",
        radius: getComputedStyle(frame).borderRadius,
        solid: true,
      });
    });
  }

  function enhanceCodeBlocks(article) {
    for (const pre of article.querySelectorAll("pre.giallo")) {
      if (pre.closest(".code")) continue;
      const code = pre.querySelector("code");
      const name = code?.dataset.name || code?.dataset.lang || "text";
      const wrap = document.createElement("div");
      wrap.className = "code";
      const bar = document.createElement("div");
      bar.className = "code-bar";
      const labels = pre.closest(".code-tabs")?.querySelector(".tab-labels");
      const title = labels ? labels.cloneNode(true) : document.createElement("span");
      if (!labels) title.textContent = name;
      const copy = document.createElement("button");
      copy.type = "button";
      copy.className = "code-copy";
      copy.dataset.copy = "";
      copy.textContent = "copy";
      bar.append(title, copy);
      pre.replaceWith(wrap);
      wrap.append(bar, pre);
    }
    for (const row of article.querySelectorAll(".code-tabs > .tab-labels")) row.remove();
  }

  function initScrollSpy(article) {
    const links = [...document.querySelectorAll(".toc a")];
    if (!links.length || !("IntersectionObserver" in window)) return;
    const headings = [...article.querySelectorAll("h2[id]")];
    if (!headings.length) return;

    const byId = new Map(links.map((a) => [a.getAttribute("href")?.slice(1), a]));
    const setActive = (id) => {
      for (const a of links) {
        const on = a === byId.get(id);
        a.classList.toggle("on", on);
        if (on) a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      }
    };

    const observer = new IntersectionObserver((entries) => {
      const visible = entries.find((entry) => entry.isIntersecting);
      if (visible) setActive(visible.target.id);
    }, { rootMargin: "0px 0px -70% 0px" });

    for (const heading of headings) observer.observe(heading);
    setActive(headings[0].id);
  }

  async function copyCode(button) {
    const pre = button.closest(".code")?.querySelector("pre");
    if (!pre) return;
    try {
      await navigator.clipboard.writeText(pre.innerText.replace(/\n$/, ""));
      button.textContent = "copied";
    } catch {
      button.textContent = "failed";
    }
    setTimeout(() => {
      button.textContent = "copy";
    }, 1400);
  }

  function initArticle(zoom) {
    const article = document.querySelector("[data-article]");
    if (!article) return;
    enhanceCodeBlocks(article);
    initScrollSpy(article);

    article.addEventListener("click", (e) => {
      const copy = e.target.closest("[data-copy]");
      if (copy) return void copyCode(copy);
      const img = e.target.closest("figure img");
      if (img) zoom.open(img, { src: img.currentSrc || img.src, alt: img.alt });
    });
  }

  const zoom = createZoom();
  initHit();
  initSignature();
  initViews();
  initWho();
  initSoftware(zoom);
  initArticle(zoom);
})();
