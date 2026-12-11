const BASE_WEAPON_SLOTS = 3;
const ITEM_SLOTS = 4;

function createRunLoadout(character, weapons) {
  return {
    perks: new Set(character.startingPerkIds),
    weapons: character.startingWeaponIds.map(id => createWeaponState(id, weapons[id])),
    items: [],
    scrap: 0
  };
}

function restoreRunLoadout({ perks, weapons, items, scrap }) {
  return {
    perks: new Set(perks),
    weapons: weapons.map(weapon => Array.isArray(weapon) ? { id: weapon[0], ...weapon[1] } : weapon && { ...weapon }),
    items: items.flatMap(item => Array.isArray(item) ? Array(item[1]).fill(item[0]) : [item]),
    scrap
  };
}

function weaponSlotLimit(loadout, perks) {
  return BASE_WEAPON_SLOTS + perkAmount(perkEffects(loadout.perks, perks), "weaponSlotBonus");
}

function createWeaponState(id, { usage }) {
  return { id, shots: usage.shots, readyTurn: 1 };
}

function readyWeapon(loadout, turn) {
  return loadout.weapons.find(weapon => weapon?.readyTurn <= turn)?.id;
}

function spendWeapon(loadout, id, { usage }, turn, cooldownReduction = 0) {
  const index = loadout.weapons.findIndex(weapon => weapon?.id === id);
  const state = loadout.weapons[index];
  if (usage.type === "ammo" && --state.shots === 0) loadout.weapons[index] = null;
  if (usage.type === "cooldown") state.readyTurn = turn + Math.max(0, usage.turns - cooldownReduction) + 1;
}

function canReplaceRewardSlot(loadout, type, index) {
  return type === "weapon" ? Boolean(loadout.weapons[index] && loadout.weapons[index].id !== "shell")
    : Boolean(loadout.items[index]);
}

function grantCombatReward(loadout, { type, id }, catalog, replacementIndex) {
  if (type === "perk") {
    loadout.perks.add(id);
    return true;
  }
  const weapon = type === "weapon";
  const slots = weapon ? loadout.weapons : loadout.items;
  const limit = weapon ? weaponSlotLimit(loadout, catalog.perks) : ITEM_SLOTS;
  let index;
  if (slots.filter(Boolean).length >= limit) {
    if (!canReplaceRewardSlot(loadout, type, replacementIndex)) return false;
    index = replacementIndex;
  } else {
    index = slots.indexOf(null);
    if (index === -1) index = slots.length;
  }
  slots[index] = weapon ? createWeaponState(id, catalog.weapons[id]) : id;
  return true;
}

function perkEffects(ids, perks, weaponId) {
  return [...ids].flatMap(id => {
    const perk = perks[id];
    return !perk.requiredWeaponId || perk.requiredWeaponId === weaponId ? perk.effects : [];
  });
}

function perkAmount(effects, type) {
  return effects.reduce((total, effect) => effect.type === type ? total + effect.amount : total, 0);
}

function maximumHealth(character, effects) {
  return Math.max(1, character.health + perkAmount(effects, "maxHealthBonus") + statBonus(effects, "health"));
}

const CHARACTER_STAT_DEFAULTS = {
  maxShield: 0, shieldRegen: 0, minAimAngle: 25, maxAimAngle: 60, maxClimbAngle: 45,
  damageBonus: 0, critChance: 0, critDamage: 200, scrapGainBonus: 0, rarityBonus: 0
};

function statBonus(effects, stat) {
  return effects.reduce((total, effect) => effect.type === "statBonus" && effect.stat === stat
    ? total + effect.amount : total, 0);
}

function characterStats(character, effects) {
  const stats = Object.fromEntries(Object.entries(CHARACTER_STAT_DEFAULTS).map(([stat, fallback]) =>
    [stat, (character.stats?.[stat] ?? fallback) + statBonus(effects, stat)]));
  stats.health = maximumHealth(character, effects);
  stats.movement = Math.max(0, character.movement + statBonus(effects, "movement"));
  stats.maxShield = Math.max(0, Math.round(stats.maxShield));
  stats.shieldRegen = Math.max(0, Math.round(stats.shieldRegen));
  stats.minAimAngle = Math.max(3, Math.min(90, stats.minAimAngle));
  stats.maxAimAngle = Math.max(stats.minAimAngle, Math.min(90, stats.maxAimAngle));
  stats.maxClimbAngle = Math.max(0, Math.min(90, stats.maxClimbAngle));
  stats.critChance = Math.max(0, Math.min(100, stats.critChance));
  stats.critDamage = Math.max(0, stats.critDamage);
  return stats;
}

