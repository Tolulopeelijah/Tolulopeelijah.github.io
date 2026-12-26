/* Two creatures live behind the page.
   Green gathers bits (0 and 1) and grows by one segment for each. Red hunts green.
   The cursor is a safe place: green stays near it, and red cannot enter the ring around it.
   The ring fades when the cursor rests or leaves, and then the chase is on.
   If red catches green it eats it: blood hits the screen, green falls back into bits,
   and a young green crawls in from the far side. A click pushes red away. */
(function () {
  const canvas = $("#creatures"), toggle = $("#creature-toggle");
  if (still) { toggle.hidden = true; return; }

  const ctx = canvas.getContext("2d"), TAU = Math.PI * 2;
  const small = innerWidth < 860, S = small ? 0.6 : 0.9;
  const RING = small ? 80 : 120, REST = 6 * 60; // ring radius, and frames of stillness before it fades
  const SHORTEST = 9, LONGEST = 26, STAIN = 6 * 60; // STAIN: frames before the blood is gone
  let w, h, frame, clock = 0, last = 0, owed = 0;
  let hidden = store.get("creature") === "off";
  let cursor = null, rested = 0, shield = 0, waves = [], crumbs = [], stains = [], shake = 0;
  let colour = {};

  // ---------- Helpers ----------
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const angle = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
  const turnTo = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
  const step = (p, a, r) => ({ x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r });
  const inside = (p) => ({ x: clamp(p.x, 30, w - 30), y: clamp(p.y, 80, h - 30) });
  // Bits lie in the margins, so they never sit under a sentence
  const newBit = () => ({ x: (Math.random() < 0.5 ? rand(0.015, 0.1) : rand(0.9, 0.985)) * w, y: rand(0.12, 0.94) * h, v: Math.random() < 0.5 ? "0" : "1" });

  function size() {
    w = innerWidth; h = innerHeight;
    const dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function paint() {
    const css = getComputedStyle(document.documentElement);
    colour = { green: css.getPropertyValue("--accent"), red: css.getPropertyValue("--hunter"), blood: css.getPropertyValue("--blood") };
  }

  // ---------- A creature: a spine whose points trail the head, and legs that step to keep up ----------
  function creature(x, y, segments, scale, legGap) {
    const c = { scale, gap: 10 * scale, heading: Math.PI, body: [], legs: [], feelers: [] };
    for (let i = 0; i < segments; i++) c.body.push({ x: x + i * c.gap, y });
    for (let at = 3; at < 34; at += legGap) for (const side of [-1, 1]) c.legs.push({ at, side, x, y, t: 1 });
    for (const side of [-1, 1]) c.feelers.push({ side, pts: Array.from({ length: 8 }, () => ({ x, y })) });
    return c;
  }

  function move(c, target, speed, agility) {
    const head = c.body[0], s = c.scale;
    c.heading += clamp(turnTo(c.heading, angle(head, target)), -agility, agility) + Math.sin(clock / 21) * 0.012;
    head.x = clamp(head.x + Math.cos(c.heading) * speed, 0, w);
    head.y = clamp(head.y + Math.sin(c.heading) * speed, 0, h);

    let back = c.heading + Math.PI;
    for (let i = 1; i < c.body.length; i++) {
      const prev = c.body[i - 1];
      back += clamp(turnTo(back, angle(prev, c.body[i])), -0.32, 0.32);
      Object.assign(c.body[i], step(prev, back, c.gap));
    }
    for (const leg of c.legs) {
      const p = c.body[leg.at];
      if (!p) continue;
      const rest = step(p, angle(p, c.body[leg.at - 1]) + leg.side * 1.15, 34 * s);
      if (dist(rest, leg) > 120 * s) Object.assign(leg, rest, { t: 1 }); // a leg that has just grown back
      if (leg.t >= 1 && dist(rest, leg) > 25 * s) { leg.from = { x: leg.x, y: leg.y }; leg.t = 0; }
      if (leg.t < 1) {
        leg.t = Math.min(1, leg.t + 0.14);
        leg.x = leg.from.x + (rest.x - leg.from.x) * leg.t;
        leg.y = leg.from.y + (rest.y - leg.from.y) * leg.t;
      }
    }
    for (const f of c.feelers) {
      let prev = step(head, c.heading + f.side * 0.5, 13 * s);
      f.pts.forEach((p, i) => {
        const a = c.heading + f.side * (0.35 + i * 0.12) + Math.sin(clock / 12 - i / 2) * 0.12;
        Object.assign(p, step(prev, a, 5.5 * s));
        prev = p;
      });
    }
  }

  // ---------- The story ----------
  size(); paint();
  let green = creature(w * 0.3, h * 0.75, 13, S * 0.72, 3);
  const red = creature(w * 0.95, h * 0.25, 32, S, 4);
  let bits = Array.from({ length: small ? 4 : 8 }, newBit);
  let chewing = 0, scared = 0, dash = 0, dead = 0, pulses = [];

  const nearest = (p, list) => list.reduce((best, b) => (dist(p, b) < dist(p, best) ? b : best));

  // Blood on the glass: a ragged blob, drops thrown outwards, and a few drips that run down
  function splat(x, y) {
    const R = small ? 46 : 78, spikes = 22;
    const blob = Array.from({ length: spikes }, (_, i) => ({ a: (i / spikes) * TAU, r: R * (i % 2 ? rand(0.5, 0.75) : rand(0.8, 1.4)) }));
    const drops = Array.from({ length: small ? 26 : 46 }, () => {
      const d = R * rand(1.1, 3.4);
      return { a: rand(0, TAU), d, r: rand(0.03, 0.15) * R * (1.5 - d / (R * 3.6)), long: rand(1, 2.4) };
    });
    const drips = Array.from({ length: 5 }, (_, i) => ({ x: (i - 2) * R * 0.3 + rand(-6, 6), wide: rand(2, 5), far: R * rand(1.1, 2.8) }));
    stains.push({ x, y, R, blob, drops, drips, age: 0 });
    if (stains.length > 3) stains.shift();
    shake = 16;
  }
  function eaten() {
    const { x, y } = green.body[0];
    splat(x, y);
    green.body.forEach((p) => crumbs.push({ ...p, a: rand(0, TAU), v: Math.random() < 0.5 ? "0" : "1", life: 1 }));
    pulses = [];
    dead = 150; chewing = 150;
  }
  function reborn() {
    green = creature(red.body[0].x < w / 2 ? w - 5 : 5, rand(0.25, 0.85) * h, SHORTEST, S * 0.72, 3);
    dash = 90;
  }

  function thinkGreen() {
    if (dead > 0) { if (--dead === 0) reborn(); return; }
    const head = green.body[0], threat = dist(head, red.body[0]);
    let target, speed = 2;
    if (cursor && shield > 0.3) {
      // Stay by the cursor, leaving it only for a bit inside the ring
      const near = nearest(cursor, bits);
      target = dist(near, cursor) < RING * 0.9 ? near : step(cursor, clock / 70, 42 * S);
      speed = clamp(dist(head, target) / 26, 0.7, 5);
    } else if (threat < 260 && !scared) {
      // Run, bending away from the walls
      const away = angle(red.body[0], head);
      const open = [-1.3, -0.7, 0, 0.7, 1.3].map((a) => inside(step(head, away + a, 200)));
      target = open.reduce((best, p) => (dist(p, red.body[0]) > dist(best, red.body[0]) ? p : best));
      speed = 2.5;
    } else {
      target = nearest(head, bits);
      speed = 1.6;
    }
    if (dash > 0) { dash--; speed = Math.max(speed, 4.2); }
    move(green, target, speed * (small ? 0.75 : 1), 0.085);

    const i = bits.findIndex((b) => dist(b, head) < 15);
    if (i >= 0) {
      bits[i] = newBit();
      pulses.push(0);
      if (green.body.length < LONGEST) green.body.push({ ...green.body[green.body.length - 1] });
    }
    pulses = pulses.map((p) => p + 0.4).filter((p) => p < green.body.length);
  }

  function thinkRed() {
    const head = red.body[0], prey = green.body[0];
    let target = dead ? { x: w / 2 + Math.cos(clock / 90) * w * 0.35, y: h / 2 + Math.sin(clock / 60) * h * 0.3 } : prey, speed = 2.7 + Math.sin(clock / 80) * 1.3; // it hunts in bursts
    if (chewing > 0) { chewing--; speed = 0.5; }
    if (scared > 0) {
      scared--;
      target = step(head, angle(cursor || prey, head), 200);
      speed = 3.6;
    } else if (cursor && shield > 0.3 && dist(head, cursor) < RING * 1.9) {
      // Prowl around the ring, looking for a way in
      target = step(cursor, angle(cursor, head) + 0.6, RING * 1.45);
      speed = 1.5;
    }
    move(red, target, speed * (small ? 0.75 : 1), 0.05);
    if (cursor && shield > 0.3) {
      const d = dist(head, cursor), edge = RING * shield + 16;
      if (d < edge) Object.assign(head, step(cursor, angle(cursor, head), d + Math.min(4, edge - d)));
    }

    if (!dead && !chewing && !scared && shield < 0.3 && dash <= 0) {
      if (green.body.some((p) => dist(p, head) < 13)) eaten();
    }
  }

  function update() {
    clock++;
    rested++;
    const goal = cursor && rested < REST ? 1 : 0;
    shield += (goal - shield) * (goal ? 0.12 : 0.03);
    thinkGreen();
    thinkRed();
    crumbs.forEach((c) => { c.x += Math.cos(c.a) * 0.6; c.y += Math.sin(c.a) * 0.6; c.life -= 0.008; });
    crumbs = crumbs.filter((c) => c.life > 0);
    stains.forEach((b) => b.age++);
    stains = stains.filter((b) => b.age < STAIN);
    if (shake > 0) shake--;
    waves.forEach((v) => (v.r += 9));
    waves = waves.filter((v) => v.r < 300);
  }

  // ---------- Drawing ----------
  function line(pts) {
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.stroke();
  }
  function drawCreature(c, ink, strength, jaws) {
    const { body, scale: s, heading } = c, n = body.length, head = body[0];
    ctx.strokeStyle = ctx.fillStyle = ink;
    ctx.lineWidth = 1.2;
    ctx.globalAlpha = strength * 0.55;
    for (const leg of c.legs) {
      const p = body[leg.at];
      if (!p) continue;
      const bone = 24 * s, d = Math.min(dist(leg, p), bone * 1.99), base = angle(p, leg);
      line([p, step(p, base + leg.side * Math.acos(d / (2 * bone)), bone), leg]);
      for (const toe of [-0.5, 0.5]) line([leg, step(leg, base + toe, 6 * s)]);
    }
    c.feelers.forEach((f) => line([head, ...f.pts]));
    ctx.globalAlpha = strength * 0.8;
    line(body);
    for (let i = 1; i < n; i++) {
      const p = body[i], a = angle(p, body[i - 1]) + Math.PI / 2;
      const r = (3 + 9 * Math.sin((i / n) * Math.PI)) * s;
      const lit = c === green && pulses.some((q) => Math.abs(q - i) < 1.2);
      const l = step(p, a, r), k = step(p, a, -r);
      ctx.globalAlpha = lit ? 1 : strength * 0.6;
      ctx.beginPath();
      ctx.moveTo(l.x, l.y);
      ctx.quadraticCurveTo(body[i - 1].x, body[i - 1].y, k.x, k.y);
      ctx.stroke();
    }
    ctx.globalAlpha = strength;
    const at = (turn, r) => step(head, heading + turn, r * s);
    ctx.beginPath();
    [at(0, 14), at(1.7, 8), at(Math.PI, 6), at(-1.7, 8)].forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.closePath();
    ctx.fill();
    if (jaws !== null) for (const side of [-1, 1]) line([at(side * 0.5, 11), at(side * jaws, 25), at(side * 0.12, 30)]);
  }

  function drawStain({ x, y, R, blob, drops, drips, age }) {
    const burst = 1 - (1 - Math.min(1, age / 9)) ** 3, run = 1 - (1 - Math.min(1, age / 200)) ** 2;
    const at = blob.map((p) => ({ x: x + Math.cos(p.a) * p.r * burst, y: y + Math.sin(p.a) * p.r * burst }));
    const mid = (a, b) => [(a.x + b.x) / 2, (a.y + b.y) / 2];
    // One path, filled once, so overlapping parts do not show through each other
    ctx.beginPath();
    ctx.moveTo(...mid(at[at.length - 1], at[0]));
    at.forEach((p, i) => ctx.quadraticCurveTo(p.x, p.y, ...mid(p, at[(i + 1) % at.length])));
    ctx.closePath();
    for (const d of drops) {
      const cx = x + Math.cos(d.a) * d.d * burst, cy = y + Math.sin(d.a) * d.d * burst;
      ctx.moveTo(cx + Math.cos(d.a) * d.r * d.long, cy + Math.sin(d.a) * d.r * d.long);
      ctx.ellipse(cx, cy, d.r * d.long, d.r, d.a, 0, TAU);
    }
    for (const d of drips) {
      const end = y + d.far * run;
      ctx.rect(x + d.x - d.wide / 2, y, d.wide, end - y);
      ctx.moveTo(x + d.x + d.wide * 0.8, end);
      ctx.arc(x + d.x, end, d.wide * 0.8, 0, TAU);
    }
    // Strong on impact, then faint enough to read through
    const left = 1 - age / STAIN;
    ctx.globalAlpha = age < 45 ? 0.92 : (0.4 + 0.52 * Math.max(0, 1 - (age - 45) / 50)) * Math.min(1, left * 2);
    ctx.fillStyle = colour.blood;
    ctx.fill();
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    if (shake) ctx.translate(rand(-shake, shake) * 0.5, rand(-shake, shake) * 0.5);
    stains.forEach(drawStain);
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.font = "600 15px ui-monospace, Menlo, monospace";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = colour.green;
    ctx.globalAlpha = 0.65 + Math.sin(clock / 18) * 0.2;
    bits.forEach((b) => ctx.fillText(b.v, b.x, b.y));
    crumbs.forEach((c) => { ctx.globalAlpha = c.life; ctx.fillText(c.v, c.x, c.y); });

    // The ring only shows itself when red is close enough for it to matter
    ctx.strokeStyle = colour.green;
    if (cursor && shield > 0.02) {
      const close = clamp(1 - (dist(red.body[0], cursor) - RING * 1.2) / 240, 0, 1);
      ctx.globalAlpha = 0.8 * shield * close;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([2, 7]);
      ctx.beginPath(); ctx.arc(cursor.x, cursor.y, RING * shield, 0, TAU); ctx.stroke();
      ctx.globalAlpha *= 0.12; ctx.fill();
      ctx.setLineDash([]);
    }
    waves.forEach((v) => { ctx.globalAlpha = 0.5 * (1 - v.r / 300); ctx.beginPath(); ctx.arc(v.x, v.y, v.r, 0, TAU); ctx.stroke(); });

    const jaws = chewing ? 0.35 + Math.sin(clock / 4) * 0.25 : 0.55 + Math.sin(clock / 14) * 0.18;
    drawCreature(red, colour.red, 0.62, jaws);
    if (!dead) drawCreature(green, colour.green, 0.75, null);
    ctx.restore();
  }

  // ---------- Running it at the same pace on every screen ----------
  function loop(now) {
    owed = Math.min(owed + now - last, 50);
    last = now;
    while (owed >= 1000 / 60) { update(); owed -= 1000 / 60; }
    draw();
    frame = requestAnimationFrame(loop);
  }
  function apply() {
    cancelAnimationFrame(frame);
    canvas.hidden = hidden;
    toggle.setAttribute("aria-pressed", !hidden);
    if (!hidden) { last = performance.now(); frame = requestAnimationFrame(loop); }
  }
  toggle.addEventListener("click", () => { hidden = !hidden; store.set("creature", hidden ? "off" : "on"); apply(); });

  const track = (e) => { cursor = { x: e.clientX, y: e.clientY }; rested = 0; };
  const gone = () => { cursor = null; };
  addEventListener("pointermove", track, { passive: true });
  addEventListener("pointerdown", (e) => {
    track(e);
    waves.push({ x: cursor.x, y: cursor.y, r: 10 });
    if (dist(red.body[0], cursor) < 300) scared = 70;
  }, { passive: true });
  addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") gone(); });
  addEventListener("pointercancel", gone);
  document.documentElement.addEventListener("mouseleave", gone);
  addEventListener("resize", size);
  addEventListener("themechange", paint);
  apply();
})();
