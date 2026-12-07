"use strict";
/*
 * Starforge in the browser.
 *
 * A faithful JavaScript port of starforge/generator.py. The RNG below
 * reimplements CPython's random.Random (MT19937 seeded with
 * init_by_array, res53 floats, _randbelow-based choice/randint), so a
 * seed entered here generates exactly the system the Python CLI
 * generates for the same seed. Verified against the Python output by
 * tests/test_starforge_js.mjs.
 */

const STAR_CLASSES = [
  ["M", "red dwarf", 0.45],
  ["K", "orange dwarf", 0.8],
  ["G", "yellow dwarf", 1.0],
  ["F", "yellow-white dwarf", 1.3],
  ["A", "white star", 1.9],
];

const NAME_ONSETS = ["ka", "ze", "or", "tha", "mi", "vel", "an", "ru", "se", "ilo", "dra", "qu"];
const NAME_CORES = ["leb", "phix", "ara", "ion", "eke", "ori", "une", "ath", "ira", "oss", "yme"];
const NAME_ENDINGS = ["", "a", "is", "on", "ar", " Prime", " Minor", " IV", " IX"];

const BIOMES = [
  "frozen tundra", "iron desert", "shallow oceans", "jungle canopy",
  "salt flats", "volcanic highlands", "tidal marshes", "crystal plains",
  "perpetual twilight steppe", "archipelago seas",
];

/* ---- CPython-compatible MT19937 ---- */

class PyRandom {
  constructor(seed) {
    // CPython seeds from abs(seed) split into little-endian 32-bit words.
    let n = Math.abs(Math.trunc(seed));
    const key = [];
    if (n === 0) key.push(0);
    while (n > 0) {
      key.push(n >>> 0);
      n = Math.floor(n / 4294967296);
    }
    this.mt = new Uint32Array(624);
    this.index = 624;
    this._initByArray(key);
  }

  _initGenrand(s) {
    const mt = this.mt;
    mt[0] = s >>> 0;
    for (let i = 1; i < 624; i++) {
      const prev = mt[i - 1];
      mt[i] = (Math.imul(1812433253, prev ^ (prev >>> 30)) + i) >>> 0;
    }
    this.index = 624;
  }

  _initByArray(key) {
    this._initGenrand(19650218);
    const mt = this.mt;
    let i = 1;
    let j = 0;
    for (let k = Math.max(624, key.length); k > 0; k--) {
      const prev = mt[i - 1];
      mt[i] = ((mt[i] ^ Math.imul(1664525, prev ^ (prev >>> 30))) + key[j] + j) >>> 0;
      i++;
      j++;
      if (i >= 624) { mt[0] = mt[623]; i = 1; }
      if (j >= key.length) j = 0;
    }
    for (let k = 623; k > 0; k--) {
      const prev = mt[i - 1];
      mt[i] = ((mt[i] ^ Math.imul(1566083941, prev ^ (prev >>> 30))) - i) >>> 0;
      i++;
      if (i >= 624) { mt[0] = mt[623]; i = 1; }
    }
    mt[0] = 0x80000000;
  }

  _twist() {
    const mt = this.mt;
    for (let i = 0; i < 624; i++) {
      const y = (mt[i] & 0x80000000) | (mt[(i + 1) % 624] & 0x7fffffff);
      let xA = y >>> 1;
      if (y & 1) xA ^= 0x9908b0df;
      mt[i] = (mt[(i + 397) % 624] ^ xA) >>> 0;
    }
    this.index = 0;
  }

  uint32() {
    if (this.index >= 624) this._twist();
    let y = this.mt[this.index++];
    y ^= y >>> 11;
    y ^= (y << 7) & 0x9d2c5680;
    y ^= (y << 15) & 0xefc60000;
    y ^= y >>> 18;
    return y >>> 0;
  }

  random() {
    const a = this.uint32() >>> 5;
    const b = this.uint32() >>> 6;
    return (a * 67108864.0 + b) / 9007199254740992.0;
  }

  getrandbits(k) {
    // Only k <= 32 is needed by _randbelow for this generator.
    return this.uint32() >>> (32 - k);
  }

  randbelow(n) {
    const k = n.toString(2).length; // bit_length
    let r = this.getrandbits(k);
    while (r >= n) r = this.getrandbits(k);
    return r;
  }

