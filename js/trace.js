/* The last four years, drawn the way a profiler draws a model run:
   one lane per track, bars for what was running, a counter for the load, zoom and a playhead.
   The data is SITE.trace in content.js. */
(function () {
  const root = $("#trace"), { from, to, tracks } = SITE.trace;
  const TOTAL = (to - from + 1) * 12;
  const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
  const index = (date) => { const [y, m = 1] = date.split("-").map(Number); return (y - from) * 12 + m - 1; };
  const say = (m) => `${MONTHS[m % 12]} ${from + Math.floor(m / 12)}`;
  const written = (date) => (date.includes("-") ? say(index(date)) : date);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  let view = [0, TOTAL], picked = null, tween;
  const items = [];

  // ---------- Build ----------
  const lane = (name, cls, ...inside) =>
    el("div", { className: "lane " + cls }, el("span", { textContent: name }), el("div", { className: "track" }, ...inside));

  const ticks = Array.from({ length: TOTAL }, (_, m) => {
    const label = el("em", { textContent: m % 12 ? MONTHS[m % 12] : from + m / 12, className: m % 12 ? "" : "year" });
    return { m, label, grid: m % 3 === 0 && el("div", { className: "grid" }) };
  });
  const ruler = lane("", "ruler", ...ticks.map((t) => t.label));

  const lanes = tracks.map((track) => {
    const list = (track.spans || track.points).map((data) => {
      const point = Boolean(track.points);
      const start = index(point ? data.at : data.start);
      const end = point ? start + 1 : data.end ? index(data.end) + 1 : TOTAL;
      const node = el("button", { type: "button", className: `${point ? "point" : "slice"} k-${track.kind}` },
        point ? el("i", { textContent: data.name }) : data.name);
      if (!point && !data.end) node.classList.add("open");
      const when = point ? written(data.at) : start + 1 === end ? written(data.start) : `${written(data.start)} to ${data.end ? written(data.end) : "now"}`;
      node.setAttribute("aria-label", `${data.name}, ${when}`);
      const item = { data, node, start, end, point, when };
      node.addEventListener("click", () => { if (!dragged) select(item); });
      items.push(item);
      return item;
    });
    list.forEach((item, i) => (item.next = list[i + 1]));
    return lane(track.name, "", ...list.map((i) => i.node));
  });

  // Counter: how many bars are running in each month
  const running = (m) => items.filter((i) => !i.point && m >= i.start && m < i.end);
  const load = Array.from({ length: TOTAL }, (_, m) => running(m).length);
  const peak = Math.max(...load);
  const area = svg("svg", { preserveAspectRatio: "none", "aria-hidden": "true" },
    svg("path", { d: `M0 ${peak}` + load.map((n, m) => `V${peak - n}H${m + 1}`).join("") + `V${peak}Z` }));
  const counter = lane("In parallel", "load", area);

  const flag = el("b"), playhead = el("div", { className: "playhead", hidden: true }, flag);
  const range = el("div", { className: "range", hidden: true });
  const grid = el("div", { className: "over" }, ...ticks.map((t) => t.grid)); // behind the bars
  const over = el("div", { className: "over" }, range, playhead);
  const body = el("div", { className: "trace-body" }, grid, ruler, ...lanes, counter, over);

  const zooms = [["All", [0, TOTAL]], ...Array.from({ length: to - from + 1 }, (_, y) => [String(from + y), [y * 12, y * 12 + 12]])];
  const zoomBar = el("div", { className: "trace-zoom" }, ...zooms.map(([name, v]) =>
    el("button", { type: "button", textContent: name, onclick: () => zoom(v) })));
  const status = el("span");
  const detail = el("div", { className: "trace-detail" });
  detail.setAttribute("aria-live", "polite");
  root.append(el("div", { className: "trace-bar" }, status, zoomBar), body, detail);
  hint();

  // ---------- Place everything for the current view ----------
  const at = (m) => ((m - view[0]) / (view[1] - view[0])) * 100;
  function layout() {
    const width = over.clientWidth, months = view[1] - view[0], step = width / months;
    ticks.forEach(({ m, label, grid }) => {
      const x = at(m);
      label.style.left = x + "%";
      label.hidden = (m % 12 !== 0 && step < 34) || x < -0.01 || x > 99;
      if (grid) { grid.style.left = x + "%"; grid.hidden = x <= 0 || x >= 100; }
    });
    items.forEach(({ node, start, end, point, next }) => {
      if (point) {
        const x = at(start + 0.5), room = ((next ? at(next.start + 0.5) : 100) - x) / 100 * width - 8;
        node.hidden = x < 0 || x > 100;
        node.style.left = x + "%";
        node.style.maxWidth = Math.max(14, room) + "px";
        node.firstChild.hidden = room < 74;
        return;
      }
      // A bar that starts before the view keeps its name visible at the left edge
      const a = clamp(at(start), 0, 100), b = clamp(at(end), 0, 100);
      node.hidden = b - a <= 0;
      node.style.left = a + "%";
      node.style.width = `calc(${b - a}% - 1px)`;
      node.classList.toggle("tiny", (b - a) / 100 * width < 40);
    });
    area.setAttribute("viewBox", `${view[0]} 0 ${months} ${peak}`);
    status.textContent = `${say(Math.round(view[0]))} to ${say(Math.round(view[1]) - 1)}`;
    [...zoomBar.children].forEach((b, i) => b.setAttribute("aria-pressed", String(zooms[i][1]) === String(view)));
  }
  function zoom(goal) {
    cancelAnimationFrame(tween);
    playhead.hidden = true;
    const start = [...view], begin = performance.now();
    if (still) { view = [...goal]; return layout(); }
    (function step(now) {
      const t = clamp((now - begin) / 380, 0, 1), k = 1 - (1 - t) ** 3;
      view = t === 1 ? [...goal] : start.map((v, i) => v + (goal[i] - v) * k);
      layout();
      if (t < 1) tween = requestAnimationFrame(step);
    })(begin);
  }

  // ---------- Details ----------
  function hint() {
    const mouse = matchMedia("(hover: hover)").matches;
    detail.replaceChildren(el("p", { textContent: mouse
      ? "Move across to read any month. Select a bar for details. Drag to zoom into a range, double-click to zoom out."
      : "Tap a bar for details, or pick a year to zoom in." }));
  }
  function select(item) {
    if (picked) picked.node.classList.remove("picked");
    picked = item;
    item.node.classList.add("picked");
    const n = item.end - Math.max(0, item.start);
    const length = item.point ? "" : `, ${n} ${n === 1 ? "month" : "months"}${item.start < 0 ? " in this trace" : item.data.end ? "" : " so far"}`;
    detail.replaceChildren(
      el("p", {}, el("strong", { textContent: item.data.name }), ` ${item.when}${length}`),
      el("p", {}, item.data.note + " ", el("a", { href: item.data.href, textContent: "Go to section" })));
  }

  // ---------- Playhead and drag to zoom ----------
  let dragFrom = null, dragged = false;
  const month = (e) => {
    const box = over.getBoundingClientRect();
    return view[0] + ((e.clientX - box.left) / box.width) * (view[1] - view[0]);
  };
  body.addEventListener("pointermove", (e) => {
    const exact = month(e);
    if (dragFrom !== null && Math.abs(e.clientX - dragFrom.x) > 6) {
      dragged = true;
      const a = clamp(Math.min(dragFrom.m, exact), ...view), b = clamp(Math.max(dragFrom.m, exact), ...view);
      range.hidden = false; playhead.hidden = true;
      range.style.left = at(a) + "%"; range.style.width = at(b) - at(a) + "%";
      return;
    }
    if (exact < view[0] || exact >= view[1]) return leave();
    const m = Math.floor(exact), n = load[m];
    playhead.hidden = false;
    playhead.style.left = at(exact) + "%";
    playhead.classList.toggle("flip", at(exact) > 70);
    flag.textContent = `${say(m)}, ${n} running`;
    items.forEach((i) => i.node.classList.toggle("live", m >= i.start && m < i.end));
  });
  function leave() {
    playhead.hidden = true;
    items.forEach((i) => i.node.classList.remove("live"));
  }
  body.addEventListener("pointerleave", leave);
  body.addEventListener("pointerdown", (e) => {
    dragged = false;
    if (e.pointerType === "mouse" && e.button === 0 && month(e) >= view[0]) dragFrom = { x: e.clientX, m: month(e) };
  });
  addEventListener("pointerup", (e) => {
    if (dragFrom && dragged) {
      let a = Math.floor(clamp(Math.min(dragFrom.m, month(e)), ...view)), b = Math.ceil(clamp(Math.max(dragFrom.m, month(e)), ...view));
      if (b - a < 3) { a = clamp(a - 1, 0, TOTAL - 3); b = a + 3; }
      zoom([a, b]);
    }
    dragFrom = null; range.hidden = true;
    setTimeout(() => (dragged = false)); // after the click that ends a drag
  });
  body.addEventListener("dblclick", () => zoom([0, TOTAL]));

  layout();
  new ResizeObserver(layout).observe(over);

  // ---------- Record from left to right the first time it is seen ----------
  if (still) return;
  root.classList.add("waiting");
  new IntersectionObserver(([entry], watcher) => {
    if (!entry.isIntersecting) return;
    watcher.disconnect();
    root.classList.replace("waiting", "recording");
    setTimeout(() => root.classList.remove("recording"), 2000);
  }, { threshold: 0.35 }).observe(root);
})();