function applyTankDamage(tank, damage) {
  const shield = Math.min(tank.shield ?? 0, damage);
  if (shield > 0) {
    tank.shield -= shield;
    if (tank.shield === 0) tank.shieldBroken = true;
  }
  const health = Math.min(tank.hp, damage - shield);
  tank.hp -= health;
  if (tank.shieldBroken && shield + health > 0) tank.damagedWhileShieldBroken = true;
  return shield + health;
}

function refreshTurnStats(tank, stats) {
  tank.movementRemaining = stats.movement;
  if (tank.shieldBroken) {
    if (tank.damagedWhileShieldBroken) {
      tank.damagedWhileShieldBroken = false;
      return;
    }
    tank.shieldBroken = false;
  }
  tank.shield = Math.min(stats.maxShield, tank.shield + stats.shieldRegen);
}

function restSiteRecovery(hp, maxHp) {
  return Math.min(Math.floor(maxHp * .3), Math.max(0, maxHp - hp));
}

const SHOT_MULTIPLIER_FIELDS = {
  shotRadiusMultiplier: "radius", shotCarveMultiplier: "carve",
  speedMultiplier: "speedMultiplier", gravityMultiplier: "gravityMultiplier",
  directDamageMultiplier: "directDamageMultiplier", splashDamageMultiplier: "splashDamageMultiplier",
  selfDamageMultiplier: "selfDamageMultiplier", directRadiusMultiplier: "directRadiusMultiplier"
};

function matchesShotCondition(condition, weapon, shot) {
  if (!condition) return true;
  const within = (value, lower, upper) =>
    (lower === undefined || value >= lower) && (upper === undefined || value <= upper);
  return within(shot.angle, condition.minAngle, condition.maxAngle) &&
    within(shot.power, condition.minPower, condition.maxPower) &&
    within(shot.turn, condition.minTurn, condition.maxTurn) &&
    within(shot.healthRatio, condition.minHealthRatio, condition.maxHealthRatio) &&
    within(shot.targetDistance, condition.minDistance, condition.maxDistance) &&
    within(shot.elevation, condition.minElevation, condition.maxElevation) &&
    within(shot.enemyCount, condition.minEnemies, condition.maxEnemies) &&
    (!condition.turnCycle || shot.turn % condition.turnCycle.every === condition.turnCycle.remainder) &&
    (!condition.usage || weapon.usage.type === condition.usage) &&
    (!condition.plainShell || (weapon.spread.length === 1 && !weapon.projectile && !weapon.drill));
}

