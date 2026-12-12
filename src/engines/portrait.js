/* A photographic pixel sample determines every glyph in the opening portrait. */
export function mountPortrait(hero, translate = (text) => text) {
  const portrait = hero?.querySelector(".hero-portrait");
  const photograph = portrait?.querySelector("img");
  if (!photograph) return () => {};

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  const source = document.createElement("canvas");
  const sourceContext = source.getContext("2d", { willReadFrequently: true });
  const atlas = document.createElement("canvas");
  const atlasContext = atlas.getContext("2d");
  if (!context || !sourceContext || !atlasContext) return () => {};

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
  const width = 640;
  const height = 875;
  const crop = { x: 210, y: 285, width: 340, height: 465 };
  const vocabulary =
    "HTML CSS JavaScript Python Git GitHub Front-end Software Development Full Stack UX/UI Code Technology ";
  // This outline only excludes the background of this particular original photograph.
  const outline = [
    [364, 300],
    [405, 303],
    [433, 322],
    [444, 354],
    [445, 421],
    [444, 480],
    [485, 505],
    [546, 540],
    [566, 645],
    [569, 786],
    [552, 847],
    [546, 960],
    [218, 960],
    [223, 829],
    [200, 743],
    [199, 645],
    [202, 563],
    [233, 530],
    [309, 495],
    [308, 468],
    [296, 428],
    [298, 375],
    [307, 334],
  ];
  let disposed = false;
  const removers = [];
  const observers = [];
  function listen(target, type, handler, options) {
    target.addEventListener(type, handler, options);
    removers.push(() => target.removeEventListener(type, handler, options));
  }
  let cells = [];
  let visible = true;
  let paused = false;
  let ready = false;
  let frame = 0;
  let lastFrame = 0;
  let started = 0;
  let bounds;
  let touchTimer;
  const pointer = { x: width / 2, y: height / 3, strength: 0, target: 0 };
  const pauseButton = document.createElement("button");
  pauseButton.className = "hero-motion";
  pauseButton.type = "button";
  pauseButton.hidden = true;
  canvas.setAttribute("aria-hidden", "true");

  function localize(text) {
    return translate(text);
  }
  function updateControl() {
    const label = localize(
      paused ? "Retomar animação do retrato" : "Pausar animação do retrato",
    );
    pauseButton.setAttribute("aria-label", label);
    pauseButton.title = label;
    pauseButton.setAttribute("aria-pressed", String(paused));
    pauseButton.textContent = paused ? "▷" : "Ⅱ";
    pauseButton.hidden = !ready || reduceMotion.matches;
  }
  function cellColor(cell, accent = false) {
    const brightness = accent ? 1.12 : 1;
    const [red, green, blue] = cell.color.map((channel) =>
      Math.min(255, Math.round(channel * brightness)),
    );
    return `rgb(${red}, ${green}, ${blue})`;
  }
  function drawGlyph(target, cell, x = cell.x, y = cell.y, accent = false) {
    if (target.font !== cell.font) target.font = cell.font;
    target.fillStyle = cellColor(cell, accent);
    target.fillText(cell.character, x, y);
  }
  function rebuildAtlas() {
    atlasContext.clearRect(0, 0, width, height);
    atlasContext.font =
      "700 8.4px ui-monospace, SFMono-Regular, Consolas, monospace";
    atlasContext.textBaseline = "top";
    for (const cell of cells) drawGlyph(atlasContext, cell);
  }
  function drawStill() {
    context.clearRect(0, 0, width, height);
    context.drawImage(atlas, 0, 0);
    portrait.style.transform = "";
    canvas.style.opacity = "";
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }
  function schedule() {
    if (
      !disposed &&
      ready &&
      visible &&
      !document.hidden &&
      !paused &&
      !reduceMotion.matches &&
      !frame
    )
      frame = requestAnimationFrame(render);
  }
  function render(time) {
    frame = 0;
    if (!visible || document.hidden || paused || reduceMotion.matches) return;
    if (time - lastFrame < 32) {
      schedule();
      return;
    }
    const delta = Math.min(64, time - lastFrame || 32);
    lastFrame = time;
    pointer.strength +=
      (pointer.target - pointer.strength) * (1 - Math.exp(-delta / 110));
    const elapsed = time - started;
    context.clearRect(0, 0, width, height);
    if (elapsed < 1500) {
      // Assemble pre-rendered rows instead of re-rasterizing thousands of letters per frame.
      const bandHeight = 16;
      for (let row = 0; row < height; row += bandHeight) {
        const progress = Math.max(
          0,
          Math.min(1, elapsed / 1150 - (row / height) * 0.3),
        );
        const eased = 1 - Math.pow(1 - progress, 3);
        context.globalAlpha = eased;
        context.drawImage(
          atlas,
          0,
          row,
          width,
          bandHeight,
          Math.sin(row * 0.83) * 120 * (1 - eased),
          row + (1 - eased) * 36,
          width,
          bandHeight,
        );
      }
      context.globalAlpha = 1;
    } else {
      context.drawImage(atlas, 0, 0);
      // A restrained scan of the same sampled letters keeps the portrait alive at rest.
      const scan = ((time * 0.025) % (height + 100)) - 50;
      context.font =
        "700 8.4px ui-monospace, SFMono-Regular, Consolas, monospace";
      context.textBaseline = "top";
      context.globalAlpha = 0.38;
      for (const cell of cells)
        if (Math.abs(cell.y - scan) < 7)
          drawGlyph(context, cell, cell.x, cell.y, true);
      context.globalAlpha = 1;
      if (pointer.strength > 0.005) {
        const radius = 94;
        context.save();
        context.beginPath();
        context.arc(pointer.x, pointer.y, radius, 0, Math.PI * 2);
        context.clip();
        context.clearRect(0, 0, width, height);
        for (const cell of cells) {
          const dx = cell.x - pointer.x;
          const dy = cell.y - pointer.y;
          const distance = Math.hypot(dx, dy);
          if (distance > radius + 12) continue;
          const influence =
            Math.pow(Math.max(0, 1 - distance / radius), 2) * pointer.strength;
          const displacement = influence * 16;
          drawGlyph(
            context,
            cell,
            cell.x + (dx / Math.max(1, distance)) * displacement,
            cell.y + (dy / Math.max(1, distance)) * displacement,
            influence > 0.14,
          );
        }
        context.restore();
      }
    }
    const rect = hero.getBoundingClientRect();
    const scrollProgress = Math.max(0, Math.min(1, -rect.top / rect.height));
    portrait.style.transform = `translate3d(0, ${Math.sin(time / 2100) * 1.4 + scrollProgress * 22}px, 0)`;
    canvas.style.opacity = String(1 - scrollProgress * 0.45);
    schedule();
  }
  function track(event) {
    if (reduceMotion.matches || paused) return;
    if (event.pointerType === "mouse" && !finePointer.matches) return;
    if (!bounds) bounds = portrait.getBoundingClientRect();
    pointer.x = ((event.clientX - bounds.left) / bounds.width) * width;
    pointer.y = ((event.clientY - bounds.top) / bounds.height) * height;
    pointer.target = 1;
    schedule();
  }
  function resize() {
    bounds = portrait.getBoundingClientRect();
    // A bounded drawing buffer keeps memory use predictable on high-density phones.
    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (ready) {
      drawStill();
      schedule();
    }
  }
  function fallback() {
    stop();
    portrait.classList.remove("hero-code-ready");
    canvas.remove();
    pauseButton.remove();
  }
  async function initialize() {
    try {
      await photograph.decode();
      if (disposed) return;
      source.width = atlas.width = width;
      source.height = atlas.height = height;
      sourceContext.drawImage(
        photograph,
        crop.x,
        crop.y,
        crop.width,
        crop.height,
        0,
        0,
        width,
        height,
      );
      const pixels = sourceContext.getImageData(0, 0, width, height).data;
      const silhouette = new Path2D();
      outline.forEach(([x, y], index) => {
        const px = ((x - crop.x) / crop.width) * width;
        const py = ((y - crop.y) / crop.height) * height;
        if (index === 0) silhouette.moveTo(px, py);
        else silhouette.lineTo(px, py);
      });
      silhouette.closePath();
      // Smaller glyphs in the face retain the eyes, glasses and expression at a finer sampling resolution.
      for (const detail of [false, true]) {
        const stepX = detail ? 3 : 5;
        const stepY = detail ? 4.6 : 6.5;
        const font = `700 ${detail ? 6.3 : 8.4}px ui-monospace, SFMono-Regular, Consolas, monospace`;
        for (let y = 0, row = 0; y < height; y += stepY, row++) {
          for (let x = 0, column = 0; x < width; x += stepX, column++) {
            const photoX = crop.x + (x / width) * crop.width;
            const photoY = crop.y + (y / height) * crop.height;
            const inFace =
              photoX >= 290 && photoX <= 450 && photoY >= 305 && photoY <= 495;
            if (
              inFace !== detail ||
              !sourceContext.isPointInPath(silhouette, x, y)
            )
              continue;
            const offset = (Math.floor(y) * width + Math.floor(x)) * 4;
            const color = [
              pixels[offset],
              pixels[offset + 1],
              pixels[offset + 2],
            ];
            cells.push({
              x,
              y,
              font,
              color,
              character: vocabulary[(column + row * 19) % vocabulary.length],
            });
          }
        }
      }
      portrait.append(canvas, pauseButton);
      resize();
      rebuildAtlas();
      drawStill();
      ready = true;
      started = performance.now();
      portrait.classList.add("hero-code-ready");
      updateControl();
      const intersection = new IntersectionObserver(
        (entries) => {
          visible = entries[0].isIntersecting;
          if (visible) schedule();
          else stop();
        },
        { threshold: 0.01 },
      );
      intersection.observe(hero);
      observers.push(intersection);
      if ("ResizeObserver" in window) {
        const observer = new ResizeObserver(resize);
        observer.observe(portrait);
        observers.push(observer);
      } else listen(window, "resize", resize, { passive: true });
      const mutation = new MutationObserver(() => {
        rebuildAtlas();
        updateControl();
        drawStill();
        schedule();
      });
      mutation.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-theme", "lang"],
      });
      observers.push(mutation);
      listen(reduceMotion, "change", () => {
        stop();
        drawStill();
        updateControl();
        schedule();
      });
      listen(document, "visibilitychange", () => {
        if (document.hidden) stop();
        else schedule();
      });
      listen(portrait, "pointerenter", () => {
        bounds = portrait.getBoundingClientRect();
      });
      listen(portrait, "pointermove", track, { passive: true });
      listen(portrait, "pointerleave", () => {
        pointer.target = 0;
      });
      listen(
        portrait,
        "pointerdown",
        (event) => {
          if (event.pointerType === "mouse" || event.target.closest("button"))
            return;
          bounds = portrait.getBoundingClientRect();
          track(event);
          clearTimeout(touchTimer);
          touchTimer = setTimeout(() => {
            pointer.target = 0;
          }, 1100);
        },
        { passive: true },
      );
      listen(pauseButton, "click", () => {
        paused = !paused;
        pointer.target = pointer.strength = 0;
        stop();
        drawStill();
        updateControl();
        schedule();
      });
      schedule();
    } catch {
      if (!disposed) fallback();
    }
  }
  initialize();
  return () => {
    disposed = true;
    stop();
    clearTimeout(touchTimer);
    observers.forEach((observer) => observer.disconnect());
    removers.forEach((remove) => remove());
    portrait.classList.remove("hero-code-ready");
    portrait.style.transform = "";
    canvas.remove();
    pauseButton.remove();
    cells = [];
  };
}
