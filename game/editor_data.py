from hashlib import sha256
import json
from math import isfinite
from pathlib import Path
import re
from tempfile import NamedTemporaryFile
from threading import Lock


CATALOGS = {"characters", "perks", "weapons", "items", "enemies", "terrains"}
STAGE_FILE = re.compile(r"data/stages/[1-9][0-9]*/(?:Normal|Elite|Boss)/[a-z0-9-]+\.json")
REWARD_FILE = re.compile(r"data/stages/[1-9][0-9]*/rewards\.json")
STAGE_INDEX = "data/stages/index.json"
ROOMS = ("Normal", "Elite", "Boss")
MAX_REQUEST = 384 * 1024
WRITE_LOCK = Lock()
REWARD_RARITIES = {"Common", "Rare", "Epic", "Legendary"}
CHARACTER_STATS = {
    "maxShield", "shieldRegen", "minAimAngle", "maxAimAngle", "maxClimbAngle",
    "damageBonus", "critChance", "critDamage", "scrapGainBonus", "rarityBonus",
}


def data_path(root, path):
    if not isinstance(path, str) or not (
        path in {f"data/{name}.json" for name in CATALOGS}
        or path == STAGE_INDEX or STAGE_FILE.fullmatch(path) or REWARD_FILE.fullmatch(path)
    ):
        raise FileNotFoundError(path)
    file = root / path
    if file.resolve() != file or not file.is_file():
        raise FileNotFoundError(path)
    return file


def snapshot(root, path):
    raw = data_path(root, path).read_bytes()
    return {"data": json.loads(raw), "revision": sha256(raw).hexdigest()}


def validate_shape(value, sample, field):
    if isinstance(sample, bool):
        valid = isinstance(value, bool)
    elif isinstance(sample, (int, float)):
        valid = type(value) in (int, float)
    else:
        valid = type(value) is type(sample)
    if not valid:
        raise ValueError(field)
    if isinstance(sample, dict):
        for name, child in sample.items():
            if name not in value:
                raise ValueError(f"{field}.{name}")
            validate_shape(value[name], child, f"{field}.{name}")
    elif isinstance(sample, list) and sample and not isinstance(sample[0], (dict, list)):
        for child in value:
            validate_shape(child, sample[0], field)


def validate_points(points, minimum, field):
    if not isinstance(points, list) or len(points) < minimum:
        raise ValueError(field)
    for point in points:
        if not isinstance(point, list) or len(point) != 2 or any(type(n) not in (int, float) for n in point):
            raise ValueError(field)


