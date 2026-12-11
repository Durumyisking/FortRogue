// Marks are drawn in the tangent frame of a real trail sample, with +x toward the shell.
const wakeMarks = Object.fromEntries(Object.entries({
  tracer: "M-2.2 0 1 0",
  beads: "M.72 0a.72 .72 0 1 1-1.44 0 .72 .72 0 1 1 1.44 0",
  smoke: "M-1.4 .45Q-2-.5-1-.8Q-.8-1.8.2-1.1Q1.5-1.2 1.2-.1Q1.7.9.3 1Z",
  vapor: "M-1.7 .4Q-1.4-.85-.45-.35Q.2-1.55 1.45-.6",
  fins: "M-1.1-1.1 .55 0-1.1 1.1",
  drops: "M-1.55 0Q-.1-1.45.8-.57Q1.4 0 .8.57Q-.1 1.45-1.55 0Z",
  pulse: "M-.8-1.45Q1.25 0-.8 1.45",
  tread: "M-1.15-.85-.45-.2M-.35.2.35.85",
  prongs: "M-1.7-1.1.2 0-1.7 1.1M-.85 0 1.25 0",
  embers: "M-1.5 .75-.55-.65-.35-.1.95-.8.35.65Z",
  teeth: "M-1.3 .35-.3-1.2.35.35Z",
  blocks: "M-1-.7.65-.7.65.7-1 .7Z",
  strobe: "M-1.6-.45.8-.45M-.55.55.8.55",
  stars: "M-1.35 0 1.35 0M0-.95 0 .95",
  petals: "M-1.35 0Q-.65-1.8.85-.65Q.95.75-1.35 0Z"
}).map(([name, path]) => [name, new Path2D(path)]));
const solidWakeMarks = new Set(["smoke", "beads", "embers", "blocks", "petals", "teeth"]);

