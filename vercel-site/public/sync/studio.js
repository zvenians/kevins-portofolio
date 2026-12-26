const $ = (s, root = document) => root.querySelector(s);
const all = (s, root = document) => [...root.querySelectorAll(s)];
const prefs = matchMedia("(prefers-reduced-motion: reduce)");
const fine = matchMedia("(hover:hover) and (pointer:fine)");
const read = (k) => {
  try {
    return localStorage.getItem("sync:" + k);
  } catch {
    return null;
  }
};
const save = (k, v) => {
  try {
    localStorage.setItem("sync:" + k, v);
  } catch {}
};
const root = document.documentElement;
let scope, pending, transition, battery, scene;
const cache = new Map();
const positions = new Map();
let current = location.href;
history.scrollRestoration = "manual";
let degraded = false,
  intent,
  request;
const decoded = async (img) => {
  img.loading = "eager";
  try {
    await img.decode();
    return img.naturalWidth > 0;
  } catch {
    return false;
  }
};
function profile() {
  const lite =
    prefs.matches ||
    read("quiet") === "true" ||
    navigator.connection?.saveData ||
    (battery?.level < 0.16 && !battery.charging);
  root.dataset.profile = lite
    ? "lite"
    : fine.matches && !degraded
      ? "high"
      : "balanced";
  $("[data-motion]").setAttribute("aria-pressed", String(!lite));
  return !lite;
}
function warm(url, signal) {
  if (cache.has(url)) return cache.get(url);
  if (cache.size >= 2) cache.delete(cache.keys().next().value);
  const timeout = AbortSignal.timeout(8000);
  const result = fetch(url, {
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  })
    .then((r) => (r.ok ? r.text() : null))
    .catch(() => null);
  cache.set(url, result);
  const expire = () => {
    if (cache.get(url) === result) cache.delete(url);
  };
  result.then((text) => {
    if (!text) expire();
  });
  setTimeout(expire, 20000);
  signal?.addEventListener("abort", expire, { once: true });
  return result;
}
function link(e) {
  const a = e.target.closest("a[href]");
  if (
    !a ||
    a.target ||
    a.download ||
    a.origin !== location.origin ||
    a.search ||
    a.hash ||
    !/^\/(?:id\/|fr\/|es\/)?(?:work(?:\/[a-z0-9-]+)?|about|services|process|contact|capabilities|academic-support|lab|id|es|fr)?$/.test(
      a.pathname,
    )
  )
    return;
  return a;
}
for (const event of ["pointerover", "focusin", "pointerout", "focusout"])
  document.addEventListener(event, (e) => {
    clearTimeout(intent);
    const a = link(e);
    if (
      !a ||
      event.endsWith("out") ||
      root.dataset.profile !== "high" ||
      a.href === location.href
    )
      return;
    intent = setTimeout(() => {
      if (a.isConnected && a.matches(":hover,:focus"))
        warm(a.href, scope.signal);
    }, 150);
  });
let routeID = history.state?.motion || crypto.randomUUID();
history.replaceState({ motion: routeID }, "");
let journey,
  returnState,
  smooth,
  registry,
  refreshID = 0;
