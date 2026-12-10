function advanceWeaponMotion(shell, dt, terrain, findContact) {
  if (shell.fuse) {
    const { target, offsetY, end } = shell.fuse;
    if (target) {
      shell.x = target.x;
      shell.y = target.y + offsetY;
    }
    return shell.age >= end ? { type: "impact", direct: target?.hp > 0 ? target : null } : null;
  }

  if (shell.roll) {
    const roll = shell.roll;
    const { acceleration, speed } = shell.spec.projectile;
    const foot = shell.y + 4;
    const left = terrain.support(shell.x - 6, foot);
    const right = terrain.support(shell.x + 6, foot);
    const slope = Math.max(-1, Math.min(1, (right - left) / 12));
    roll.vx = Math.max(-speed * 1.8, Math.min(speed * 1.8, roll.vx + slope * acceleration * dt));
    const fromX = shell.x;
    const fromY = shell.y;
    const x = Math.max(0, Math.min(terrain.width, fromX + roll.vx * dt));
    const support = terrain.support(x, foot);
    if (support > foot + 9) {
      shell.vx = roll.vx;
      shell.vy = 0;
      delete shell.roll;
      return undefined;
    }
    if (support < foot - 9) return { type: "impact", direct: null };
    shell.x = x;
    shell.y = support - 4;
    const contact = findContact(shell, fromX, fromY);
    if (contact || shell.age >= shell.rollEnd || x === 0 || x === terrain.width) {
      return { type: "impact", direct: contact?.target ?? null };
    }
    return null;
  }
}

function reactToWeaponContact(shell, direct, hit) {
  const effect = shell.spec.projectile;
  if (!effect) return false;
  if (effect.type === "delay") {
    shell.fuse = {
      target: direct,
      offsetY: direct ? shell.y - direct.y : 0,
      end: shell.age + effect.seconds
    };
    if (direct) shell.x = direct.x;
    return true;
  }
  if (direct) return false;
  if (effect.type === "roll") {
    if (hit.ny > -.5 || shell.age >= (shell.rollEnd ?? Infinity)) return false;
    const speed = shell.rollEnd === undefined ? effect.speed : Math.abs(shell.vx);
    shell.rollEnd ??= shell.age + effect.seconds;
    shell.roll = { vx: (Math.sign(shell.vx) || 1) * speed };
    shell.y -= 4;
    return true;
  }
  if (effect.type !== "bounce" || (shell.bounceCount ?? 0) >= effect.contacts) return false;

  const { nx, ny, faceX, faceY } = hit;
  const incoming = shell.vx * nx + shell.vy * ny;
  if (incoming >= 0) return false;
  shell.vx = (shell.vx - 2 * incoming * nx) * effect.restitution;
  shell.vy = (shell.vy - 2 * incoming * ny) * effect.restitution;
  shell.x += 1.5 * faceX;
  shell.y += 1.5 * faceY;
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
    const { nx = 0, ny = -1 } = shell.terrainHit ?? {};
    return effect.offsets.map(offset => weaponChild(shell, effect, {
      x: shell.x + 12 * nx,
      y: shell.y + 12 * ny,
      vx: nx * effect.verticalSpeed - ny * offset,
      vy: ny * effect.verticalSpeed + nx * offset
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

function buildWeaponTerrain(shell, direct, editTerrain) {
  const effect = shell.spec.projectile;
  if (effect?.type !== "build") return false;
  const hit = shell.terrainHit ?? { x: shell.x, y: direct?.y ?? shell.y, nx: 0, ny: -1 };
  const offset = effect.height - effect.radius;
  return editTerrain(hit.x + hit.nx * offset, hit.y + hit.ny * offset, effect.radius, true);
}
