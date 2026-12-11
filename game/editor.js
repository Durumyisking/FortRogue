const openDataEditor = (() => {
  const panel = document.querySelector("#editor-panel");
  const categories = panel.querySelector("#editor-categories");
  const records = panel.querySelector("#editor-records");
  const search = panel.querySelector("#editor-search");
  const documentHeader = panel.querySelector("#editor-document-header");
  const title = panel.querySelector("#editor-title");
  const pathLabel = panel.querySelector("#editor-path");
  const fields = panel.querySelector("#editor-fields");
  const status = panel.querySelector("#editor-status");
  const saveButton = panel.querySelector("#editor-save");
  const resetButton = panel.querySelector("#editor-reset");
  const applyButton = panel.querySelector("#editor-apply");
  const preview = panel.querySelector("#editor-terrain");
  const indexPath = "data/stages/index.json";
  const rooms = ["Normal", "Elite", "Boss"];
  const roomNames = { Normal: "일반", Elite: "정예", Boss: "보스" };
  const rewardRarities = { Common: "일반", Rare: "희귀", Epic: "영웅", Legendary: "전설" };
  const rarities = { Starter: "시작", ...rewardRarities };
  const characterStatLabels = {
    health: "최대 체력", movement: "턴당 연료량", maxShield: "최대 실드", shieldRegen: "턴당 실드 재생",
    minAimAngle: "최소 조준각 (°)", maxAimAngle: "최대 조준각 (°)", maxClimbAngle: "최대 등판 각도 (°)",
    damageBonus: "피해 보너스 (%)", critChance: "치명타 확률 (%)", critDamage: "치명타 피해 배율 (%)",
    scrapGainBonus: "고철 획득 보너스 (%)", rarityBonus: "희귀도 보너스 (%)"
  };
  const usageTypes = { unlimited: "무제한", ammo: "탄약", cooldown: "재사용 대기" };
  const iconNames = {
    perk: "특성", "perk-barrel": "강화 포신", "perk-fuse": "광역 신관", "perk-arc": "고각 연습",
    health: "체력", movement: "이동", scrap: "고철", battle: "전투", elite: "정예", event: "이벤트",
    shop: "상점", treasure: "보물", rest: "휴식", boss: "보스", shell: "포탄", clock: "시간",
    stairs: "계단", menu: "메뉴", jetpack: "제트팩", "shell-heavy": "중포탄",
    "shell-salvo": "산개탄", "shell-needle": "정밀탄"
  };
  const groups = {
    characters: "캐릭터", terrains: "맵·지형", stages: "스테이지", enemies: "적",
    weapons: "무기", items: "아이템", perks: "특성(퍽)", rewards: "보상"
  };
  const labels = {
    ...characterStatLabels,
    name: "이름", description: "설명", enabled: "활성화", unlockedByDefault: "기본 해금",
    health: "체력", movement: "이동 거리", startingWeaponIds: "시작 무기 ID", startingPerkIds: "시작 특성 ID",
    assets: "에셋", hull: "차체", barrel: "포신", points: "지형 좌표", polygons: "공중 지형 좌표",
    background: "배경 에셋", terrainId: "지형 ID", playerX: "플레이어 시작 X", enemies: "적 배치",
    weaponId: "무기 ID", shotDamage: "포탄 피해", shotColor: "포탄 색상", attackPattern: "공격 패턴",
    damage: "피해", radius: "폭발 반경", carve: "지형 파괴 범위", spread: "발사 각도 오프셋",
    usage: "사용 방식", shots: "잔탄", turns: "대기 턴", projectile: "투사체", color: "색상", family: "계열",
    effect: "효과", effects: "효과", type: "타입", amount: "수치", condition: "발동 조건",
    minProjectiles: "최소 발사 수", projectileType: "투사체 타입", interval: "낙하 간격 (초)",
    depth: "깊이", speed: "속도", range: "범위", requiredWeaponId: "필요 무기",
    rarity: "등급", icon: "아이콘", rewardWeight: "개별 보상 가중치", lab: "실험실 특성 우선 표시",
    perkRarityWeights: "퍽 희귀도 가중치", ...rewardRarities,
    scrap: "고철", min: "최소", max: "최대", pickCount: "선택지 수", pool: "보상 후보", weaponDrop: "무기 보상",
    ...roomNames, rewards: "보상 파일", stats: "기본 스탯", stat: "대상 스탯", statBonus: "스탯 증감"
  };
  const revisions = new Map();
  let group;
  let entries = [];
  let weaponChoices = [];
  let editorWeaponIcons;
  let terrainChoices = [];
  let iconChoices = [];
  let selected;
  let readValue;
  let dirty = false;
  let busy = false;

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function button(text, className) {
    const node = element("button", text, className);
    node.type = "button";
    return node;
  }

  function notice(message, tone = "") {
    status.textContent = message;
    status.dataset.tone = tone;
    status.hidden = !message;
  }

  async function request(path, update) {
    const endpoint = "/__editor/file?" + new URLSearchParams({ path });
    const response = await fetch(endpoint, update && {
      method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(update)
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (response.status === 409) {
        throw new Error("디스크의 파일이 바뀌었어요. 되돌리기로 최신 파일을 열 수 있어요.");
      }
      if (response.status === 400) throw new Error(`데이터 값을 확인해 주세요. ${result.field ?? ""}`);
      if (response.status === 500) throw new Error("디스크에 저장할 수 없어요. 파일 권한을 확인해 주세요.");
      throw new Error("데이터를 열 수 없어요. FortRogue.bat로 실행한 게임에서 다시 시도해 주세요.");
    }
    revisions.set(path, result.revision);
    return result.data;
  }

  async function catalogEntries(path, getLabel) {
    const data = await request(path);
    return Object.entries(data).map(([key, value]) => {
      const id = Array.isArray(data) ? value.id : key;
      return { path, key: id, value, label: getLabel?.(id, value) ?? value?.name ?? id };
    });
  }

  async function getIconChoices() {
    const response = await fetch("game/run-icons.svg");
    if (!response.ok) return [];
    const sprite = new DOMParser().parseFromString(await response.text(), "image/svg+xml");
    const perkIcons = sprite.querySelectorAll('symbol[id^="perk-"]');
    const otherIcons = sprite.querySelectorAll('symbol[id]:not([id="perk"], [id^="perk-"])');
    return [...perkIcons, ...otherIcons].map(({ id }) => [id, iconNames[id] ?? id]);
  }

  async function getEntries() {
    if (group !== "stages" && group !== "rewards") return catalogEntries(`data/${group}.json`);
    const chapters = await catalogEntries(indexPath, id => `${id}막 구성`);
    const chapterEntries = await Promise.all(chapters.map(async chapter => {
      const act = `${chapter.key}막`;
      if (group === "rewards") {
        return catalogEntries(chapter.value.rewards, key => `${act} · ${roomNames[key] ?? key}`);
      }
      const stages = rooms.flatMap(room => chapter.value[room].map(path => ({ room, path })));
      const encounters = await Promise.all(stages.map(async ({ room, path }) => {
        const value = await request(path);
        return { path, key: null, value, label: value.name, detail: `${act} · ${roomNames[room]}` };
      }));
      return [chapter, ...encounters];
    }));
    return chapterEntries.flat();
  }

  function recordIcon(entry) {
    if (group === "perks") return runIcon(entry.value.icon || "perk");
    if (group === "weapons") return weaponIcon(entry.key, editorWeaponIcons);
    if (group === "items") return runIcon(itemIcons[entry.value.effect.type] ?? "treasure");
  }

  function renderRecords(restoreFocus = false) {
    const query = search.value.trim().toLowerCase();
    const matching = entries.filter(entry => [entry.label, entry.key, entry.value?.id, entry.detail]
      .some(text => text?.toLowerCase().includes(query)));
    const buttons = matching.map(entry => {
      const active = entry === selected;
      const control = button("", "editor-record");
      control.setAttribute("aria-current", String(active));
      const icon = recordIcon(entry);
      if (icon) {
        icon.classList.add("editor-record-icon");
        control.classList.add("editor-record-with-icon");
        control.append(icon);
      }
      const copy = element("span", "", "editor-record-copy");
      copy.append(element("strong", entry.label));
      const id = entry.key ?? entry.value?.id;
      const detail = [entry.detail, id === entry.label ? "" : id].filter(Boolean).join(" · ");
      if (detail) copy.append(element("small", detail));
      control.append(copy);
      control.addEventListener("click", () => {
        if (entry !== selected && canDiscard()) {
          openRecord(entry);
          renderRecords(true);
        }
      });
      return control;
    });
    records.replaceChildren(...buttons);
    if (!matching.length) records.append(element("p", "검색 결과가 없어요.", "editor-empty"));
    if (restoreFocus) records.querySelector('[aria-current="true"]')?.focus();
  }

  function canDiscard() {
    return !busy && (!dirty || window.confirm("저장하지 않은 변경을 버릴까요?"));
  }

  function updateActions() {
    saveButton.disabled = busy || !dirty;
    resetButton.disabled = busy || !dirty;
    applyButton.disabled = busy;
    fields.inert = busy;
  }

  function updateEntries(path, data) {
    for (const entry of entries) {
      if (entry.path !== path) continue;
      entry.value = Array.isArray(data) ? data.find(value => value.id === entry.key)
        : entry.key === null ? data : data[entry.key];
      entry.label = entry.value?.name ?? entry.label;
    }
    entries = entries.filter(entry => entry.value !== undefined);
  }

  function jsonText(value) {
    if (value.length && value.every(point => Array.isArray(point) && point.every(Number.isFinite))) {
      return `[\n  ${value.map(point => JSON.stringify(point)).join(",\n  ")}\n]`;
    }
    return JSON.stringify(value, null, 2);
  }

  function selectField(name, value, choices) {
    const node = element("label", "", "editor-field");
    const select = element("select");
    select.append(...choices.map(([id, label]) => new Option(label, id)));
    if (!choices.some(([id]) => id === value)) select.append(new Option(value, value));
    select.value = value;
    node.append(element("span", labels[name] ?? name), select);
    return { node, read: () => select.value };
  }

  function iconField(initialValue) {
    let value = initialValue;
    const choices = new Map([["", "기본 아이콘"], ...iconChoices]);
    if (!choices.has(value)) choices.set(value, iconNames[value] ?? value);
    const spriteId = id => id === "perk" || iconChoices.some(([key]) => key === id) ? id : "perk";
    const node = element("div", "", "editor-field");
    const label = element("span", labels.icon);
    label.id = "editor-icon-label";
    const trigger = button("", "editor-icon-trigger");
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.setAttribute("aria-labelledby", "editor-icon-label editor-icon-value");
    const currentIcon = runIcon(spriteId(value));
    const currentName = element("span", choices.get(value));
    currentName.id = "editor-icon-value";
    trigger.append(currentIcon, currentName);

    const dialog = element("dialog", "", "editor-icon-dialog");
    dialog.setAttribute("aria-labelledby", "editor-icon-dialog-title");
    const heading = element("h2", "아이콘 선택");
    heading.id = "editor-icon-dialog-title";
    const close = button("닫기", "editor-button");
    close.addEventListener("click", () => dialog.close());
    const header = element("div", "", "editor-icon-dialog-header");
    header.append(heading, close);
    const grid = element("div", "", "editor-icon-grid");

    const tiles = new Map();
    for (const [id, name] of choices) {
      const tile = button("", "editor-icon-option");
      tile.title = name;
      tile.setAttribute("aria-pressed", String(id === value));
      tile.tabIndex = id === value ? 0 : -1;
      tile.append(runIcon(spriteId(id)), element("span", name));
      tile.addEventListener("click", () => {
        if (id !== value) {
          tiles.get(value).setAttribute("aria-pressed", "false");
          value = id;
          tile.setAttribute("aria-pressed", "true");
          currentIcon.querySelector("use").setAttribute("href", `game/run-icons.svg#${spriteId(id)}`);
          currentName.textContent = name;
          markDirty();
        }
        dialog.close();
      });
      tiles.set(id, tile);
      grid.append(tile);
    }

    function focusTile(tile) {
      grid.querySelector('[tabindex="0"]').tabIndex = -1;
      tile.tabIndex = 0;
      tile.focus();
    }

    grid.addEventListener("keydown", event => {
      const items = [...grid.children];
      const index = items.indexOf(event.target);
      const columns = getComputedStyle(grid).gridTemplateColumns.split(" ").length;
      const next = {
        ArrowLeft: index - 1, ArrowRight: index + 1, ArrowUp: index - columns, ArrowDown: index + columns,
        Home: 0, End: items.length - 1
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      if (items[next]) focusTile(items[next]);
    });
    trigger.addEventListener("click", () => {
      dialog.showModal();
      focusTile(tiles.get(value));
    });
    dialog.addEventListener("close", () => trigger.focus({ preventScroll: true }));
    dialog.addEventListener("click", event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
        dialog.close();
      }
    });
    dialog.append(header, grid);
    node.append(label, trigger, dialog);
    return { node, read: () => value };
  }

  function field(name, value) {
    const label = labels[name] ?? name;
    if (value && typeof value === "object" && !Array.isArray(value)) {
      const box = element("fieldset", "", "editor-group");
      box.append(element("legend", label));
      const rows = name === "perkRarityWeights" ? Object.keys(rewardRarities).map(key => [key, value[key] ?? 0])
        : Object.entries(value);
      const children = rows.map(([key, child]) => [key, field(key, child)]);
      box.append(...children.map(([, child]) => child.node));
      return { node: box, read: () => Object.fromEntries(children.map(([key, child]) => [key, child.read()])) };
    }
    if (typeof value === "string") {
      if (name === "rarity") return selectField(name, value, Object.entries(group === "weapons" ? rewardRarities : rarities));
      if (name === "stat") return selectField(name, value, Object.entries(characterStatLabels));
      if (name === "icon") return iconField(value);
      if (name === "usage") return selectField(name, value, Object.entries(usageTypes));
      if (name === "family") {
        const families = new Set(entries.map(entry => entry.value.family));
        return selectField(name, value, [...families].map(id => [id, id]));
      }
      if (name === "terrainId") return selectField(name, value, terrainChoices);
      if (name === "requiredWeaponId") return selectField(name, value, [["", "제한 없음"], ...weaponChoices]);
      if (name === "weaponId") return selectField(name, value, weaponChoices);
    }
    const list = Array.isArray(value);
    const node = element("label", "", "editor-field");
    const control = element(list || name === "description" ? "textarea" : "input");
    if (list) {
      node.classList.add("editor-json");
      control.value = jsonText(value);
      control.rows = Math.min(9, Math.max(3, control.value.split("\n").length));
      control.spellcheck = false;
    } else if (typeof value === "boolean") {
      node.classList.add("editor-flag");
      control.type = "checkbox";
      control.checked = value;
    } else {
      if (typeof value === "number") {
        control.type = "number";
        control.step = "any";
        control.required = true;
        if (Object.hasOwn(rewardRarities, name)) control.min = "0";
      } else if ((name === "color" || name === "shotColor") && /^#[\da-f]{6}$/i.test(value)) {
        control.type = "color";
      }
      control.value = value ?? "";
      control.readOnly = name === "id" || name === "type";
      if (control.tagName === "TEXTAREA") control.rows = 2;
    }
    node.append(element("span", label));
    if (["hull", "barrel", "background"].includes(name)) {
      const folder = name === "background" ? "assets/backgrounds/" : "assets/characters/";
      const row = element("span", "", "editor-visual-field");
      const asset = element("img", "", "editor-asset-preview");
      asset.alt = "";
      const update = () => {
        const path = control.value;
        asset.hidden = !path.startsWith(folder) || path.split("/").includes("..");
        if (asset.hidden) asset.removeAttribute("src");
        else asset.src = path;
      };
      asset.addEventListener("error", () => { asset.hidden = true; });
      control.addEventListener("change", update);
      update();
      row.append(control, asset);
      node.append(row);
    } else {
      node.append(control);
    }
    return {
      node,
      read() {
        if (list) {
          try {
            const parsed = JSON.parse(control.value, (_key, entry) => {
              if (typeof entry === "number" && !Number.isFinite(entry)) throw new Error();
              return entry;
            });
            if (Array.isArray(parsed)) return parsed;
          } catch {}
          throw new Error(`${label}에 JSON 배열을 입력해 주세요.`);
        }
        if (typeof value === "boolean") return control.checked;
        if (typeof value === "number") {
          if (!Number.isFinite(control.valueAsNumber)) throw new Error(`${label}에 숫자를 입력해 주세요.`);
          return control.valueAsNumber;
        }
        return control.value;
      }
    };
  }

  function perkEffectsField(effects) {
    const box = element("fieldset", "", "editor-group editor-effects");
    box.append(element("legend", labels.effects));
    const effectList = element("div", "", "editor-effect-list");
    const picker = element("select");
    picker.setAttribute("aria-label", "추가할 특성 효과");
    const templates = new Map([["statBonus", { effect: { type: "statBonus", stat: "health", amount: 0 }, name: labels.statBonus }]]);
    for (const entry of entries) {
      for (const effect of entry.value.effects) {
        if (effect.type === "statBonus") continue;
        const condition = Object.keys(effect.condition ?? {}).join(",");
        const signature = [effect.type, effect.projectile?.type, condition, effect.minAngle !== undefined].join("/");
        if (!templates.has(signature)) {
          const name = condition || effect.projectile || effect.minAngle !== undefined
            ? `${effect.type} · ${entry.label}` : effect.type;
          templates.set(signature, { effect, name });
        }
      }
    }
    for (const [key, { name }] of [...templates].sort((a, b) => a[1].name.localeCompare(b[1].name))) {
      picker.append(new Option(name, key));
    }
    const add = button("효과 추가", "editor-button");
    const addRow = element("div", "", "editor-effect-add");
    addRow.append(picker, add);
    const controls = new Set();
    function addEffect(effect, focus = false) {
      const { type, ...parameters } = effect;
      const control = field(type, parameters);
      const read = () => ({ type, ...control.read() });
      const remove = button("효과 제거", "editor-button editor-remove");
      remove.setAttribute("aria-label", `${type} 효과 제거`);
      remove.addEventListener("click", () => {
        controls.delete(read);
        control.node.remove();
        add.focus();
        markDirty();
      });
      control.node.append(remove);
      controls.add(read);
      effectList.append(control.node);
      if (focus) remove.focus();
    }
    for (const effect of effects) addEffect(effect);
    add.addEventListener("click", () => {
      addEffect(templates.get(picker.value).effect, true);
      markDirty();
    });
    box.append(effectList, addRow);
    return {
      node: box,
      read() {
        if (!controls.size) throw new Error("효과를 하나 이상 지정해 주세요.");
        return [...controls].map(read => read());
      }
    };
  }

  function drawTerrain(value) {
    const points = Array.isArray(value) ? value : value?.points;
    const polygons = value?.polygons ?? [];
    if (!Array.isArray(points) || !Array.isArray(polygons) || points.length < 2) return;
    const shapes = [points, ...polygons];
    const all = shapes.flat();
    if (!all.every(point => Array.isArray(point) && point.length === 2 && point.every(Number.isFinite))) return;
    const ctx = preview.getContext("2d");
    const { width, height } = preview;
    const minX = Math.min(...all.map(([x]) => x));
    const maxX = Math.max(...all.map(([x]) => x));
    const minY = Math.min(...all.map(([, y]) => y));
    const maxY = Math.max(...all.map(([, y]) => y));
    const xAt = x => 26 + (x - minX) / Math.max(1, maxX - minX) * (width - 52);
    const yAt = y => 22 + (y - minY) / Math.max(1, maxY - minY) * (height - 64);
    ctx.clearRect(0, 0, width, height);
    for (const shape of shapes) {
      if (!shape.length) continue;
      ctx.beginPath();
      for (const [index, [x, y]] of shape.entries()) {
        if (index) ctx.lineTo(xAt(x), yAt(y));
        else ctx.moveTo(xAt(x), yAt(y));
      }
      ctx.strokeStyle = "#74f4d9";
      ctx.lineWidth = 2.5;
      if (shape !== points) ctx.closePath();
      ctx.stroke();
      if (shape === points) {
        ctx.lineTo(xAt(shape.at(-1)[0]), height);
        ctx.lineTo(xAt(shape[0][0]), height);
      }
      ctx.fillStyle = "rgba(116,244,217,.12)";
      ctx.fill();
    }
  }

  function openRecord(entry) {
    selected = entry;
    title.textContent = entry.label;
    pathLabel.textContent = entry.path + (entry.key === null ? "" : ` · ${entry.key}`);
    documentHeader.hidden = false;
    preview.hidden = group !== "terrains";
    dirty = false;
    updateActions();
    notice("");
    if (entry.value === null) {
      fields.replaceChildren();
      notice("설정된 보상 규칙이 없어요.");
    } else if (Array.isArray(entry.value)) {
      const control = field("points", entry.value);
      fields.replaceChildren(control.node);
      readValue = control.read;
    } else {
      let data = { ...entry.value };
      if (group === "characters") data.assets ??= { hull: "", barrel: "" };
      if (group === "perks") {
        const { name, description, rarity, icon = "", requiredWeaponId = "", lab = false, effects, ...extra } = data;
        data = { name, description, rarity, icon, requiredWeaponId, lab, ...extra, effects };
      }
      const controls = Object.entries(data).map(([key, value]) =>
        [key, key === "effects" && group === "perks" ? perkEffectsField(value) : field(key, value)]);
      fields.replaceChildren(...controls.map(([, control]) => control.node));
      readValue = () => {
        const value = Object.fromEntries(controls.map(([key, control]) => [key, control.read()]));
        if (group === "characters" && !value.enabled && !entry.value.assets && !value.assets.hull && !value.assets.barrel) {
          delete value.assets;
        }
        if (group === "perks") {
          for (const key of ["icon", "requiredWeaponId", "lab"]) {
            if (!value[key] && entry.value[key] === undefined) delete value[key];
          }
        }
        return value;
      };
    }
    if (!preview.hidden) drawTerrain(entry.value);
  }

  function markDirty() {
    dirty = true;
    updateActions();
    notice("저장하지 않은 변경이 있어요.");
    if (!preview.hidden) {
      try { drawTerrain(readValue()); } catch {}
    }
  }

  async function openGroup(next) {
    group = next;
    selected = undefined;
    dirty = false;
    busy = true;
    updateActions();
    search.value = "";
    search.disabled = true;
    documentHeader.hidden = preview.hidden = true;
    records.replaceChildren();
    fields.replaceChildren();
    notice("데이터를 불러오는 중…");
    for (const control of categories.children) {
      control.setAttribute("aria-pressed", String(control.dataset.group === group));
    }
    try {
      [entries, weaponChoices, terrainChoices, iconChoices] = await Promise.all([
        getEntries(),
        group === "enemies" || group === "perks"
          ? catalogEntries("data/weapons.json").then(rows => rows.map(({ key, label }) => [key, `${label} · ${key}`])) : [],
        group === "stages"
          ? catalogEntries("data/terrains.json").then(rows => rows.map(({ key }) => [key, key])) : [],
        group === "perks" ? getIconChoices() : []
      ]);
      if (group === "weapons") {
        const weapons = Object.fromEntries(entries.map(entry => [entry.key, entry.value]));
        editorWeaponIcons = createOrdnanceIcons(weapons, standardWeaponIcons, SVG_NAMESPACE);
      }
      if (entries.length) openRecord(entries[0]);
      renderRecords();
    } catch (error) {
      entries = [];
      notice(error.message, "error");
    } finally {
      search.disabled = false;
      busy = false;
      updateActions();
    }
  }

  for (const [id, name] of Object.entries(groups)) {
    const control = button(name, "editor-button");
    control.dataset.group = id;
    control.setAttribute("aria-pressed", "false");
    control.addEventListener("click", () => {
      if ((id !== group || !selected) && canDiscard()) openGroup(id);
    });
    categories.append(control);
  }
  search.addEventListener("input", () => renderRecords());
  fields.addEventListener("input", event => {
    if (!event.target.closest(".editor-effect-add")) markDirty();
  });
  resetButton.addEventListener("click", async () => {
    if (!canDiscard()) return;
    busy = true;
    updateActions();
    try {
      const path = selected.path;
      updateEntries(path, await request(path));
      if (!entries.includes(selected)) {
        await openGroup(group);
        return;
      }
      openRecord(selected);
      renderRecords();
      if (selected.value !== null) notice("디스크에 저장된 값으로 되돌렸어요.");
    } catch (error) {
      notice(error.message, "error");
    } finally {
      busy = false;
      updateActions();
    }
  });
  fields.addEventListener("submit", async event => {
    event.preventDefault();
    if (busy || !dirty) return;
    try {
      const value = readValue();
      busy = true;
      updateActions();
      notice("저장 중…");
      const path = selected.path;
      updateEntries(path, await request(path, { key: selected.key, value, revision: revisions.get(path) }));
      title.textContent = selected.label;
      dirty = false;
      applyButton.hidden = false;
      renderRecords();
      notice("프로젝트 파일에 저장했어요.", "success");
    } catch (error) {
      notice(error.message, "error");
    } finally {
      busy = false;
      updateActions();
    }
  });
  applyButton.addEventListener("click", () => {
    if (!busy) window.location.reload();
  });
  window.addEventListener("beforeunload", event => {
    if (!dirty) return;
    event.preventDefault();
    event.returnValue = true;
  });
  return () => {
    if ((!group || !selected) && !busy) openGroup(group ?? "characters");
  };
})();
