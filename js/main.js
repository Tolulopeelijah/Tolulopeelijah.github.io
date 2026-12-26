/* Shared helpers, the first screen, and the lists built from content.js. */
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const SVG = "http://www.w3.org/2000/svg";

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter(Boolean));
  return node;
}
function svg(tag, attrs = {}, ...children) {
  const node = document.createElementNS(SVG, tag);
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  node.append(...children);
  return node;
}
const store = {
  get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch (e) {} },
};

// ---------- Theme ----------
$("#theme-toggle").addEventListener("click", () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  store.set("theme", root.dataset.theme);
  dispatchEvent(new Event("themechange"));
});

// ---------- Picture viewer ----------
const viewer = $("#lightbox");
function openImage(src, alt) {
  const img = $("img", viewer);
  img.src = src; img.alt = alt;
  viewer.showModal();
}
viewer.addEventListener("click", (e) => { if (e.target.tagName !== "IMG") viewer.close(); });

// ---------- Moments: one event at a time, newest first ----------
// Wide screens tile an event's photos, up to three together. Phones show them one by one.
(function () {
  const root = $("#moments"), events = window.MOMENTS || [];
  if (!events.length) return;
  const QUICK = 1000, SLOW = 3000; // next single photo of the same event; a tiled screen, or before a new event
  const phone = matchMedia("(max-width: 860px)");
  let turn = -1, queue = [], paused = still, timer, token = 0;

  const frames = el("div", { className: "frames" });
  const date = el("span");
  const name = el("p");
  const button = el("button", { type: "button", onclick: () => { paused = !paused; label(); paused ? clearTimeout(timer) : next(); } });
  root.append(frames, el("div", { className: "caption" }, el("div", {}, name, date), button));

  function label() {
    button.replaceChildren(svg("svg", { class: "icon" }, svg("use", { href: paused ? "#i-play" : "#i-pause" })));
    button.setAttribute("aria-label", paused ? "Play moments" : "Pause moments");
  }
  // Split photos into screens of up to three, without leaving one alone: 4 is 2 + 2, 10 is 3 + 3 + 2 + 2
  function split(photos) {
    if (phone.matches) return photos.map((p) => [p]);
    const screens = [], count = Math.ceil(photos.length / 3);
    for (let i = 0, at = 0; i < count; i++) {
      const size = Math.ceil((photos.length - at) / (count - i));
      screens.push(photos.slice(at, at += size));
    }
    return screens;
  }
  function build() {
    if (!queue.length) {
      turn = (turn + 1) % events.length;
      const event = events[turn], screens = split(event.photos);
      queue = screens.map((photos, i) => ({ event, photos, hold: photos.length > 1 || i === screens.length - 1 ? SLOW : QUICK }));
    }
    const { event, photos, hold } = queue.shift();
    const wide = photos.filter((p) => p.wide), order = [...wide, ...photos.filter((p) => !p.wide)];
    const imgs = order.map((p, i) => el("img", { alt: i ? "" : event.title, src: encodeURI(p.src) }));
    order.forEach((p, i) => { if (p.focus) imgs[i].style.objectPosition = `50% ${p.focus}%`; });
    const node = el("div", { className: `slide n${imgs.length}${wide.length ? " wide" : ""}` }, ...imgs);
    // Ready once every photo has loaded or failed; a failed one is dropped
    const loaded = Promise.all(imgs.map((img) => img.decode().catch(() => { if (!img.naturalWidth) img.remove(); })));
    return { event, hold, node, loaded };
  }
  let ready = build();
  function next() {
    clearTimeout(timer);
    const slide = ready, mine = ++token;
    slide.loaded.then(() => {
      if (mine !== token) return;
      ready = build(); // starts loading the following screen
      if (!slide.node.childElementCount) { timer = setTimeout(next, QUICK); return; }
      const before = $$(".slide", frames);
      frames.append(slide.node);
      slide.node.getBoundingClientRect(); // so the fade starts from invisible
      slide.node.classList.add("on");
      before.forEach((old) => { old.classList.remove("on"); setTimeout(() => old.remove(), 600); });
      name.textContent = slide.event.title;
      date.textContent = slide.event.date || "";
      if (!paused) timer = setTimeout(next, slide.hold);
    });
  }
  label();
  next();
})();

// ---------- One line, typed once ----------
(function () {
  const line = $("#typed"), text = line.textContent;
  if (still) return;
  line.setAttribute("aria-label", text);
  let n = 0;
  (function type() {
    line.textContent = text.slice(0, n);
    if (n++ < text.length) setTimeout(type, 45);
  })();
})();

// ---------- Tabs ----------
function tabs(bar, names, show) {
  const pick = (name) => {
    $$("button", bar).forEach((b) => b.setAttribute("aria-pressed", b.textContent === name));
    show(name);
  };
  names.forEach((name) => bar.append(el("button", { type: "button", textContent: name, onclick: () => pick(name) })));
  pick(names[0]);
}

