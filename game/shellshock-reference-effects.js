function createShellShockReferenceScenes(paint) {
  const { arc, dot, ground, halo, line, polygon, pulse, ring, vortex, start, target } = paint;
  const tau = 2 * Math.PI;
  const clamp = value => Math.min(1, Math.max(0, value));
  const live = time => time >= 0 && time < 1;
  const palette = {
    gold: "#ffd078", mint: "#70f2cb", copper: "#edaa82", amber: "#ffc277", blue: "#75baff",
    orange: "#ff905a", lime: "#b1ed76", violet: "#b592ff", pink: "#f994ca", rose: "#ff789d",
    indigo: "#a2a7ff", aqua: "#62e8fa", red: "#ff7974", white: "#dceaff"
  };
  const outlines = {
    rhombus: [[1.25, 0], [0, .75], [-1, 0], [0, -.75]],
    drill: [[1.8, 0], [.2, .62], [-1, .62], [-.65, 0], [-1, -.62], [.2, -.62]],
    grenade: [[.7,-.8], [1,-.4], [.9,.63], [0,1], [-.86,.58], [-.86,-.58], [-.47,-1]],
    flame: [[1.5,0], [.4,.78], [-1,.5], [-.43,.1], [-1.65,-.42], [.2,-.66]],
    petal: [[1.25,0], [.48,.7], [-.35,.84], [-1,.3], [-.5,-.67], [.46,-.7]],
    needle: [[1.85,0], [.4,.23], [-1.2,.25], [-.95,-.25], [.4,-.23]],
    spike: [[1.5,0], [.2,.75], [-.5,.56], [-1,.96], [-.78,0], [-1,-.92], [-.45,-.6], [.2,-.75]],
    brick: [[1.27,-.53], [1.27,.53], [-1.27,.53], [-1.27,-.53]],
    bar: [[1.7,-.4], [1.7,.4], [-1.7,.4], [-1.7,-.4]],
    beacon: [[1.4,0], [.35,.61], [-.78,.63], [-1.13,0], [-.78,-.64], [.38,-.62]],
    wing: [[1.38,0], [.16,.44], [-1.05,1.1], [-.68,0], [-1.2,-1.07], [.22,-.34]],
    fish: [[1.16,0], [.48,.64], [-.35,.55], [-1.25,1], [-1.02,0], [-1.25,-1], [-.3,-.55], [.48,-.64]],
    animal: [[1.17,.42], [.66,.73], [.28,.6], [-.36,.86], [-1.13,.39],
      [-.86,.05], [-.33,.33], [-.32,-.38], [.01,-.84], [.38,-.49], [.8,-.79], [.88,-.1]],
    boomerang: [[1.36,-.36], [.06,.74], [-1.32,-.04], [-1.07,-.54], [.03,.08], [1.13,-.72]],
    zigzag: [[1.4,-.52], [.32,.71], [-.29,.21], [-1.25,.67], [-.55,-.55], [.11,-.17]],
    bolt: [[1.33,-.73], [.27,-.04], [.91,.08], [-1.35,.8], [-.31,.06], [-.97,-.11]],
    box: [[.83,-.83], [.83,.83], [-.83,.83], [-.83,-.83]],
    blade: [[1.31,-.22], [.67,.33], [-.7,.35], [-.52,.04], [-1.28,.06], [-1.28,-.22]],
    crescent: [[.85,-.86], [.2,-.35], [.25,.37], [.85,.83], [0,1.03], [-.77,.49], [-.94,-.32], [-.36,-.93]],
    water: [[1.12,0], [.26,.77], [-.44,.8], [-.86,.39], [-.86,-.39], [-.44,-.8], [.26,-.77]],
    magnet: [[1.04,-.93], [1.04,-.36], [.07,-.36], [-.39,0], [.07,.36], [1.04,.36], [1.04,.93], [-.33,.93], [-.99,0], [-.33,-.93]],
    arrow: [[1.56,0], [.42,.75], [.46,.24], [-1.28,.23], [-1.28,-.23], [.46,-.24], [.42,-.75]],
    leaf: [[1.24,-.77], [.89,.49], [.15,.94], [-.97,.18], [-.34,-.56]],
    cross: [[.25,-1], [.25,-.25], [1,-.25], [1,.25], [.25,.25], [.25,1], [-.25,1], [-.25,.25], [-1,.25], [-1,-.25], [-.25,-.25], [-.25,-1]],
    chevron: [[1.13,0], [0,.8], [-1,.8], [0,0], [-1,-.8], [0,-.8]],
    note: [[.72,-.86], [.72,-.42], [.18,-.36], [.18,.61], [-.12,.88], [-.74,.91], [-.98,.49], [-.55,.14], [-.23,.14], [-.23,-.72]],
    disc: [[1.12,-.1], [.61,.63], [-.51,.69], [-1.12,.12], [-.87,-.56], [.63,-.59]],
    boulder: [[1,-.3], [.89,.54], [.13,1], [-.75,.64], [-1,-.22], [-.45,-.91], [.45,-.87]],
    balloon: [[1,-.22], [.63,.65], [-.13,.95], [-.83,.58], [-1.24,.74], [-.9,.13], [-.74,-.55], [.03,-.91], [.72,-.64]],
    plane: [[1.68,0], [.3,.27], [-.45,.99], [-.73,.89], [-.49,.2], [-1.09,.35], [-.93,0], [-1.09,-.35], [-.49,-.2], [-.73,-.89], [-.45,-.99], [.3,-.27]],
    bee: [[1.16,0], [.47,.68], [-.16,.39], [-.93,.82], [-.79,0], [-.93,-.82], [-.16,-.39], [.47,-.68]],
    train: [[1.46,.59], [-1.3,.59], [-1.3,-.55], [.12,-.55], [.12,-.91], [.52,-.91], [.52,-.52], [1.14,-.52]],
    heart: [[1.13,0], [.23,.95], [-.4,.99], [-.92,.51], [-.44,0], [-.92,-.48], [-.49,-.96], [.22,-.9]],
    capsule: [[.85,-.52], [1.37,0], [.85,.52], [-.85,.52], [-1.37,0], [-.85,-.52]],
    coin: [[1.13,-.48], [1.08,.48], [-1.12,.53], [-1.13,-.46]],
    turret: [[1.32,.65], [-1.3,.65], [-.93,-.25], [-.42,-.77], [.24,-.77], [.38,-.4], [1.32,-.6]],
    flask: [[1.12,-.3], [.4,-.3], [-.38,-.75], [-.93,-.55], [-.98,.52], [-.38,.78], [.4,.32], [1.12,.32]],
    paddle: [[1.08,-.43], [1.08,.45], [-.21,.73], [-.55,.37], [-1.45,.26], [-1.45,-.26], [-.55,-.37], [-.21,-.72]]
  };
  const radial = (count, inner = 1) => Array.from({ length: count }, (_, i) => {
    const angle = i * tau / count;
    const radius = i % 2 ? inner : 1;
    return [Math.cos(angle) * radius, Math.sin(angle) * radius];
  });
  outlines.star = radial(10, .46);
  outlines.reactor = radial(6, .89);
  outlines.web = radial(12, .59);

  function head([x, y], angle, p, size, progress) {
    const outline = outlines[p.shell];
    halo(x, y, size * (p.trailStyle === "smoke" ? 2.6 : 2), p.color, .24);
    if (outline) {
      const cos = Math.cos(angle), sin = Math.sin(angle);
      polygon(outline.map(([a, b]) => [x + (a * cos - b * sin) * size, y + (a * sin + b * cos) * size]),
        p.shell === "bar" ? "#111927" : p.color, p.shell === "flask" ? "#caffd2" : "#eef7ff", .65);
      if (p.shell === "flask") line([[x - .6 * size * cos, y - .6 * size * sin],
        [x + .34 * size * cos, y + .34 * size * sin]], "#e2fff1", 1.4, .85);
      else if (size > 5 && p.shell !== "bar") dot(x, y, size * .22, "#fff8ed");
      return;
    }
    if (["ring", "wheel", "vortex", "numbers"].includes(p.shell)) {
      ring(x, y, size, p.color, 1, 1.7, p.shell === "wheel" ? 8 : 0, angle);
      if (p.shell === "vortex") ring(x, y, .55 * size, p.color, .8, 1.3, 5, progress * 8);
      if (p.shell === "numbers") {
        const bars = 1 + Math.floor(progress * 6 + p.tier) % 4;
        for (let i = 0; i < bars; i++) line([[x - 3, y - 4 + 2.4 * i], [x + 3, y - 4 + 2.4 * i]], p.color, 1.2);
      } else dot(x, y, size * .24, p.color);
      return;
    }
    dot(x, y, size, p.color, p.shell === "haze" ? .65 : 1);
    dot(x, y, size * .47, "#f1fcff", .92);
  }

  function shell(path, time, p, scale = 1) {
    if (!live(time)) return;
    const tip = path(time);
    const previous = path(Math.max(0, time - .009));
    const radius = (p.size + (p.shell === "boulder" ? 2.5 : 0)) * scale;
    const style = p.trailStyle;
    const points = Math.max(4, Math.round((style === "streak" ? 13 : 9) * Math.sqrt(scale)));
    const step = .013 * p.trail;
    for (let i = points; i > 0; i--) {
      const a = time - i * step;
      if (a < 0) continue;
      const weight = 1 - i / (points + 1);
      const [x, y] = path(a);
      if (style === "streak" || style === "dash") {
        if (style === "dash" && i % 3 === 0) continue;
        const next = path(Math.min(time, a + step));
        line([[x, y], next], p.color, Math.max(.7, radius * weight * .96), .61 * weight);
        if (style === "streak" && weight > .48) line([[x, y], next], "#effcff", 1.15 * scale, .62 * weight);
      } else if (style === "smoke") {
        if (i % 2 === 0) halo(x + Math.sin(a * 59) * (1 - weight) * 13, y - (1 - weight) * 10,
          radius * (1.4 - .61 * weight), p.color, .38 * weight);
        if (i % 2) dot(x, y, 1.55 * scale, "#ffdab3", .73 * weight);
      } else if (style === "spark") {
        const color = i % 3 === 0 ? "#fff9de" : p.color;
        const offset = Math.sin(i * 2.2 + time * 19) * 11 * (1 - weight);
        line([[x - 2, y + offset + 1], [x + 3.1, y + offset - 1]], color, 1.15, .81 * weight);
      } else if (style === "bubble") {
        ring(x, y - Math.sin(i * 1.6) * (1 - weight) * 6,
          Math.max(.8, radius * (.17 + .44 * weight)), p.color, .62 * weight, .92);
      } else if (style === "foam") {
        dot(x, y, .72 + radius * .35 * weight, "#c3f3ff", .81 * weight);
        dot(x - 2.4, y + 4.3 * Math.cos(i * 2.399 + time * 20), .65 + weight * .55, p.color, .55 * weight);
      } else {
        dot(x, y, Math.max(.55, radius * weight * .37), p.color, .67 * weight);
      }
    }
    const angle = p.shell === "wheel" || p.shell === "blade" ? time * 14 :
      Math.atan2(tip[1] - previous[1], tip[0] - previous[0]);
    head(tip, angle, p, radius, time);
  }

  const landing = x => [x, ground(x)];
  const flight = (u, end = target, lift = 148) => arc(start, end, lift, u);

  function impact([x, y], u, p, scale = 1) {
    if (!live(u)) return;
    const radius = p.power * scale;
    const fade = 1 - u;
    const reach = 1 - fade ** 2.8;
    const style = p.impactStyle;
    const luminous = style === "shock" || style === "spark";
    if (style === "shock") {
      const edge = 4 + reach * radius;
      halo(x, y, edge + 24, p.color, fade ** 2 * .58);
      ring(x, y, edge, p.color, fade * .89, 2.2);
      if (u < .67) ring(x, y, edge * .7, "#e8fbff", fade * .52, 1.3);
      dot(x, y, 2 + radius * .36 * fade, "#fff7e0", fade ** 6);
    } else if (style === "liquid") {
      const spread = 5 + 1.05 * radius * reach;
      halo(x, y, spread, p.color, .31 * fade);
      ring(x, y, spread, p.color, .61 * fade, 1.25);
      ring(x, y, spread * .64, "#c2fff1", .58 * fade ** 2, 1);
    } else if (style === "dust" || style === "fire") {
      for (let i = -1; i <= 1; i++) {
        const sx = x + i * radius * reach * .43, sy = y - (u * radius * .67 + (1 - i * i) * 5);
        halo(sx, sy, 7 + radius * (.26 + .55 * u), style === "fire" ? "#c87d58" : "#878099", .25 * fade);
      }
      if (u < .57) halo(x, y, 9 + radius * .67, p.color, .65 * fade ** 4);
    } else {
      halo(x, y, 7 + radius * reach * .79, p.color, fade ** 2 * .48);
      dot(x, y, 1 + radius * .22 * fade, "#fff7ea", fade ** (luminous ? 5 : 8));
    }
    const count = Math.max(5, Math.round((luminous ? 21 : 14) * Math.min(1.45, scale)));
    for (let i = 0; i < count; i++) {
      const angle = i * 2.39996;
      const dx = Math.cos(angle), dy = Math.sin(angle) * .89 - .38;
      const power = radius * (.4 + (i * 19 % 29) / 24);
      const px = x + dx * reach * power, py = y + dy * reach * power + u ** 2 * radius * .62;
      if (py > ground(px) + 7) continue;
      const color = i % 5 === 0 ? "#f5faff" : p.color;
      if (style === "dust") {
        if (i % 3 === 0) polygon([[px - 2, py + 1], [px + 2, py - 2], [px + 4, py + 2]], `rgba(166,154,175,${fade})`);
        else dot(px, py, 1.1 + fade, color, .53 * fade);
      } else if (style === "liquid") {
        dot(px, py, .8 + 1.5 * fade, color, .72 * fade);
      } else {
        const length = (style === "fire" ? .08 : style === "spark" ? .23 : .14) * power * fade;
        line([[px, py], [px + dx * length, py + dy * length]], color, i % 4 === 0 ? 2.25 : 1.15, fade);
      }
    }
  }

  function arrive(t, p, after, moment = .47, path = flight) {
    shell(path, t / moment, p);
    const elapsed = (t - moment) / (1 - moment);
    if (!live(elapsed)) return;
    after(elapsed);
  }

  function volley(t, p, style) {
    const count = p.count;
    const waterStream = p.base === "Stream";
    for (let i = 0; i < count; i++) {
      const f = count > 1 ? i / (count - 1) : .5;
      const offset = (f - .5) * 2;
      const end = landing(542 + (waterStream ? 24 + p.tier * 11 : 118) * offset);
      const delay = style === "spread" ? 0 : f * .37;
      const travel = style === "phase" ? .36 : .52 + offset * .12;
      const path = u => {
        if (waterStream) {
          const [x, y] = flight(u, end, 142 - offset * (13 + p.tier * 4));
          const slip = Math.sin(u * (9 + p.tier * 2) + f * 11) * Math.sin(u * Math.PI);
          return [x, y + slip * (12 + p.tier * 3)];
        }
        const [x, y] = flight(u, end, 152 - offset * 46);
        if (style === "stream") return [x, y + Math.sin(u * 14 + f * 9) * 19 * Math.sin(u * Math.PI)];
        if (style === "phase") return arc(start, [end[0] + 24, end[1] - 24], 12 + offset * 29, u);
        return [x, y];
      };
      const color = style === "phase" ? Object.values(palette)[i % 9] : p.color;
      shell(path, (t - delay) / travel, { ...p, color }, count > 12 ? .43 : .66);
      impact(end, (t - delay - travel) / .22, { ...p, color }, count > 12 ? .33 : .48);
    }
  }

  function ricochets(t, p, explode) {
    const turn = landing(320);
    const count = Math.min(9, p.count);
    const landTime = .34;
    shell(u => flight(u, turn, 93), t / landTime, p);
    for (let i = 0; i < count; i++) {
      const from = landing(320 + 244 * i / count);
      const to = landing(320 + 244 * (i + 1) / count);
      const speed = .52 / count;
      const at = landTime + speed * i;
      shell(u => arc(from, to, 89 / Math.sqrt(count) - 2 * i, u), (t - at) / speed, p, 1 + (p.shell === "boulder" ? i * .1 : 0));
      if (explode) impact(from, (t - at) / .23, p, .68);
      else pulse(...from, (t - at) / .17, p.color, 19 + 2 * i, 6);
    }
    impact(target, (t - .86) / .14, p);
  }

  function direct(t, p, wide = false) {
    const count = wide ? 1 : p.count;
    for (let i = 0; i < count; i++) {
      const delay = .12 + i * .52 / count;
      const y = target[1] - 19 + (i % 5 - 2) * 5;
      const end = [target[0] + 49, y];
      const u = (t - delay) / (wide ? .59 : .23);
      if (!live(u)) continue;
      const tip = arc(start, end, 0, clamp(u * 4.4));
      line([start, tip], p.color, wide ? p.size + 10 : 4.2, (1 - u) * .35);
      line([start, tip], "#f5fbff", wide ? p.size * .55 : 1.15, (1 - u) * .84);
      if (!wide) shell(v => arc(start, end, 0, v), u * 3, p, .64);
      impact(end, (u - .25) / .75, p, wide ? .92 : .45);
    }
  }

  function scatter(u, p, origin, descend = false) {
    for (let i = 0; i < p.count; i++) {
      const f = p.count > 1 ? i / (p.count - 1) : .5;
      const end = landing(origin[0] + (f - .5) * 218);
      const delay = (i % 3) * .056;
      const landTime = .48 + .24 * f;
      shell(v => arc(origin, end, descend ? 14 : 80 - f * 29, v),
        (u - delay) / landTime, p, p.count >= 10 ? .46 : .65);
      impact(end, (u - delay - landTime) / .32, p, p.count >= 10 ? .38 : .56);
    }
  }

  function sequenced(u, p, path, scale = .62) {
    for (let i = 0; i < p.count; i++) {
      const at = i / Math.max(1, p.count - 1);
      impact(path(at, i), (u - at * .61) / .39, p, scale);
    }
  }

  function airDrop(u, p) {
    for (let i = 0; i < p.count; i++) {
      const f = p.count > 1 ? i / (p.count - 1) : .5;
      const x = 512 + (f - .5) * (p.count > 2 ? 194 : 64);
      const end = landing(x);
      const delay = f * .36;
      if (u < delay + .16) line([[x, 28], end], p.color, 1, .33);
      shell(v => arc([x - 42, 26], end, 0, v), (u - delay - .07) / .46, p, .74);
      impact(end, (u - delay - .53) / .35, p, .63);
    }
  }

  function rolling(t, p, direction) {
    const origin = landing(direction === 1 ? 296 : 572);
    arrive(t, p, u => {
      const count = p.shell === "train" || p.shell === "wheel" ? Math.min(6, p.count) : 1;
      for (let i = 0; i < count; i++) {
        const stride = (u - i * .049) / .83;
        const path = v => {
          const x = origin[0] + direction * (238 * v - i * (p.shell === "train" ? 13 : 31));
          return [x, ground(x) - 6 - p.tier];
        };
        shell(path, stride, p, 1.06);
        impact(path(1), (stride - .9) * 4, p, .6);
      }
    }, .38, u => flight(u, origin, 122));
  }

  function converge(t, p) {
    const count = p.count;
    for (let i = 0; i < count; i++) {
      const offset = (i % 2 === 0 ? -1 : 1) * (55 + Math.floor(i / 2) * 27);
      const from = landing(475 + offset);
      shell(u => flight(u, from, 134 - offset * .2), t / .47, p, .59);
      shell(u => {
        const x = from[0] - offset * u;
        return [x, ground(x) - 7];
      }, (t - .47) / .37, p, .78);
    }
    impact(landing(475), (t - .83) / .17, p, 1.15);
  }

  function terrainCut(t, p, lower) {
    arrive(t, p, u => {
      const origin = target;
      const center = k => [origin[0] + Math.sin(k * 14) * (lower ? 14 : 7) * k, origin[1] + lower * 52 * k];
      for (let i = 0; i < p.count; i++) {
        const f = i / Math.max(1, p.count - 1);
        const q = (u - f * .64) / .34;
        if (!live(q)) continue;
        const point = center(f);
        pulse(...point, q, p.color, 24 + 13 * f, p.shell === "brick" ? 4 : 6);
        head([point[0], point[1] - Math.sin(q * Math.PI) * 38], q * 3, p, p.size, q);
      }
      if (p.shell === "flame") scatter(u, p, [target[0], target[1] - 35]);
    }, .45);
  }

  function digger(t, p) {
    const excavation = p.tier === 2;
    const count = excavation ? p.count : 1;
    const hops = excavation ? 4 : p.count;
    for (let i = 0; i < count; i++) {
      const offset = count > 1 ? (i / (count - 1) - .5) * 90 : 0;
      const at = .37 + i * .009;
      const point = landing(target[0] + offset);
      const charge = excavation ? .55 : 1;
      shell(u => flight(u, point, 137 - offset * .3), t / at, p, charge);
      for (let j = 0; j < hops; j++) {
        const base = [point[0] + (excavation ? Math.sin(i + j) * 8 : 0), point[1] + j * (excavation ? 5 : 10)];
        const duration = excavation ? .11 : .116;
        const u = (t - at - j * duration) / duration;
        if (!live(u)) continue;
        if (u < .52) {
          const q = u / .52;
          halo(...base, 22 * charge, p.color, .54 * (1 - q));
          dot(...base, 2 + 6 * (1 - q) * charge, "#fff4d2", (1 - q) ** 2);
        }
        const height = (excavation ? 27 + (i % 5) * 5 : 40 + p.tier * 12) * (1 - j * .1);
        shell(v => [base[0], base[1] - 4 * v * (1 - v) * height], u, p, charge);
      }
    }
  }

  function groundRun(t, p) {
    const entry = landing(332);
    arrive(t, p, u => {
      for (let i = 0; i < p.count; i++) {
        const delay = i * .037;
        const end = 500 + 13 * i;
        const path = v => {
          const x = entry[0] + (end - entry[0]) * v;
          const wave = p.shell === "zigzag" || p.shell === "chevron" ? Math.sin(5 * Math.PI * v) : Math.sin(Math.PI * v);
          return [x, ground(x) + (34 + i * 4) * wave];
        };
        shell(path, (u - delay) / .64, p, .79);
        impact(path(1), (u - delay - .64) / .24, p, .8);
      }
    }, .37, u => flight(u, entry, 100));
  }

  function aerial(t, p) {
    const cruise = u => [start[0] + (target[0] + 83 - start[0]) * u,
      start[1] - 166 * Math.sin(Math.min(1, u * 1.46) * Math.PI / 2) + (p.shell === "wing" ? Math.sin(u * 42) * 9 : 0)];
    shell(cruise, t / .89, p, 1.2);
    for (let i = 0; i < p.count; i++) {
      const launch = .31 + i * .39 / p.count;
      const from = cruise(launch / .89);
      const end = landing(from[0] + 50);
      shell(u => arc(from, end, 5, u), (t - launch) / .23, p, .44);
      impact(end, (t - launch - .23) / .2, p, .51);
    }
    if (p.color === palette.orange) impact(cruise(1), (t - .87) / .13, p, 1.05);
  }

  function cloud(t, p, flame) {
    if (flame && p.base === "Napalm" && p.tier === 2) {
      arrive(t, p, u => {
        for (let i = -3; i <= 3; i++) {
          const delay = (i + 3) * .046;
          const end = landing(target[0] + i * 33);
          shell(v => arc([end[0] - 23, 34], end, 0, v), (u - delay) / .44,
            { ...p, shell: "boulder" }, .84);
          const q = (u - delay - .44) / .42;
          if (!live(q)) continue;
          impact(end, q, p, .72);
          for (let j = -1; j <= 1; j++) {
            const x = end[0] + j * 9;
            halo(x, ground(x) - 6 - q * 10, 10 + q * 13, "#ff974c", .55 * (1 - q));
          }
        }
      }, .36);
      return;
    }
    arrive(t, p, u => {
      const top = [target[0] - 7, target[1] - 116];
      if (!flame) {
        for (let i = -3; i <= 3; i++) halo(top[0] + 22 * i, top[1] + 3 * i * i / 4,
          34 + 11 * Math.sin(Math.PI * u), p.color, .24 * Math.sin(Math.PI * u));
      }
      for (let i = 0; i < p.count; i++) {
        const f = i / Math.max(1, p.count - 1);
        const end = landing(target[0] + (f - .5) * 222);
        const origin = flame ? [target[0] - 25, target[1] - 31] : [end[0] - 22, top[1]];
        const delay = (i * 7 % p.count) / p.count * .38;
        const q = (u - delay) / .53;
        shell(v => arc(origin, end, flame ? 35 + 31 * f : -8, v), q, p, .49);
        if (q >= 1 && q < 1.63) {
          const fade = clamp((1.63 - q) / .63);
          halo(...end, 18, p.color, fade * .32);
          line([end, [end[0] + 4 * Math.sin(31 * u + i), end[1] - (flame ? 24 : 11) * fade]], p.color, 2.3, fade);
        }
      }
    }, .43);
  }

  function rings(u, p, inverse = false, origin = target) {
    const radius = (inverse ? 1 - u : u) ** .7;
    halo(...origin, 27 + 85 * radius, p.color, .18 * (1 - u));
    for (let i = 0; i < p.count; i++) {
      const angle = i * tau / p.count + u * 2.1;
      const distance = (44 + p.power) * radius;
      const point = [origin[0] + Math.cos(angle) * distance, origin[1] - 22 + Math.sin(angle) * distance * .63];
      line([[origin[0], origin[1] - 22], point], p.color, .9, (1 - u) * .32);
      head(point, angle + tau / 4, p, p.size * .61, u);
    }
    ring(origin[0], origin[1] - 22, Math.max(2, radius * p.power), p.color, 1 - u, 1.65, inverse ? 9 : 0);
  }

  function pairedPortals(t, p) {
    arrive(t, p, u => {
      const a = [398, 154], b = [551, 128];
      for (const point of [a, b]) {
        halo(...point, 54, p.color, .3 * Math.sin(u * Math.PI));
        ring(...point, 21 + p.tier * 4, p.color, Math.sin(u * Math.PI), 2.3, 6, u * 4);
      }
      const step = u * (p.count + .7);
      const path = Math.floor(step) % 2 ? v => arc(b, a, 17, v) : v => arc(a, b, -14, v);
      if (u < .67) shell(path, step % 1, p);
      else shell(v => arc(b, target, 10, v), (u - .67) / .23, p);
      impact(target, (u - .84) / .16, p, .87);
    });
  }

  function recoveryField(point, u, p, aura) {
    const [x, y] = point;
    const radius = (aura ? 43 : 83) + p.tier * (aura ? 11 : 13);
    const fade = Math.sin(Math.PI * u) ** .62;
    const edge = radius * (.58 + .42 * clamp(u * 5));
    const field = aura ? "#ed935e" : "#a8e9b6";
    dot(x, y, edge, field, .11 * fade);
    ring(x, y, edge, field, .61 * fade, 1.25);
    halo(x, y, 26 + p.tier * 6, "#91ffc0", .74 * fade);
    for (let i = 0; i < 7 + p.tier * 2; i++) {
      const a = i * 2.39996, travel = .28 + u * .67;
      const px = x + Math.cos(a) * edge * .56 * (1 - travel);
      const py = y - travel * (27 + i % 4 * 6);
      if (i % 3 === 0) {
        line([[px - 2.6, py], [px + 2.6, py]], "#c1ffda", 1.4, fade);
        line([[px, py - 2.6], [px, py + 2.6]], "#c1ffda", 1.4, fade);
      } else dot(px, py, 1.25, "#a9ffd1", fade);
    }
  }

  function censor(t, p) {
    arrive(t, p, u => {
      const [x, y] = target;
      const half = (72 + 17 * p.tier) * (.26 + .74 * clamp(u * 6));
      const h = 9 + 2 * p.tier, py = y - h - 7;
      const alpha = Math.sin(u * Math.PI) ** .45;
      polygon([[x - half + 5, py - h], [x + half, py - h], [x + half - 4, py + h], [x - half, py + h]],
        `rgba(5,8,16,${.92 * alpha})`);
      line([[x - half + 7, py - h], [x + half - 4, py - h]], "#edf3ff", 1.2, .74 * alpha);
      line([[x - half + 4, py + h], [x + half - 7, py + h]], "#8cacc4", 1.2, .56 * alpha);
      for (let i = 0; i < p.count + 3; i++) {
        const a = (i + 1) / (p.count + 4);
        const px = x + (a * 2 - 1) * half;
        const rise = py - 16 - (i % 3) * 8 * u;
        line([[px, rise], [px, rise - 2]], "#eff7ff", 1.5, .68 * alpha);
      }
    }, .46);
  }

  function confuse(t, p) {
    const pivot = [357, 103];
    const white = { ...p, color: "#f6efff", shell: "needle" };
    const pathUp = u => arc(start, pivot, 14, u);
    shell(pathUp, t / .36, white);
    for (let i = 0; i < p.count; i++) {
      const delay = i * .079;
      const end = landing(target[0] + (i - (p.count - 1) / 2) * 62);
      const path = u => {
        const [x, y] = arc(pivot, end, -21, u);
        return [x + Math.sin(u * 8) * 25 * Math.sin(Math.PI * u), y];
      };
      shell(path, (t - .36 - delay) / .34, white);
      const q = (t - .7 - delay) / .24;
      if (live(q)) {
        const a = 1 - q, ry = end[1] - 22;
        line([[end[0] - 12, ry - 18], [end[0], ry - 25], [end[0] + 11, ry - 18], [end[0], ry - 8]],
          p.color, 2.05, a);
        dot(end[0], ry - 3, 1.6, p.color, a);
        impact(end, q, p, .43);
      }
    }
  }

  function wander(t, p) {
    const turn = landing(340);
    arrive(t, p, u => {
      for (let i = 0; i < p.count; i++) {
        const phase = (u - i * .096) / .86;
        const path = v => {
          const x = turn[0] + v * (181 + i * 18) + Math.sin(v * 13 - i * 1.1) * v * (38 + i * 7);
          return [x, ground(x) - 6 - 13 * Math.abs(Math.sin(v * 19 + i))];
        };
        shell(path, phase, p, .87);
        impact(path(1), (phase - .95) / .27, p, .57);
      }
    }, .39, u => flight(u, turn, 106));
  }

  function crop(t, p) {
    const cruise = u => [start[0] + u * 514, start[1] - 112 * Math.sin(u * Math.PI * .84)];
    shell(cruise, t / .78, { ...p, shell: "plane" });
    for (let i = 0; i < p.count; i++) {
      const at = .16 + i * .53 / p.count;
      const u = (t - at) / .57;
      if (!live(u)) continue;
      const [x, y] = cruise(at / .78);
      const px = x - u * 21, py = Math.min(ground(px) - 9, y + 90 * u);
      const size = 8 + (17 + p.tier * 7) * u;
      halo(px, py, size, p.color, .58 * (1 - u));
      halo(px + 9, py + 4, size * .73, "#daed90", .23 * (1 - u));
      dot(px + 3, py, 1.6, "#d4ffbd", .7 * (1 - u));
    }
  }

  function kiss(t, p) {
    arrive(t, p, u => {
      const [x, y] = target;
      pulse(x, y - 12, u * 2.5, p.color, p.power * .83, 6);
      for (let i = 0; i < p.count; i++) {
        const path = v => arc([x, y - 17], start, 48 + 17 * i, v);
        shell(path, (u - .11 - i * .09) / .71, { ...p, color: i % 2 ? "#ffb8e2" : p.color }, .74);
      }
      halo(start[0], start[1] + 9, 37, "#98ffc4", .61 * clamp((u - .72) * 5) * (1 - u));
    }, .46);
  }

  function aerialBurst([x, y], u, p) {
    const radius = (20 + p.tier * 5) * (1 - (1 - u) ** 2);
    const opacity = 1 - u;
    halo(x, y, 15 + radius, p.color, opacity ** 3 * .65);
    for (let i = 0; i < 12; i++) {
      const angle = i * tau / 12 + .11;
      const dx = Math.cos(angle), dy = Math.sin(angle);
      const reach = radius * (1 + (i % 3) * .16);
      const px = x + reach * dx;
      const py = y + reach * dy + u ** 2 * (ground(px) - y + 11);
      line([[px - dx * 5, py - dy * 4 - u * 7], [px, py]],
        i % 3 === 0 ? "#fff2d6" : p.color, 1.7, opacity);
      if (py >= ground(px) - 5) impact(landing(px), clamp((py - ground(px) + 5) / 37), p, .25);
    }
  }

  function nuclearBloom(t, p) {
    const theme = p.tier ? "#d1e676" : "#ffdb5f";
    const nuke = { ...p, color: theme, power: p.power * 1.14 };
    arrive(t, nuke, u => {
      const [x, y] = target;
      const grow = 1 - (1 - u) ** 2.7;
      const fade = (1 - u) ** .64;
      const size = 24 + grow * (p.tier ? 99 : 69);
      const rise = size * (1.13 + .31 * p.tier);
      const top = y - rise;
      halo(x, y - size * .4, size, theme, .64 * fade);
      halo(x, top, size * (1.03 + u * .16), theme, .47 * fade);
      halo(x, y - rise * .55, size * .51, theme, .6 * fade);
      dot(x, y - size * .29, size * .45, "#fff6aa", fade ** 4 * .63);
      for (let i = 0; i < 2 + p.tier; i++) {
        const cy = top + 17 + i * rise * .19;
        const spread = size * (1.06 - .17 * i);
        const ellipse = Array.from({ length: 45 }, (_, k) => {
          const theta = k * tau / 44;
          return [x + Math.cos(theta) * spread, cy + Math.sin(theta) * spread * .18];
        });
        line(ellipse, theme, 9 - 2 * i, fade * .21);
        line(ellipse, "#fff897", 2, fade * .66);
      }
      pulse(x, y - 4, u, theme, p.power * 2.05, 0);
      if (u < .58) impact(target, u / .58, nuke, 1.1);
    }, .48, u => flight(u, target, 161));
  }

  const types = {
    shot: ["단발 포물선과 착탄", .37, (t, p) => arrive(t, p, u => impact(target, u, p), .62)],
    spread: ["부채꼴 산개탄", .38, (t, p) => volley(t, p, "spread")],
    burst: ["순차 연사와 연속 착탄", .46, (t, p) => volley(t, p, "burst")],
    stream: ["연속 탄류와 탄착 잔상", .52, (t, p) => volley(t, p, "stream")],
    phase: ["낮은 직선 탄류", .35, (t, p) => volley(t, p, "phase")],
    bounce: ["지면 반사와 최종 착탄", .59, (t, p) => ricochets(t, p, false)],
    bounceBlast: ["도탄마다 이어지는 폭발", .61, (t, p) => ricochets(t, p, true)],
    beam: ["고속 직사와 피격 섬광", .21, (t, p) => direct(t, p)],
    laser: ["집속 광선과 직선 관통", .28, (t, p) => direct(t, p, true)],
    roll: ["지면을 따라가는 탄과 구름 잔상", .63, (t, p) => rolling(t, p, 1)],
    reverse: ["착탄 뒤 역방향 구름", .62, (t, p) => rolling(t, p, -1)],
    converge: ["여러 갈래의 지면 주행과 합류", .63, converge],
    split: ["비행 중 자탄 분리", .59, (t, p) => {
      const point = [400, 115];
      arrive(t, p, u => {
        impact(point, u, p, .48);
        scatter(u, p, point, true);
      }, .39, u => flight(u, point, 73));
    }],
    break: ["착탄에서 솟아오르는 파편", .67, (t, p) => arrive(t, p, u => scatter(u, p, target))],
    dig: ["연속 굴착과 지형 변화", .68, (t, p) => terrainCut(t, p, 1), 52],
    build: ["지면 상승과 단계별 충격", .69, (t, p) => terrainCut(t, p, -1), -53],
    ground: ["지하 진입과 지상 재출현", .62, groundRun],
    dive: ["공중에서 급격히 내리꽂히는 탄", .49, (t, p) => {
      const path = u => [start[0] + (target[0] - start[0]) * (1 - (1 - u) ** 2.3),
        start[1] - 142 * Math.sin(u * Math.PI) + (target[1] - start[1]) * u ** 3];
      arrive(t, p, u => { impact(target, u, p, 1.12); if (p.count > 1) scatter(u, p, target); }, .63, path);
    }],
    curve: ["곡선의 방향 전환과 잔상", .45, (t, p) => {
      const path = u => {
        const [x, y] = flight(u);
        return [x + Math.sin(u * tau) * 42, y + Math.sin(u * (11 + p.tier)) * Math.sin(u * Math.PI) * 36];
      };
      arrive(t, p, u => { impact(target, u, p); if (p.count > 1) scatter(u, p, target); }, .67, path);
    }],
    hover: ["체공 후 느린 수직 낙하", .51, (t, p) => {
      for (let i = 0; i < p.count; i++) {
        const end = landing(455 + i * 31);
        const path = u => [start[0] + (end[0] - start[0]) * clamp(u * 1.53),
          start[1] - 119 * Math.sin(u * Math.PI) + (end[1] - start[1]) * u];
        arrive(t - i * .047, p, v => impact(end, v, p, .8), .72, path);
      }
    }],
    drop: ["위치 표시 후 상공 낙하", .70, (t, p) => arrive(t, p, u => airDrop(u, p), .37)],
    payload: ["포물선 정점에서 분리 낙하", .54, (t, p) => {
      shell(flight, t / .74, p);
      if (t >= .38) airDrop((t - .38) / .62, p);
      impact(target, (t - .74) / .24, p, .5);
    }],
    air: ["항공 실루엣과 연속 투하", .47, aerial],
    weather: ["공중 띠에서 쏟아지는 낙하 입자", .65, (t, p) => cloud(t, p, false)],
    fire: ["착탄 후 지면에 남는 불티", .67, (t, p) => cloud(t, p, true)],
    firework: ["지상에서 올라가는 불꽃과 공중 방사", .73, (t, p) => arrive(t, p, u => {
      const colors = ["#ffd78f", "#ff92d0", "#bfa2ff", "#84d6ff", "#ffae83"];
      for (let i = 0; i < p.count; i++) {
        const delay = i / p.count * .24;
        const peak = [target[0] + (i - (p.count - 1) / 2) * 27, 84 + (i % 3) * 25];
        const firework = { ...p, color: colors[(i + p.tier) % colors.length] };
        shell(v => arc(target, peak, 0, v), (u - delay) / .48, firework, .58);
        const q = (u - delay - .45) / .42;
        if (live(q)) aerialBurst(peak, q, firework);
      }
      if (p.tier === 2) for (let i = -3; i <= 3; i++) {
        const q = (u - .58 - Math.abs(i) * .045) / .28;
        const point = landing(target[0] + i * 18);
        impact(point, q, { ...p, color: "#ffe296" }, .8);
      }
    }, .34)],
    up: ["지상 분출과 낙하 자탄", .66, (t, p) => arrive(t, p, u => scatter(u, p, target), .42)],
    flower: ["착탄점을 두르는 꽃잎 형태의 잔광", .67, (t, p) => arrive(t, p, u => rings(u, p))],
    field: ["반경을 드러내는 다중 고리", .65, (t, p) => arrive(t, p, u => {
      for (let i = 0; i < p.count; i++) pulse(...target, (u - i * .11) / .68, p.color, p.power + 12 * i);
    })],
    pulse: ["포구에서 시작해 퍼지는 파동", .36, (t, p) => {
      for (let i = 0; i < p.count; i++) {
        const point = [start[0] + i * 106, ground(start[0] + i * 106) - 19];
        pulse(...point, (t - .12 - i * .14) / .39, p.color, p.power + 52);
      }
    }],
    implosion: ["안쪽으로 수렴하는 입자와 파동", .66, (t, p) => {
      if (p.shell === "vortex") rings(t, p, true, [330, ground(330) - 22]);
      else arrive(t, p, u => rings(u, p, true));
    }],
    collapse: ["착탄에 이어 머무르는 회전장", .62, (t, p) => arrive(t, p, u => {
      for (let i = 0; i < p.count; i++) {
        const x = target[0] + (i - (p.count - 1) / 2) * 27;
        const point = [x, ground(x) - 17];
        if (p.base === "Black Hole") {
          vortex(...point, u, 48 + p.tier * 16, Math.sin(Math.PI * u) ** .46);
          continue;
        }
        halo(...point, p.power * 1.55, p.color, .37 * Math.sin(u * Math.PI));
        dot(...point, 16 + p.tier * 6, "#0b1123", .9);
        for (let turn = 0; turn < 3; turn++) {
          const spiral = Array.from({length: 20}, (_, j) => {
            const a = j * .19 + turn * tau / 3 + 8 * u;
            const r = 14 + j * 2.2 + p.tier * 4;
            return [x + r * Math.cos(a), point[1] + .73 * r * Math.sin(a)];
          });
          line(spiral, p.color, 1.7, .75 * Math.sin(u * Math.PI));
        }
      }
    })],
    spark: ["연쇄 섬광과 흩어지는 불꽃", .61, (t, p) => arrive(t, p, u => {
      sequenced(u, p, (v, i) => [target[0] + Math.cos(i * 2.4) * (23 + 68 * v), target[1] - 17 - (i * 11 % 53)], .58);
    }, .35)],
    chain: ["지면을 따라가는 연쇄 착탄", .64, (t, p) => arrive(t, p, u => {
      sequenced(u, p, v => landing(target[0] - 180 * v), .65);
    }, .4)],
    orbit: ["중심 주위를 도는 여러 탄환", .61, (t, p) => arrive(t, p, u => {
      for (let i = 0; i < p.count; i++) {
        const angle = i * tau / p.count;
        shell(v => [target[0] + Math.cos(angle + v * tau) * (43 + 32 * v),
          target[1] - 50 - 40 * Math.sin(angle + v * tau)], u, p, .72);
      }
      pulse(...target, (u - .37) / .59, p.color, p.power);
    })],
    swarm: ["여러 방향으로 퍼지는 작은 실루엣", .65, (t, p) => arrive(t, p, u => {
      for (let i = 0; i < p.count; i++) {
        const f = i / Math.max(1, p.count - 1);
        const end = landing(421 + f * 242);
        const path = v => {
          const [x, y] = arc(target, end, 40 + (i % 4) * 14, v);
          return [x + Math.sin(v * 20 + i) * 8, y - 9 * Math.sin(v * 26 + i)];
        };
        shell(path, u * 1.2 - f * .22, p, .61);
        impact(end, (u - .84 - f * .13) / .22, p, .45);
      }
    })],
    quake: ["지면을 가로지르는 균열과 먼지", .55, (t, p) => {
      const points = Array.from({ length: p.count }, (_, i) => {
        const x = 75 + 584 * i / (p.count - 1);
        return [x, ground(x) + 5 + (i % 2) * 17];
      });
      const length = Math.min(points.length, 2 + Math.floor(t * points.length * 1.4));
      line(points.slice(0, length), p.color, 2, .85 - t * .34);
      sequenced(t, p, (_, i) => landing(points[i][0]), .43);
    }, 32],
    timed: ["신관 예고 후 지연 폭발", .62, (t, p) => {
      for (let i = 0; i < p.count; i++) {
        const x = target[0] + (i - (p.count - 1) / 2) * Math.min(29, 208 / p.count);
        const end = landing(x);
        const launch = i * .016, at = .43 + launch;
        shell(v => flight(v, end, 129 - 2 * i), (t - launch) / .43, p, p.count > 8 ? .48 : .85);
        const wait = (t - at) / .24;
        if (live(wait)) {
          ring(x, end[1] - 6, 7 + p.size * (1 - wait), p.color, .9, 1.5, 6, -wait * .8);
          dot(x, end[1] - 6, 2.5, p.color);
        }
        impact(end, (t - at - .24) / .28, p, p.count > 8 ? .38 : .81);
      }
    }],
    electric: ["분기 전류와 연속 방전", .66, (t, p) => arrive(t, p, u => {
      for (let i = 0; i < p.count; i++) {
        const x = target[0] - i * 33;
        const y = ground(x);
        const q = (u - i * .1) / .65;
        if (!live(q)) continue;
        const zig = [[x + 17, 30], [x - 17, y * .39], [x + 13, y * .55], [x - 15, y * .72], [x, y]];
        line(zig, p.color, 8, .32 * (1 - q));
        line(zig, "#ebfaff", 1.8, 1 - q);
        impact([x, y], q, p, .67);
      }
    }, .41)],
    column: ["수직 광주와 착탄 범위", .62, (t, p) => arrive(t, p, u => {
      for (let i = 0; i < p.count; i++) {
        const x = target[0] + (i - (p.count - 1) / 2) * 36;
        const q = (u - i * .06) / .74;
        if (!live(q)) continue;
        const end = landing(x);
        line([[x, 13], end], p.color, p.size * (1 - q) * 4, .38 * (1 - q));
        line([[x, 13], end], "#f6f6ff", 1 + p.tier * .5, .85 * (1 - q));
        pulse(...end, q, p.color, p.power * .8);
      }
    }, .39)],
    rocket: ["곡률이 커지는 로켓의 유도 잔상", .56, (t, p) => {
      for (let i = 0; i < p.count; i++) {
        const end = landing(528 + (i % 4) * 22);
        const path = u => {
          const x = start[0] + (end[0] - start[0]) * (u ** (1.3 - .11 * (i % 3)));
          return [x, start[1] + (end[1] - start[1]) * u ** 3 - (96 + 12 * i) * Math.sin(Math.PI * u)];
        };
        arrive(t - i * .021, p, u => impact(end, u, p, .71), .63, path);
      }
    }],
    nuke: ["대형 중심광과 위로 솟는 연무 고리", .66, nuclearBloom, 58],
    energy: ["높은 포물선과 겹겹이 번지는 에너지", .55, (t, p) => {
      const path = u => flight(u, target, 195);
      const turn = t / .66;
      if (live(turn)) {
        const point = path(turn);
        ring(...point, p.size * 2.1, p.color, .78, 1.8, 7, t * 4);
        for (let i = 0; i < 5 + p.tier * 3; i++) {
          const a = t * 10 + i * 2.4;
          const r = p.size * (1.6 + i * .22);
          const tail = path(clamp(turn - .019 * i));
          line([tail, [tail[0] + Math.cos(a) * r, tail[1] + Math.sin(a) * r]],
            p.color, 1.4, .61);
        }
      }
      arrive(t, p, u => { impact(target, u, p, 1.57); rings(u, { ...p, count: 7 + p.tier * 3 }); }, .66, path);
    }],
    deploy: ["착탄 지점에서 전개 후 연사", .64, (t, p) => arrive(t, p, u => {
      const base = landing(465);
      head([base[0], base[1] - 8], 0, { ...p, shell: "turret" }, 9 + p.tier * 2, u);
      for (let i = 0; i < p.count; i++) {
        const n = (u - i / p.count * .67) / .24;
        shell(v => arc([base[0] + 9, base[1] - 11], target, 12 + 3 * i, v), n, { ...p, shell: "needle" }, .63);
        impact(target, (n - 1) * 2.5, p, .44);
      }
      impact(base, (u - .83) / .17, p, .91);
    }, .38, u => flight(u, landing(465), 109))],
    slash: ["근거리의 짧고 날카로운 궤적", .32, (t, p) => {
      const end = [start[0] + 85 + 27 * p.tier, start[1] + 16];
      arrive(t, p, u => {
        for (let i = 0; i < p.count; i++) line([[end[0] - 47, end[1] + 28 - i * 12],
          [end[0] + 15, end[1] - 31 + i * 7]], p.color, 3 + p.tier, 1 - u);
        impact(end, u, p, .57);
      }, .28, u => arc(start, end, 9, u));
    }],
    warp: ["착탄 순간의 공간 전이 표시", .64, (t, p) => arrive(t, p, u => {
      for (let i = 0; i < p.count; i++) {
        const a = [target[0] - 44 * i, target[1] - 24];
        pulse(...a, u, p.color, p.power, 6);
        line([a, [a[0] - 112, a[1] - 42], [a[0] - 155, a[1] - 19]], p.color, 1.5, 1 - u);
        pulse(a[0] - 155, a[1] - 19, (u - .14) / .86, p.color, p.power, 6);
      }
    })],
    portal: ["두 관문과 오가는 발광탄", .66, pairedPortals],
    heal: ["착탄한 물약과 밝아지는 회복 범위", .62, (t, p) => arrive(t, p,
      u => recoveryField([target[0], target[1] - 15], u, p, false), .47)],
    aura: ["발사체를 쓰지 않는 근거리 회복 오라", .36, (t, p) =>
      recoveryField([start[0] - 20, ground(start[0] - 20) - 11], t, p, true)],
    censor: ["검은 가로 띠와 띠 주변의 연속 피격", .65, censor],
    confuse: ["밝은 탄의 두 단계 방향 전환과 교란 표시", .53, confuse],
    wander: ["땅에 닿은 뒤 지면을 더듬는 탄", .62, wander],
    crop: ["낮게 퍼져 남는 옅은 가스 띠", .56, crop],
    kiss: ["분홍 투사체와 발사 위치로 돌아오는 빛", .65, kiss],
    sync: ["공중 대기 후 동시에 착탄", .59, (t, p) => {
      for (let i = 0; i < p.count; i++) {
        const x = 422 + 180 * i / p.count;
        const end = landing(x), hover = [x, end[1] - 51];
        shell(u => flight(u, hover, 98), t / .47, p, .72);
        if (t >= .47 && t < .67) head(hover, 0, p, p.size * .7, t);
        shell(u => arc(hover, end, 0, u), (t - .67) / .15, p, .72);
        impact(end, (t - .82) / .18, p, .54);
      }
    }],
    trace: ["기하학적 배열을 따라 퍼지는 탄", .59, (t, p) => arrive(t, p, u => {
      const points = Array.from({ length: p.count }, (_, i) => {
        const a = i * tau / p.count;
        const r = p.shell === "star" && i % 2 ? 37 : 79;
        return [target[0] - 50 + r * Math.sin(a), target[1] - 66 - r * Math.cos(a) * .75];
      });
      if (points.length > 1) line(points, p.color, 1.7, .68 * (1 - u), true);
      sequenced(u, p, (_, i) => points[i], .48);
    }, .4)],
    tangent: ["포물선의 접선 방향으로 추가 발사", .54, (t, p) => {
      shell(flight, t / .7, p);
      for (let i = 0; i < p.count; i++) {
        const delay = .21 + i / p.count * .36;
        const origin = flight(delay / .7);
        const direction = flight(delay / .7 + .12);
        const end = [origin[0] + 4 * (direction[0] - origin[0]), origin[1] + 4 * (direction[1] - origin[1])];
        shell(u => arc(origin, end, 0, u), (t - delay) / .37, p, .61);
      }
      impact(target, (t - .7) / .3, p, .8);
    }],
    web: ["거미줄 형태의 연쇄 분기", .61, (t, p) => arrive(t, p, u => {
      for (let i = 0; i < p.count; i++) {
        const a = i * tau / p.count;
        const endpoint = [target[0] + 107 * Math.cos(a), target[1] - 49 + 58 * Math.sin(a)];
        const bend = [target[0] * .42 + endpoint[0] * .58 + 7 * Math.sin(a),
          target[1] * .42 + endpoint[1] * .58 - 19];
        line([target, bend, endpoint], p.color, 1.25, Math.sin(Math.PI * u));
        impact(endpoint, (u - (i % 4) * .13) / .48, p, .46);
      }
    }, .42)],
    cluster: ["다른 탄두가 섞인 다중 착탄", .54, (t, p) => {
      volley(t, p, "spread");
      ricochets(t, { ...p, shell: "wheel", count: p.tier + 1 }, true);
    }]
  };

  const itemClips = {
    "Health Aura": 14, "Health Aura+": 41, "Health Aura++": 63,
    Confuser: 84, "Super-Confuser": 127, "Mega-Confuser": 177,
    CensorBar: 254, RestrictedBar: 285, RedactedBar: 327,
    "Small Potion": 377, "Medium Potion": 406, "Large Potion": 421, "Huge Potion": 446,
    Wanderer: 526, "Double Wanderer": 566, "Triple Wanderer": 616,
    Kiss: 714, "French Kiss": 741, Smooch: 772,
    CropDuster: 801, NoxiousDuster: 817, ToxicDuster: 875, PongSlam: 924, PyroSlam: 978
  };
  const wiki = "https://shellshocklive.fandom.com/wiki/Weapons";
  const clips = "https://www.youtube.com/watch?v=2-dER8hyKi4";
  const steam = "https://store.steampowered.com/app/326460/ShellShock_Live/";
  const familySources = {
    Shot: ["Steam 공식 스크린샷", steam],
    "Three-Ball": ["무기 위키 · Three-Ball", "https://shellshocklive.fandom.com/wiki/Three-Ball"],
    Digger: ["Steam 전투 가이드 · Digger", "https://steamcommunity.com/sharedfiles/filedetails/?id=970470902"],
    Splitter: ["캠페인 위키 · Splitter", "https://shellshocklive.fandom.com/wiki/Tank_Up#Splitting_Hairs"],
    Stream: ["캠페인 위키 · Stream", "https://shellshocklive.fandom.com/wiki/Tank_Up#Peak_Perfection"],
    Fireworks: ["원작 트레일러 · 불꽃놀이", "https://www.fandom.com/video/TiAL6ZvP/shellshock-live-trailer"],
    Payload: ["무기 위키 · Payload", "https://shellshocklive.fandom.com/wiki/Payload"],
    Shockwave: ["무기 위키 · Shockwave", "https://shellshocklive.fandom.com/wiki/Shockwave"],
    Napalm: ["무기 위키 · Napalm", "https://shellshocklive.fandom.com/wiki/Napalm"],
    Nuke: ["Steam 공식 스크린샷", steam],
    "BFG-1000": ["ShellShock Live 공식 스크린샷", "https://www.shellshocklive.com/"],
    Satellite: ["무기 위키 · Satellite", "https://shellshocklive.fandom.com/wiki/Satellite"]
  };

  const looks = new Map();
  for (const [patterns, trail, impactStyle, time] of [
    ["shot spread split", "streak", "kinetic", 2300],
    ["beam slash", "streak", "kinetic", 1500],
    ["burst phase confuse tangent", "dash", "kinetic", 2100],
    ["nuke", "smoke", "shock", 3600],
    ["energy", "streak", "shock", 3600],
    ["electric laser column", "streak", "shock", 2200],
    ["field pulse collapse implosion warp portal", "spark", "shock", 3500],
    ["spark firework trace web flower orbit", "spark", "spark", 3450],
    ["dig build ground quake chain", "dash", "dust", 3350],
    ["roll reverse wander converge", "dot", "dust", 3050],
    ["bounce bounceBlast break cluster timed", "dot", "kinetic", 2900],
    ["stream up heal aura", "bubble", "liquid", 2950],
    ["weather crop", "smoke", "liquid", 3750],
    ["rocket fire air", "smoke", "fire", 2900],
    ["drop payload", "streak", "dust", 3250],
    ["curve hover swarm sync deploy dive", "dash", "kinetic", 2675],
    ["censor", "dash", "kinetic", 2600],
    ["kiss", "spark", "liquid", 2950]
  ]) {
    for (const pattern of patterns.split(" ")) looks.set(pattern, [trail, impactStyle, time]);
  }

  return shellShockReferenceFamilies.map((family, index) => {
    const [description, still, draw, lift] = types[family.pattern];
    const [trailStyle, impactStyle, duration] = looks.get(family.pattern);
    const base = family.weapons[0];
    const source = familySources[base] ?? ["ShellShock Live 무기 목록", wiki];
    return { name: base, source, scenes: family.weapons.map((name, tier) => {
      const flamingPaddle = name === "PyroSlam";
      const theme = flamingPaddle ? palette.orange : palette[family.color];
      const shellType = base === "Square" ? ["box", "reactor", "wheel"][tier] : family.shell;
      const patternPhase = index % 5;
      const p = { color: theme, shell: shellType, tier, base, count: family.counts[tier],
        trailStyle: flamingPaddle ? "smoke" : base === "Stream" ? "foam" : base === "Digger" ? "streak" : trailStyle,
        impactStyle: flamingPaddle ? "fire" : impactStyle,
        size: (base === "Shot" ? 3.6 : 5.1) + tier * 1.12 + patternPhase * .51,
        power: 31 + tier * 12 + patternPhase * 3.7,
        trail: (base === "Nuke" ? 1.32 : .9) + .08 * (index % 4) + tier * .05 };
      const seconds = itemClips[name];
      const timestamp = seconds === undefined ? "" :
        `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
      const clip = seconds === undefined ? undefined :
        [`v1.1 사격장 · ${timestamp}`, clips + "&t=" + seconds + "s"];
      const terrainRadius = base === "Nuke" ? 77 + tier * 32 : base === "Digger" ? [24, 33, 66][tier] : undefined;
      const action = name === "Excavation" ? "12발로 나뉘는 연속 굴착" : description;
      return { name, color: p.color, still, duration, source: clip, terrainRadius, search: [base, name, family.unlock].join(" "),
        lift: lift === undefined ? undefined : lift * (1 + tier * .21),
        notes: `${tier + 1}단계 · ${action}`, draw: time => (base === "Digger" ? digger : draw)(time, p) };
    }) };
  });
}
