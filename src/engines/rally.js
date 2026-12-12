/** Deterministic Canvas simulation. UI state belongs to MichelRally. */
export function createRally(canvas, translate, onSnapshot) {
  const ctx = canvas.getContext("2d");
  let messageText =
      "Pronto para acelerar? Você tem 3 vidas. O cenário vai revelar informações sobre o Michel enquanto você joga.",
    messageValues = {};
  let lastSnapshot = "",
    lastPublished = -Infinity,
    disposed = false;
  function gameText(text) {
    return translate(text);
  }
  function gameFormat(text, values) {
    return gameText(text).replace(/\{(\w+)\}/g, (_, key) =>
      gameText(String(values[key])),
    );
  }
  if (!ctx) {
    onSnapshot({
      state: "ready",
      duck: false,
      lives: 3,
      insights: 0,
      level: 1,
      percent: 0,
      supported: false,
      messageText:
        "Seu navegador não suporta este jogo. Você pode continuar explorando o portfólio.",
      messageValues: {},
    });
    const noop = () => {};
    return {
      begin: noop,
      pause: noop,
      jump: noop,
      setDuck: noop,
      toggleDuck: noop,
      start: noop,
      pauseIfRunning: noop,
      refreshLanguage: noop,
      resize: noop,
      dispose: noop,
    };
  }
  var W = 960,
    H = 360,
    ground = 292,
    carX = 152,
    total = 20000,
    mobile = false;
  function resizeGame() {
    // Fit the playable world to the device instead of shrinking the 960px game.
    // Preserve the same Y coordinates/physics; only the camera width changes.
    var cssWidth = Math.max(200, canvas.getBoundingClientRect().width);
    var nextMobile = cssWidth < 690;
    mobile = nextMobile;
    W =
      cssWidth < 370 ? 510 : cssWidth < 690 ? 540 : cssWidth < 900 ? 760 : 960;
    carX = mobile ? 120 : 152;
    var dpr = Math.min(window.devicePixelRatio || 1, 2, 1600 / cssWidth);
    var bufferWidth = Math.max(1, Math.round(cssWidth * dpr));
    var bufferHeight = Math.max(
      1,
      Math.round(canvas.getBoundingClientRect().height * dpr),
    );
    if (canvas.width !== bufferWidth || canvas.height !== bufferHeight) {
      canvas.width = bufferWidth;
      canvas.height = bufferHeight;
    }
    ctx.setTransform(bufferWidth / W, 0, 0, bufferHeight / H, 0, 0);
    if (state !== "running") draw();
  }
  var state = "ready",
    frame = 0,
    last = 0,
    elapsed = 0,
    distance = 0,
    speed = 250,
    lives = 3,
    insights = 0,
    duck = false,
    y = ground - 42,
    vy = 0,
    jumps = 0,
    invulnerable = 0,
    seed = 20261107,
    hintId = "",
    checkpoint = 0;
  var obstacles = [],
    pickups = [];
  var facts = [
    {
      x: 1000,
      title: "ADS + Administração",
      lines: ["Tecnologia e negócios", "Universidade Ceuma + Gran"],
    },
    {
      x: 1900,
      title: "Stack",
      lines: ["Python · JS · HTML · CSS", "Git · GitHub · Figma"],
    },
    {
      x: 3000,
      title: "Projeto",
      lines: ["Gestor Financeiro", "Relatórios e organização"],
    },
    {
      x: 4300,
      title: "Objetivo",
      lines: ["Full stack · Back-end", "Cibersegurança + BI"],
    },
    {
      x: 5700,
      title: "Experiência",
      lines: ["Vendas + empreendedorismo", "IA no dia a dia"],
    },
    {
      x: 7200,
      title: "Projetos",
      lines: ["Checklist · CaisGuard", "Calculadora em Python"],
    },
    {
      x: 9100,
      title: "UX/UI",
      lines: ["Design e prototipação", "Interfaces e fluxo"],
    },
    {
      x: 11100,
      title: "Disponibilidade",
      lines: ["Estágio, CLT ou freelance", "Remoto, híbrido ou presencial"],
    },
    {
      x: 13300,
      title: "Cidade",
      lines: ["São Luís · Maranhão", "Visão local, ambição grande"],
    },
    {
      x: 15500,
      title: "Contato",
      lines: ["michelfiquene1@gmail.com", "LinkedIn e WhatsApp"],
    },
    {
      x: 17700,
      title: "Portfólio",
      lines: ["Aprendizado + execução", "Projetos reais em construção"],
    },
  ];
  var obstacleTypes = {
    bug: {
      kind: "ground",
      w: 58,
      h: 34,
      label: "Bug inesperado",
      explain: "quando algo sai diferente do esperado.",
      hint: "Pule para superar este bug inesperado!",
      draw: function (x, obj) {
        ctx.fillStyle = obj.hit ? "#5a5569" : "#ef6b6b";
        roundRect(x, ground - obj.h, obj.w, obj.h, 10, true);
        ctx.fillStyle = "#1a0d12";
        ctx.font = "bold 13px system-ui";
        ctx.fillText("BUG", x + 10, ground - 12);
        ctx.fillStyle = "#ffd166";
        ctx.fillRect(x + obj.w - 18, ground - obj.h + 8, 8, 8);
      },
    },
    legacy: {
      kind: "ground",
      w: 62,
      h: 44,
      label: "Código legado",
      explain: "partes antigas e difíceis de manter.",
      hint: "Código legado à frente. Use um bom salto!",
      draw: function (x, obj) {
        ctx.fillStyle = obj.hit ? "#5d5b70" : "#7c6cff";
        roundRect(x, ground - obj.h, obj.w, obj.h, 12, true);
        ctx.fillStyle = "#dfe4ff";
        ctx.font = "bold 11px system-ui";
        ctx.fillText("LEGACY", x + 6, ground - 22);
        ctx.fillStyle = "#ffb020";
        for (var i = 0; i < 3; i++)
          ctx.fillRect(x + 10 + i * 16, ground - 14, 8, 6);
      },
    },
    meeting: {
      kind: "air",
      w: 86,
      h: 28,
      label: "Reunião surpresa",
      explain: "interrupções que cortam o ritmo.",
      hint: "Reunião surpresa chegando por cima. Abaixe o carro!",
      draw: function (x, obj) {
        var y0 = ground - 58 + Math.sin(elapsed * 5 + obj.phase) * 2;
        ctx.strokeStyle = obj.hit ? "#5e5b70" : "#d1b7ff";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x + 14, y0 + 10);
        ctx.lineTo(x + 34, y0 + 2);
        ctx.lineTo(x + 56, y0 + 10);
        ctx.lineTo(x + 74, y0 + 2);
        ctx.stroke();
        ctx.fillStyle = obj.hit ? "#5e5b70" : "#8a74ff";
        roundRect(x + 18, y0 + 10, 52, 18, 9, true);
        ctx.fillStyle = "#fff";
        ctx.font = "bold 10px system-ui";
        ctx.fillText("MEETING", x + 22, y0 + 22);
      },
    },
    deploy: {
      kind: "drop",
      w: 64,
      h: 38,
      label: "Deploy quebrado",
      explain: "quando a entrega falha em produção.",
      hint: "Deploy quebrado descendo! Fique baixo e atento!",
      draw: function (x, obj) {
        var fy = 40 + obj.drop * 182;
        ctx.save();
        ctx.setLineDash([6, 8]);
        ctx.strokeStyle = "#ffb02077";
        ctx.beginPath();
        ctx.moveTo(x + obj.w / 2, 0);
        ctx.lineTo(x + obj.w / 2, ground - 10);
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = obj.hit ? "#5c5667" : "#ffb020";
        roundRect(x, fy, obj.w, obj.h, 10, true);
        ctx.fillStyle = "#34253b";
        ctx.fillRect(x + 8, fy + 8, obj.w - 16, obj.h - 16);
        ctx.fillStyle = "#ffd166";
        ctx.font = "bold 19px system-ui";
        ctx.fillText("!", x + 28, fy + 25);
      },
    },
    deadline: {
      kind: "air",
      w: 92,
      h: 26,
      label: "Prazo apertado",
      explain: "pressão para entregar rápido.",
      hint: "Prazo apertado voando alto. Abaixe!",
      draw: function (x, obj) {
        var y0 = ground - 61;
        ctx.fillStyle = obj.hit ? "#5d5765" : "#ff8d6b";
        roundRect(x, y0, obj.w, obj.h, 13, true);
        ctx.fillStyle = "#2d1720";
        ctx.font = "bold 10px system-ui";
        ctx.fillText(gameText("PRAZO APERTADO"), x + 8, y0 + 17);
        ctx.fillStyle = "#ffd166";
        ctx.beginPath();
        ctx.arc(x + 74, y0 + 13, 6, 0, Math.PI * 2);
        ctx.fill();
      },
    },
  };
  var milestones = [
    "Começo de jornada: curiosidade, estudo e vontade de evoluir.",
    "Metade da corrida: Michel mistura tecnologia, negócios e visão prática.",
    "Reta final: projetos, constância e construção de soluções reais.",
    "Últimos metros: bora transformar aprendizado em oportunidade.",
  ];
  function rand() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function roundRect(x, y, w, h, r, fill) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    if (fill) ctx.fill();
    else ctx.stroke();
  }
  function levelByDistance(d) {
    return 1 + Math.min(4, Math.floor(d / 4500));
  }
  function level() {
    return levelByDistance(distance);
  }
  function obstaclePool(lv) {
    var arr = ["bug", "legacy"];
    if (lv >= 2) arr.push("meeting");
    if (lv >= 3) arr.push("deploy");
    if (lv >= 4) arr.push("deadline");
    return arr;
  }
  function generateCourse() {
    obstacles = [];
    pickups = [];
    seed = 20261107;
    var x = 1040;
    while (x < total + 1200) {
      var lv = levelByDistance(x);
      var pool = obstaclePool(lv);
      var type = pool[Math.floor(rand() * pool.length)];
      obstacles.push({
        type: type,
        x: x,
        w: obstacleTypes[type].w,
        h: obstacleTypes[type].h,
        hit: false,
        drop: 0,
        phase: rand() * Math.PI * 2,
        announced: false,
      });
      if (rand() > 0.38) {
        pickups.push({
          x: x + 150 + rand() * 90,
          y: ground - 110 - rand() * 46,
          taken: false,
        });
      }
      x +=
        Math.max(mobile ? 455 : 290, 510 - lv * 28 + rand() * 170) +
        (mobile ? 60 : 0);
    }
  }
  function reset() {
    state = "ready";
    frame = 0;
    last = 0;
    elapsed = 0;
    distance = 0;
    speed = 250;
    lives = 3;
    insights = 0;
    duck = false;
    y = ground - 42;
    vy = 0;
    jumps = 0;
    invulnerable = 0;
    hintId = "";
    checkpoint = 0;
    generateCourse();
    updateHUD();
  }
  // Simulation is private; React receives meaningful HUD changes at most every 100ms.
  function publish(force = false) {
    const snapshot = {
      state,
      duck,
      lives,
      insights,
      level: level(),
      percent: Math.min(100, Math.floor((distance / total) * 100)),
      messageText,
      messageValues,
      supported: true,
    };
    const signature = JSON.stringify(snapshot),
      now = performance.now();
    if (signature !== lastSnapshot && (force || now - lastPublished >= 100)) {
      lastSnapshot = signature;
      lastPublished = now;
      onSnapshot(snapshot);
    }
  }
  function updateHUD() {
    publish();
  }
  function setControls() {
    publish(true);
  }
  function setMessage(text, values) {
    messageText = text;
    messageValues = values || {};
    publish(true);
  }
  function begin() {
    cancelAnimationFrame(frame);
    frame = 0;
    reset();
    state = "running";
    setControls();
    setMessage(
      "A corrida começou! Observe as placas do cenário para conhecer o Michel e vença os obstáculos de programador.",
    );
    canvas.focus({
      preventScroll: true,
    });
    schedule();
  }
  function end(won) {
    state = won ? "won" : "lost";
    setControls();
    setMessage(
      won
        ? "Você chegou ao final! Enquanto dirigia, conheceu formação, stack, projetos e objetivos do Michel. Se curtiu a experiência, vamos conversar!"
        : "Você foi vencido pelos obstáculos da jornada. Reinicie e tente de novo — em tecnologia, cada tentativa ensina algo.",
    );
    updateHUD();
    draw();
  }
  function jump() {
    if (state !== "running" || jumps >= 2) return;
    duck = false;
    vy = -760;
    jumps++;
    publish(true);
  }
  function setDuck(on) {
    if (state !== "running") return;
    duck = on;
    publish(true);
  }
  function togglePause() {
    if (state !== "running" && state !== "paused") return;
    duck = false;
    state = state === "running" ? "paused" : "running";
    setControls();
    setMessage(
      state === "paused"
        ? "Jogo pausado. Respire, ajuste a estratégia e continue quando quiser."
        : "De volta à pista! Pule, abaixe e continue conhecendo o Michel.",
    );
    last = 0;
    if (state === "running") schedule();
    else draw();
  }
  function carBox() {
    var h = duck ? 26 : 42,
      top = duck ? y + 16 : y,
      bottom = top + h;
    return {
      left: carX - 44,
      right: carX + 48,
      top: top,
      bottom: bottom,
    };
  }
  function collides(obs, sx) {
    var type = obstacleTypes[obs.type],
      box = carBox();
    var top, bottom;
    if (type.kind === "ground") {
      top = ground - obs.h;
      bottom = ground;
    } else if (type.kind === "air") {
      top =
        obs.type === "deadline"
          ? ground - 61
          : ground - 58 + Math.sin(elapsed * 5 + obs.phase) * 2;
      bottom = top + obs.h;
    } else {
      top = 40 + obs.drop * 182;
      bottom = top + obs.h;
    }
    return (
      box.right > sx &&
      box.left < sx + obs.w &&
      box.bottom > top &&
      box.top < bottom
    );
  }
  function obstacleHint(obs) {
    var t = obstacleTypes[obs.type];
    setMessage("⚠️ {label} — {explain} {action}", {
      label: t.label,
      explain: t.explain,
      action: t.kind === "ground" ? "Pule!" : "Abaixe!",
    });
  }
  function step(dt) {
    if (state !== "running") return;
    elapsed += dt;
    speed = Math.min(mobile ? 400 : 520, 250 + elapsed * (mobile ? 3.6 : 5.5));
    distance += speed * dt;
    invulnerable = Math.max(0, invulnerable - dt);
    vy += 1950 * dt;
    y += vy * dt;
    if (y >= ground - 42) {
      y = ground - 42;
      vy = 0;
      jumps = 0;
    }
    for (var i = 0; i < obstacles.length; i++) {
      var o = obstacles[i],
        sx = o.x - distance,
        t = obstacleTypes[o.type];
      if (t.kind === "drop" && sx < W + 90)
        o.drop = Math.min(1, o.drop + dt * (mobile ? 1.25 : 1.5));
      if (!o.announced && sx < W - (mobile ? 36 : 230) && sx > carX + 110) {
        o.announced = true;
        obstacleHint(o);
      }
      if (!o.hit && collides(o, sx)) {
        o.hit = true;
        if (invulnerable <= 0) {
          lives--;
          invulnerable = 1.2;
          setMessage(
            "Você bateu em {label} — {explain} Restam {lives} vidas.",
            {
              label: t.label,
              explain: t.explain,
              lives: lives,
            },
          );
          if (lives <= 0) {
            end(false);
            return;
          }
        }
      }
    }
    for (var g = 0; g < pickups.length; g++) {
      var p = pickups[g],
        px = p.x - distance;
      if (
        !p.taken &&
        Math.abs(px - carX) < 42 &&
        p.y > y - 10 &&
        p.y < y + 62
      ) {
        p.taken = true;
        insights++;
        setMessage(
          "Insight coletado! Continue acelerando para descobrir mais sobre o Michel.",
        );
      }
    }
    if (
      checkpoint < milestones.length &&
      distance > (total * (checkpoint + 1)) / (milestones.length + 1)
    ) {
      setMessage(milestones[checkpoint]);
      checkpoint++;
    }
    if (distance >= total) {
      end(true);
      return;
    }
    updateHUD();
  }
  function drawSky() {
    var grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#07101f");
    grad.addColorStop(0.55, "#111e38");
    grad.addColorStop(1, "#0d1428");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
    for (var i = 0; i < 36; i++) {
      var sx = (i * 139 - distance * 0.08) % 1020;
      if (sx < 0) sx += 1020;
      ctx.fillStyle = "#53608b";
      ctx.fillRect(sx, 28 + ((i * 47) % 160), 2, 2);
    }
    ctx.fillStyle = "#101b31";
    ctx.beginPath();
    ctx.moveTo(0, 210);
    for (var m = 0; m <= W; m += 90) {
      ctx.lineTo(m, 186 + Math.sin((m + distance * 0.08) / 110) * 18);
    }
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#141f3d";
    for (var b = 0; b < 13; b++) {
      var bx = (b * 122 - distance * 0.2) % 1120;
      if (bx < -80) bx += 1120;
      var bh = 70 + (b % 4) * 16;
      ctx.fillRect(bx, 205 - bh, 76, bh + 88);
      ctx.fillStyle = "#25345d";
      for (var wx = 0; wx < 4; wx++)
        for (var wy = 0; wy < 3; wy++)
          ctx.fillRect(bx + 10 + wx * 14, 205 - bh + 10 + wy * 16, 7, 8);
      ctx.fillStyle = "#141f3d";
    }
  }
  function drawFacts() {
    for (var i = 0; i < facts.length; i++) {
      var fx = (mobile ? facts[i].x - 600 : facts[i].x) - distance * 0.55;
      if (fx < -220 || fx > W + 40) continue;
      ctx.fillStyle = "#30406d";
      ctx.fillRect(fx + 20, 146, 8, 146);
      ctx.fillRect(fx + 172, 146, 8, 146);
      ctx.fillStyle = "#f4f6ff";
      roundRect(fx, 82, 200, 74, 16, true);
      ctx.fillStyle = "#6d4fe0";
      ctx.fillRect(fx, 82, 200, 18);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 12px 'Space Grotesk',system-ui";
      ctx.fillText(gameText(facts[i].title), fx + 14, 95);
      ctx.fillStyle = "#161a2e";
      ctx.font = "bold 12px 'Space Grotesk',system-ui";
      ctx.fillText(gameText(facts[i].lines[0]), fx + 14, 120);
      ctx.font = "11px 'Space Grotesk',system-ui";
      ctx.fillText(gameText(facts[i].lines[1]), fx + 14, 139);
    }
  }
  function drawRoad() {
    ctx.fillStyle = "#0e1324";
    ctx.fillRect(0, ground, W, H - ground);
    ctx.fillStyle = "#1b2238";
    ctx.fillRect(0, ground + 8, W, 58);
    ctx.fillStyle = "#27304d";
    ctx.fillRect(0, ground + 58, W, 10);
    for (var k = 0; k < 20; k++) {
      var rx = (k * 70 - distance) % 1040;
      if (rx < -40) rx += 1040;
      ctx.fillStyle = "#8d95b5";
      ctx.fillRect(rx, ground + 27, 34, 4);
    }
    ctx.fillStyle = "#6d4fe0";
    ctx.fillRect(0, ground - 3, W, 3);
  }
  function drawPickups() {
    pickups.forEach(function (p) {
      var x = p.x - distance;
      if (p.taken || x < -20 || x > W + 20) return;
      ctx.save();
      ctx.translate(x, p.y);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = "#ffb020";
      ctx.fillRect(-8, -8, 16, 16);
      ctx.fillStyle = "#fff4cb";
      ctx.fillRect(-3, -3, 6, 6);
      ctx.restore();
    });
  }
  function drawObstacles() {
    obstacles.forEach(function (o) {
      var x = o.x - distance;
      if (x < -140 || x > W + 140) return;
      obstacleTypes[o.type].draw(x, o);
    });
  }
  function drawGoal() {
    var gx = total - distance + carX + 80;
    if (gx > W + 40) return;
    ctx.fillStyle = "#ffb020";
    ctx.fillRect(gx, 92, 4, 200);
    ctx.fillRect(gx + 4, 92, 84, 40);
    ctx.fillStyle = "#1a1200";
    ctx.font = "bold 16px system-ui";
    ctx.fillText(gameText("CHEGADA"), gx + 10, 117);
    ctx.fillStyle = "#fff3c7";
    ctx.fillRect(gx + 20, 144, 46, 18);
    ctx.fillStyle = "#1a1200";
    ctx.font = "bold 10px system-ui";
    ctx.fillText(gameText("PORTFÓLIO"), gx + 23, 157);
  }
  function drawCar() {
    if (invulnerable > 0 && Math.floor(invulnerable * 12) % 2 === 1) return;
    var top = duck ? y + 16 : y,
      bodyH = duck ? 26 : 42;
    ctx.save();
    ctx.translate(carX, top);
    ctx.fillStyle = "#0f1321";
    ctx.fillRect(-52, bodyH - 2, 104, 4);
    ctx.fillStyle = "#d7182a";
    ctx.beginPath();
    ctx.moveTo(-44, bodyH - 2);
    ctx.lineTo(-30, 10);
    ctx.lineTo(-6, 2);
    ctx.lineTo(20, 2);
    ctx.lineTo(40, 12);
    ctx.lineTo(48, 24);
    ctx.lineTo(46, bodyH - 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f43f4f";
    ctx.beginPath();
    ctx.moveTo(-28, 10);
    ctx.lineTo(-2, 4);
    ctx.lineTo(18, 4);
    ctx.lineTo(34, 12);
    ctx.lineTo(20, 16);
    ctx.lineTo(-18, 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#8b0f1d";
    ctx.fillRect(-44, bodyH - 8, 88, 8);
    ctx.fillStyle = "#89a2d9";
    ctx.beginPath();
    ctx.moveTo(-17, 8);
    ctx.lineTo(10, 8);
    ctx.lineTo(24, 15);
    ctx.lineTo(-6, 15);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#192849";
    ctx.fillRect(-8, 9, 10, 6);
    ctx.fillRect(4, 9, 10, 6);
    ctx.fillStyle = "#ffb020";
    ctx.fillRect(40, 20, 8, 6);
    ctx.fillStyle = "#f8d5d5";
    ctx.fillRect(-48, 20, 6, 6);
    ctx.fillStyle = "#20283f";
    ctx.fillRect(-34, bodyH - 6, 12, 4);
    ctx.fillRect(18, bodyH - 6, 12, 4);
    ctx.fillStyle = "#ffd166";
    ctx.fillRect(-20, bodyH - 6, 10, 4);
    ctx.fillRect(4, bodyH - 6, 10, 4);
    [-28, 24].forEach(function (wx) {
      ctx.fillStyle = "#05070d";
      ctx.beginPath();
      ctx.arc(wx, bodyH, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#aab3d1";
      ctx.beginPath();
      ctx.arc(wx, bodyH, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#6e7898";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(wx, bodyH);
      ctx.lineTo(
        wx + Math.cos(distance * 0.12) * 6,
        bodyH + Math.sin(distance * 0.12) * 6,
      );
      ctx.stroke();
    });
    ctx.fillStyle = "#3c4d7c";
    ctx.fillRect(-50, bodyH - 16, 8, 6);
    ctx.fillStyle = "#69779d";
    ctx.fillRect(-22, -2, 18, 4);
    ctx.restore();
  }
  function drawHUDOverlay() {
    ctx.fillStyle = "rgba(8,10,18,.48)";
    roundRect(18, 18, mobile ? 245 : 258, 52, 16, true);
    ctx.fillStyle = "#f5f7ff";
    ctx.font = "bold 15px 'Space Grotesk',system-ui";
    ctx.fillText(
      gameText(
        mobile
          ? "Michel Rally · Portfólio"
          : "Michel Rally · conheça o portfólio",
      ),
      34,
      40,
    );
    ctx.fillStyle = "#b8c0dd";
    ctx.font = "12px 'Space Grotesk',system-ui";
    ctx.fillText(
      gameFormat("Velocidade: {speed} · Insights: {insights} · Fase {level}", {
        speed: Math.round(speed),
        insights: insights,
        level: level(),
      }),
      34,
      58,
    );
  }
  function wrapCentered(text, x, y, maxWidth, lineHeight) {
    var words = text.split(" "),
      line = "",
      lines = [];
    words.forEach(function (word) {
      var trial = line ? line + " " + word : word;
      if (line && ctx.measureText(trial).width > maxWidth) {
        lines.push(line);
        line = word;
      } else line = trial;
    });
    if (line) lines.push(line);
    lines.forEach(function (str, i) {
      ctx.fillText(str, x, y + i * lineHeight);
    });
  }
  function drawStateOverlay() {
    if (state === "running") return;
    ctx.fillStyle = "rgba(8,10,18,.66)";
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = "center";
    ctx.fillStyle = "#f5f7ff";
    ctx.font = "bold " + (mobile ? 26 : 30) + "px 'Space Grotesk',system-ui";
    var heading =
      state === "ready"
        ? "Acelere e descubra o Michel"
        : state === "paused"
          ? "Pausa estratégica"
          : state === "won"
            ? "Você concluiu a jornada!"
            : "Hora de tentar mais uma vez";
    wrapCentered(gameText(heading), W / 2, 142, mobile ? W - 50 : W - 80, 34);
    ctx.fillStyle = "#c3c8e0";
    ctx.font = (mobile ? 16 : 18) + "px 'Space Grotesk',system-ui";
    var line =
      state === "ready"
        ? "As placas do cenário vão te apresentar formação, stack e projetos."
        : state === "paused"
          ? "Clique em Continuar quando quiser voltar à pista."
          : state === "won"
            ? "Agora você já conhece o Michel sem nem perceber. Bora conversar?"
            : "Em programação, cada obstáculo ensina algo. Reinicie e avance.";
    wrapCentered(
      gameText(line),
      W / 2,
      mobile ? 206 : 195,
      mobile ? W - 65 : W - 80,
      24,
    );
    ctx.textAlign = "start";
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    drawSky();
    drawFacts();
    drawRoad();
    drawPickups();
    drawObstacles();
    drawGoal();
    drawCar();
    drawHUDOverlay();
    drawStateOverlay();
  }
  function schedule() {
    if (!disposed && !frame) frame = requestAnimationFrame(tick);
  }
  function tick(t) {
    frame = 0;
    if (state !== "running") return;
    var dt = last ? Math.min((t - last) / 1000, 0.034) : 0;
    last = t;
    step(dt);
    draw();
    if (state === "running") schedule();
  }
  reset();
  setControls();
  resizeGame();
  publish(true);
  return {
    begin,
    pause: togglePause,
    jump,
    setDuck,
    toggleDuck() {
      setDuck(!duck);
    },
    start() {
      if (state === "paused") togglePause();
      else begin();
    },
    pauseIfRunning() {
      if (state === "running") togglePause();
    },
    refreshLanguage() {
      publish(true);
      draw();
    },
    resize: resizeGame,
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      frame = 0;
    },
  };
}