function drawSignatureWake(ctx, shell, width, reducedMotion) {
  const { trail, spec } = shell;
  const { wake, rays } = spec.visual;
  const mark = wakeMarks[wake];
  const rail = wake === "rails", braid = wake === "braid", coil = wake === "coil";
  if (!mark && !rail && !braid && !coil && wake !== "arcs") return;
  // Keep the weave attached to the sampled positions as old points fall off the tail.
  const firstSample = Math.floor(shell.age * 80) - trail.length;
  ctx.save();
  ctx.shadowBlur = 0;
  for (let lane = 0; lane < (rail || braid ? 2 : 1); lane++) {
    const side = lane ? -1 : 1;
    ctx.beginPath();
    for (let i = 0; i < trail.length; i++) {
      const point = trail[i], next = trail[i + 1] ?? shell;
      const angle = Math.atan2(next.y - point.y, next.x - point.x);
      const t = (i + 1) / trail.length;
      const unit = width * (.32 + t * .68);
      const sample = firstSample + i;
      if (mark) {
        if (sample % (wake === "tracer" ? 2 : 3 + rays % 3)) continue;
        ctx.save();
        const drift = reducedMotion ? 0 : 1 - t;
        const lift = wake === "smoke" || wake === "vapor" || wake === "embers" ? -drift * 11 : 0;
        ctx.translate(point.x, point.y + lift);
        ctx.rotate(angle);
        const size = wake === "smoke" ? width * (1.65 - t * .75) : unit;
        ctx.scale(size, size);
        ctx.globalAlpha = wake === "smoke" ? .1 + t * .38 : .22 + t * .73;
        ctx.lineWidth = 1.5 / size;
        if (solidWakeMarks.has(wake)) ctx.fill(mark);
        else ctx.stroke(mark);
        ctx.restore();
      } else {
        let offset = unit * side;
        if (braid || coil) offset *= Math.sin(sample * (.43 + rays * .065)) * 1.65;
        if (wake === "arcs") offset *= (sample % 3 === 0 ? 1.7 : -.65);
        if (i === trail.length - 1) offset = 0;
        const x = point.x - Math.sin(angle) * offset, y = point.y + Math.cos(angle) * offset;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
    }
    if (!mark && trail.length) {
      ctx.lineTo(shell.x, shell.y);
      ctx.lineWidth = lane ? 1.2 : 1.9;
      ctx.strokeStyle = lane ? "#eaffff" : spec.color;
      ctx.globalAlpha = lane ? .72 : .92;
      ctx.stroke();
    }
  }
  ctx.restore();
}

// Each petal starts at the contact and expands along its local +x axis.
const burstMarks = Object.fromEntries(Object.entries({
  flash: "M.13 0 .88-.037 1 0 .59.047Z",
  fan: "M.18 0Q.5-.15 1-.1L.67.02Z",
  shard: "M.42 .02 .78-.11 1-.04 .65.09Z",
  scree: "M.63-.06 .79-.16 .97-.05 .91.1 .68.09Z",
  plume: "M.33 .15Q.12-.16.47-.21Q.57-.46.78-.27Q1.08-.28.98-.04Q1.19.2.83.26Q.6.39.47.18Z",
  surf: "M.12 0Q.52-.34.91-.1M.93-.16Q.9-.27 1.05-.29Q1.08-.17.93-.16Z",
  flare: "M.07 .11Q.45.08.43-.15Q.62-.03.79-.08L1-.21Q.92.22.47.19Z",
  bloom: "M.09 0Q.48-.36.99 0Q.5.32.09 0Z",
  fork: "M.12 0 .44 .05 .69-.11 1-.08M.44.05 .69.19 .85.15",
  jet: "M.12 .1Q.56-.24.95-.06M.2.16Q.52-.08.69-.03",
  pillars: "M.14-.09 .82-.09 .82.09 .14.09ZM.89-.09 1-.09 1.0.09 .89.09Z",
  clasp: "M.89-.26 .66-.26 .53-.12 .53.12 .66.26 .89.26",
  well: "M1 .17Q.76-.37.41-.18Q.17-.13.16.03",
  orbit: "M.42-.67Q1.19-.12.58.51M.6.48 .51.56",
  storm: "M1.08-.03 .78.03 .64-.09 .46.04 .27-.04 .04 0",
  surge: "M.08.05 .34.05 .47-.18 .55.09 .64-.04 .97-.04"
}).map(([name, path]) => [name, new Path2D(path)]));
const risingBursts = new Set(["fan", "scree", "surf", "jet", "plume", "flare", "pillars", "storm"]);
const filledBursts = new Set(["flash", "fan", "scree", "shard", "plume", "flare", "bloom", "pillars"]);

function drawSignatureBurst(ctx, effect, reducedMotion, cssScale = 1) {
  const { visual, age, color } = effect;
  if (!visual || age >= .56) return;
  const { burst, rays } = visual;
  // These events already outline the actual rebounding shell, lightning or disturbed terrain.
  if (effect.type === "lightning" || burst === "quake" || effect.type === "strikeMark") return;
  const u = age / .56, fade = 1 - u;
  const progress = reducedMotion ? .58 : 1 - fade ** 2.6;
  const inward = burst === "clasp" || burst === "well";
  const reach = Math.max(12, Math.min(effect.radius ?? 34, 120)) * (inward ? 1 - .64 * progress : .18 + .82 * progress);
  const tau = Math.PI * 2;
  ctx.save();
  ctx.translate(effect.x, effect.y);
  ctx.scale(reach, reach);
  ctx.strokeStyle = ctx.fillStyle = color;
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.lineWidth = Math.max(2.1, Math.min(4, 1.3 / cssScale)) / reach;
  ctx.globalAlpha = fade * .94;
  if (!reducedMotion && u < .62) {
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, .78);
    glow.addColorStop(0, "#fff8e2");
    glow.addColorStop(.34, color);
    glow.addColorStop(1, "transparent");
    ctx.save();
    ctx.globalAlpha = .46 * (1 - u / .62) ** 2;
    ctx.fillStyle = glow;
    weaponVisualDot(ctx, 0, 0, .78);
    ctx.restore();
  }
  if (age < .17) {
    ctx.save();
    ctx.globalAlpha *= (1 - age / .17) * (reducedMotion ? .38 : .8);
    ctx.fillStyle = "#fff8e2";
    weaponVisualDot(ctx, 0, 0, Math.min(.38, 4.5 / reach));
    ctx.restore();
  }
  ctx.beginPath();
  if (burst === "fallout") {
    ctx.moveTo(-.16, 0);
    ctx.bezierCurveTo(-.04, -.35, -.32, -.42, -.22, -.59);
    ctx.bezierCurveTo(-1.06, -.47, -1.06, -.91, -.58, -.94);
    ctx.bezierCurveTo(-.46, -1.25, .32, -1.27, .48, -.95);
    ctx.bezierCurveTo(1.05, -1.06, 1.13, -.45, .18, -.59);
    ctx.bezierCurveTo(.32, -.38, .05, -.28, .16, 0);
    ctx.save(); ctx.globalAlpha *= .24; ctx.fill(); ctx.restore();
    ctx.moveTo(1, 0); ctx.ellipse(0, 0, 1, .12, 0, 0, tau);
  } else if (burst === "portal") {
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * .5, -.28);
      ctx.rotate(side * .32);
      ctx.moveTo(.19, 0); ctx.ellipse(0, 0, .19, .65, 0, 0, tau);
      ctx.restore();
    }
  } else if (burst === "heal") {
    ctx.moveTo(1, 0); ctx.ellipse(0, 0, 1, .36, 0, 0, tau);
    for (let i = 0; i < rays; i++) {
      const x = (i / (rays - 1) - .5) * 1.4, y = -.42 - .25 * Math.sin(i * 2);
      ctx.moveTo(x - .09, y); ctx.lineTo(x + .09, y);
      ctx.moveTo(x, y - .09); ctx.lineTo(x, y + .09);
    }
  } else if (burst === "pierce") {
    ctx.rotate(effect.incoming);
    for (let i = 0; i < rays; i++) {
      const y = (i - (rays - 1) / 2) * .19;
      ctx.moveTo(-.88, y * .3);
      ctx.lineTo(.1, y);
      ctx.lineTo(1.16 - Math.abs(y), y * 1.6);
    }
    ctx.moveTo(-.12, -.31); ctx.lineTo(.12, .31);
  } else if (burst === "ripple" || burst === "halo" || burst === "echo" || burst === "blast") {
    for (let i = 0; i < rays; i++) {
      const r = 1 - .69 * i / Math.max(1, rays - 1);
      const height = burst === "ripple" ? .24 : burst === "blast" ? .64 : .88;
      const y = burst === "blast" ? -.22 * r : 0;
      const start = burst === "echo" ? Math.PI * (.2 + i * .48) : 0;
      const end = start + (burst === "echo" ? 1.55 * Math.PI : tau);
      ctx.moveTo(r * Math.cos(start), y + r * height * Math.sin(start));
      ctx.ellipse(0, y, r, r * height, 0, start, end);
    }
  } else if (burst === "facet" || burst === "lattice") {
    const sides = Math.max(3, rays);
    for (const r of burst === "lattice" ? [1, .56] : [1]) {
      for (let i = 0; i <= sides; i++) {
        const a = i * tau / sides - Math.PI / 2;
        const x = Math.cos(a) * r, y = Math.sin(a) * r;
        if (!i) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
    }
    if (burst === "lattice") for (let i = 0; i < sides; i++) {
      const a = i * tau / sides - Math.PI / 2;
      ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a), Math.sin(a));
    }
  } else if (burst === "bore") {
    for (let i = 0; i <= rays * 10; i++) {
      const t = i / (rays * 10);
      const x = Math.sin(t * Math.PI * rays) * (.4 - .31 * t);
      const y = -.94 + t * 1.23;
      if (!i) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.moveTo(0, -.98); ctx.lineTo(0, .36);
  } else {
    const mark = burstMarks[burst];
    if (mark) {
      const upward = risingBursts.has(burst);
      const span = burst === "storm" || burst === "pillars" ? .65 : 2.5;
      for (let i = 0; i < rays; i++) {
        const t = rays === 1 ? .5 : i / (rays - 1);
        const angle = upward ? -Math.PI / 2 + (t - .5) * span : i * tau / rays - Math.PI / 2;
        ctx.save();
        if (burst === "scree" && !reducedMotion) ctx.translate(0, u * u * .65);
        if (burst === "surge") ctx.scale(1.15, .3);
        ctx.rotate(angle);
        const length = i % 2 ? .83 : 1;
        ctx.scale(length, length);
        ctx.stroke(mark);
        if (filledBursts.has(burst)) {
          ctx.globalAlpha *= .38;
          ctx.fill(mark);
        }
        ctx.restore();
      }
    }
  }
  ctx.stroke();
  ctx.restore();
}
