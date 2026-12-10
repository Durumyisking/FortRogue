function createHealthMeter(meter) {
  meter.append(document.querySelector("#health-meter-template").content.cloneNode(true));
  const name = meter.querySelector(".health-name");
  const readout = meter.querySelector("strong");
  const maxReadout = meter.querySelector(".health-max");
  const track = meter.querySelector(".health-track");
  const trail = meter.querySelector(".health-trail");
  const fill = meter.querySelector(".health-fill");
  const isPlayer = !meter.hasAttribute("data-enemy");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const scale = ratio => `scaleX(${ratio})`;
  let target, hp, maxHp;

  return (tank, label, maximum) => {
    if (name.textContent !== label) {
      name.textContent = label;
      track.setAttribute("aria-label", label + " 체력");
    }
    const sameTank = target === tank && maxHp === maximum;
    if (sameTank && hp === tank.hp) return;

    const previous = hp / maxHp;
    const ratio = tank.hp / maximum;
    const animate = sameTank && !reducedMotion.matches;
    // If another hit lands mid-drain, keep the remaining trail continuous.
    const trailStart = animate && ratio < previous
      ? Math.max(previous, new DOMMatrixReadOnly(getComputedStyle(trail).transform).a)
      : previous;
    for (const layer of [track, trail, fill]) {
      for (const animation of layer.getAnimations()) animation.cancel();
    }

    target = tank;
    hp = tank.hp;
    maxHp = maximum;
    readout.textContent = hp;
    maxReadout.textContent = " / " + maxHp;
    track.setAttribute("aria-valuemax", maxHp);
    track.setAttribute("aria-valuenow", hp);
    track.style.setProperty("--health-ratio", ratio);
    meter.toggleAttribute("data-low", isPlayer && ratio > 0 && ratio <= .3);

    if (!animate) return;
    if (ratio < previous) {
      trail.animate([{ transform: scale(trailStart) }, { transform: scale(ratio) }], {
        delay: 220, duration: 380, easing: "ease-out", fill: "backwards"
      });
      track.animate([
        { transform: "translateX(-2px)", filter: "brightness(1.65)" },
        { transform: "translateX(1px)", offset: .4 },
        { transform: "translateX(0)", filter: "brightness(1)" }
      ], { duration: 150, easing: "ease-out" });
    } else {
      fill.animate([
        { transform: scale(previous), background: "#d0fff0" },
        { transform: scale(ratio) }
      ], { duration: 300, easing: "ease-out" });
    }
  };
}