def validate_record(root, path, key, value, previous, catalog):
    validate_shape(value, previous, key or "stage")
    if isinstance(value, dict) and "id" in previous and value["id"] != previous["id"]:
        raise ValueError("id")

    def references(group, ids, field):
        entries = snapshot(root, f"data/{group}.json")["data"]
        if any(not isinstance(entry, str) or entry not in entries for entry in ids):
            raise ValueError(field)
        return entries

    def asset(relative, folder, field):
        if not relative.startswith(folder) or (root / relative).resolve() != root / relative or not (root / relative).is_file():
            raise ValueError(field)

    if path == "data/characters.json":
        if value["health"] <= 0 or value["movement"] < 0 or not value["startingWeaponIds"]:
            raise ValueError("health / movement / startingWeaponIds")
        stats = value.get("stats", {})
        if not isinstance(stats, dict) or any(
            name not in CHARACTER_STATS or type(amount) not in (int, float) or not isfinite(amount) or amount < 0
            for name, amount in stats.items()
        ):
            raise ValueError("stats")
        if not 3 <= stats.get("minAimAngle", 25) <= stats.get("maxAimAngle", 60) <= 90:
            raise ValueError("stats.minAimAngle / stats.maxAimAngle")
        if stats.get("maxClimbAngle", 45) > 90 or stats.get("critChance", 0) > 100:
            raise ValueError("stats.maxClimbAngle / stats.critChance")
        references("weapons", value["startingWeaponIds"], "startingWeaponIds")
        references("perks", value["startingPerkIds"], "startingPerkIds")
        if value["enabled"] or "assets" in value:
            for name in ("hull", "barrel"):
                relative = value.get("assets", {}).get(name)
                if not isinstance(relative, str):
                    raise ValueError(f"assets.{name}")
                asset(relative, "assets/characters/", f"assets.{name}")
    elif path == "data/perks.json":
        if value["rarity"] not in REWARD_RARITIES | {"Starter"}:
            raise ValueError("rarity")
        templates = {}
        for perk in catalog.values():
            for effect in perk["effects"]:
                templates.setdefault(effect["type"], []).append(effect)
        if not value["effects"]:
            raise ValueError("effects")
        for effect in value["effects"]:
            if not isinstance(effect, dict) or not isinstance(effect.get("type"), str):
                raise ValueError("effects.type")
            if effect["type"] == "statBonus":
                stat, amount = effect.get("stat"), effect.get("amount")
                if (not isinstance(stat, str) or stat not in CHARACTER_STATS | {"health", "movement"}
                        or type(amount) not in (int, float) or not isfinite(amount)):
                    raise ValueError("effects.statBonus")
                continue
            variants = templates.get(effect["type"], [])
            if not any(effect_matches(effect, sample) for sample in variants):
                raise ValueError(f"effects.{effect['type']}")
        if value.get("requiredWeaponId", "") != "":
            references("weapons", [value["requiredWeaponId"]], "requiredWeaponId")
    elif path == "data/items.json":
        if value["effect"]["type"] != previous["effect"]["type"]:
            raise ValueError("effect.type")
        if value["effect"]["type"] != "trace" and value["effect"].get("amount", value["effect"].get("range", 0)) <= 0:
            raise ValueError("effect.amount / effect.range")
    elif path == "data/weapons.json":
        if not value["spread"] or any(type(angle) not in (int, float) for angle in value["spread"]):
            raise ValueError("spread")
        if value.get("rarity", "Common") not in REWARD_RARITIES:
            raise ValueError("rarity")
        for field in ("usage", "projectile"):
            if field in previous and value[field]["type"] != previous[field]["type"]:
                raise ValueError(f"{field}.type")
    elif path == "data/enemies.json":
        references("weapons", [value["weaponId"]], "weaponId")
        for attack in value.get("attackPattern", []):
            if not isinstance(attack, dict) or attack.get("type") not in ("shot", "wall", "charge"):
                raise ValueError("attackPattern.type")
            if "weaponId" in attack:
                references("weapons", [attack["weaponId"]], "attackPattern.weaponId")
    elif path == "data/terrains.json":
        points = value["points"] if isinstance(value, dict) else value
        validate_points(points, 2, "points")
        if any(a[0] >= b[0] for a, b in zip(points, points[1:])):
            raise ValueError("points.x")
        if isinstance(value, dict):
            for polygon in value.get("polygons", []):
                validate_points(polygon, 3, "polygons")
    elif path == STAGE_INDEX:
        for room in ROOMS:
            if key == "1" and len(value[room]) < (2 if room == "Normal" else 1):
                raise ValueError(room)
            for preset in value[room]:
                if not isinstance(preset, str) or not STAGE_FILE.fullmatch(preset):
                    raise ValueError(room)
                try:
                    data_path(root, preset)
                except FileNotFoundError:
                    raise ValueError(room) from None
        if not REWARD_FILE.fullmatch(value["rewards"]):
            raise ValueError("rewards")
        rewards = snapshot(root, value["rewards"])["data"]
        if key == "1" and any(rewards.get(room) is None for room in ROOMS):
            raise ValueError("rewards")
    elif STAGE_FILE.fullmatch(path):
        terrain = references("terrains", [value["terrainId"]], "terrainId")[value["terrainId"]]
        points = terrain["points"] if isinstance(terrain, dict) else terrain
        asset(value["background"], "assets/backgrounds/", "background")
        if not points[0][0] <= value["playerX"] <= points[-1][0]:
            raise ValueError("playerX")
        if not value["enemies"]:
            raise ValueError("enemies")
        for enemy in value["enemies"]:
            validate_shape(enemy, {"enemyId": "", "x": 0}, "enemies")
            references("enemies", [enemy["enemyId"]], "enemies.enemyId")
            if not points[0][0] <= enemy["x"] <= points[-1][0]:
                raise ValueError("enemies.x")
    elif REWARD_FILE.fullmatch(path):
        if value["scrap"]["min"] < 0 or value["scrap"]["min"] > value["scrap"]["max"]:
            raise ValueError("scrap")
        weights = value.get("perkRarityWeights")
        if "perkRarityWeights" in value:
            if not isinstance(weights, dict) or not weights.keys() <= REWARD_RARITIES or any(
                type(weight) not in (int, float) or weight < 0 for weight in weights.values()
            ):
                raise ValueError("perkRarityWeights")
        for entry in value["pool"]:
            groups = {"perk": "perks", "weapon": "weapons", "item": "items"}
            validate_shape(entry, {"type": "", "weight": 0}, "pool")
            kind = entry["type"]
            if kind not in groups or entry["weight"] < 0:
                raise ValueError("pool.type / pool.weight")
            if kind == "perk":
                if isinstance(entry.get("rarities"), list) and entry["rarities"]:
                    if any(not isinstance(rarity, str) or rarity not in REWARD_RARITIES for rarity in entry["rarities"]):
                        raise ValueError("pool.rarities")
                    continue
                if weights is not None and "id" not in entry and "ids" not in entry:
                    continue
            if kind == "item" and "id" not in entry and "ids" not in entry:
                continue
            ids = entry.get("ids", [entry.get("id")])
            if not isinstance(ids, list) or not ids:
                raise ValueError("pool.ids")
            references(groups[kind], ids, "pool.ids")


