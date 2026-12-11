// Family numbers match the rows in docs/SHELLSHOCK_CONTENT_MAPPING.md.
const namedWeaponReferences = {
  shell: 1, heavy: 1, scatter: 2, "fan-barrage": 2, skipshot: 3, ricochet: 3,
  drill: 4, "deep-drill": 4, creeper: 8, roller: 8, airburst: 10, cluster: 11,
  needle: 13, thunderhead: 20, quake: 23, bulwark: 31, levee: 31, sticky: 61
};

function weaponReference(id) {
  const numberedFamily = /^ordnance-(\d+)(?:-\d+)?$/.exec(id);
  return shellShockReferenceFamilies[(namedWeaponReferences[id] ?? Number(numberedFamily?.[1])) - 1];
}

function weaponPattern(id, reference = weaponReference(id)) {
  return id === "thunderhead" ? "electric" : reference?.pattern;
}

const weaponHeadPaths = Object.fromEntries(Object.entries(ordnanceOutlines).map(([shape, points]) => [
  shape, "M" + points.map(point => point.join(" ")).join("L") + "Z"
]));
Object.assign(weaponHeadPaths, {
  wheel: "M1 0A1 1 0 1 0-1 0A1 1 0 1 0 1 0ZM0-.82V.82M-.72 .42 .72-.42M-.72-.42 .72 .42",
  ring: "M1 0A1 1 0 1 0-1 0A1 1 0 1 0 1 0ZM.48 0A.48 .48 0 1 0-.48 0A.48 .48 0 1 0 .48 0Z",
  vortex: "M.98 .15A1 1 0 1 0-.98-.1A.72 .72 0 1 0 .36-.5A.39 .39 0 1 0 .12 .32",
  orb: "M1 0A1 1 0 1 0-1 0A1 1 0 1 0 1 0Z",
  numbers: "M-.84-.8H.26L.84-.22V.8H-.84ZM-.4-.25H.42M-.4 .28H.42",
  pellet: "M1.25 0 .4 .6-.85 .6-1.14 0-.85-.6.4-.6Z"
});
const weaponHeadShapes = Object.fromEntries(Object.entries(weaponHeadPaths).map(([id, path]) => [id, new Path2D(path)]));
const weaponMotionGlyphs = {
  streak: "M5 28 14 22M7 34 18 26",
  dash: "M4 28 8 26m4-2 4-2m-9 12 5-2",
  dot: "M5 29h.2m5-2h.2m5-2h.2M7 35h.2",
  spark: "M8 23v10m-5-5h10m3 3v5m-2.5-2.5h5",
  smoke: "M4 33c-4-5 6-7 8-4 1-5 4-7 8-7",
  liquid: "M5 27q4 4 8 0m-8 6q4 4 8 0t8 0"
};

function createOrdnanceIcons(weapons, standardIcons, namespace) {
  const icons = {};
  const variants = new Map();
  for (const [id, weapon] of Object.entries(weapons)) {
    if (standardIcons[id]) continue;
    const reference = weaponReference(id);
    const [trail] = ordnancePatterns.get(reference?.pattern) ?? ["streak"];
    const glyph = ["foam", "bubble"].includes(trail) ? "liquid" : trail;
    const head = reference?.shell ?? ({ drill: "drill", roller: "wheel", precision: "needle",
      cluster: "rhombus", terrain: "brick", fuse: "grenade", strike: "beacon", salvo: "pellet" })[weapon.family] ?? "orb";
    const key = head + "/" + glyph;
    const variant = variants.get(key) ?? 0;
    variants.set(key, variant + 1);

    const icon = document.createElementNS(namespace, "svg");
    icon.classList.add("run-icon");
    icon.setAttribute("viewBox", "0 0 40 40");
    icon.setAttribute("aria-hidden", "true");
    const motion = document.createElementNS(namespace, "path");
    motion.setAttribute("d", weaponMotionGlyphs[glyph]);
    const silhouette = document.createElementNS(namespace, "path");
    silhouette.setAttribute("d", weaponHeadPaths[head] ?? weaponHeadPaths.orb);
    silhouette.setAttribute("transform", "translate(24 16) rotate(-28) scale(8.6)");
    silhouette.setAttribute("vector-effect", "non-scaling-stroke");
    silhouette.setAttribute("fill", "currentColor");
    silhouette.setAttribute("fill-opacity", ".26");
    silhouette.setAttribute("fill-rule", "evenodd");
    icon.append(motion, silhouette);
    if (variant) {
      const detail = document.createElementNS(namespace, "path");
      const notchPositions = [21, 25, 29, 33];
      detail.setAttribute("d", notchPositions.filter((_, index) => variant & (1 << index))
        .map(x => `M${x} 34v-4`).join(""));
      icon.append(detail);
    }
    icons[id] = icon;
  }
  return icons;
}