const rect = (el) => el?.getBoundingClientRect();
function closeMenu() {
  $("header").classList.remove("open");
  $(".menu").setAttribute("aria-expanded", "false");
  $(".directory").hidden = true;
  $("main").inert = $("footer").inert = false;
}
function swap(fn, image) {
  transition?.skipTransition();
  if (!profile()) {
    fn();
    return;
  }
  if (!document.startViewTransition) {
    const start = rect(image);
    fn();
    const end = rect(image);
    if (start?.width && end?.width)
      image.animate(
        [
          {
            transform: `translate(${start.x - end.x}px,${start.y - end.y}px) scale(${start.width / end.width})`,
            transformOrigin: "top left",
          },
          { transform: "none" },
        ],
        { duration: 460, easing: "cubic-bezier(.25,.7,.2,1)" },
      );
    return;
  }
  if (image) image.style.viewTransitionName = "selected-interface";
  transition = document.startViewTransition(fn);
  const clear = () => image?.style.removeProperty("view-transition-name");
  transition.finished.then(clear, clear);
  return transition;
}
const snap = () => ({
  y: scrollY,
  active: read("active"),
  view: read("view"),
  query: $(".tools input")?.value,
  genre: $(".tools select")?.value,
  film: $("[data-film][aria-pressed=true]")?.dataset.film,
});
const thumb = (slug, source) => {
  const near = source?.closest("[data-id]");
  const candidate = near && $("img", near);
  if (candidate && rect(candidate).width) return candidate;
  return all("[data-id] img").find(
    (el) =>
      el.closest("[data-id]").dataset.id === slug &&
      !el.closest("[inert]") &&
      rect(el).width,
  );
};
function begin(source, slug) {
  const layer = $("#bridge");
  journey?.abort();
  journey = new AbortController();
  layer.replaceChildren();
  if (!profile()) return () => {};
  const signal = journey.signal;
  const pic =
    slug &&
    (source?.closest(".index") && $(".float img") && rect($(".float img")).width
      ? $(".float img")
      : thumb(slug, source));
  const match = pic && rect(pic).bottom > 0 && rect(pic).top < innerHeight;
  let clone, from;
  const animations = [];
  const tween = (el, frames, duration) => {
    const a = el.animate(frames, {
      duration,
      easing: "cubic-bezier(.25,.8,.18,1)",
      fill: "both",
    });
    animations.push(a);
    return a;
  };
  if (match) {
    from = rect(pic);
    clone = pic.cloneNode();
    clone.removeAttribute("srcset");
    clone.src = pic.currentSrc || pic.src;
    clone.loading = "eager";
    Object.assign(clone.style, {
      left: from.x + "px",
      top: from.y + "px",
      width: from.width + "px",
      height: from.height + "px",
    });
    layer.append(clone);
  }
  let hidden;
  const cleanup = () => {
    if (hidden) hidden.style.visibility = "";
    animations.forEach((a) => a.cancel());
    layer.replaceChildren();
  };
  signal.addEventListener("abort", cleanup, { once: true });
  return () => {
    if (signal.aborted) return;
    const candidates = all("[data-id] img").filter(
      (el) =>
        el.closest("[data-id]").dataset.id === slug &&
        !el.closest("[inert]") &&
        rect(el).width,
    );
    const target =
      slug &&
      (candidates.find(
        (el) => rect(el).bottom > 0 && rect(el).top < innerHeight,
      ) ||
        thumb(slug));
    const dest = rect(target);
    const done = () => {
      if (!signal.aborted) cleanup();
    };
    if (clone && dest?.width && dest.top < innerHeight && dest.bottom > 0) {
      const dx = dest.x - from.x,
        dy = dest.y - from.y,
        sx = dest.width / from.width,
        scale = Math.min(sx, dest.height / from.height);
      hidden = target;
      hidden.style.visibility = "hidden";
      tween(
        clone,
        [
          { transform: "none" },
          { transform: `translate(${dx}px,${dy}px) scale(${scale})` },
        ],
        420,
      ).onfinish = done;
    } else {
      done();
      $("main").animate([{ transform: "translateY(12px)" }, {}], {
        duration: 240,
        easing: "ease-out",
      });
    }
  };
}
function stopScenes() {
  refreshID++;
  registry?.abort();
  scene?.revert();
  scene = null;
  delete root.dataset.motionReady;
}
async function go(url, back = false, source = null) {
  const token = (pending = Symbol());
  positions.set(routeID, snap());
  if (positions.size > 40) positions.delete(positions.keys().next().value);
  const id = back ? history.state?.motion : crypto.randomUUID();
  const state = back && positions.get(id);
  const slug = back
    ? $(".study")?.dataset.id
    : new URL(url).pathname.split("/work/")[1];
  if (slug && source?.closest(".collection")) {
    save("active", slug);
    positions.get(routeID).active = slug;
  }
  request?.abort();
  request = new AbortController();
  clearTimeout(intent);
  root.dataset.routing = "";
  closeMenu();
  const text = await warm(url, request.signal);
  if (token !== pending) return;
  const next = text && new DOMParser().parseFromString(text, "text/html");
  if (!next?.querySelector("main#content")) {
    location.href = url;
    return;
  }
  const dest = $(".study .shot img", next);
  if (dest && profile()) {
    const image = document.importNode(dest, false);
    await Promise.race([
      decoded(image),
      new Promise((resolve) => setTimeout(resolve, 1200)),
    ]);
    if (token !== pending) return;
  }
  delete root.dataset.routing;
  const finish = begin(source, slug);
  if (!back) history.pushState({ motion: id }, "", url);
  routeID = id;
  current = url;
  scope.abort();
  stopScenes();
  root.lang = next.documentElement.lang;
  const meta =
    'title,meta[name=description],meta[property],meta[name^=twitter],link[rel=alternate],link[rel=canonical],script[type="application/ld+json"]';
  all(meta, document.head).forEach((n) => n.remove());
  all(meta, next.head).forEach((n) => document.head.append(n));
  for (const sel of ["header", "footer", ".directory", ".skip"])
    $(sel).replaceChildren(...$(sel, next).childNodes);
  $("main").replaceWith($("main", next));
  returnState = state;
  if (state?.view) save("view", state.view);
  if (state?.active) save("active", state.active);
  if (state && $(".tools")) {
    $(".tools input").value = state.query || "";
    $(".tools select").value = state.genre || "";
  }
  const mounted = mount();
  if (back && state?.y && $(".frames")) await mounted;
  if (pending !== token) return;
  $("main").focus({ preventScroll: true });
  scrollTo(0, state?.y || 0);
  smooth?.resize();
  smooth?.scrollTo(state?.y || 0, { immediate: true, force: true });
  window.ScrollTrigger?.update();
  if (location.hash)
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  if (back && slug)
    thumb(slug)?.closest("a,button")?.focus({ preventScroll: true });
  finish();
}

