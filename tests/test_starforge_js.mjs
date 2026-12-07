// Verifies the browser port (docs/starforge.js) against ground truth
// captured from the Python generator. Run with: node --test tests/
// If the Python generator changes, regenerate the expectations by
// running generate_system(seed).to_dict() for the seeds below.

import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { generateSystem, renderReport } = require("../docs/starforge.js");

const EXPECTED = {
  8472: {
    seed: 8472, star_name: "Ruori", star_class: "A", star_description: "white star",
    planets: [
      { name: "Zeionis", distance_au: 0.56, radius_earth: 2.45, moons: 3, biome: "tidal marshes", habitability: 33, habitable: false },
      { name: "Zeara IV", distance_au: 1.41, radius_earth: 1.59, moons: 3, biome: "frozen tundra", habitability: 75, habitable: true },
      { name: "Ruosson", distance_au: 3.1, radius_earth: 1.22, moons: 1, biome: "tidal marshes", habitability: 53, habitable: false },
    ],
    habitable_worlds: ["Zeara IV"],
  },
  1234: {
    seed: 1234, star_name: "Zeleba", star_class: "F", star_description: "yellow-white dwarf",
    planets: [
      { name: "Quphixa", distance_au: 0.56, radius_earth: 0.5, moons: 6, biome: "volcanic highlands", habitability: 54, habitable: false },
      { name: "Kaori IV", distance_au: 1.22, radius_earth: 0.49, moons: 4, biome: "crystal plains", habitability: 90, habitable: true },
      { name: "Zeleb IX", distance_au: 1.74, radius_earth: 0.91, moons: 3, biome: "jungle canopy", habitability: 75, habitable: true },
      { name: "Ruphixa", distance_au: 2.14, radius_earth: 1.92, moons: 4, biome: "archipelago seas", habitability: 44, habitable: false },
      { name: "Zeymear", distance_au: 2.51, radius_earth: 2.71, moons: 3, biome: "volcanic highlands", habitability: 14, habitable: false },
      { name: "Thaath IX", distance_au: 3.21, radius_earth: 2.24, moons: 5, biome: "frozen tundra", habitability: 15, habitable: false },
      { name: "Velara IV", distance_au: 4.92, radius_earth: 0.6, moons: 5, biome: "tidal marshes", habitability: 25, habitable: false },
    ],
    habitable_worlds: ["Kaori IV", "Zeleb IX"],
  },
  42: {
    seed: 42, star_name: "Kaekeon", star_class: "M", star_description: "red dwarf",
    planets: [
      { name: "Quiraa", distance_au: 0.29, radius_earth: 0.69, moons: 4, biome: "tidal marshes", habitability: 71, habitable: true },
      { name: "Thaira", distance_au: 0.64, radius_earth: 0.66, moons: 4, biome: "jungle canopy", habitability: 66, habitable: true },
      { name: "Anion IV", distance_au: 2.01, radius_earth: 2.36, moons: 4, biome: "salt flats", habitability: 14, habitable: false },
      { name: "Orune Prime", distance_au: 3.52, radius_earth: 0.42, moons: 2, biome: "shallow oceans", habitability: 23, habitable: false },
      { name: "Zephix Minor", distance_au: 4.14, radius_earth: 2.54, moons: 0, biome: "volcanic highlands", habitability: 12, habitable: false },
      { name: "Kaath IX", distance_au: 5.71, radius_earth: 2.09, moons: 0, biome: "tidal marshes", habitability: 17, habitable: false },
      { name: "Draoss Prime", distance_au: 6.13, radius_earth: 1.22, moons: 4, biome: "jungle canopy", habitability: 27, habitable: false },
      { name: "Thaekea", distance_au: 7.49, radius_earth: 0.53, moons: 6, biome: "jungle canopy", habitability: 24, habitable: false },
    ],
    habitable_worlds: ["Quiraa", "Thaira"],
  },
};

for (const [seed, expected] of Object.entries(EXPECTED)) {
  test(`seed ${seed} matches the Python generator`, () => {
    assert.deepEqual(generateSystem(Number(seed)), expected);
  });
}

test("report for seed 8472 matches the CLI text", () => {
  const report = renderReport(generateSystem(8472));
  assert.match(report, /^STARFORGE SURVEY :: seed 8472$/m);
  assert.match(report, /Zeara IV.*habitability 75 {2}<-- habitable/);
  assert.match(report, /Verdict: 1 habitable world\(s\) out of 3\./);
});

test("same seed, same system, in JS too", () => {
  assert.deepEqual(generateSystem(7), generateSystem(7));
  assert.notDeepEqual(generateSystem(7), generateSystem(8));
});