function applyShotEffects(weapon, effects, angle, nextShotMultiplier, context = {}) {
  const spec = { ...weapon, directRadiusMultiplier: weapon.directRadiusMultiplier ?? 1 };
  const shot = { ...context, angle: Math.min(angle, 180 - angle), healthRatio: context.hp / context.maxHp };
  let damageMultiplier = (nextShotMultiplier || 1) * Math.max(0, 1 + (context.damageBonus ?? 0) / 100);
  let spreadMultiplier = 1;
  let extraSpread = [];
  let drillDepthBonus = 0;
  for (const effect of effects) {
    if (!matchesShotCondition(effect.condition, weapon, shot)) continue;
    if (effect.minAngle !== undefined && shot.angle < effect.minAngle) continue;
    const field = SHOT_MULTIPLIER_FIELDS[effect.type];
    if (field) {
      spec[field] = (spec[field] ?? 1) * effect.amount;
      continue;
    }
    switch (effect.type) {
      case "shotDamageBonus": spec.damage += effect.amount; break;
      case "shotDamageMultiplier": damageMultiplier *= effect.amount; break;
      case "spreadMultiplier": spreadMultiplier *= effect.amount; break;
      case "addSpread": extraSpread = [...extraSpread, ...effect.offsets]; break;
      case "healOnDirect":
      case "terrainImpactHeal": spec[effect.type] = (spec[effect.type] ?? 0) + effect.amount; break;
      case "drillOnTerrainImpact": {
        const { depth, speed } = spec.drill ?? { depth: 0, speed: 0 };
        spec.drill = { depth: Math.max(depth, effect.depth), speed: Math.max(speed, effect.speed) };
        break;
      }
      case "drillDepthBonus": drillDepthBonus += effect.amount; break;
      case "projectile": spec.projectile ??= effect.projectile; break;
      case "buildRadiusMultiplier":
        if (spec.projectile?.type === "build") spec.projectile = { ...spec.projectile, radius: spec.projectile.radius * effect.amount };
        break;
      case "splitWidthMultiplier":
        if (["splitAtApex", "splitOnImpact"].includes(spec.projectile?.type)) {
          spec.projectile = { ...spec.projectile, offsets: spec.projectile.offsets.map(offset => offset * effect.amount) };
        }
        break;
      case "delayMultiplier":
        if (spec.projectile?.type === "delay") spec.projectile = { ...spec.projectile, seconds: spec.projectile.seconds * effect.amount };
        break;
      case "bounceContactsBonus":
        if (spec.projectile?.type === "bounce") spec.projectile = { ...spec.projectile, contacts: spec.projectile.contacts + effect.amount };
        break;
    }
  }
  spec.damage = Math.max(0, spec.damage * damageMultiplier);
  if (extraSpread.length || spreadMultiplier !== 1) {
    spec.spread = [...new Set([...spec.spread, ...extraSpread])].map(offset => offset * spreadMultiplier);
  }
  if (spec.drill && drillDepthBonus) spec.drill = { ...spec.drill, depth: spec.drill.depth + drillDepthBonus };
  return spec;
}

function rollCombatReward(rule, loadout, { perks, weapons }, stats, random = Math.random) {
  const { min, max } = rule.scrap;
  const baseScrap = min + Math.floor(random() * (max - min + 1)) + perkAmount(perkEffects(loadout.perks, perks), "scrapBonus");
  const scrap = Math.max(0, Math.round(baseScrap * (1 + stats.scrapGainBonus / 100)));
  const options = new Map();
  const ownedWeapons = new Set(loadout.weapons.filter(Boolean).map(weapon => weapon.id));
  const rarityWeights = rule.perkRarityWeights;
  const raritiesByRank = ["Common", "Rare", "Epic", "Legendary"];
  for (const entry of rule.pool) {
    const { type } = entry;
    const rarities = entry.rarities ?? (type === "perk" && entry.id === undefined && rarityWeights
      ? Object.keys(rarityWeights) : undefined);
    const matchingPerks = rarities && Object.keys(perks).filter(id => rarities.includes(perks[id].rarity));
    for (const id of entry.ids ?? matchingPerks ?? [entry.id]) {
      if (type === "weapon" && ownedWeapons.has(id)) continue;
      let weight = entry.weight ?? 1;
      if (type === "perk") {
        const perk = perks[id];
        if (!perk || loadout.perks.has(id) || (perk.requiredWeaponId && !ownedWeapons.has(perk.requiredWeaponId))) continue;
        if (rarityWeights) {
          if (!Object.hasOwn(rarityWeights, perk.rarity)) continue;
          weight *= rarityWeights[perk.rarity] * (perk.rewardWeight ?? 1);
        } else {
          weight *= perk.rewardWeight ?? 0;
        }
      }
      const rarity = (type === "perk" ? perks[id] : type === "weapon" ? weapons[id] : null)?.rarity;
      const rank = raritiesByRank.indexOf(rarity);
      if (rank > 0) weight *= Math.max(0, 1 + rank * stats.rarityBonus / 100);
      if (weight > 0) options.set(`${type}:${id}`, { type, id, weight });
    }
  }
  const choices = [];
  const candidates = [...options.values()];
  while (choices.length < rule.pickCount && candidates.length) {
    let roll = random() * candidates.reduce((total, candidate) => total + candidate.weight, 0);
    const index = candidates.findIndex(candidate => (roll -= candidate.weight) < 0);
    if (index === -1) break;
    const [{ type, id }] = candidates.splice(index, 1);
    choices.push({ type, id });
  }
  return { scrap, choices };
}
