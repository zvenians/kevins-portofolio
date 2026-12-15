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
function profile() {
  const lite =
    prefs.matches ||
    read("quiet") === "true" ||
    navigator.connection?.saveData ||
    (battery?.level < 0.16 && !battery.charging) ||
    navigator.deviceMemory <= 2;
  root.dataset.profile = lite
    ? "lite"
    : fine.matches && navigator.hardwareConcurrency >= 6
      ? "high"
      : "balanced";
  $("[data-motion]").setAttribute("aria-pressed", String(!lite));
  return !lite;
}
function warm(url) {
  if (!cache.has(url)) {
    if (cache.size > 6) cache.delete(cache.keys().next().value);
    const result = fetch(url, { signal: AbortSignal.timeout(8000) })
      .then((r) => (r.ok ? r.text() : null))
      .catch(() => null);
    cache.set(url, result);
    setTimeout(() => {
      if (cache.get(url) === result) cache.delete(url);
    }, 30000);
  }
  return cache.get(url);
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
    !/^\/(?:id\/|fr\/|es\/)?(?:work(?:\/[a-z0-9-]+)?|about|services|process|contact|capabilities|lab|id|es|fr)?$/.test(
      a.pathname,
    )
  )
    return;
  return a;
}
for (const event of ["pointerover", "focusin", "touchstart"])
  document.addEventListener(
    event,
    (e) => {
      const a = link(e);
      if (a && !navigator.connection?.saveData && a.href !== location.href)
        warm(a.href);
    },
    { passive: true },
  );