const weaponTrails = {
  scatter: { width: 2.6, radius: 2.9 },
  heavy: { width: 5.2, radius: 5.8 },
  needle: { width: 1.7, radius: 2.4 },
  mortar: { width: 4.4, radius: 5, dotted: true },
  broadsides: { width: 2, radius: 2.5 },
  "fan-barrage": { width: 1.8, radius: 2.7 },
  airburst: { width: 3, radius: 4.3 },
  cluster: { width: 3.5, radius: 4.7 }
};

function weaponVisualDot(ctx, x, y, radius) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawWeaponProjectile(ctx, shell, reducedMotion, cssScale = 1) {
  const { x, y, age, trail, spec, childOf, roll, fuse } = shell;
  const { color, weaponId } = spec;
  const reference = weaponReference(weaponId);
  const pattern = weaponPattern(weaponId, reference);
  const [trailStyle] = ordnancePatterns.get(pattern) ?? ["dot"];
  const liquidTrail = trailStyle === "foam" || trailStyle === "bubble";
  const particleTrail = liquidTrail || trailStyle === "smoke" || trailStyle === "spark";
  const { width, radius, dotted } = childOf
    ? { width: 2.2, radius: 2.7 }
    : weaponTrails[weaponId] ?? { width: trailStyle === "streak" ? 3.3 : 2.8, radius: 4.4, dotted: trailStyle === "dot" };
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = ctx.fillStyle = ctx.shadowColor = color;
  ctx.shadowBlur = 8;

  if (fuse) {
    const remaining = Math.max(0, (fuse.end - age) / Math.max(.01, spec.projectile?.seconds ?? fuse.end));
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(x, y, 10, -Math.PI / 2, (-.5 + remaining * 2) * Math.PI);
    ctx.stroke();
    ctx.globalAlpha = reducedMotion ? 1 : .6 + .4 * Math.cos(remaining ** 2 * 19);
    ctx.translate(x, y);
    drawWeaponHead(ctx, reference?.shell, 4 + (1 - remaining) * 1.4, 0);
    ctx.restore();
    return;
  }

  const downhillSpeed = roll && weaponId === "roller" ? Math.abs(roll.vx) / spec.projectile.speed : 0;
  if (spec.visual) {
    const wakeWidth = width * Math.min(1.8, Math.max(1, 1 / cssScale));
    drawSignatureWake(ctx, shell, wakeWidth, reducedMotion);
  } else for (const [index, point] of trail.entries()) {
    const strength = (index + 1) / (trail.length + 1);
    ctx.globalAlpha = strength * (roll ? .58 : .76);
    if (particleTrail && !roll && shell.drillEnd === undefined) {
      if (index % 2) continue;
      const size = width * (trailStyle === "smoke" ? 1.7 - strength : .55 + strength * .5);
      const lift = trailStyle === "smoke" && !reducedMotion ? (1 - strength) * 9 : 0;
      ctx.globalAlpha *= trailStyle === "smoke" ? .38 : .78;
      if (liquidTrail) {
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(point.x, point.y, size, 0, Math.PI * 2);
        ctx.stroke();
      } else weaponVisualDot(ctx, point.x, point.y - lift, size);
    } else if (dotted && !roll && shell.drillEnd === undefined) {
      weaponVisualDot(ctx, point.x, point.y, (.28 + strength * .42) * width);
    } else {
      if (trailStyle === "dash" && !roll && shell.drillEnd === undefined && index % 3 === 0) continue;
      const next = trail[index + 1] ?? shell;
      ctx.lineWidth = (.3 + .7 * strength) * (roll ? 2 + downhillSpeed * 1.9 : width);
      const lift = roll ? 1.5 + downhillSpeed * 1.7 : 0;
      ctx.beginPath();
      ctx.moveTo(point.x, point.y - lift);
      ctx.lineTo(next.x, next.y - lift);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;

  if ((!spec.visual || spec.visual.wake === "tracer" || spec.visual.wake === "rails") &&
      !particleTrail && !roll && trail.length > 1 && shell.drillEnd === undefined) {
    const tail = trail[trail.length - 2];
    ctx.strokeStyle = "#fff9df";
    ctx.lineWidth = width * .45;
    ctx.beginPath();
    ctx.moveTo(tail.x, tail.y);
    ctx.lineTo(trail.at(-1).x, trail.at(-1).y);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.strokeStyle = color;
  }

  if (pattern === "laser") {
    const origin = shell.beamOrigin ?? { x: shell.launchX, y: shell.launchY };
    ctx.globalAlpha = .75;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(origin.x, origin.y);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.strokeStyle = "#fff9df";
    ctx.lineWidth = 1.25;
    ctx.stroke();
    ctx.globalAlpha = 1;
  } else if (childOf === "skyStrike" && pattern === "electric") {
    ctx.globalAlpha = .66;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(x, y - 56);
    ctx.lineTo(x + 4, y - 34);
    ctx.lineTo(x - 4, y - 20);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  ctx.translate(x, y);
  if (roll) {
    // Use the distance actually traveled so the rotation follows downhill acceleration.
    ctx.rotate(shell.rollAngle ?? 0);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 5.4, 0, Math.PI * 2);
    ctx.moveTo(-4, -2);
    ctx.lineTo(0, 0);
    ctx.lineTo(1, 5);
    ctx.stroke();
  } else if (spec.drill) {
    ctx.rotate(shell.drillEnd === undefined ? Math.atan2(shell.vy, shell.vx) : Math.PI / 2);
    const size = weaponId === "deep-drill" ? 1.27 : 1;
    ctx.scale(size, size);
    ctx.beginPath();
    ctx.moveTo(-6, -4);
    ctx.lineTo(1, -4);
    ctx.lineTo(8, 0);
    ctx.lineTo(1, 4);
    ctx.lineTo(-6, 4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#462c2b";
    ctx.lineWidth = 1.55;
    ctx.beginPath();
    const turn = reducedMotion ? 0 : Math.sin(age * 36) * 2;
    ctx.moveTo(-4 + turn, -3.5);
    ctx.lineTo(-2 - turn, 3.5);
    ctx.moveTo(1 + turn, -3.5);
    ctx.lineTo(3 - turn, 2.5);
    ctx.stroke();
  } else if (weaponId === "needle") {
    ctx.rotate(Math.atan2(shell.vy, shell.vx));
    ctx.fillRect(-7, -1.45, 14, 2.9);
    ctx.fillStyle = "#fff9df";
    ctx.fillRect(1, -.7, 7, 1.4);
  } else {
    drawWeaponHead(ctx, reference?.shell, radius, Math.atan2(shell.vy, shell.vx));
  }
  ctx.restore();
}

function drawWeaponHead(ctx, head, radius, angle) {
  const shape = weaponHeadShapes[head];
  if (!shape) {
    weaponVisualDot(ctx, 0, 0, radius);
    ctx.fillStyle = "#fff9df";
    weaponVisualDot(ctx, 0, 0, radius * .65);
    return;
  }
  ctx.rotate(angle);
  ctx.scale(radius, radius);
  ctx.fill(shape, "evenodd");
  ctx.lineWidth = 1 / radius;
  ctx.strokeStyle = "#fff9df";
  ctx.stroke(shape);
}

function sampleWeaponSurface(terrain, x, y, radius) {
  const points = [];
  const left = Math.max(0, x - radius);
  const right = Math.min(terrain.width, x + radius);
  for (let px = left; px <= right; px += 4) points.push([px, terrain.surface(px, y)]);
  return points;
}

function drawWeaponImpactAccent(ctx, { x, y, age, radius, color, impactStyle, linkFrom, beamFrom, motion, type }, reducedMotion) {
  if (age >= .48 || (type && impactStyle !== "fire")) return;
  if ((!impactStyle || impactStyle === "kinetic") && !beamFrom && !linkFrom && motion !== "pull") return;
  const progress = age / .48;
  const fade = 1 - progress;
  const travel = reducedMotion ? .45 : 1 - fade ** 2;
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = ctx.fillStyle = color;
  ctx.lineCap = "round";
  ctx.lineWidth = 1.8;
  ctx.globalAlpha = fade * .8;
  if (beamFrom) {
    ctx.beginPath();
    ctx.moveTo(beamFrom.x - x, beamFrom.y - y);
    ctx.lineTo(0, 0);
    ctx.lineWidth = 7 * fade;
    ctx.stroke();
    ctx.strokeStyle = "#fff9df";
    ctx.lineWidth = 1.5 * fade;
    ctx.stroke();
  } else if (linkFrom) {
    const dx = linkFrom.x - x;
    const dy = linkFrom.y - y;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (let i = 1; i < 7; i++) ctx.lineTo(dx * i / 7, dy * i / 7 + (i % 2 ? -9 : 9) * fade);
    ctx.lineTo(dx, dy);
    ctx.shadowColor = color;
    ctx.shadowBlur = 8;
    ctx.lineWidth = 3.8;
    ctx.stroke();
    ctx.strokeStyle = "#fff9df";
    ctx.lineWidth = 1.2;
    ctx.stroke();
  } else if (motion === "pull") {
    for (let arm = 0; arm < 3; arm++) {
      ctx.beginPath();
      for (let i = 0; i <= 12; i++) {
        const unit = i / 12;
        const angle = arm * 2 * Math.PI / 3 + unit * 2.3 + travel * 2.7;
        const distance = radius * (1.13 - travel * .55) * (.16 + unit * .84);
        ctx.lineTo(Math.cos(angle) * distance, Math.sin(angle) * distance * .65);
      }
      ctx.stroke();
    }
  } else if (impactStyle === "shock") {
    for (const offset of [0, .19]) {
      const wave = travel - offset;
      if (wave <= 0) continue;
      ctx.globalAlpha = fade * .78 * (1 - offset);
      ctx.beginPath();
      ctx.arc(0, 0, radius * (.23 + wave * 1.1), 0, 2 * Math.PI);
      ctx.stroke();
    }
  } else if (impactStyle === "fire" || impactStyle === "liquid" || impactStyle === "spark" || impactStyle === "dust") {
    const spread = radius * (.26 + travel * .74);
    const groundAccent = impactStyle === "fire" || impactStyle === "dust";
    for (let i = 0; i < 9; i++) {
      const phase = (i / 8) * (groundAccent ? Math.PI : 2 * Math.PI);
      const distance = spread * (.48 + (i % 3) * .26);
      const px = Math.cos(phase) * distance;
      const py = -Math.sin(phase) * distance * (groundAccent ? .52 : 1);
      const size = 2 + (i % 3);
      ctx.beginPath();
      if (impactStyle === "liquid") {
        ctx.ellipse(px, py - 3, size * .65, size, phase, 0, 2 * Math.PI);
      } else if (impactStyle === "spark") {
        ctx.moveTo(px - size, py);
        ctx.lineTo(px + size, py);
        ctx.moveTo(px, py - size);
        ctx.lineTo(px, py + size);
      } else {
        ctx.moveTo(px, py);
        ctx.lineTo(px + Math.cos(phase) * size, py - size * (impactStyle === "fire" ? 3 : 1.4));
      }
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawWeaponEffect(ctx, effect, reducedMotion, skyY) {
  const { type, x, y, color, age, radius } = effect;
  const lifetime = effect.lifetime ?? .72;
  const progress = age / lifetime;
  const fade = 1 - progress;
  const motion = reducedMotion ? .48 : progress;
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = ctx.fillStyle = ctx.shadowColor = color;
  ctx.shadowBlur = 9;
  ctx.globalAlpha = fade;

  if (type === "quake") {
    const distance = (effect.waveSpan ?? radius) * (.19 + .81 * (1 - (1 - motion) ** 2));
    for (const side of [-1, 1]) {
      for (const offset of [0, 11, 22]) {
        const front = distance - offset;
        if (front <= 2) continue;
        ctx.lineWidth = offset === 0 ? 3.4 : 1.6;
        ctx.globalAlpha = fade * (offset === 0 ? 1 : .6);
        ctx.beginPath();
        let started = false;
        for (const [px, py] of effect.surface) {
          const along = (px - x) * side;
          if (along < Math.max(0, front - 34) || along > front) continue;
          const crest = Math.min((along - front + 34) / 24, (front - along) / 10);
          const lift = 4 + crest * (offset === 0 ? 15 : 8);
          const height = py - y - lift - offset * .29;
          if (started) ctx.lineTo(px - x, height);
          else ctx.moveTo(px - x, height);
          started = true;
        }
        ctx.stroke();
      }
    }
    if (age < .16) {
      ctx.globalAlpha = (1 - age / .16) * .85;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-distance * .56, -3);
      ctx.lineTo(distance * .56, -3);
      ctx.stroke();
    }
  } else if (type === "strikeMark") {
    ctx.lineWidth = 1.8;
    const size = 10 + 21 * (1 - motion) ** 2;
    ctx.beginPath();
    ctx.ellipse(0, -2, size, size * .3, 0, 0, Math.PI * 2);
    ctx.moveTo(-size - 4, -2);
    ctx.lineTo(-size + 5, -2);
    ctx.moveTo(size - 5, -2);
    ctx.lineTo(size + 4, -2);
    ctx.moveTo(0, -18);
    ctx.lineTo(0, -7);
    ctx.stroke();
    ctx.globalAlpha = fade * .75;
    for (const [px, py] of effect.marks ?? []) {
      ctx.beginPath();
      ctx.ellipse(px - x, py - y - 3, size * .66, 3 + (1 - motion) * 3, 0, 0, 2 * Math.PI);
      ctx.moveTo(px - x - 4, py - y - 19);
      ctx.lineTo(px - x, py - y - 14);
      ctx.lineTo(px - x + 4, py - y - 19);
      ctx.stroke();
    }
  } else if (type === "column") {
    const height = Math.max(60, y - skyY);
    const width = Math.max(4, radius * (.18 + motion * .15));
    const beam = ctx.createLinearGradient(0, -height, 0, 0);
    beam.addColorStop(0, "transparent");
    beam.addColorStop(.4, color);
    beam.addColorStop(1, "#fffdf0");
    ctx.fillStyle = beam;
    ctx.globalAlpha = fade ** 2 * .7;
    ctx.fillRect(-width / 2, -height, width, height);
    ctx.globalAlpha = fade * .9;
    ctx.beginPath();
    ctx.ellipse(0, 0, width + radius * motion, 4 + 4 * motion, 0, 0, 2 * Math.PI);
    ctx.stroke();
  } else if (type === "lightning") {
    const height = Math.max(75, y - skyY);
    const joints = [1, .83, .71, .56, .43, .29, .18, .08, 0].map((fraction, i) => [
      Math.sin(x * .17 + i * 2.65) * 17 * Math.min(1, fraction * 5), -height * fraction
    ]);
    const bolt = new Path2D();
    bolt.moveTo(...joints[0]);
    for (const joint of joints.slice(1)) bolt.lineTo(...joint);
    const branches = new Path2D();
    for (const [index, side] of [[3, -1], [5, 1]]) {
      const [bx, by] = joints[index];
      branches.moveTo(bx, by);
      branches.lineTo(bx + side * 12, by + height * .064);
      branches.lineTo(bx + side * 7, by + height * .103);
      branches.lineTo(bx + side * 19, by + height * .148);
    }
    const outline = ctx.createLinearGradient(0, -height, 0, 0);
    outline.addColorStop(0, "transparent");
    outline.addColorStop(.42, color);
    ctx.strokeStyle = outline;
    ctx.globalAlpha = fade ** 2 * (reducedMotion ? .48 : .72);
    ctx.lineWidth = 5.5;
    ctx.stroke(bolt);
    ctx.lineWidth = 1.8;
    ctx.stroke(branches);
    ctx.shadowBlur = 0;
    ctx.globalAlpha = fade ** 3 * (reducedMotion ? .72 : 1);
    const core = ctx.createLinearGradient(0, -height, 0, 0);
    core.addColorStop(0, "transparent");
    core.addColorStop(.42, "#fffdf0");
    ctx.strokeStyle = core;
    ctx.lineWidth = 1.9;
    ctx.stroke(bolt);

    ctx.strokeStyle = color;
    ctx.globalAlpha = fade * .86;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -1, 5 + radius * motion, 3 + 6 * motion, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (type === "build") {
    ctx.lineWidth = 3;
    for (const { x: px, top, bottom } of effect.surface) {
      const height = bottom - top;
      const rise = height * (.25 + .75 * (1 - (1 - motion) ** 2));
      ctx.beginPath();
      ctx.moveTo(px - x, bottom - y - rise);
      ctx.lineTo(px - x, bottom - y - Math.max(0, rise - 9 - height * .2));
      ctx.stroke();
    }
  } else if (type === "split") {
    ctx.lineWidth = 2.2;
    for (const angle of effect.directions) {
      const reach = 8 + 28 * motion;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * reach * .36, Math.sin(angle) * reach * .36);
      ctx.lineTo(Math.cos(angle) * reach, Math.sin(angle) * reach);
      ctx.stroke();
    }
    ctx.fillStyle = "#fff9df";
    weaponVisualDot(ctx, 0, 0, 2 + fade * 3.5);
  } else if (type === "bounce") {
    ctx.rotate(effect.angle);
    const reach = 8 + 18 * motion;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-reach * .4, -reach * .35);
    ctx.lineTo(0, 0);
    ctx.lineTo(reach, 0);
    ctx.moveTo(3, 3);
    ctx.lineTo(reach * .62, 7);
    ctx.stroke();
  }
  ctx.restore();
}
