import test from "node:test";
import assert from "node:assert/strict";
import { createRally } from "../src/engines/rally.js";
import { translate } from "../src/utils/translate.js";

// Exercise the public engine against a recording Canvas and a controlled frame clock.
function harness(t, width = 960) {
  const originals = new Map(
    [
      "window",
      "requestAnimationFrame",
      "cancelAnimationFrame",
      "performance",
    ].map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]),
  );
  const frames = new Map(),
    snapshots = [],
    labels = [];
  let clock = 0,
    sequence = 0,
    language = "pt",
    car = null,
    focused = 0;
  Object.defineProperty(globalThis, "performance", {
    configurable: true,
    value: {
      now: () => clock,
    },
  });
  globalThis.window = {
    devicePixelRatio: 1,
  };
  globalThis.requestAnimationFrame = (callback) => {
    frames.set(++sequence, callback);
    return sequence;
  };
  globalThis.cancelAnimationFrame = (id) => frames.delete(id);
  const context = new Proxy(
    {
      createLinearGradient: () => ({
        addColorStop() {},
      }),
      measureText: (text) => ({
        width: text.length * 8,
      }),
      fillText: (text, x, y) =>
        labels.push({
          text,
          x,
          y,
        }),
      translate: (x, y) => {
        if (x === 152 || x === 120)
          car = {
            x,
            y,
          };
      },
    },
    {
      get: (target, key) => (key in target ? target[key] : () => {}),
      set: (target, key, value) => ((target[key] = value), true),
    },
  );
  const canvas = {
    width: 960,
    height: 360,
    getContext: () => context,
    getBoundingClientRect: () => ({
      width,
      height: 360,
    }),
    focus: () => focused++,
  };
  const engine = createRally(
    canvas,
    (text) => translate(text, language),
    (snapshot) =>
      snapshots.push({
        ...snapshot,
        at: clock,
      }),
  );
  t.after(() => {
    engine.dispose();
    for (const [key, descriptor] of originals) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  });
  return {
    engine,
    snapshots,
    labels,
    frames,
    canvas,
    get car() {
      return car;
    },
    get focused() {
      return focused;
    },
    get latest() {
      return snapshots.at(-1);
    },
    setLanguage(value) {
      language = value;
      engine.refreshLanguage();
    },
    advance(milliseconds = 16) {
      clock += milliseconds;
      labels.length = 0;
      const pending = [...frames.values()];
      frames.clear();
      pending.forEach((callback) => callback(clock));
    },
  };
}
test("controls update immediately; double jump is capped and gravity restores the car", (t) => {
  const h = harness(t),
    g = h.engine;
  g.jump();
  assert.equal(h.latest.state, "ready");
  g.begin();
  h.advance();
  h.advance();
  assert.equal(h.focused, 1);
  g.toggleDuck();
  assert.equal(h.latest.duck, true);
  g.jump();
  assert.equal(h.latest.duck, false);
  h.advance();
  h.advance();
  const first = h.car.y;
  assert.ok(first < 250, "jump must lift the car");
  g.jump();
  h.advance();
  const second = h.car.y;
  g.jump();
  h.advance();
  const third = h.car.y;
  assert.ok(
    third - second > second - first,
    "third jump must not reset upward velocity",
  );
  for (let i = 0; i < 70; i++) h.advance();
  assert.equal(h.car.y, 250, "gravity lands exactly on the road");
  g.setDuck(true);
  g.pause();
  assert.equal(h.latest.duck, false);
});
test("pause freezes progression, start resumes, begin resets the race and dispose cancels frames", (t) => {
  const h = harness(t),
    g = h.engine;
  g.begin();
  for (let i = 0; i < 200; i++) h.advance();
  g.pause();
  const percent = h.latest.percent;
  assert.ok(percent > 0);
  assert.equal(h.latest.state, "paused");
  for (let i = 0; i < 100; i++) h.advance();
  assert.equal(h.latest.percent, percent);
  g.start();
  assert.equal(h.latest.state, "running");
  assert.equal(h.latest.percent, percent);
  g.pauseIfRunning();
  assert.equal(h.latest.state, "paused");
  g.begin();
  assert.equal(h.latest.percent, 0);
  assert.equal(h.latest.lives, 3);
  assert.equal(h.latest.insights, 0);
  g.dispose();
  assert.equal(h.frames.size, 0);
});
test("collisions consume lives, finish in defeat, and restart restores initial state", (t) => {
  const h = harness(t);
  h.engine.begin();
  for (let i = 0; i < 10000 && h.latest.state === "running"; i++) h.advance();
  assert.equal(h.latest.state, "lost");
  assert.equal(h.latest.lives, 0);
  assert.match(h.latest.messageText, /vencido/);
  assert.equal(h.frames.size, 0);
  h.engine.begin();
  assert.equal(h.latest.lives, 3);
  assert.equal(h.latest.state, "running");
});
test("language refresh redraws translated Canvas without resetting the current race or message", (t) => {
  const h = harness(t);
  h.engine.begin();
  for (let i = 0; i < 80; i++) h.advance();
  h.engine.pause();
  const before = {
    ...h.latest,
  };
  h.labels.length = 0;
  h.setLanguage("en");
  assert.deepEqual(h.latest, before);
  assert.ok(h.labels.some((label) => label.text === "Strategic pause"));
  assert.equal(
    translate(h.latest.messageText, "en"),
    "Game paused. Take a breath, adjust your strategy and resume whenever you like.",
  );
});
test("HUD frame updates are throttled while direct controls publish synchronously", (t) => {
  const h = harness(t);
  h.engine.begin();
  h.snapshots.length = 0;
  for (let i = 0; i < 150; i++) h.advance(8);
  for (let i = 1; i < h.snapshots.length; i++)
    assert.ok(h.snapshots[i].at - h.snapshots[i - 1].at >= 100);
  h.engine.setDuck(true);
  assert.equal(h.latest.duck, true);
});
test("missing Canvas support reports fallback and exposes safe lifecycle methods", () => {
  let snapshot;
  const engine = createRally(
    {
      getContext: () => null,
    },
    (text) => text,
    (value) => (snapshot = value),
  );
  assert.equal(snapshot.supported, false);
  assert.match(snapshot.messageText, /não suporta/);
  for (const action of Object.values(engine))
    assert.doesNotThrow(() => action());
});
test("render-driven controls can complete every phase and win on desktop and mobile", async (t) => {
  for (const width of [960, 360]) {
    await t.test(`viewport ${width}`, (child) => {
      const h = harness(child, width);
      h.engine.begin();
      let jumpArmed = true;
      for (let i = 0; i < 30000 && h.latest.state === "running"; i++) {
        const ground = h.labels
          .filter((label) => label.text === "BUG" || label.text === "LEGACY")
          .map((label) => ({
            ...label,
            x: label.x - (label.text === "BUG" ? 10 : 6),
          }))
          .filter((label) => label.x > h.car?.x - 65)
          .sort((a, b) => a.x - b.x)[0];
        h.engine.setDuck(true);
        if (!ground || ground.x > h.car.x + 85) jumpArmed = true;
        if (
          ground &&
          ground.x < h.car.x + 85 &&
          ground.x > h.car.x + 50 &&
          jumpArmed
        ) {
          h.engine.jump();
          jumpArmed = false;
        }
        h.advance();
      }
      assert.equal(h.latest.state, "won", `viewport ${width}`);
      assert.equal(h.latest.percent, 100);
      assert.equal(h.latest.level, 5);
      assert.match(h.latest.messageText, /chegou ao final/);
      h.engine.dispose();
    });
  }
});