  choice(seq) {
    return seq[this.randbelow(seq.length)];
  }

  randint(a, b) {
    return a + this.randbelow(b - a + 1);
  }

  uniform(a, b) {
    return a + (b - a) * this.random();
  }
}

/* ---- Python round(): round-half-even ---- */

function pyRound(x, ndigits) {
  const factor = Math.pow(10, ndigits);
  const scaled = x * factor;
  const floor = Math.floor(scaled);
  const diff = scaled - floor;
  let result;
  if (diff > 0.5) result = floor + 1;
  else if (diff < 0.5) result = floor;
  else result = floor % 2 === 0 ? floor : floor + 1; // exact half: to even
  return result / factor;
}

function capitalize(s) {
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
}

function planetName(rng) {
  return (capitalize(rng.choice(NAME_ONSETS)) + rng.choice(NAME_CORES) + rng.choice(NAME_ENDINGS)).trim();
}

function habitability(distanceAu, luminosity, radiusEarth) {
  const goldilocks = luminosity;
  const distanceFactor = Math.max(0.0, 1.0 - Math.abs(distanceAu - goldilocks) / Math.max(goldilocks, 0.2));
  const sizeFactor = Math.max(0.0, 1.0 - Math.abs(radiusEarth - 1.0) / 2.5);
  return pyRound(100 * (0.7 * distanceFactor + 0.3 * sizeFactor), 0);
}

function generateSystem(seed) {
  const rng = new PyRandom(seed);
  const [starClass, starDescription, luminosity] = rng.choice(STAR_CLASSES);
  const system = {
    seed,
    star_name: planetName(rng),
    star_class: starClass,
    star_description: starDescription,
    planets: [],
  };
  let distance = pyRound(rng.uniform(0.2, 0.6), 2);
  const count = rng.randint(3, 8);
  for (let i = 0; i < count; i++) {
    const radius = pyRound(rng.uniform(0.4, 3.2), 2);
    const planet = {
      name: planetName(rng),
      distance_au: distance,
      radius_earth: radius,
      moons: rng.randint(0, 6),
      biome: rng.choice(BIOMES),
      habitability: habitability(distance, luminosity, radius),
    };
    planet.habitable = planet.habitability >= 60;
    system.planets.push(planet);
    distance = pyRound(distance + rng.uniform(0.3, 1.8), 2);
  }
  system.habitable_worlds = system.planets.filter((p) => p.habitable).map((p) => p.name);
  return system;
}

function renderReport(system) {
  const lines = [
    `STARFORGE SURVEY :: seed ${system.seed}`,
    `Star: ${system.star_name}, ${system.star_class}-class ${system.star_description}`,
    "",
  ];
  const maxDistance = system.planets.length ? Math.max(...system.planets.map((p) => p.distance_au)) : 1.0;
  lines.push(`* ${system.star_name} (${system.star_class}-class ${system.star_description})`);
  for (const planet of system.planets) {
    const barLen = Math.max(1, pyRound(38 * planet.distance_au / maxDistance, 0));
    const marker = planet.habitable ? "o" : ".";
    lines.push(`  ${"-".repeat(barLen)}${marker} ${planet.name} (${planet.distance_au} AU)`);
  }
  lines.push("", "WORLDS");
  for (const planet of system.planets) {
    const flag = planet.habitable ? "  <-- habitable" : "";
    lines.push(
      `- ${planet.name}: ${planet.distance_au} AU, ${planet.radius_earth} R-earth, ` +
      `${planet.moons} moon(s), ${planet.biome}, habitability ${planet.habitability}${flag}`
    );
  }
  lines.push("");
  const habitable = system.habitable_worlds;
  lines.push(
    habitable.length
      ? `Verdict: ${habitable.length} habitable world(s) out of ${system.planets.length}.`
      : `Verdict: no habitable worlds among ${system.planets.length}. Beautiful, hostile, honest.`
  );
  return lines.join("\n");
}

const Starforge = { PyRandom, generateSystem, renderReport, pyRound };
if (typeof module !== "undefined" && module.exports) module.exports = Starforge;
if (typeof window !== "undefined") window.Starforge = Starforge;
