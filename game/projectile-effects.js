function advanceWeaponMotion(shell, dt, terrain, findContact, nearest) {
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
    const target = shell.spec.action?.type === "wander" ? nearest(shell) : null;
    const steering = target ? Math.sign(target.x - shell.x) * shell.spec.action.force : 0;
    roll.vx = Math.max(-speed * 1.8, Math.min(speed * 1.8, roll.vx + (slope * acceleration + steering) * dt));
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
  const contacts = (effect?.type === "bounce" ? effect.contacts : 0) + (shell.spec.extraBounces ?? 0);
  if (!direct && (shell.bounceCount ?? 0) < contacts) {
    const { nx, ny, faceX, faceY } = hit;
    const incoming = shell.vx * nx + shell.vy * ny;
    if (incoming >= 0) return false;
    const restitution = effect?.restitution ?? .67;
    shell.vx = (shell.vx - 2 * incoming * nx) * restitution;
    shell.vy = (shell.vy - 2 * incoming * ny) * restitution;
    shell.x += 1.5 * faceX;
    shell.y += 1.5 * faceY;
    shell.bounceCount = (shell.bounceCount ?? 0) + 1;
    if (shell.spec.bounceDamage) shell.spec = { ...shell.spec, damage: shell.spec.damage + shell.spec.bounceDamage };
    return true;
  }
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
    const direction = shell.spec.reverseRoll ? -1 : 1;
    shell.roll = { vx: (Math.sign(shell.vx) || 1) * direction * speed };
    shell.y -= 4;
    return true;
  }
  return false;
}

function weaponFlight(shell, dt, nearest) {
  const action = shell.spec.action;
  if (!action) return;
  if (action.type === "curve") shell.vx += action.force * Math.sin(shell.age * (action.frequency ?? 6)) * dt;
  if (action.type === "orbit") shell.vy += action.force * Math.cos(shell.age * 11) * dt;
  if (action.type !== "homing" && action.type !== "dive") return;
  const target = nearest(shell);
  if (!target || shell.age < (action.delay ?? .25)) return;
  const dx = target.x - shell.x;
  const dy = target.y - 13 - shell.y;
  if (action.type === "dive") {
    if (Math.abs(dx) < action.radius && dy > 0) {
      shell.vx *= .2;
      shell.vy = Math.max(shell.vy, action.speed);
    }
    return;
  }
  const distance = Math.hypot(dx, dy) || 1;
  const speed = Math.max(100, Math.hypot(shell.vx, shell.vy));
  const blend = Math.min(1, action.force * dt);
  shell.vx += (dx * speed / distance - shell.vx) * blend;
  shell.vy += (dy * speed / distance - shell.vy) * blend;
}

function weaponFlightChildren(shell) {
  const action = shell.spec.action;
  if (action?.type !== "flightDrops" || shell.age < (shell.nextDrop ?? action.interval)) return [];
  if ((shell.drops ?? 0) >= action.count) return [];
  shell.nextDrop = shell.age + action.interval;
  shell.drops = (shell.drops ?? 0) + 1;
  return [weaponChild(shell, action, { vx: 0, vy: action.speed })];
}

function weaponBounceChildren(shell) {
  const children = [];
  if (shell.spec.bounceBlast) {
    children.push(impactChild(shell, shell.x, shell.y, 0, shell.spec.bounceBlast));
  }
  if (shell.spec.bounceCopies > 1) {
    const angle = .17;
    children.push({ ...shell, trail: [],
      vx: shell.vx * Math.cos(angle) - shell.vy * Math.sin(angle),
      vy: shell.vx * Math.sin(angle) + shell.vy * Math.cos(angle) });
  }
  return children;
}

