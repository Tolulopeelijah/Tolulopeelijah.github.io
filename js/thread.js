/* One thread runs down the whole page and joins the sections.
   It drops along one margin, then swings across to the other side at every .joint,
   carrying the words in data-line. It draws itself as you scroll. */
(function () {
  const main = $("main"), joints = $$(".joint");
  const layer = svg("svg", { class: "thread", "aria-hidden": "true" });
  main.prepend(layer);
  let samples = [], drawn, tip, nodes = [], words = [], length = 0, built = "";

  function build() {
    const w = main.clientWidth, h = main.offsetHeight; // not scrollHeight: that counts this drawing too, so the page could never shrink
    if (built === w + "x" + h) return;
    built = w + "x" + h;
    layer.setAttribute("width", w); layer.setAttribute("height", h);
    const inset = Math.max(12, (w - 1040) / 2 - 56), side = [inset, w - inset];

    let d = "", x = 0;
    nodes = []; words = [];
    const guides = [];
    joints.forEach((joint, i) => {
      const top = joint.offsetTop, tall = joint.offsetHeight, a = side[x], b = side[1 - x];
      d += `${i ? "L" : "M"}${a} ${i ? top : top - 20}C${a} ${top + tall * 0.85} ${b} ${top + tall * 0.15} ${b} ${top + tall}`;
      // Words always read left to right, whichever way the thread is going
      const [l, r] = x ? [1, 0] : [0, 1], ends = [top, top + tall];
      const c = [top + tall * 0.85, top + tall * 0.15];
      const id = "joint-" + i;
      guides.push(svg("path", { id, class: "guide", d: `M${side[0]} ${ends[l]}C${side[0]} ${c[l]} ${side[1]} ${c[r]} ${side[1]} ${ends[r]}` }));
      const line = svg("textPath", { href: "#" + id, startOffset: "50%" });
      line.textContent = joint.dataset.line;
      words.push({ y: top + tall / 2, node: svg("text", { dy: -12 }, line) });
      const y = top + tall + 36;
      nodes.push({ y, node: svg("circle", { cx: b, cy: y, r: 4.5 }) });
      x = 1 - x;
    });
    d += `V${nodes[nodes.length - 1].y}`;

    const rail = svg("path", { class: "rail", d });
    drawn = svg("path", { class: "drawn", d });
    tip = svg("circle", { class: "tip", r: 6.5 });
    layer.replaceChildren(rail, drawn, ...guides, ...words.map((t) => t.node), ...nodes.map((n) => n.node), tip);

    // The path only ever goes down, so a table of heights gives the length for any scroll position
    length = drawn.getTotalLength();
    samples = [];
    const count = Math.ceil(length / 24);
    for (let i = 0; i <= count; i++) {
      const at = (i / count) * length, p = drawn.getPointAtLength(at);
      samples.push({ at, x: p.x, y: p.y });
    }
    drawn.style.strokeDasharray = length;
    draw();
  }

  let queued = false;
  function draw() {
    queued = false;
    if (!samples.length) return;
    const y = scrollY + innerHeight * 0.62;
    let lo = 0, hi = samples.length - 1;
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) lo = hi;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; samples[mid].y <= y ? (lo = mid) : (hi = mid); }
    const a = samples[lo], b = samples[hi];
    const k = b.y > a.y ? Math.max(0, Math.min(1, (y - a.y) / (b.y - a.y))) : 0;
    const mix = (p) => a[p] + (b[p] - a[p]) * k;
    drawn.style.strokeDashoffset = length - mix("at");
    tip.setAttribute("cx", mix("x")); tip.setAttribute("cy", mix("y"));
    const reached = mix("y") + 1;
    [...nodes, ...words].forEach((n) => n.node.classList.toggle("lit", reached >= n.y));
  }
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(draw); } }, { passive: true });
  new ResizeObserver(build).observe(main);
  build();
})();