document.addEventListener("click", (e) => {
  if (
    e.defaultPrevented ||
    e.button ||
    e.altKey ||
    e.ctrlKey ||
    e.shiftKey ||
    e.metaKey
  )
    return;
  const a = link(e);
  if (!a) return;
  e.preventDefault();
  if (a.href === location.href) {
    pending = null;
    request?.abort();
    delete root.dataset.routing;
    journey?.abort();
    closeMenu();
    scrollTo(0, 0);
    return;
  }
  go(a.href, false, a);
});
window.addEventListener("popstate", () => {
  if (new URL(current).pathname !== location.pathname) go(location.href, true);
  else current = location.href;
});
function mount() {
  try {
    localStorage.setItem("atelier.language", root.lang);
    localStorage.setItem("portfolio-language", root.lang);
  } catch {}
  scope = new AbortController();
  const { signal } = scope;
  const on = (el, type, fn, opts = {}) =>
    el?.addEventListener(type, fn, { ...opts, signal });
  interact(on);
  on($("header select"), "change", (e) =>
    go(new URL(e.target.value, location.href).href),
  );
  on($("[data-motion]"), "click", () => {
    save("quiet", read("quiet") !== "true");
    refresh();
  });
  if ($("#academic-app")) {
    import("/atelier/academic.js?v=4")
      .then(({ mountAcademic }) => {
        if (signal.aborted) return;
        const dispose = mountAcademic(root.lang, "", "6287810933977");
        signal.addEventListener("abort", dispose, { once: true });
      })
      .catch(console.error);
  }
  on($(".contact form"), "submit", async (e) => {
    e.preventDefault();
    const form = e.target,
      out = $("output", form),
      btn = $("button", form);
    if (btn.disabled) return;
    btn.disabled = true;
    out.value = "…";
    try {
      const r = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
        signal: AbortSignal.any([signal, AbortSignal.timeout(14000)]),
      });
      if (!r.ok || !(await r.json()).ok) throw Error();
      form.reset();
      out.value = out.dataset.ok;
    } catch {
      out.value = out.dataset.error;
    } finally {
      btn.disabled = false;
    }
  });
  if ($(".collection")) collection(on);
  if ($("dialog")) gallery(on);
  return refresh();
}
function swipe(el, on, fn) {
  let dragFrame,
    x,
    y,
    block = false;
  on(el, "pointerdown", (e) => {
    if (e.isPrimary) {
      if (el.matches(".deck,.hero .rack")) el.classList.add("pulling");
      x = e.clientX;
      y = e.clientY;
      block = false;
    }
  });
  on(el, "dragstart", (e) => e.preventDefault());
  function release() {
    cancelAnimationFrame(dragFrame);
    el.classList.remove("pulling");
    el.style.removeProperty("--drag");
  }
  on(el, "pointermove", (e) => {
    if (
      x == null ||
      !el.matches(".deck,.hero .rack") ||
      root.dataset.profile === "lite"
    )
      return;
    const dx = e.clientX - x,
      dy = e.clientY - y;
    if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) {
      release();
      x = null;
      return;
    }
    cancelAnimationFrame(dragFrame);
    dragFrame = requestAnimationFrame(() =>
      el.style.setProperty(
        "--drag",
        Math.max(-120, Math.min(120, dx * 0.46)) + "px",
      ),
    );
  });
  scope.signal.addEventListener("abort", release);
  on(window, "pointercancel", () => {
    release();
    x = null;
  });
  on(window, "pointerup", (e) => {
    if (x == null) return;
    release();
    const dx = e.clientX - x,
      dy = e.clientY - y;
    x = null;
    if (Math.abs(dx) > Math.max(32, Math.abs(dy) * 1.25)) {
      block = true;
      fn(dx < 0 ? 1 : -1);
    }
  });
  on(
    el,
    "click",
    (e) => {
      if (block && e.detail) {
        e.preventDefault();
        e.stopPropagation();
        block = false;
      }
    },
    { capture: true },
  );
}
function collection(on) {
  const box = $(".collection"),
    rows = all("article", box),
    modes = ["deck", "grid", "index"],
    buttons = all("[data-view]");
  let mode = Number(read("view")) || 0,
    list = [],
    active = 0;
  const paint = (step = 0) => {
    const n = list.length;
    active = n ? (active + step + n) % n : 0;
    const deck = mode === 0;
    $(".controls").hidden = !deck || !n;
    $(".work [role=status]").hidden = !!n;
    $("output").value = number(active + 1) + " / " + number(n);
    list.forEach((el, i) => {
      let pos = i - active;
      if (pos > n / 2) pos -= n;
      if (pos < -n / 2) pos += n;
      el.hidden = deck && Math.abs(pos) > 2;
      el.inert = deck && pos !== 0;
      el.style.setProperty("--pos", pos);
      el.style.setProperty("--dist", Math.abs(pos));
    });
    if (n) {
      const row = list[active];
      save("active", row.dataset.id);
      $("main").style.setProperty(
        "--accent",
        deck
          ? "color-mix(in srgb," +
              row.style.getPropertyValue("--tone") +
              " 54%,var(--paper))"
          : "transparent",
      );
      if (step && profile()) {
        $("output").animate(
          [{ transform: "translateY(-8px)", opacity: 0.2 }, {}],
          { duration: 300 },
        );
        $(".caption h3", row).animate(
          [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0)" }],
          { duration: 520 },
        );
      }
    }
  };
  function number(n) {
    return String(n).padStart(2, "0");
  }
  function filter() {
    const query = $(".tools input").value.trim().toLowerCase(),
      genre = $(".tools select").value;
    list = rows.filter((el) => {
      el.hidden = !!(
        (genre && genre !== el.dataset.genre) ||
        !el.textContent.toLowerCase().includes(query)
      );
      return !el.hidden;
    });
    active = Math.max(
      0,
      list.findIndex((el) => el.dataset.id === read("active")),
    );
    paint();
  }
  function setMode(m) {
    $(".float").style.display = "none";
    mode = modes[m] ? m : 0;
    save("view", mode);
    box.className = "collection " + modes[mode];
    buttons.forEach((b, i) =>
      b.setAttribute("aria-pressed", String(mode === i)),
    );
    paint();
  }
  filter();
  setMode(mode);
  buttons.forEach((b, i) =>
    on(b, "click", () =>
      swap(() => setMode(i), list[active]?.querySelector("img")),
    ),
  );
  on($(".tools input"), "input", filter);
  on($(".tools select"), "change", filter);
  all("[data-move]").forEach((b) =>
    on(b, "click", () => paint(Number(b.dataset.move))),
  );
  swipe(box, on, (d) => {
    if (!mode) paint(d);
  });
  on(document, "keydown", (e) => {
    if (mode || e.target.matches("input,select") || e.altKey || e.metaKey)
      return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      paint(e.key === "ArrowRight" ? 1 : -1);
    }
  });
}
const scripts = new Map();
function script(src) {
  if (!scripts.has(src))
    scripts.set(
      src,
      load(src).catch((e) => {
        scripts.delete(src);
        throw e;
      }),
    );
  return scripts.get(src);
}
function load(src) {
  return new Promise((resolve, reject) => {
    const tag = document.createElement("script");
    tag.onload = resolve;
    tag.onerror = reject;
    tag.src = "/vendor/" + src + ".min.js";
    document.head.append(tag);
  });
}
function gallery(on) {
  const modal = $("dialog"),
    photos = all(".photos button"),
    area = $("div", modal);
  let current = 0,
    origin,
    anim;
  function flight(reverse) {
    const img = $("img", area),
      start = rect(origin),
      end = rect(img);
    anim?.cancel();
    if (!profile() || !start.width || !end.width) return;
    const transform = `translate(${start.left - end.left}px,${start.top - end.top}px) scale(${start.width / end.width},${start.height / end.height})`;
    anim = img.animate(
      [
        { transform, transformOrigin: "0 0" },
        { transform: "none", transformOrigin: "0 0" },
      ],
      {
        duration: reverse ? 330 : 480,
        easing: "cubic-bezier(.25,.73,.22,1)",
        direction: reverse ? "reverse" : "normal",
      },
    );
    return anim;
  }
  let revision = 0,
    committed = 0;
  const signal = scope.signal;
  signal.addEventListener("abort", () => {
    revision++;
    anim?.cancel();
    if (modal.open) modal.close();
  });
  async function show(i, trigger) {
    const version = ++revision,
      dir = Math.sign(i - current);
    anim?.cancel();
    current = (i + photos.length) % photos.length;
    const img = $("img", photos[current]).cloneNode();
    img.loading = "eager";
    img.sizes = "100vw";
    const ok = await decoded(img);
    if (version !== revision || signal.aborted) return;
    if (!ok) {
      current = committed;
      return;
    }
    committed = current;
    area.replaceChildren(img);
    area.classList.remove("zoom");
    $("output", modal).textContent = $("small", photos[current]).textContent;
    $("[data-zoom]").textContent = "Zoom +";
    if (trigger) {
      origin = $("img", trigger);
      modal.showModal();
      smooth?.stop();
      flight(false);
    } else if (profile())
      anim = img.animate([{ transform: `translateX(${dir * 6}%)` }, {}], {
        duration: 290,
      });
  }
  function close() {
    revision++;
    area.classList.remove("zoom");
    const a = flight(true);
    const done = () => {
      modal.close();
      smooth?.start();
      origin.closest("button")?.focus({ preventScroll: true });
    };
    if (a) a.onfinish = done;
    else done();
  }
  all("[data-photo]").forEach((b) =>
    on(b, "click", () => show(+b.dataset.photo, b)),
  );
  all("[data-step]").forEach((b) =>
    on(b, "click", () => show(current + Number(b.dataset.step))),
  );
  on(modal, "cancel", (e) => {
    e.preventDefault();
    close();
  });
  on($("[data-close]"), "click", close);
  on($("[data-zoom]"), "click", (e) => {
    e.target.textContent = area.classList.toggle("zoom") ? "Zoom −" : "Zoom +";
  });
  on(modal, "keydown", (e) => {
    if (/^Arrow(Left|Right)$/.test(e.key))
      show(current + (e.key === "ArrowRight" ? 1 : -1));
  });
  swipe(area, on, (d) => {
    if (!area.classList.contains("zoom")) show(current + d);
  });
}
function interact(on) {
  const menu = $(".directory"),
    panels = all(".panel"),
    film = all("[data-film]");
  const images = all(".rack img,.shot img,.experiments img,.services img");
  if (!images.length) {
    const sample = document.createElement("img");
    sample.src = "/sync/emerald-512.png";
    sample.alt = "ksyncode";
    images.push(sample);
  }
  const turns = new Set();
  function cancelTurns() {
    turns.forEach((a) => a.cancel());
    turns.clear();
  }
  scope.signal.addEventListener("abort", cancelTurns);
  function turn(el, frames, options) {
    const animation = el.animate(frames, options);
    turns.add(animation);
    animation.onfinish = () => turns.delete(animation);
  }
  function focusFilm(i) {
    const current = panels.find((a) => a.dataset.depth === "0");
    const label = $(".folder-name");
    if (label && panels[i]) {
      $("span", label).textContent = panels[i].getAttribute("aria-label");
      $("b", label).textContent = String(i + 1).padStart(2, "0") + " / 04";
      if (current !== panels[i] && profile()) {
        const sheet = $("div", panels[i]);
        const title = $("span", label);
        cancelTurns();
        if (current) {
          // Fold the outgoing sheet into the pocket before releasing its stacking level.
          turn(current, [{ zIndex: 5 }, { zIndex: 5 }], { duration: 310 });
          turn(
            $("div", current),
            [
              {
                transform: "perspective(950px) rotateX(0)",
                transformOrigin: "bottom",
              },
              {
                transform: "perspective(950px) rotateX(-89deg)",
                transformOrigin: "bottom",
              },
            ],
            { duration: 310, easing: "cubic-bezier(.45,0,.38,1)" },
          );
        }
        turn(
          sheet,
          [
            {
              transform: "translate3d(0,9%,0) rotateX(-12deg)",
              transformOrigin: "bottom",
            },
            {
              transform: "translate3d(0,-3%,0) rotateX(2deg)",
              offset: 0.62,
              transformOrigin: "bottom",
            },
            { transform: "none", transformOrigin: "bottom" },
          ],
          {
            duration: current ? 510 : 630,
            easing: "cubic-bezier(.2,.66,.3,1)",
          },
        );
        turn(title, [{ transform: "translateY(30%)", opacity: 0.3 }, {}], {
          duration: 260,
          easing: "ease-out",
        });
      }
    }
    panels.forEach((a, j) => {
      const d = (j - i + panels.length) % panels.length;
      a.dataset.depth = d;
      a.inert = !label && d > 2;
      a.setAttribute("aria-current", String(d === 0));
    });
    film.forEach((b, j) => b.setAttribute("aria-pressed", String(i === j)));
  }
  focusFilm(Number(returnState?.film) || 0);
  panels.forEach((a, i) => {
    on(a, "click", (event) => {
      if (
        a.dataset.depth === "0" ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      event.preventDefault();
      focusFilm(i);
    });
    on(a, "dragstart", (event) => event.preventDefault());
  });
  film.forEach((b, i) => on(b, "click", () => focusFilm(i)));
  if (panels.length)
    swipe($(".rack"), on, (d) =>
      focusFilm(
        (panels.findIndex((a) => a.dataset.depth === "0") + d + panels.length) %
          panels.length,
      ),
    );
  const monitor = $(".monitor a");
  if (monitor) {
    const poster = $("img", monitor);
    const rows = all(".playlist a:has(img)");
    let selected = null,
      wanted;
    const signal = scope.signal;
    async function project(row) {
      wanted = row;
      if (
        selected === row ||
        !(await decoded($("img", row))) ||
        signal.aborted ||
        wanted !== row
      )
        return;
      poster.alt = $("img", row).alt;
      if (row === selected) return;
      selected?.removeAttribute("data-playing");
      selected = row;
      row.dataset.playing = "";
      monitor.href = row.href;
      $("span", monitor).textContent = row.textContent;
      poster.src = $("img", row).src;
      if (root.dataset.profile !== "lite") {
        poster.getAnimations().forEach((a) => a.cancel());
        poster.animate(
          [
            { clipPath: "inset(0 0 100%)", transform: "scale(1.08)" },
            { clipPath: "inset(0)", transform: "scale(1)" },
          ],
          { duration: 460, easing: "cubic-bezier(.2,.7,.18,1)" },
        );
      }
    }
    rows.forEach((row) => {
      on(row, "pointerenter", () => project(row));
      on(row, "focus", () => project(row));
    });
    let observer;
    function observePlaylist() {
      observer?.disconnect();
      if (innerWidth <= 800) return;
      observer = new IntersectionObserver(
        (entries) => {
          const row = entries.find((entry) => entry.isIntersecting)?.target;
          if (row && !$(".playlist a:is(:hover,:focus-visible)")) project(row);
        },
        { rootMargin: `-${innerHeight * 0.45}px 0px` },
      );
      rows.forEach((row) => observer.observe(row));
    }
    observePlaylist();
    on(window, "resize", observePlaylist);
    scope.signal.addEventListener("abort", () => observer?.disconnect(), {
      once: true,
    });
  }
  function preview(i) {
    const img = images[i % images.length]?.cloneNode();
    if (!img) return;
    img.loading = "eager";
    img.sizes = "38vw";
    $("figure", menu).replaceChildren(img);
    if (profile())
      img.animate([{ clipPath: "inset(100% 0 0)" }, { clipPath: "inset(0)" }], {
        duration: 380,
      });
  }
  all("nav a", menu).forEach((a, i) => {
    on(a, "pointerenter", () => preview(i));
    on(a, "focus", () => preview(i));
  });
  on($(".menu"), "click", () => {
    if (!menu.hidden) {
      closeMenu();
      return;
    }
    $("header").classList.add("open");
    $(".menu").setAttribute("aria-expanded", "true");
    menu.hidden = false;
    $("main").inert = $("footer").inert = true;
    preview(0);
    if (profile()) {
      menu.animate(
        [{ clipPath: "inset(0 0 100%)" }, { clipPath: "inset(0)" }],
        { duration: 330, easing: "ease-out" },
      );
      all("a", menu).forEach((a, i) =>
        a.animate([{ transform: "translateY(90%)", opacity: 0 }, {}], {
          duration: 360,
          delay: i * 36,
          fill: "backwards",
          easing: "ease-out",
        }),
      );
    }
    $("a", menu)?.focus({ preventScroll: true });
  });
  on(document, "keydown", (e) => {
    if (menu.hidden) return;
    if (e.key === "Escape") {
      closeMenu();
      $(".menu").focus();
    }
    if (e.key === "Tab") {
      const nodes = all(".menu,.directory a");
      e.preventDefault();
      nodes[
        (nodes.indexOf(document.activeElement) +
          (e.shiftKey ? -1 : 1) +
          nodes.length) %
          nodes.length
      ].focus();
    }
  });
  all("nav a,.cta").forEach((a) => {
    if (
      a.querySelector(".roller") ||
      !a.firstChild ||
      a.firstChild.nodeType !== 3
    )
      return;
    const wrap = document.createElement("span"),
      line = document.createElement("span");
    wrap.className = "roller";
    line.className = "roll";
    line.textContent = a.firstChild.textContent;
    wrap.append(line);
    a.firstChild.replaceWith(wrap);
  });
  const float = document.createElement("div");
  float.className = "float";
  float.ariaHidden = "true";
  $("main").append(float);
  all(".collection article").forEach((row) => {
    const reveal = () => {
      if (!row.closest(".index") || !fine.matches || !profile()) return;
      float.replaceChildren($("img", row).cloneNode());
      float.style.display = "block";
      float.firstChild.animate(
        [{ clipPath: "inset(0 0 100%)" }, { clipPath: "inset(0)" }],
        { duration: 350 },
      );
    };
    on(row, "pointerenter", reveal);
    on(row, "focusin", () => {
      reveal();
      float.style.transform = "translate(58vw,28vh)";
    });
    for (const type of ["pointerleave", "focusout"])
      on(row, type, () => (float.style.display = "none"));
  });
  all(".rows.services summary,.rows.capabilities summary").forEach((el) => {
    const open = () => {
      if (fine.matches && !el.parentElement.open) el.parentElement.open = true;
    };
    on(el, "pointerenter", open);
    on(el, "focus", () => {
      if (el.matches(":focus-visible")) open();
    });
  });
}
let libs;
// Scroll owns geometry. An undecoded request may never displace the committed frame.
function mountStage(frames, ST, signal) {
  const rows = frames.map((el) => ({
    el,
    shot: $(".shot", el),
    img: $(".shot img", el),
    caption: $(".caption", el),
  }));
  let progress = 0,
    visible = [],
    active = -1;
  // Start fetching while the preceding projects are still visible.
  let anchor = -1,
    backwards = false;
  function prime(i) {
    if (anchor === i) return;
    anchor = i;
    const step = backwards ? -1 : 1;
    for (const n of [i, i + 1, i - 1, i + 2 * step, i + 3 * step]) prepare(n);
  }
  const ready = new Set(),
    queue = new Set();
  function prepare(i) {
    if (!rows[i] || ready.has(i) || queue.has(i)) return;
    queue.add(i);
    decoded(rows[i].img).then((ok) => {
      if (signal.aborted) return;
      if (ok) {
        ready.add(i);
        render();
      }
    });
  }
  function render() {
    const i = Math.floor(progress),
      t = progress - i;
    const amount = Math.max(0, Math.min(1, (t - 0.06) / 0.88));
    const mix = amount * amount * (3 - 2 * amount);
    const next = i + Number(mix >= 0.5);
    if (progress > 0) prime(i);
    if (!ready.has(next)) return;
    const pair = mix > 0 && mix < 1 && ready.has(i) && ready.has(i + 1);
    const show = pair ? [i, i + 1] : [next];
    for (const j of visible) {
      if (show.includes(j)) continue;
      rows[j].el.hidden = true;
      rows[j].el.inert = true;
    }
    visible = show;
    for (const j of show) {
      const { el, shot, caption } = rows[j];
      if (el.hidden) el.hidden = false;
      if (el.inert !== (j !== next)) el.inert = j !== next;
      el.style.zIndex = j === i ? "1" : "2";
      if (caption.hidden !== (j !== next)) caption.hidden = j !== next;
      const shift = pair && j !== i ? (1 - mix) * 100 : 0;
      shot.style.clipPath = shift
        ? innerWidth <= 700
          ? `inset(${shift}% 0 0)`
          : `inset(0 0 0 ${shift}%)`
        : "";
      if (j === next) {
        const distance = pair ? (j === i ? -mix : 1 - mix) : 0;
        caption.style.transform = `translateY(${distance * 18}px)`;
        caption.style.opacity = 1 - Math.abs(distance) * 0.85;
      }
    }
    if (active !== next) {
      active = next;
      rows[next].el.parentNode.dataset.active = rows[next].el.dataset.id;
    }
  }
  rows.forEach(({ el }, i) => {
    el.hidden = el.inert = i !== 0;
  });
  const near = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        prime(0);
        near.disconnect();
      }
    },
    { rootMargin: "90% 0px" },
  );
  near.observe(rows[0].el.parentNode);
  signal.addEventListener("abort", () => near.disconnect());
  ready.add(0);
  render();
  ST.create({
    trigger: ".runway",
    start: () => "top " + $("header").offsetHeight,
    end: "bottom bottom",
    onUpdate: (self) => {
      backwards = self.direction < 0;
      progress = self.progress * (rows.length - 1);
      render();
    },
  });
  signal.addEventListener("abort", () => {
    delete rows[0].el.parentNode.dataset.active;
    rows.forEach(({ el, caption, shot }) => {
      el.hidden = el.inert = caption.hidden = false;
      el.style.zIndex =
        shot.style.clipPath =
        caption.style.transform =
        caption.style.opacity =
          "";
    });
  });
}