def effect_matches(effect, sample):
    try:
        required = {key: value for key, value in sample.items() if key not in ("condition", "minAngle")}
        validate_shape(effect, required, "effects")
        return "projectile" not in required or effect["projectile"]["type"] == required["projectile"]["type"]
    except ValueError:
        return False


def record_range(source, key, is_array):
    decoder = json.JSONDecoder()
    position = len(source) - len(source.lstrip()) + 1

    def skip_space(index):
        return index + len(source[index:]) - len(source[index:].lstrip())

    while True:
        start = skip_space(position)
        if is_array:
            value, end = decoder.raw_decode(source, start)
            if value["id"] == key:
                return start, end
        else:
            name, name_end = decoder.raw_decode(source, start)
            start = skip_space(skip_space(name_end) + 1)
            _, end = decoder.raw_decode(source, start)
            if name == key:
                return start, end
        position = skip_space(end) + 1


def save_record(root, path, payload):
    file = data_path(root, path)
    with WRITE_LOCK:
        raw = file.read_bytes()
        if sha256(raw).hexdigest() != payload["revision"]:
            raise RuntimeError("conflict")
        catalog = json.loads(raw)
        key, value = payload["key"], payload["value"]
        if STAGE_FILE.fullmatch(path):
            if key is not None:
                raise ValueError("id")
            previous = catalog
        elif not isinstance(key, str):
            raise ValueError("id")
        elif isinstance(catalog, list):
            previous = next((record for record in catalog if record["id"] == key), None)
        else:
            previous = catalog.get(key)
        if previous is None:
            raise ValueError("id")
        validate_record(root, path, key, value, previous, catalog)

        source = raw.decode("utf-8")
        newline = "\r\n" if "\r\n" in source else "\n"
        encoded = json.dumps(value, ensure_ascii=False, indent=2, allow_nan=False)
        if key is None:
            updated = newline.join(encoded.split("\n")) + newline
        else:
            start, end = record_range(source, key, isinstance(catalog, list))
            line = source[source.rfind("\n", 0, start) + 1:start]
            indent = line[:len(line) - len(line.lstrip())]
            updated = source[:start] + (newline + indent).join(encoded.split("\n")) + source[end:]
        if json.loads(updated) == catalog:
            return {"data": catalog, "revision": sha256(raw).hexdigest()}

        with NamedTemporaryFile(dir=file.parent, delete=False) as temporary:
            temporary_path = Path(temporary.name)
            try:
                temporary.write(updated.encode("utf-8"))
                temporary.close()
                temporary_path.replace(file)
            finally:
                temporary_path.unlink(missing_ok=True)
        return {"data": json.loads(updated), "revision": sha256(updated.encode("utf-8")).hexdigest()}
