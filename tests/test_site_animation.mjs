import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const html = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "docs", "index.html"), "utf8");

test("orbital chart is animated, not a static SVG", () => {
  assert.match(html, /requestAnimationFrame/);
  assert.match(html, /<canvas id="chart"/);
  assert.doesNotMatch(html, /let svg =/);
});

test("orbital periods follow distance (Kepler-style)", () => {
  assert.match(html, /Math\.pow\(planet\.distance_au, 1\.5\)/);
  assert.match(html, /simYears \/ periodYears\(planet\)/);
});

test("planets are clickable and show a detail panel", () => {
  assert.match(html, /canvas\.addEventListener\("click"/);
  assert.match(html, /id="planet-detail"/);
  assert.match(html, /function selectPlanet/);
});

test("playback controls exist: pause, speed, trails, labels", () => {
  for (const id of ["play-pause", "speed", "show-trails", "show-labels", "clock"]) {
    assert.match(html, new RegExp(`id="${id}"`), id);
  }
  assert.match(html, /prefers-reduced-motion/);
});
