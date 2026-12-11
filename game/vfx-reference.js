(() => {
  const panel = document.querySelector("#other-panel");
  const canvas = panel.querySelector(".vfx-stage");
  const ctx = canvas.getContext("2d");
  const catalog = panel.querySelector(".vfx-catalog");
  const title = panel.querySelector("#vfx-name");
  const notes = panel.querySelector("#vfx-notes");
  const play = panel.querySelector("#vfx-play");
  const timeline = panel.querySelector("#vfx-time");
  const clock = panel.querySelector("#vfx-clock");
  const source = panel.querySelector("#vfx-source");
  const video = panel.querySelector("#vfx-video");
  const videoPlaceholder = panel.querySelector("#vfx-video-placeholder");
  const videoNote = panel.querySelector("#vfx-video-note");
  const videoLink = panel.querySelector("#vfx-video-link");
  const weaponMode = panel.querySelector("#vfx-weapon-mode");
  const effectMode = panel.querySelector("#vfx-effect-mode");
  const search = panel.querySelector("#vfx-search");
  const count = panel.querySelector("#vfx-count");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const tau = Math.PI * 2;
  const width = 720, height = 360;
  const defaultDuration = 2400;
  const mint = "#71f4d5", blue = "#73c8ff", violet = "#ba9aff", pink = "#ff90c2";
  const gold = "#ffd07a", red = "#ff926f", white = "#f1fcff";
  const ground = x => 275 + 15 * Math.sin((x - 80) / 89) + 9 * Math.sin(x / 49);
  const start = [116, ground(116) - 29], target = [565, ground(565)];
  const apex = [338, 72];
  const clamp = value => Math.max(0, Math.min(1, value));
  const ease = value => 1 - (1 - value) ** 3;
  const weapons = ["ShellShock Live 무기 목록", "https://shellshocklive.fandom.com/wiki/Weapons"];
  const itemSource = name => [`아이템 위키 · ${name}`, `https://shellshocklive.fandom.com/wiki/Items#${name.replaceAll(" ", "_")}`];
  const updateClip = (name, seconds) => [`v1.1 플레이 영상 · ${name}`, `https://www.youtube.com/watch?v=2-dER8hyKi4&t=${seconds}s`];
  const field = ["ShellShock Live 전장 장애물", "https://shellshocklive.fandom.com/wiki/Modes"];
  const strikes = ["공식 트레일러 · 연속 착탄", "https://www.youtube.com/watch?v=tZytNrNvQhU&t=48s"];
  const terrain = ["공식 트레일러 · 폭발과 지형", "https://www.youtube.com/watch?v=tZytNrNvQhU&t=48s"];

  function line(points, color, size = 1, alpha = 1, closed = false) {
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    if (closed) ctx.closePath();
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function polygon(points, fill, stroke, weight = 1) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = weight;
      ctx.stroke();
    }
  }

  function dot(x, y, size, color, alpha = 1) {
    ctx.fillStyle = color;
    ctx.globalAlpha = alpha;
    weaponVisualDot(ctx, x, y, size);
    ctx.globalAlpha = 1;
  }

  function ring(x, y, radius, color, alpha = 1, size = 1.5, sides = 0, rotate = 0) {
    if (sides) {
      const points = Array.from({ length: sides }, (_, index) => {
        const angle = rotate + index * tau / sides;
        return [x + Math.cos(angle) * radius, y + Math.sin(angle) * radius];
      });
      line(points, color, size, alpha, true);
      return;
    }
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, tau);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function halo(x, y, radius, color, alpha) {
    const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
    glow.addColorStop(0, color);
    glow.addColorStop(1, `${color}00`);
    dot(x, y, radius, glow, alpha);
  }

  function tank(x, y, color, facing = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing, 1);
    polygon([[-19,-5], [-15,-11], [15,-11], [19,-5], [14,-1], [-14,-1]], "#102235", color, 1.4);
    polygon([[-11,-11], [-7,-18], [7,-18], [12,-11]], "#162d42", color, 1.3);
    line([[1,-16], [19,-26]], color, 3);
    for (const wheel of [-9, 0, 9]) dot(wheel, -6, 1.8, color, .65);
    ctx.restore();
  }

  const arc = (from, to, lift, t) => [from[0] + (to[0] - from[0]) * t,
    from[1] + (to[1] - from[1]) * t - lift * 4 * t * (1 - t)];
  const flight = t => arc(start, target, 166, t);

  function projectile(path, t, color, weaponId, childOf) {
    if (t < 0 || t >= 1) return;
    const [x, y] = path(t);
    const [nextX, nextY] = path(Math.min(1, t + .01));
    const scale = 1.4;
    const trail = [];
    for (let i = 10; i > 0; i--) {
      if (t - i * .012 < 0) continue;
      const [trailX, trailY] = path(t - i * .012);
      trail.push({ x: (trailX - x) / scale, y: (trailY - y) / scale });
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    drawWeaponProjectile(ctx, { x: 0, y: 0, vx: nextX - x, vy: nextY - y, age: t, trail,
      spec: { color, weaponId, drill: weaponId === "drill" }, childOf }, reduced.matches);
    ctx.restore();
  }

  function burst(x, y, t, color, radius = 54, count = 18) {
    if (t < 0 || t >= 1) return;
    const fade = 1 - t;
    const energy = ease(t);
    halo(x, y, radius * (.52 + .63 * energy), color, fade ** 2 * .48);
    ring(x, y, 5 + energy * radius, color, fade * .85, 2.1, 12, Math.PI / 12);
    if (!reduced.matches) dot(x, y, 2 + fade * radius * .28, white, fade ** 9 * .9);
    for (let i = 0; i < count; i++) {
      const angle = (i * 2.39996) % tau;
      const direction = Math.sin(angle) * .83 - .35;
      const speed = radius * (.45 + (i * 13 % 29) / 34);
      const px = x + Math.cos(angle) * energy * speed;
      const py = y + direction * energy * speed + t ** 2 * radius * .47;
      if (py <= ground(px) + 7) {
        line([[px, py], [px + Math.cos(angle) * speed * .12 * fade, py + direction * speed * .12 * fade]],
          i % 3 === 0 ? white : color, i % 4 === 0 ? 2.6 : 1.3, fade);
      }
    }
  }

  function pulse(x, y, t, color, radius, sides = 8) {
    if (t < 0 || t >= 1) return;
    const size = 12 + ease(t) * radius;
    const alpha = (1 - t) ** 1.3;
    halo(x, y, size, color, alpha * .16);
    ring(x, y, size, color, alpha, 2.3, sides, Math.PI / 8);
    ring(x, y, size * .76, color, alpha * .55, 1, sides, -Math.PI / 8);
  }

  function vortex(x, y, t, radius, alpha = 1) {
    const blueCore = "#79caff";
    halo(x, y, radius, blueCore, .22 * alpha);
    ring(x, y, radius, blueCore, .57 * alpha, 1.15);
    const phase = reduced.matches ? 0 : t * 9;
    for (let arm = 0; arm < 4; arm++) {
      const spiral = Array.from({ length: 29 }, (_, i) => {
        const u = i / 28, a = phase + arm * tau / 4 + u * 3.8;
        const r = radius * (.12 + u ** 1.6 * .49);
        return [x + r * Math.cos(a), y + r * Math.sin(a)];
      });
      line(spiral, blueCore, 6.5, .24 * alpha);
      line(spiral.slice(0, 21), "#a7eeff", 1.8, .85 * alpha);
    }
    halo(x, y, radius * .34, "#d4f6ff", .68 * alpha);
    dot(x, y, radius * .105, "#080d19", alpha);
  }

  function floating(text, x, y, t, color) {
    if (t < 0 || t >= 1) return;
    ctx.font = "800 23px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.globalAlpha = Math.min(1, (1 - t) * 2.5);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y - 42 * ease(t));
    ctx.globalAlpha = 1;
  }

  function shot(t, color, weaponId, radius) {
    projectile(flight, t / .59, color, weaponId);
    burst(...target, (t - .59) / .37, color, radius);
  }

  function splinter(t, color, split) {
    if (split) {
      projectile(u => arc(start, apex, 48, u), t / .37, color, "cluster");
      pulse(...apex, (t - .37) / .24, color, 31, 6);
    }
    for (let i = -2; i <= 2; i++) {
      const x = target[0] + 44 * i, end = [x, ground(x)];
      const from = split ? apex : start;
      const release = split ? .37 : 0;
      const impact = .58 + (i + 2) * .047;
      projectile(u => arc(from, end, (split ? 25 : 146) - 11 * i, u),
        (t - release) / (impact - release), color, "scatter", split ? "split" : undefined);
      burst(...end, (t - impact) / .25, color, 31, 10);
    }
  }

  function stream(t, color) {
    for (let i = 0; i < 19; i++) {
      const launch = i * .022;
      const x = 482 + i * 6;
      const end = [x, ground(x)];
      projectile(u => arc(start, end, 107 - i * 2, u), (t - launch) / .39, color, "scatter");
      burst(...end, (t - launch - .39) / .15, color, 18, 4);
    }
  }

  function ricochet(t, color) {
    const turn = [334, ground(334)];
    projectile(u => arc(start, turn, 98, u), t / .42, color, "heavy");
    pulse(...turn, (t - .42) / .25, color, 35, 6);
    projectile(u => arc(turn, target, 103, u), (t - .42) / .32, color, "heavy");
    burst(...target, (t - .74) / .25, color, 53);
  }

  function rolling(t, color) {
    const turn = [286, ground(286) - 8];
    projectile(u => arc(start, turn, 82, u), t / .35, color, "mortar");
    if (t >= .35 && t < .77) {
      const u = (t - .35) / .42;
      const x = turn[0] + (target[0] - turn[0]) * u ** 1.25;
      const y = ground(x) - 8;
      const track = Array.from({ length: 8 }, (_, i) => {
        const px = Math.max(turn[0], x - i * 6);
        return [px, ground(px) - 3];
      });
      line(track, color, 1.7, .65);
      ring(x, y, 7, color, 1, 2, 6, x / 7);
      line([[x, y], [x + Math.cos(x / 7) * 6, y + Math.sin(x / 7) * 6]], white, 1.7);
    }
    burst(...target, (t - .77) / .23, color, 43);
  }

  function timed(t, color) {
    const [x, y] = [target[0], target[1] - 8];
    projectile(u => arc(start, [x, y], 115, u), t / .4, color, "mortar");
    if (t >= .4 && t < .76) {
      const u = (t - .4) / .36;
      ring(x, y, 15, color, .25);
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.arc(x, y, 15, -Math.PI / 2, -Math.PI / 2 + tau * (1 - u));
      ctx.stroke();
      dot(x, y, 4 + 3 * u, color);
    }
    burst(...target, (t - .76) / .24, color, 70);
  }

  function drill(t, color) {
    const turn = [436, ground(436)];
    projectile(u => arc(start, turn, 125, u), t / .43, color, "drill");
    if (t >= .43) {
      const depth = clamp((t - .43) / .32);
      const path = u => [turn[0] + 112 * u, turn[1] + Math.sin(u * Math.PI) * 49 + u * 4];
      const channel = Array.from({ length: 17 }, (_, i) => path(depth * i / 16));
      line(channel, "#091322", 14);
      line(channel, color, 2, .6);
      projectile(path, depth, color, "drill");
      pulse(...path(1), (t - .75) / .24, color, 35, 6);
    }
  }

  function column(t, color) {
    for (let i = 0; i < 3; i++) {
      const x = 428 + i * 62, end = [x, ground(x)];
      const delay = i * .12;
      if (t < .45 + delay) line([[x, 49], [x, end[1]]], color, 1.1, .27);
      projectile(u => arc([x - 16, 16], end, 0, u), (t - delay - .26) / .36, color, "heavy", "skyStrike");
      burst(...end, (t - delay - .62) / .25, color, 39, 14);
    }
  }

  function portal(t, color) {
    const entry = [280, 112], exit = [495, 131];
    for (const [index, point] of [entry, exit].entries()) {
      halo(...point, 38, index ? violet : color, .24);
      ring(...point, 29, index ? violet : color, .8, 2.6, 6, t * 2 + index);
      ring(...point, 22, color, .45, 1.1, 6, -t * 2 + index);
    }
    projectile(u => arc(start, entry, 21, u), t / .43, color, "needle");
    pulse(...entry, (t - .43) / .27, color, 36, 6);
    pulse(...exit, (t - .46) / .27, violet, 36, 6);
    projectile(u => arc(exit, target, 22, u), (t - .46) / .3, violet, "needle");
    burst(...target, (t - .76) / .24, violet, 36);
  }

  function beam(t, color) {
    const end = [target[0], target[1] - 26];
    if (t < .36) line([start, end], color, 1, .45);
    const u = (t - .36) / .37;
    if (u >= 0 && u < 1) {
      const head = arc(start, end, 0, clamp(u * 4));
      const alpha = (1 - u) ** .8;
      line([start, head], color, 22 * alpha + 1, alpha * .25);
      line([start, head], color, 8 * alpha + 1, alpha * .8);
      line([start, head], white, 2 * alpha + 1, alpha);
      burst(...end, u, color, 32, 11);
    }
  }

  function lightning(t, color) {
    for (let i = 0; i < 3; i++) {
      const x = target[0] - 128 + i * 64, y = ground(x);
      const u = (t - .17 - i * .17) / .34;
      if (u < 0 || u >= 1) continue;
      const offsets = [12, 34, -17, 27, -13, 0];
      const strike = offsets.map((offset, index) => [x + offset, 25 + (y - 25) * index / 5]);
      line(strike, color, 10, (1 - u) ** 2 * .32);
      line(strike, white, 2.2, (1 - u) ** 2);
      line([strike[2], [x - 42, y - 78], [x - 56, y - 59]], color, 1.6, 1 - u);
      burst(x, y, u, color, 58, 15);
    }
  }

  function embers(t, color) {
    projectile(flight, t / .37, color, "heavy");
    for (let i = -5; i <= 4; i++) {
      const u = (t - .37 - (i + 5) * .016) / .47;
      if (u < 0 || u >= 1) continue;
      const x = target[0] + i * 15, y = ground(x);
      const rise = (1 - u) * (22 + (i * i * 7 % 19));
      halo(x, y - 5, 26, color, (1 - u) * .34);
      line([[x - 5, y], [x + 5, y - rise * .6], [x + Math.sin(i) * 9, y - rise]], color, 2, 1 - u);
      dot(x + i * u, y - rise - u * 15, 2.2, gold, 1 - u);
    }
  }

  function groundMove(x, t, lift, radius = 92) {
    const falloff = Math.max(0, 1 - Math.abs(x - target[0]) / radius);
    return ground(x) + Math.sin(falloff * Math.PI / 2) ** 2 * lift * ease(clamp(t));
  }

  function stage(t, effect) {
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, "#0a1021");
    sky.addColorStop(1, "#142139");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);
    for (let x = 0; x < width; x += 40) line([[x, 0], [x, height]], "#879fbd", 1, .075);
    for (let y = 0; y < height; y += 40) line([[0, y], [width, y]], "#879fbd", 1, .075);
    polygon([[0, 251], [88, 205], [170, 240], [302, 172], [445, 231], [595, 181], [720, 220], [720, 360], [0, 360]], "#182641");
    const surface = x => groundMove(x, (t - .48) * 3.6, effect.lift ?? 0, effect.terrainRadius);
    const points = Array.from({ length: 181 }, (_, index) => [index * 4, surface(index * 4)]);
    polygon([...points, [width, height], [0, height]], "#101e31");
    line(points, "#559ba7", 1.6);
    if (!effect.hideTank) tank(96, surface(96), mint);
    if (!effect.hideTarget) tank(615, surface(615), pink, -1);
  }

  const effectGroups = [
    { name: "탄환 · 트레일", source: weapons, scenes: [
      { name: "포물선 탄환", color: mint, still: .42, source: ["ShellShock Live 공식 스크린샷", "https://store.steampowered.com/app/326460/ShellShock_Live/"], notes: "밝은 탄두 뒤에 점선 잔상이 짧게 사라진다.", draw: t => shot(t, mint, "mortar", 42) },
      { name: "중량탄", color: gold, still: .41, notes: "굵은 꼬리와 큰 탄두가 포물선을 강조한다.", draw: t => shot(t, gold, "heavy", 78) },
      { name: "고속 관통탄", color: blue, still: .37, notes: "가느다란 탄두가 낮고 빠른 사선을 그린다.", draw(t) {
        projectile(u => arc(start, target, 52, u), t / .47, blue, "needle");
        burst(...target, (t - .47) / .26, blue, 26, 8);
      } },
      { name: "조준 궤적", color: mint, still: .51, source: itemSource("Tracer"), notes: "작은 점이 착탄 위치까지 예상 경로를 드러낸다.", draw(t) {
        for (let i = 0; i <= 26; i++) dot(...flight(i / 26), 2, mint, clamp((t * 2.5 - i / 27) * 3) * .65);
        ring(...target, 12, mint, clamp(t * 3 - 1), 1.6, 4);
      } },
      { name: "부채꼴 산탄", color: gold, still: .51, source: ["무기 위키 · Three-Ball 계열", "https://shellshocklive.fandom.com/wiki/Three-Ball"], notes: "포구에서 벌어진 다섯 갈래가 각자 착탄한다.", draw: t => splinter(t, gold, false) },
      { name: "정점 분열", color: violet, still: .49, source: ["캠페인 위키 · Splitter", "https://shellshocklive.fandom.com/wiki/Tank_Up#Splitting_Hairs"], notes: "모탄이 정점에서 갈라지고 자탄 다섯 발의 궤적이 퍼진다.", draw: t => splinter(t, violet, true) },
      { name: "연속 분사", color: blue, still: .51, source: ["캠페인 위키 · Stream", "https://shellshocklive.fandom.com/wiki/Tank_Up#Peak_Perfection"], notes: "작은 탄이 흐름을 이루고 지면에 짧은 착탄을 연달아 남긴다.", draw: t => stream(t, blue) }
    ] },
    { name: "탄도 · 충돌", source: weapons, scenes: [
      { name: "도탄", color: gold, still: .49, notes: "첫 충돌점의 작은 파동과 반사 뒤의 탄도를 이어 읽을 수 있다.", draw: t => ricochet(t, gold) },
      { name: "지면 구름", color: mint, still: .63, notes: "고리형 탄이 지면 경사를 따라 회전하며 이동한다.", draw: t => rolling(t, mint) },
      { name: "시한 신관", color: gold, still: .62, notes: "멈춘 탄 주변의 진행 링이 줄어들며 기폭을 예고한다.", draw: t => timed(t, gold) },
      { name: "굴착탄", color: red, still: .66, notes: "뾰족한 탄두가 지하로 들어가 굴착 경로를 남긴다.", draw: t => drill(t, red) },
      { name: "유도탄", color: pink, still: .57, notes: "탄도가 표적 쪽으로 휘며 머리와 잔상의 방향이 함께 돌아간다.", draw(t) {
        const path = u => [start[0] + (target[0] - start[0]) * u, start[1] + (target[1] - start[1]) * u ** 4 - 130 * Math.sin(u * Math.PI)];
        ring(...target, 13, pink, .56, 1.5, 4);
        projectile(path, t / .72, pink, "needle");
        burst(...target, (t - .72) / .26, pink, 52);
      } },
      { name: "상공 낙하", color: blue, still: .54, notes: "낙하 경로 세 곳이 먼저 표시되고 탄이 차례로 떨어진다.", draw: t => column(t, blue) },
      { name: "쌍포털", color: mint, still: .56, source: updateClip("포털 11:10", 670), notes: "진입과 탈출 포털이 순차로 점등되고 반대쪽에서 탄도가 이어진다.", draw: t => portal(t, mint) }
    ] },
    { name: "착탄 · 폭발", source: strikes, scenes: [
      { name: "직격과 피해 숫자", color: red, still: .35, notes: "짧은 착탄 섬광 위로 피해 숫자가 올라갔다가 사라진다.", draw(t) {
        const end = [615, ground(615) - 10];
        projectile(u => arc(start, end, 80, u), t / .28, red, "needle");
        burst(...end, (t - .28) / .55, red, 45);
        floating("−34", ...end, (t - .31) / .63, white);
      } },
      { name: "대형 폭발과 분화구", color: gold, still: .58, lift: 47, source: terrain, notes: "섬광, 넓은 파동과 파편이 사라진 자리에 파인 지형이 남는다.", draw(t) {
        const u = (t - .48) / .5;
        projectile(flight, t / .48, gold, "heavy");
        burst(...target, u, gold, 114, 32);
        pulse(...target, u - .11, red, 125, 12);
      } },
      { name: "연쇄 착탄", color: pink, still: .52, notes: "작은 폭발이 지면을 따라 순서대로 번진다.", draw(t) {
        for (let i = 0; i < 6; i++) {
          const x = 295 + 55 * i;
          burst(x, ground(x), (t - .12 - i * .105) / .35, i % 2 ? pink : gold, 39, 11);
        }
      } },
      { name: "공중 파열", color: violet, still: .46, notes: "공중에서 터진 중심부 주변으로 빛 입자와 작은 파열이 번진다.", draw(t) {
        projectile(u => arc(start, apex, 50, u), t / .28, violet, "cluster");
        burst(...apex, (t - .28) / .63, violet, 77, 25);
        for (let i = 0; i < 5; i++) burst(315 + 33 * i, 108 + 12 * i, (t - .39 - i * .055) / .37, i % 2 ? blue : pink, 33, 9);
      } },
      { name: "잔불 지대", color: red, still: .54, source: ["무기 위키 · Napalm", "https://shellshocklive.fandom.com/wiki/Napalm"], notes: "착탄 뒤 지표를 따라 남은 불티가 서로 다른 높이로 흩어진다.", draw: t => embers(t, red) },
      { name: "전기 낙뢰", color: blue, still: .44, source: weapons, notes: "가지가 갈라진 낙뢰와 잔류 전기가 차례로 여러 지점을 표시한다.", draw: t => lightning(t, blue) },
      { name: "집속 광선", color: pink, still: .44, source: weapons, notes: "얇은 예고선 위로 광선의 코어가 뻗고 끝에서 파편이 퍼진다.", draw: t => beam(t, pink) },
      { name: "충격파", color: violet, still: .47, source: ["ShellShock Live Shockwave", "https://shellshocklive.fandom.com/wiki/Shockwave"], notes: "첫 방사 파동 뒤로 두 번째 파동이 이어진다.", draw(t) {
        pulse(322, ground(322) - 28, (t - .1) / .59, violet, 122);
        pulse(469, ground(469) - 28, (t - .32) / .62, blue, 108);
      } }
    ] },
    { name: "전장 · 지형", source: field, scenes: [
      { name: "막대 반사체", color: mint, still: .52, source: updateClip("범퍼 반응 11:01", 661), notes: "경사면에서 접촉 불꽃이 튀고 탄이 위쪽으로 꺾인다.", draw(t) {
        const end = [377, 144];
        line([[342, 182], [424, 100]], mint, 8, .26);
        line([[342, 182], [424, 100]], mint, 2.2);
        projectile(u => arc(start, end, 69, u), t / .45, mint, "needle");
        burst(...end, (t - .45) / .23, mint, 27, 8);
        projectile(u => arc(end, target, 128, u), (t - .45) / .48, gold, "needle");
      } },
      { name: "원형 반사체", color: blue, still: .54, notes: "발광 외곽의 접촉 지점에서 탄이 새 각도로 튕긴다.", draw(t) {
        const end = [358, 132];
        halo(386, 146, 45, blue, .23);
        ring(386, 146, 31, blue, .9, 2.2, 12);
        projectile(u => arc(start, end, 68, u), t / .46, blue, "heavy");
        pulse(...end, (t - .46) / .26, blue, 27, 6);
        projectile(u => arc(end, [174, ground(174)], 101, u), (t - .46) / .43, blue, "heavy");
      } },
      { name: "중력 소용돌이", color: blue, still: .59, source: updateClip("블랙홀 11:22", 682), notes: "가느다란 영향권 안에서 청색 나선이 돌고 탄이 어두운 중심으로 휜다.", draw(t) {
        const x = 452, y = 148;
        vortex(x, y, t, 73);
        projectile(u => {
          const r = 350 * (1 - u) ** 2, angle = Math.PI * (1 + 1.8 * u);
          return [x + Math.cos(angle) * r, y + Math.sin(angle) * r * .61];
        }, t / .86, blue, "needle");
      } },
      { name: "지진", color: gold, still: .56, lift: 36, source: ["Steam 공식 소개 · 지형과 지진", "https://store.steampowered.com/app/326460/ShellShock_Live/#about_this_game"], notes: "지면을 따라 균열과 먼지가 진행하고 바뀐 윤곽이 남는다.", draw(t) {
        const points = Array.from({ length: 15 }, (_, i) => {
          const x = 220 + i * 27 * ease(t);
          return [x, ground(x) + 15 + (i % 2) * 15];
        });
        line(points, gold, 2, .9 - t * .45);
        for (const [i, [x]] of points.entries()) burst(x, ground(x), (t - i * .035) / .55, gold, 22, 4);
      } },
      { name: "지형 솟구침", color: mint, still: .68, lift: -57, source: weapons, notes: "지면 외곽이 위로 올라가 새 엄폐의 형태를 보여준다.", draw(t) {
        projectile(flight, t / .47, mint, "mortar");
        pulse(target[0], groundMove(target[0], (t - .48) * 3.6, -57), (t - .48) / .5, mint, 56, 6);
      } },
      { name: "배율 표식 획득", color: gold, still: .53, notes: "탄이 표식을 스치면 짧은 획득 파동과 배율이 궤적 위에 남는다.", draw(t) {
        const mark = flight(.58);
        if (t < .46) {
          ring(...mark, 21, gold, .9, 1.7, 4);
          floating("×2", mark[0], mark[1] + 8, 0, gold);
        } else {
          pulse(...mark, (t - .46) / .36, gold, 42, 4);
          floating("×2", mark[0], mark[1], (t - .46) / .53, gold);
        }
        projectile(flight, t / .8, t < .46 ? mint : gold, "heavy");
        burst(...target, (t - .8) / .2, gold, 53);
      } }
    ] },
    { name: "지원 · 상태", scenes: [
      { name: "방어막", color: blue, still: .52, source: itemSource("Shield"), notes: "돔 외곽에 닿은 탄의 반사 불꽃이 방어 위치를 드러낸다.", draw(t) {
        const end = [563, ground(615) - 21];
        const alpha = .82 - .23 * t;
        ctx.beginPath();
        ctx.strokeStyle = blue;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = 2.5;
        ctx.arc(615, ground(615), 56, Math.PI, tau);
        ctx.stroke();
        ctx.globalAlpha = 1;
        projectile(u => arc(start, end, 93, u), t / .49, gold, "heavy");
        burst(...end, (t - .49) / .34, blue, 43, 11);
      } },
      { name: "순간이동", color: violet, still: .51, hideTank: true, source: itemSource("Teleport"), notes: "출발점과 도착점의 기하학 링이 이어지며 탱크가 옮겨진다.", draw(t) {
        const from = 96, to = 451;
        const x = t < .45 ? from : to;
        tank(x, ground(x), mint);
        pulse(from, ground(from) - 17, (t - .15) / .55, violet, 64, 6);
        pulse(to, ground(to) - 17, (t - .43) / .55, violet, 64, 6);
      } },
      { name: "제트 이동", color: mint, still: .46, hideTank: true, source: itemSource("Jet Pack"), notes: "기체 아래로 점화와 추력 잔상이 이어지다가 착륙 직전에 꺼진다.", draw(t) {
        const u = clamp((t - .1) / .72);
        const [x, y] = arc([96, ground(96)], [472, ground(472)], 123, u);
        tank(x, y, mint);
        if (u > 0 && u < 1) {
          halo(x - 8, y + 11, 31, blue, .38);
          for (let i = 0; i < 8; i++) {
            const length = 12 + (i * 7 % 18) * (.74 + .26 * Math.sin(t * 24 + i));
            line([[x - 12 + i * 2, y - 3], [x - 25 + i * 2, y + length]], i % 2 ? mint : blue, 1.7, .65);
          }
        }
        burst(472, ground(472), (t - .82) / .17, mint, 25, 7);
      } },
      { name: "보급 낙하", color: gold, still: .46, source: itemSource("Supply Drop"), notes: "상자가 낙하하고 접지 순간 짧은 파동이 표시된다.", draw(t) {
        const x = 396, u = clamp(t / .72), y = 73 + (ground(x) - 89) * u;
        if (u < 1) {
          polygon([[x - 36, y - 54], [x - 16, y - 66], [x + 16, y - 66], [x + 36, y - 54]], "#354056", gold);
          line([[x - 36, y - 54], [x - 9, y - 10]], gold, 1, .7);
          line([[x + 36, y - 54], [x + 9, y - 10]], gold, 1, .7);
        }
        polygon([[x - 15, y - 10], [x + 15, y - 10], [x + 15, y + 15], [x - 15, y + 15]], "#33283b", gold, 1.7);
        line([[x - 8, y + 2], [x + 8, y + 2]], gold, 1.6);
        pulse(x, ground(x), (t - .72) / .28, gold, 42, 6);
      } },
      { name: "회복 오라", color: mint, still: .45, source: updateClip("회복 오라 00:14", 14), notes: "수복 범위가 퍼지고, 작은 십자와 회복량이 위로 올라간다.", draw(t) {
        const x = 615, y = ground(x) - 20;
        pulse(x, y, (t - .12) / .78, mint, 68, 6);
        for (let i = -2; i <= 2; i++) {
          const u = clamp((t - .12 - Math.abs(i) * .07) / .7);
          const px = x + 23 * i, py = y - 65 * u;
          const alpha = Math.sin(u * Math.PI);
          line([[px - 4, py], [px + 4, py]], mint, 1.8, alpha);
          line([[px, py - 4], [px, py + 4]], mint, 1.8, alpha);
        }
        floating("+24", x, y - 17, (t - .24) / .68, mint);
      } },
      { name: "과충전", color: gold, still: .53, source: itemSource("Overcharge"), notes: "조각이 포구로 모이고 강화된 탄두가 굵은 궤적을 남긴다.", draw(t) {
        if (t < .51) {
          const radius = 60 * (1 - t / .51) + 5;
          ring(...start, radius, gold, .72, 1.6, 6, t * 4);
          halo(...start, 33, gold, t * .8);
        }
        projectile(flight, (t - .51) / .36, gold, "heavy");
        burst(...target, (t - .87) / .13, gold, 48);
      } },
      { name: "장갑 강화", color: blue, still: .48, source: itemSource("Fortify"), notes: "분리된 장갑 표식이 탱크 주변으로 닫히며 모인다.", draw(t) {
        const x = 96, y = ground(x) - 14;
        const u = ease(clamp(t * 2));
        halo(x, y, 64, blue, .24 * u);
        for (const side of [-1, 1]) {
          const edge = x + side * (24 + 52 * (1 - u));
          line([[edge + side * 7, y - 17], [edge, y - 12], [edge, y + 10], [edge + side * 8, y + 15]], blue, 2.5);
        }
        pulse(x, y, (t - .4) / .6, blue, 52, 6);
      } },
      { name: "교란 펄스", color: violet, still: .55, source: itemSource("EMP Blast"), notes: "교란 파동이 표적에 닿고 비뚤어진 조준 표시가 남는다.", draw(t) {
        pulse(474, ground(474) - 23, (t - .14) / .78, violet, 165);
        const u = clamp((t - .36) / .2);
        if (u > 0) {
          const x = 615, y = ground(x) - 37;
          ring(x, y, 15, violet, u, 1.7, 4, u * 1.2);
          line([[x - 20, y - 13], [x + 17, y + 14]], violet, 1.9, u);
        }
      } }
    ] }
  ];

  const weaponGroups = createShellShockReferenceScenes({ arc, dot, ground, halo, line, polygon,
    pulse, ring, vortex, start, target });
  let groups = weaponGroups;
  let selected, selectedButton, currentVideo, duration, time, atPoster, frame = 0;

  function syncVideo() {
    const embedsAllowed = location.protocol === "http:" || location.protocol === "https:";
    video.hidden = panel.hidden || !currentVideo || !embedsAllowed;
    videoPlaceholder.hidden = embedsAllowed;
    if (video.hidden) {
      if (video.hasAttribute("src")) video.removeAttribute("src");
      return;
    }
    const [id, start] = currentVideo;
    const url = new URL(`https://www.youtube-nocookie.com/embed/${id}`);
    url.searchParams.set("start", start);
    url.searchParams.set("rel", "0");
    if (video.src !== url.href) video.src = url.href;
  }

  function render() {
    const t = time / duration;
    stage(t, selected);
    selected.draw(t);
    timeline.value = Math.round(time);
    const current = (time / 1000).toFixed(2);
    const total = (duration / 1000).toFixed(2);
    timeline.setAttribute("aria-valuetext", `${total}초 중 ${current}초`);
    clock.textContent = `${current} / ${total}초`;
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    play.textContent = "재생";
  }

  function select(effect, button, group) {
    stop();
    selectedButton?.setAttribute("aria-pressed", "false");
    selectedButton = button;
    button.setAttribute("aria-pressed", "true");
    selected = effect;
    atPoster = true;
    duration = effect.duration ?? defaultDuration;
    timeline.max = duration;
    time = effect.still * duration;
    title.textContent = effect.name;
    notes.textContent = effect.notes;
    const selectionSource = effect.source ?? group.source;
    [source.textContent, source.href] = selectionSource;
    currentVideo = shellShockVideo(effect.name, selectionSource, group.name);
    const [id, start, label] = currentVideo;
    videoNote.textContent = label;
    video.title = `${effect.name} · ${label}`;
    videoLink.href = `https://www.youtube.com/watch?v=${id}${start ? `&t=${start}s` : ""}`;
    source.parentElement.hidden = source.href === videoLink.href;
    syncVideo();
    render();
  }

  const searchable = value => value.toLowerCase().replace(/[^a-z0-9+가-힣]+/g, "");

  function renderCatalog() {
    const query = groups === weaponGroups ? searchable(search.value) : "";
    const sections = [];
    let matches = 0;
    selectedButton = undefined;
    for (const group of groups) {
      const scenes = group.scenes.filter(effect => searchable(effect.search ?? effect.name).includes(query));
      if (!scenes.length) continue;
      const section = document.createElement("section");
      section.className = "vfx-group";
      const heading = document.createElement("h2");
      heading.textContent = group.name;
      section.append(heading);
      for (const effect of scenes) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "vfx-choice";
        button.textContent = effect.name;
        button.style.setProperty("--effect-color", effect.color);
        button.setAttribute("aria-pressed", String(effect === selected));
        button.addEventListener("click", () => select(effect, button, group));
        section.append(button);
        if (!selected) select(effect, button, group);
        if (effect === selected) selectedButton = button;
        matches++;
      }
      sections.push(section);
    }
    if (!matches) {
      const message = document.createElement("p");
      message.className = "vfx-search-empty";
      message.textContent = "검색 결과가 없습니다.";
      sections.push(message);
    }
    catalog.replaceChildren(...sections);
    catalog.scrollTop = 0;
    count.textContent = `${matches}종`;
  }

  function showCatalog(next) {
    if (groups === next) return;
    groups = next;
    selected = undefined;
    search.hidden = next !== weaponGroups;
    weaponMode.setAttribute("aria-pressed", String(next === weaponGroups));
    effectMode.setAttribute("aria-pressed", String(next === effectGroups));
    if (next === weaponGroups) search.value = "";
    renderCatalog();
  }

  weaponMode.addEventListener("click", () => showCatalog(weaponGroups));
  effectMode.addEventListener("click", () => showCatalog(effectGroups));
  search.addEventListener("input", renderCatalog);
  renderCatalog();
  new MutationObserver(syncVideo).observe(panel, { attributes: true, attributeFilter: ["hidden"] });

  play.addEventListener("click", () => {
    if (frame) return stop();
    if (time >= duration || atPoster) time = 0;
    atPoster = false;
    const startAt = performance.now() - time;
    play.textContent = "일시정지";
    function animate(now) {
      if (panel.hidden) return stop();
      time = Math.min(duration, now - startAt);
      render();
      if (time < duration) frame = requestAnimationFrame(animate);
      else stop();
    }
    frame = requestAnimationFrame(animate);
  });

  timeline.addEventListener("input", () => {
    stop();
    atPoster = false;
    time = Number(timeline.value);
    render();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && frame) stop();
  });

  new ResizeObserver(([entry]) => {
    if (!entry.contentRect.width) return;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(entry.contentRect.width * ratio);
    canvas.height = Math.round(entry.contentRect.height * ratio);
    const scale = Math.min(canvas.width / width, canvas.height / height);
    ctx.setTransform(scale, 0, 0, scale, (canvas.width - width * scale) / 2, (canvas.height - height * scale) / 2);
    render();
  }).observe(canvas);
})();