function closeMenu() {
  $("header").classList.remove("open");
  $(".menu").setAttribute("aria-expanded", "false");
}
function swap(fn) {
  transition?.skipTransition();
  if (!document.startViewTransition || !profile()) {
    fn();
    return;
  }
  transition = document.startViewTransition(fn);
  return transition;
}
async function go(url, back = false) {
  const token = (pending = Symbol());
  const position = back ? positions.get(url) || 0 : 0;
  positions.set(current, scrollY);
  closeMenu();
  const text = await warm(url);
  if (token !== pending) return;
  const next = text && new DOMParser().parseFromString(text, "text/html");
  if (!next?.querySelector("main#content")) {
    location.href = url;
    return;
  }
  const slug =
    new URL(url).pathname.split("/work/")[1] || $(".study")?.dataset.id;
  const mark = () => {
    if (!slug) return;
    const image = all("[data-id] .shot img,.strip [data-id] img").find(
      (el) =>
        el.closest("[data-id]").dataset.id === slug &&
        el.getBoundingClientRect().bottom > 0 &&
        el.getBoundingClientRect().top < innerHeight,
    );
    if (image) image.style.viewTransitionName = "interface";
  };
  mark();
  const change = () => {
    if (token !== pending) return;
    if (!back) history.pushState(null, "", url);
    current = url;
    scope.abort();
    scene?.revert();
    root.lang = next.documentElement.lang;
    for (const node of all(
      'title,meta[name=description],meta[property],meta[name^=twitter],link[rel=alternate],link[rel=canonical],script[type="application/ld+json"]',
      document.head,
    ))
      node.remove();
    for (const node of all(
      'title,meta[name=description],meta[property],meta[name^=twitter],link[rel=alternate],link[rel=canonical],script[type="application/ld+json"]',
      next.head,
    ))
      document.head.append(node);
    for (const sel of ["header", "main", "footer", ".skip"])
      $(sel).replaceWith($(sel, next));
    mount();
    $("main").focus({ preventScroll: true });
    scrollTo(0, position);
    if (location.hash)
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    mark();
  };
  const vt = swap(change);
  const clean = () => {
    if (token === pending)
      all("img[style]").forEach((i) =>
        i.style.removeProperty("view-transition-name"),
      );
  };
  if (vt) vt.finished.then(clean, clean);
  else clean();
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
    closeMenu();
    scrollTo(0, 0);
    return;
  }
  go(a.href);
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
  on($(".menu"), "click", (e) =>
    e.target.setAttribute(
      "aria-expanded",
      String($("header").classList.toggle("open")),
    ),
  );
  on(document, "keydown", (e) => {
    if (!$("header.open")) return;
    if (e.key === "Escape") {
      closeMenu();
      $(".menu").focus();
    }
    if (e.key === "Tab") {
      const nodes = all("header a,header select,header button");
      if (e.shiftKey && document.activeElement === nodes[0]) {
        e.preventDefault();
        nodes.at(-1).focus();
      } else if (!e.shiftKey && document.activeElement === nodes.at(-1)) {
        e.preventDefault();
        nodes[0].focus();
      }
    }
  });
  on($("header select"), "change", (e) =>
    go(new URL(e.target.value, location.href).href),
  );
  on($("[data-motion]"), "click", () => {
    save("quiet", read("quiet") !== "true");
    refresh();
  });
  on($("form"), "submit", async (e) => {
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
  refresh();
}
function swipe(el, on, fn) {
  let x,
    y,
    block = false;
  on(el, "pointerdown", (e) => {
    if (e.isPrimary) {
      x = e.clientX;
      y = e.clientY;
      block = false;
    }
  });
  on(el, "dragstart", (e) => e.preventDefault());
  on(window, "pointercancel", () => (x = null));
  on(window, "pointerup", (e) => {
    if (x == null) return;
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
    if (n) save("active", list[active].dataset.id);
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
  buttons.forEach((b, i) => on(b, "click", () => swap(() => setMode(i))));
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
function gallery(on) {
  const modal = $("dialog"),
    photos = all(".photos button"),
    area = $("div", modal);
  let current = 0;
  function show(i) {
    current = (i + photos.length) % photos.length;
    const img = $("img", photos[current]).cloneNode();
    img.loading = "eager";
    img.sizes = "100vw";
    area.replaceChildren(img);
    area.classList.remove("zoom");
    if (!modal.open) modal.showModal();
  }
  all("[data-photo]").forEach((b) =>
    on(b, "click", () => show(+b.dataset.photo)),
  );
  all("[data-step]").forEach((b) =>
    on(b, "click", () => show(current + Number(b.dataset.step))),
  );
  on($("[data-close]"), "click", () => modal.close());
  on($("[data-zoom]"), "click", () => area.classList.toggle("zoom"));
  on(modal, "keydown", (e) => {
    if (/^Arrow(Left|Right)$/.test(e.key))
      show(current + (e.key === "ArrowRight" ? 1 : -1));
  });
  swipe(area, on, (d) => {
    if (!area.classList.contains("zoom")) show(current + d);
  });
}

let libs,
  run = 0,
  moveScope;
function script(src) {
  return new Promise((resolve, reject) => {
    const tag = document.createElement("script");
    tag.onload = resolve;
    tag.onerror = reject;
    tag.src = "/vendor/" + src + ".min.js";
    document.head.append(tag);
  });
}
async function refresh() {
  moveScope?.abort();
  moveScope = new AbortController();
  const id = ++run;
  scene?.revert();
  if (!profile()) return;
  const high = root.dataset.profile === "high";
  if (!high) {
    const observer = new IntersectionObserver((entries) =>
      entries.forEach(({ isIntersecting, target }) => {
        if (isIntersecting) {
          target.animate(
            [{ transform: "translateY(12px)", opacity: 0.65 }, {}],
            { duration: 320, easing: "ease-out" },
          );
          observer.unobserve(target);
        }
      }),
    );
    all(".chapter,.facts>div,.experiments>div").forEach((el) =>
      observer.observe(el),
    );
    scene = { revert: () => observer.disconnect() };
    return;
  }
  try {
    await (libs ??= script("gsap").then(() => script("ScrollTrigger")));
  } catch {
    return;
  }
  if (id !== run || scope.signal.aborted) return;
  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  scene = gsap.context(() => {
    const obj = $(".object"),
      hero = $(".hero");
    if (obj) {
      gsap.to(obj, {
        yPercent: 16,
        rotation: 24,
        scale: 0.9,
        ease: "none",
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "bottom top",
          scrub: 0.45,
        },
      });
      const rotate = gsap.quickTo($("img", obj), "rotation", {
        duration: 0.65,
        ease: "power3.out",
      });
      const shift = gsap.quickTo($("img", obj), "x", {
        duration: 0.5,
        ease: "power2.out",
      });
      const move = (e) => {
        rotate(12 * (e.clientX / innerWidth - 0.5));
        shift(28 * (e.clientX / innerWidth - 0.5));
      };
      hero.addEventListener("pointermove", move);
      moveScope.signal.addEventListener(
        "abort",
        () => hero.removeEventListener("pointermove", move),
        { once: true },
      );
    }
    all(
      ".chapter,.facts>div,.experiments>div,.grid:not(.collection) article",
    ).forEach((el) => {
      gsap.from(el, {
        y: 38,
        autoAlpha: 0.9,
        duration: 0.65,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 96%", once: true },
      });
    });
    const sync = () => ScrollTrigger.refresh();
    document.addEventListener("toggle", sync, true);
    return () => document.removeEventListener("toggle", sync, true);
  });
}
prefs.addEventListener("change", refresh);
fine.addEventListener("change", refresh);
mount();
navigator
  .getBattery?.()
  .then((b) => {
    battery = b;
    if (b.level < 0.16 && !b.charging) refresh();
  })
  .catch(() => {});