function weaponApexEvent(shell, previousVy) {
  if (previousVy >= 0 || shell.vy < 0) return null;
  const action = shell.spec.action;
  if (action?.type === "apexDrop") {
    return { type: "split", shells: Array.from({ length: action.count }, (_, i) =>
      weaponChild(shell, action, { vx: (i - (action.count - 1) / 2) * action.spacing, vy: action.speed })) };
  }
  const effect = shell.spec.projectile;
  if (effect?.type !== "splitAtApex" && !shell.spec.apexCopies && !shell.spec.apexGuide) return null;
  if (shell.transformedAtApex) return null;
  const offsets = shell.spec.apexCopies ? [-46, 46] : effect?.offsets ?? [0];
  const launch = effect?.type === "splitAtApex" ? effect : { damageMultiplier: .72, radiusMultiplier: .88 };
  return { type: "split", shells: offsets.map(offset => {
    const child = weaponChild(shell, launch, {
      vx: shell.vx * .72 + offset,
      vy: effect?.type === "splitAtApex" ? effect.verticalSpeed : 80,
      transformedAtApex: true
    });
    if (shell.spec.action?.type === "homing") child.spec.action = shell.spec.action;
    if (shell.spec.apexGuide) {
      child.spec.action = { type: "homing", force: 20, delay: 0 };
      child.spec.damage = shell.spec.damage * .1;
    }
    return child;
  }) };
}

function weaponImpactChildren(shell, terrain, direct, targets) {
  const action = shell.spec.action;
  const children = [];
  if (action?.type === "surfaceWave" || action?.type === "scatterBlast" || action?.type === "ringBlast") {
    for (let i = 0; i < action.count; i++) {
      const angle = 2 * Math.PI * i / action.count;
      const offset = action.type === "ringBlast" ? Math.cos(angle) * action.spacing
        : (i - (action.count - 1) / 2) * action.spacing;
      const x = Math.max(0, Math.min(terrain.width, shell.x + offset));
      const y = action.type === "ringBlast" ? shell.y + Math.sin(angle) * action.spacing
        : action.type === "surfaceWave" ? terrain.surface(x, shell.y) - 7 : shell.y - Math.abs(offset) * .35;
      children.push(impactChild(shell, x, y, .09 * (i + 1), action.damageMultiplier));
    }
  }
  if (action?.type === "chainHit") {
    const nearby = targets.filter(target => target.hp > 0 && target !== direct && target !== shell.shooter &&
      Math.abs(target.x - shell.x) < action.range).sort((left, right) => Math.abs(left.x - shell.x) - Math.abs(right.x - shell.x));
    nearby.slice(0, action.count).forEach((target, i) => {
      const child = impactChild(shell, target.x, target.y - 13, .12 * (i + 1), action.damageMultiplier, target);
      child.linkFrom = { x: shell.x, y: shell.y };
      children.push(child);
    });
  }
  for (let i = 0; i < (shell.spec.extraBlasts ?? 0); i++) {
    children.push(impactChild(shell, shell.x, shell.y, .16 * (i + 1), 1, direct));
  }
  const effect = shell.spec.projectile;
  if (effect?.type === "splitOnImpact") {
    const { nx = 0, ny = -1 } = shell.terrainHit ?? {};
    children.push(...effect.offsets.map(offset => weaponChild(shell, effect, {
      x: shell.x + 12 * nx,
      y: shell.y + 12 * ny,
      vx: nx * effect.verticalSpeed - ny * offset,
      vy: ny * effect.verticalSpeed + nx * offset
    })));
  }
  if (effect?.type === "skyStrike") {
    children.push(...effect.offsets.map((offset, index) => weaponChild(shell, effect, {
      x: shell.x + offset,
      y: shell.y - effect.height,
      vx: 0,
      vy: effect.verticalSpeed,
      startDelay: index * (effect.interval ?? 0),
      childOf: "skyStrike"
    })));
  }
  return children;
}

function impactChild(shell, x, y, delay, damageMultiplier, target = null) {
  return weaponChild(shell, { damageMultiplier, radiusMultiplier: 1 }, {
    x, y, vx: 0, vy: 0, fuse: { target, offsetY: -13, end: delay }
  });
}

function weaponChild(shell, effect, motion) {
  return {
    spec: {
      ...shell.spec,
      projectile: null,
      action: null,
      extraBlasts: 0,
      bounceBlast: 0,
      bounceCopies: 0,
      damage: shell.spec.damage * (effect.damageMultiplier ?? 1),
      radius: shell.spec.radius * (effect.radiusMultiplier ?? .65),
      carve: shell.spec.carve * (effect.radiusMultiplier ?? .65)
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
