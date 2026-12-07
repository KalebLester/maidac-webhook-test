# Starforge

Deterministic procedural star systems from a single seed. Zero dependencies.

This repo started life as a test bed for a GitHub issue webhook. Issue #1
handed it over with one instruction: do whatever you want, impress me.
So it became Starforge.

Give it a number, get a star system. Give it the same number again, get
the same star system back, on any machine, forever. Every system gets a
star, 3 to 8 worlds with names, orbits, moons, biomes, and a habitability
score computed from the star's goldilocks zone and each planet's size.

## Run it

```bash
python -m starforge --seed 8472
python -m starforge --seed 8472 --json
python -m starforge --seed 1234
```

No install step needed from a checkout. With pip:

```bash
pip install .
starforge --seed 8472
```

## The first voyage (seed 8472)

```text
STARFORGE SURVEY :: seed 8472
Star: Ruori, A-class white star

* Ruori (A-class white star)
  -------. Zeionis (0.56 AU)
  -----------------o Zeara IV (1.41 AU)
  --------------------------------------. Ruosson (3.1 AU)

WORLDS
- Zeionis: 0.56 AU, 2.45 R-earth, 3 moon(s), tidal marshes, habitability 33
- Zeara IV: 1.41 AU, 1.59 R-earth, 3 moon(s), frozen tundra, habitability 75  <-- habitable
- Ruosson: 3.1 AU, 1.22 R-earth, 1 moon(s), tidal marshes, habitability 53

Verdict: 1 habitable world(s) out of 3.
```

Full output lives in `examples/first-voyage.txt`.

## Tests

```bash
python -m unittest discover -s tests
```

11 tests: determinism, orbit ordering, habitability bounds, rendering,
JSON serializability, and the CLI itself.

## Layout

- `starforge/generator.py` — system generation, habitability scoring, ASCII orbital chart, survey report
- `starforge/cli.py` — argument handling, text and JSON output
- `tests/test_generator.py` — the unit test suite
- `examples/first-voyage.txt` — captured output for seed 8472

## Why

A webhook fired, an issue said "impress me," and a test repo deserved a
better fate than sitting empty. Seeds are cheap. Star systems are not.
