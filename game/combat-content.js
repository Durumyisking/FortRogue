function createRunLoadout(character, weapons) {
  return {
    perks: new Set(character.startingPerkIds),
    weapons: new Map(character.startingWeaponIds.map(id => [id, createWeaponState(weapons[id])])),
    items: new Map(),
    scrap: 0
  };
}

function createWeaponState({ usage }) {
  return { shots: usage.shots, readyTurn: 1 };
}

function readyWeapon(loadout, turn) {
  return [...loadout.weapons].find(([, state]) => state.readyTurn <= turn)?.[0];
}

function spendWeapon(loadout, id, { usage }, turn) {
  const state = loadout.weapons.get(id);
  if (usage.type === "ammo" && --state.shots === 0) loadout.weapons.delete(id);
  if (usage.type === "cooldown") state.readyTurn = turn + usage.turns + 1;
}

function perkEffects(ids, perks, weaponId) {
  return [...ids].flatMap(id => {
    const perk = perks[id];
    return !perk.requiredWeaponId || perk.requiredWeaponId === weaponId ? perk.effects : [];
  });
}

function maximumHealth(character, effects) {
  return effects.reduce((hp, effect) => effect.type === "maxHealthBonus" ? hp + effect.amount : hp, character.health);
}

function applyShotEffects(weapon, effects, angle, nextShotMultiplier) {
  const spec = { ...weapon, directRadiusMultiplier: 1 };
  for (const effect of effects) {
    switch (effect.type) {
      case "shotDamageBonus": spec.damage += effect.amount; break;
      case "shotRadiusMultiplier": spec.radius *= effect.amount; break;
      case "directRadiusMultiplier":
        if (Math.min(angle, 180 - angle) >= effect.minAngle) spec.directRadiusMultiplier *= effect.amount;
        break;
      case "drillOnTerrainImpact": spec.drill = effect; break;
    }
  }
  spec.damage *= nextShotMultiplier || 1;
  return spec;
}

function rollCombatReward(rule, loadout, perks, random = Math.random) {
  const { min, max } = rule.scrap;
  const scrap = min + Math.floor(random() * (max - min + 1));
  const candidates = rule.pool.filter(({ type, id }) => {
    if (type === "weapon") return !loadout.weapons.has(id);
    if (type !== "perk") return true;
    const { requiredWeaponId } = perks[id];
    return !loadout.perks.has(id) && (!requiredWeaponId || loadout.weapons.has(requiredWeaponId));
  });
  const choices = [];
  while (choices.length < rule.pickCount && candidates.length) {
    const weights = candidates.map(({ type, id }) => type === "perk" ? perks[id].rewardWeight : 1);
    let roll = random() * weights.reduce((total, weight) => total + weight, 0);
    const index = weights.findIndex(weight => (roll -= weight) < 0);
    if (index === -1) break;
    choices.push(candidates.splice(index, 1)[0]);
  }
  return { scrap, choices };
}