async function refresh() {
  stopScenes();
  const id = refreshID;
  if (!profile()) return;
  const signal = (registry = new AbortController()).signal;
  const high = root.dataset.profile === "high";

  if (!window.ScrollTrigger) {
    try {
      await (libs ??= script("gsap").then(() => script("ScrollTrigger")));
    } catch {
      libs = null;
      return;
    }
  }
  if (signal.aborted || id !== refreshID) return;
  const first = $(".frames .shot img");
  if (first && !(await decoded(first))) return;
  if (signal.aborted) return;
  root.dataset.motionReady = "";
  const { gsap: g, ScrollTrigger: ST } = window;
  g.registerPlugin(ST);
  if (high && !window.Lenis)
    script("lenis")
      .then(() => {
        if (!signal.aborted) connect();
      })
      .catch(() => {});
  else if (high) connect();
  function connect() {
    if (!window.Lenis || signal.aborted || degraded) return;
    const lenis = (smooth = new window.Lenis({
      autoRaf: false,
      lerp: 0.14,
      smoothWheel: true,
      prevent: (el) => el.closest?.("dialog,.photos,.directory,textarea"),
    }));
    const tick = (time) => {
      if (!document.hidden && smooth === lenis) lenis.raf(time * 1000);
    };
    lenis.on("scroll", ST.update);
    g.ticker.add(tick);
    signal.addEventListener(
      "abort",
      () => {
        g.ticker.remove(tick);
        if (smooth === lenis) lenis.destroy();
        smooth = null;
      },
      { once: true },
    );
  }
  const listen = (el, type, fn) =>
    el?.addEventListener(type, fn, { signal, passive: true });
  scene = g.context(() => {
    const scrub = (trigger, start = "top 86%", end = "bottom 40%") => ({
      trigger,
      start,
      end,
      scrub: true,
      invalidateOnRefresh: true,
    });
    g.to("#progress", {
      scaleX: 1,
      ease: "none",
      scrollTrigger: { start: 0, end: "max", scrub: true },
    });
    const rack = $(".hero .rack");
    const mobile = innerWidth <= 700;
    if (rack) {
      const tl = g.timeline({
        scrollTrigger: scrub(
          ".reel",
          "top " + $("header").offsetHeight,
          "bottom bottom",
        ),
        defaults: { ease: "none" },
      });
      tl.to(rack, { rotationX: -5, duration: 0.65 }, 0)
        .to(".type h1", { xPercent: -10, scale: 0.92, duration: 0.5 }, 0)
        .to(".type", { yPercent: -24, opacity: 0, duration: 0.32 }, 0.15)
        .to(
          rack,
          {
            xPercent: mobile ? 0 : -50,
            yPercent: mobile ? -51 : 4,
            scale: mobile ? 1.12 : 1.36,
            duration: 0.62,
          },
          0.1,
        )
        .to(".rail", { yPercent: 100, opacity: 0, duration: 0.18 }, 0.82);
    }
    if ($(".rows.capabilities"))
      g.fromTo(
        ".rows.capabilities",
        { "--network": 0 },
        { "--network": 1, scrollTrigger: scrub(".rows.capabilities") },
      );
    const frames = all(".frames article");
    if (frames.length) {
      mountStage(frames, ST, signal);
    }
    all(".chapter h2,footer h2,.next h3").forEach((el) =>
      g.from(el, {
        clipPath: "inset(0 100% 0 0)",
        xPercent: -6,
        scrollTrigger: scrub(el, "top 98%", "top 67%"),
      }),
    );
    all(".intro p").forEach((el) =>
      g.from(el, {
        y: 18,
        opacity: 0.65,
        scrollTrigger: scrub(el, "top 88%", "center 55%"),
      }),
    );
    all(".flow").forEach((el) => {
      g.from(all("path", el), {
        strokeDashoffset: 1,
        stagger: 0.18,
        scrollTrigger: scrub(el),
      });
      g.from(all("small", el), {
        scale: 0.75,
        y: 20,
        stagger: 0.25,
        scrollTrigger: scrub(el),
      });
    });
    all(".rows.process").forEach((el) => {
      g.fromTo(
        el,
        { "--line": 0 },
        {
          "--line": 1,
          ease: "none",
          scrollTrigger: scrub(el, "top 63%", "bottom 55%"),
        },
      );
      all("details", el).forEach((row, i) =>
        g.from($("small", row), {
          rotation: -90 - i * 15,
          scale: 0.62,
          scrollTrigger: scrub(row, "top 85%", "top 50%"),
        }),
      );
    });
    all(".playlist>div,.facts>div").forEach((el, i) =>
      g.from(el, {
        y: i % 2 ? 24 : 36,
        clipPath: "inset(0 0 18%)",
        scrollTrigger: scrub(el, "top 95%", "top 51%"),
      }),
    );
    if (innerWidth <= 800) {
      all(".playlist a:first-of-type img").forEach((el) =>
        g.from(el, {
          clipPath: "inset(12% 6%)",
          scale: 0.94,
          scrollTrigger: scrub(el, "top 94%", "center 64%"),
        }),
      );
    }
    if ($(".study")) {
      g.from(".study h1", {
        clipPath: "inset(100% 0 0)",
        duration: 0.68,
        ease: "power3.out",
      });
      g.from(".study small,.study p,.study .links", {
        opacity: 0,
        y: 12,
        stagger: 0.075,
        duration: 0.42,
      });
      g.from(".study .shot", {
        clipPath: "inset(0 6%)",
        scrollTrigger: scrub(".study", "top top", "center 25%"),
      });
      const screens = all(".photos img");
      const features = screens
        .filter(
          (img) =>
            Number(img.getAttribute("width")) >=
            Number(img.getAttribute("height")),
        )
        .slice(1);
      let selection;
      all(".facts>div").forEach((el, i) => {
        const pick = async () => {
          const target = $(".walk figure img"),
            src = features[i] || screens[0];
          selection = src;
          if (
            !target ||
            !src ||
            !(await decoded(src)) ||
            signal.aborted ||
            selection !== src ||
            target.src === src.src
          )
            return;
          target.srcset = src.srcset;
          target.src = src.src;
          target.alt = src.alt;
          $(".walk small").textContent = src.alt;
          target.getAnimations().forEach((a) => a.cancel());
          target.animate([{ transform: "translateY(12px)" }, {}], {
            duration: 270,
            easing: "ease-out",
          });
        };
        ST.create({
          trigger: el,
          start: "top 58%",
          end: "bottom 43%",
          onEnter: pick,
          onEnterBack: pick,
        });
      });
    }
    if ($(".about .rack"))
      g.fromTo(
        ".about .rack",
        { rotation: 7, scale: 0.86 },
        { rotation: -3, scale: 1, scrollTrigger: scrub(".about .rack") },
      );
    if ($(".contact>h1"))
      g.from(".contact>h1", { clipPath: "inset(0 100% 0 0)", duration: 0.6 });
    g.from("footer .brand", {
      xPercent: -12,
      scale: 0.85,
      scrollTrigger: scrub("footer", "top 96%", "bottom bottom"),
    });
    let timer;
    const sync = () => {
      clearTimeout(timer);
      timer = setTimeout(() => ST.refresh(), 100);
    };
    signal.addEventListener("abort", () => clearTimeout(timer));
    document.addEventListener("toggle", sync, true);
    signal.addEventListener("abort", () =>
      document.removeEventListener("toggle", sync, true),
    );
    let event,
      hot,
      bounds,
      slow = 0;
    function sample(time, ms) {
      if (ms > 33 && !document.hidden) slow++;
      else slow = Math.max(0, slow - 1);
      if (slow > 7 && !degraded) {
        degraded = true;
        root.dataset.profile = "balanced";
        smooth?.destroy();
        smooth = null;
        if (hot) hot.style.translate = hot.style.transform = "";
      }
      if (!event) return;
      const { clientX: x, clientY: y } = event;
      event = null;
      const f = $(".float");
      if (f.style.display === "block")
        f.style.transform = `translate(${Math.min(innerWidth - f.offsetWidth - 8, x + 16)}px,${Math.max(0, Math.min(innerHeight - f.offsetHeight - 8, y - innerWidth * 0.08))}px)`;
      if (!hot || !bounds || root.dataset.profile !== "high") return;
      const dx = (x - bounds.left) / bounds.width - 0.5,
        dy = (y - bounds.top) / bounds.height - 0.5;
      hot.style.translate = `${dx * 15}px ${dy * 12}px`;
      if (hot.matches(".photos button"))
        hot.style.transform = `perspective(850px) rotateY(${dx * 7}deg) rotateX(${-dy * 7}deg)`;
    }
    if (high) {
      listen(document, "pointermove", (e) => (event = e));
      all(".cta,.photos button,.grid .shot").forEach((el) => {
        listen(el, "pointerenter", () => {
          hot = el;
          bounds = rect(el);
        });
        listen(el, "pointerleave", () => {
          hot = null;
          el.style.translate = "";
          el.style.transform = "";
        });
      });
    }
    function visibility() {
      g.ticker.remove(sample);
      if (document.hidden) {
        smooth?.stop();
        return;
      }
      if (!$("dialog[open]")) smooth?.start();
      if (high) g.ticker.add(sample);
    }
    visibility();
    listen(document, "visibilitychange", visibility);
    signal.addEventListener("abort", () => {
      g.ticker.remove(sample);
      if (hot) {
        hot.style.translate = "";
        hot.style.transform = "";
      }
    });
  });
  ST.update();
}
prefs.addEventListener("change", refresh);
fine.addEventListener("change", refresh);
mount();
