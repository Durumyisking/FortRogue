function createRepairScene(container) {
  const scene = document.querySelector("#repair-scene-template").content.firstElementChild.cloneNode(true);
  container.append(scene);
  const drawHealth = createHealthMeter(scene.querySelector(".health-meter"));
  const gain = scene.querySelector(".repair-gain");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let refillTimer, returnTimer;

  function hide() {
    clearTimeout(refillTimer);
    clearTimeout(returnTimer);
    scene.hidden = gain.hidden = true;
  }

  function play({ hp, maxHp, restored, name, art }, done) {
    hide();
    const tank = { hp };
    drawHealth(tank, name, maxHp);
    if (art) {
      scene.querySelector(".repair-hull").src = art.hull;
      scene.querySelector(".repair-barrel").src = art.barrel;
    }
    scene.toggleAttribute("data-refill", restored > 0);
    scene.hidden = false;
    scene.focus({ preventScroll: true });

    if (restored > 0) {
      refillTimer = setTimeout(() => {
        tank.hp += restored;
        drawHealth(tank, name, maxHp);
        gain.textContent = `+${restored}`;
        gain.hidden = false;
      }, reducedMotion.matches ? 0 : 400);
    }

    returnTimer = setTimeout(() => {
      const returnFocus = document.activeElement === scene;
      hide();
      done(returnFocus);
    }, restored ? 1200 : 490);
  }

  return { hide, play };
}

function createRepairPreview(preview) {
  const map = preview.querySelector(".repair-map");
  const mapHp = map.querySelector(".repair-map-hp");
  const node = map.querySelector(".repair-node");
  const nodeName = node.getAttribute("aria-label");
  const outgoing = map.querySelector(".repair-outgoing");
  const scene = createRepairScene(preview.querySelector(".repair-arena"));
  const status = preview.querySelector(".repair-status");
  const samples = [...preview.querySelectorAll("[data-repair-hp]")];
  const maxHp = 100;
  let hp;

  function reset(startHp = Number(samples[0].dataset.repairHp)) {
    scene.hide();
    hp = startHp;
    mapHp.textContent = `${hp} / ${maxHp}`;
    map.hidden = false;
    node.removeAttribute("aria-disabled");
    node.removeAttribute("data-result");
    node.setAttribute("aria-label", nodeName);
    outgoing.classList.remove("is-open");
    status.textContent = "";
    for (const sample of samples) sample.setAttribute("aria-pressed", String(Number(sample.dataset.repairHp) === hp));
  }

  for (const sample of samples) sample.addEventListener("click", () => reset(Number(sample.dataset.repairHp)));

  node.addEventListener("click", () => {
    if (node.hasAttribute("aria-disabled")) return;
    const restored = restSiteRecovery(hp, maxHp);
    node.setAttribute("aria-disabled", "true");
    scene.play({ hp, maxHp, restored, name: "Test" }, returnFocus => {
      hp += restored;
      map.hidden = false;
      mapHp.textContent = `${hp} / ${maxHp}`;
      node.dataset.result = "✓";
      node.setAttribute("aria-label", `${nodeName} 완료`);
      outgoing.classList.add("is-open");
      status.textContent = restored ? `체력 ${restored} 회복. ${hp} / ${maxHp}.` : `최대 체력 ${maxHp}.`;
      if (returnFocus) node.focus({ preventScroll: true });
    });
    map.hidden = true;
  });

  return reset;
}
