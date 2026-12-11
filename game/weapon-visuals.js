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

function drawWeaponProjectile(ctx, shell, reducedMotion) {
  const { x, y, age, trail, spec, childOf, roll, fuse } = shell;
  const { color, weaponId } = spec;
  const { width, radius, dotted } = childOf
    ? { width: childOf === "skyStrike" ? 2.3 : 2.1, radius: 2.7 }
    : weaponTrails[weaponId] ?? { width: 2.8, radius: 3.9, dotted: true };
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
    weaponVisualDot(ctx, x, y, 4 + (1 - remaining) * 1.4);
    ctx.restore();
    return;
  }

  const downhillSpeed = roll && weaponId === "roller" ? Math.abs(roll.vx) / spec.projectile.speed : 0;
  for (const [index, point] of trail.entries()) {
    const strength = (index + 1) / (trail.length + 1);
    ctx.globalAlpha = strength * (roll ? .58 : .76);
    if (dotted && !roll && shell.drillEnd === undefined) {
      weaponVisualDot(ctx, point.x, point.y, (.28 + strength * .42) * width);
    } else {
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

  if (childOf === "skyStrike") {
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
    weaponVisualDot(ctx, 0, 0, radius);
    ctx.fillStyle = "#fff9df";
    weaponVisualDot(ctx, 0, 0, radius * .65);
  }
  ctx.restore();
}

function sampleWeaponSurface(terrain, x, y, radius) {
  const points = [];
  const left = Math.max(0, x - radius);
  const right = Math.min(terrain.width, x + radius);
  for (let px = left; px <= right; px += 4) points.push([px, terrain.surface(px, y)]);
  return points;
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
    const distance = radius * (.19 + .81 * (1 - (1 - motion) ** 2));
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
          const height = Math.max(-radius * .60, Math.min(radius * .35, py - y)) - lift - offset * .29;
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
    const size = 15 + 13 * motion;
    ctx.beginPath();
    ctx.ellipse(0, -2, size, size * .3, 0, 0, Math.PI * 2);
    ctx.moveTo(-size - 4, -2);
    ctx.lineTo(-size + 5, -2);
    ctx.moveTo(size - 5, -2);
    ctx.lineTo(size + 4, -2);
    ctx.moveTo(0, -18);
    ctx.lineTo(0, -7);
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
