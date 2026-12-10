function advanceWeaponMotion(shell, dt, surfaceAt, worldWidth, findContact) {
  if (shell.fuse) {
    const { target, offsetY, end } = shell.fuse;
    if (target) shell.x = target.x;
    shell.y = surfaceAt(shell.x) + offsetY;
    return shell.age >= end ? { type: "impact", direct: target?.hp > 0 ? target : null } : null;
  }

  if (shell.roll) {
    const roll = shell.roll;
    const { acceleration, speed } = shell.spec.projectile;
    const slope = (surfaceAt(shell.x + 6) - surfaceAt(shell.x - 6)) / 12;
    roll.vx = Math.max(-speed * 1.8, Math.min(speed * 1.8, roll.vx + slope * acceleration * dt));
    shell.x = Math.max(0, Math.min(worldWidth, shell.x + roll.vx * dt));
    shell.y = surfaceAt(shell.x) - 4;
    const direct = findContact(shell);
    if (direct || shell.age >= roll.end || shell.x === 0 || shell.x === worldWidth) {
      return { type: "impact", direct };
    }
    return null;
  }
}

function reactToWeaponContact(shell, direct, surfaceAt) {
  const effect = shell.spec.projectile;
  if (!effect) return false;
  if (effect.type === "delay") {
    shell.fuse = {
      target: direct,
      offsetY: direct ? shell.y - surfaceAt(direct.x) : 0,
      end: shell.age + effect.seconds
    };
    if (direct) shell.x = direct.x;
    return true;
  }
  if (direct) return false;
  if (effect.type === "roll") {
    shell.roll = { vx: (Math.sign(shell.vx) || 1) * effect.speed, end: shell.age + effect.seconds };
    return true;
  }
  if (effect.type !== "bounce" || (shell.bounceCount ?? 0) >= effect.contacts) return false;

  // The surface tangent makes a hillside redirect the rebound rather than acting flat.
  const slope = (surfaceAt(shell.x + 6) - surfaceAt(shell.x - 6)) / 12;
  const length = Math.hypot(slope, 1);
  const nx = slope / length;
  const ny = -1 / length;
  const incoming = shell.vx * nx + shell.vy * ny;
  if (incoming >= 0) return false;
  shell.vx = (shell.vx - 2 * incoming * nx) * effect.restitution;
  shell.vy = (shell.vy - 2 * incoming * ny) * effect.restitution;
  shell.y -= 2;
  shell.bounceCount = (shell.bounceCount ?? 0) + 1;
  return true;
}

function weaponApexEvent(shell, previousVy) {
  const effect = shell.spec.projectile;
  if (effect?.type !== "splitAtApex" || previousVy >= 0 || shell.vy < 0) return null;
  return { type: "split", shells: effect.offsets.map(offset => weaponChild(shell, effect, {
    vx: shell.vx * .72 + offset,
    vy: effect.verticalSpeed
  })) };
}

function weaponImpactChildren(shell) {
  const effect = shell.spec.projectile;
  if (effect?.type === "splitOnImpact") {
    return effect.offsets.map(offset => weaponChild(shell, effect, {
      y: shell.y - 12,
      vx: offset,
      vy: -effect.verticalSpeed
    }));
  }
  if (effect?.type === "skyStrike") {
    return effect.offsets.map(offset => weaponChild(shell, effect, {
      x: shell.x + offset,
      y: shell.y - effect.height,
      vx: 0,
      vy: effect.verticalSpeed
    }));
  }
  return [];
}

function weaponChild(shell, effect, motion) {
  return {
    spec: {
      ...shell.spec,
      projectile: null,
      damage: shell.spec.damage * effect.damageMultiplier,
      radius: shell.spec.radius * effect.radiusMultiplier,
      carve: shell.spec.carve * effect.radiusMultiplier
    },
    shooter: shell.shooter,
    age: 0,
    portalUntil: 0,
    trail: [],
    x: shell.x,
    y: shell.y,
    ...motion
  };
}

function buildWeaponTerrain(shell, surfaceAt, editTerrain) {
  const effect = shell.spec.projectile;
  if (effect?.type !== "build") return false;
  const ground = surfaceAt(shell.x);
  return editTerrain(shell.x, ground + effect.radius - effect.height, effect.radius, true);
}