// ---------- Projects ----------
tabs($("#project-tabs"), Object.keys(SITE.projects), (group) => {
  $("#project-list").replaceChildren(...SITE.projects[group].map((p) =>
    el("article", { className: "card" },
      el("h3", { textContent: p.title }),
      p.tag && el("p", { className: "tag", textContent: p.tag }),
      el("p", { textContent: p.desc }),
      el("p", { className: "tools", textContent: p.stack.join(", ") }),
      el("p", { className: "links" },
        el("a", { href: SITE.github + p.repo, textContent: "Code" }),
        ...(p.figures || []).map(([name, src]) =>
          el("button", { type: "button", textContent: name, onclick: () => openImage(src, `${p.title}: ${name.toLowerCase()}`) }))))));
});

// ---------- Books, writing, certificates ----------
tabs($("#book-tabs"), Object.keys(SITE.books), (group) => {
  $("#book-list").replaceChildren(...SITE.books[group].map(([title, author, note, link]) =>
    el("li", {},
      el("div", {}, el("h3", { textContent: title }), el("small", { textContent: author })),
      el("p", {}, note + " ", link && el("a", { href: link, textContent: "Read my notes" })))));
});

$("#essays").replaceChildren(...SITE.writing.map((w) =>
  el("li", {},
    el("a", { href: w.read, textContent: w.title }),
    el("small", {}, w.date, w.code && " · ", w.code && el("a", { href: w.code, textContent: "code" })))));

[["#certs", "main"], ["#more-certs", "more"]].forEach(([id, key]) => {
  $(id).replaceChildren(...SITE.certificates[key].map(([name, issuer, date, link]) =>
    el("li", {}, link ? el("a", { href: link, textContent: name }) : el("span", { textContent: name }),
      el("small", { textContent: `${issuer}, ${date}` }))));
});

// ---------- Research ----------
$("#research-list").replaceChildren(...SITE.research.map((r) =>
  el("article", { className: "study-item" },
    el("div", {},
      el("h3", { textContent: r.title }),
      r.status && el("p", { className: "tag", textContent: r.status }),
      el("p", { textContent: r.summary }),
      el("ul", {}, ...r.points.map((t) => el("li", { textContent: t }))),
      el("p", { className: "tools", textContent: r.note }),
      r.code && el("p", {}, el("a", { href: SITE.github + r.code, textContent: "View code" }))),
    r.sketch === "pareto" && pareto())));

// The Pareto front beside Ricerca. The positions illustrate the idea; they are not benchmark results.
// Left is faster, lower is lighter. Each point: name, x, y, label offset, label anchor.
function pareto() {
  const front = [["Quantization + KV cache", 82, 170, 0, -18, "start"], ["Quantization + FlashAttention", 176, 212, 8, -12, "start"], ["Quantization", 322, 232, 0, 18, "middle"]];
  const rest = [["KV cache", 132, 62, 12, 4, "start"], ["torch.compile", 232, 104, 12, 4, "start"], ["FlashAttention", 276, 140, 12, 4, "start"], ["No optimization", 340, 72, 0, -13, "middle"]];
  const words = (x, y, value, more = {}) => { const t = svg("text", { x, y, ...more }); t.textContent = value; return t; };
  const mark = (cls, r) => ([name, cx, cy, dx, dy, anchor], i) => {
    const best = cls === "edge" && i === 0;
    return svg("g", { class: best ? "best" : cls },
      ...(best ? [svg("circle", { class: "halo", cx, cy, r: 17 })] : []),
      svg("circle", { cx, cy, r: best ? 9 : r }),
      words(cx + dx, cy + dy, name, { "text-anchor": anchor }));
  };
  const chart = svg("svg", { viewBox: "0 0 400 292", role: "img", "aria-label": "Illustrative Pareto front of latency against memory. Quantization with KV cache is the fastest point on the front; quantization alone uses the least memory." },
    svg("rect", { class: "zone", x: 36, y: 14, width: 74, height: 240 }),
    words(43, 30, "low latency", { class: "zone-name" }),
    svg("path", { class: "axis", d: "M36 14V254H392" }),
    svg("path", { class: "front", d: "M82 170C98 196 132 206 176 212S270 229 322 232" }),
    ...rest.map(mark("rest", 5)), ...front.map(mark("edge", 6)),
    words(392, 276, "slower →", { "text-anchor": "end" }), words(36, 276, "← faster"),
    words(0, 0, "more memory →", { transform: "translate(24 14) rotate(-90)", "text-anchor": "end" }));
  return el("figure", { className: "pareto" }, chart,
    el("figcaption", {}, el("strong", { textContent: "For low-latency applications, combine quantization with KV caching." }),
      " It sits at the fast end of the Pareto front. Illustrative positions, not benchmark results."));
}

// ---------- Current section in the menu ----------
(function () {
  const parent = { leadership: "experience", education: "experience" };
  let shown;
  const mark = () => {
    let current;
    $$("main > section").forEach((s) => { if (s.getBoundingClientRect().top < innerHeight / 2) current = s.id; });
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) current = "contact";
    current = parent[current] || current;
    if (current === shown) return;
    shown = current;
    $$("nav a").forEach((a) => {
      const on = a.getAttribute("href") === "#" + current;
      a.classList.toggle("on", on);
      if (on) a.parentNode.scrollLeft = a.offsetLeft - a.parentNode.offsetLeft - 60; // keep it visible on phones
    });
  };
  addEventListener("scroll", mark, { passive: true });
  mark();
})();
