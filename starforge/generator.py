"""Deterministic procedural star-system generation.

Same seed, same system. Every time. No dependencies beyond the
standard library, so a system generated today regenerates identically
on any machine running Python 3.10+.
"""

from __future__ import annotations

import random
from dataclasses import dataclass, field, asdict

STAR_CLASSES = [
    ("M", "red dwarf", 0.45),
    ("K", "orange dwarf", 0.8),
    ("G", "yellow dwarf", 1.0),
    ("F", "yellow-white dwarf", 1.3),
    ("A", "white star", 1.9),
]

NAME_ONSETS = ["ka", "ze", "or", "tha", "mi", "vel", "an", "ru", "se", "ilo", "dra", "qu"]
NAME_CORES = ["leb", "phix", "ara", "ion", "eke", "ori", "une", "ath", "ira", "oss", "yme"]
NAME_ENDINGS = ["", "a", "is", "on", "ar", " Prime", " Minor", " IV", " IX"]

BIOMES = [
    "frozen tundra", "iron desert", "shallow oceans", "jungle canopy",
    "salt flats", "volcanic highlands", "tidal marshes", "crystal plains",
    "perpetual twilight steppe", "archipelago seas",
]


@dataclass
class Planet:
    name: str
    distance_au: float
    radius_earth: float
    moons: int
    biome: str
    habitability: int  # 0-100

    @property
    def habitable(self) -> bool:
        return self.habitability >= 60


@dataclass
class StarSystem:
    seed: int
    star_name: str
    star_class: str
    star_description: str
    planets: list[Planet] = field(default_factory=list)

    @property
    def habitable_worlds(self) -> list[Planet]:
        return [p for p in self.planets if p.habitable]

    def to_dict(self) -> dict:
        data = asdict(self)
        data["habitable_worlds"] = [p.name for p in self.habitable_worlds]
        return data


def _planet_name(rng: random.Random) -> str:
    return (
        rng.choice(NAME_ONSETS).capitalize()
        + rng.choice(NAME_CORES)
        + rng.choice(NAME_ENDINGS)
    ).strip()


def _habitability(distance_au: float, luminosity: float, radius_earth: float) -> int:
    """Score 0-100. Peaks inside the goldilocks zone for the star."""
    goldilocks = luminosity  # AU where Earth-like flux lands, roughly
    distance_factor = max(0.0, 1.0 - abs(distance_au - goldilocks) / max(goldilocks, 0.2))
    size_factor = max(0.0, 1.0 - abs(radius_earth - 1.0) / 2.5)
    return round(100 * (0.7 * distance_factor + 0.3 * size_factor))


def generate_system(seed: int) -> StarSystem:
    rng = random.Random(seed)
    star_class, star_description, luminosity = rng.choice(STAR_CLASSES)
    system = StarSystem(
        seed=seed,
        star_name=_planet_name(rng),
        star_class=star_class,
        star_description=star_description,
    )
    distance = round(rng.uniform(0.2, 0.6), 2)
    for _ in range(rng.randint(3, 8)):
        radius = round(rng.uniform(0.4, 3.2), 2)
        system.planets.append(
            Planet(
                name=_planet_name(rng),
                distance_au=distance,
                radius_earth=radius,
                moons=rng.randint(0, 6),
                biome=rng.choice(BIOMES),
                habitability=_habitability(distance, luminosity, radius),
            )
        )
        distance = round(distance + rng.uniform(0.3, 1.8), 2)
    return system


def render_ascii(system: StarSystem) -> str:
    """One-line-per-planet orbital chart, widest orbit last."""
    lines = [f"* {system.star_name} ({system.star_class}-class {system.star_description})"]
    max_distance = max(p.distance_au for p in system.planets) if system.planets else 1.0
    for planet in system.planets:
        bar_len = max(1, round(38 * planet.distance_au / max_distance))
        marker = "o" if planet.habitable else "."
        lines.append(f"  {'-' * bar_len}{marker} {planet.name} ({planet.distance_au} AU)")
    return "\n".join(lines)


def render_report(system: StarSystem) -> str:
    lines = [
        f"STARFORGE SURVEY :: seed {system.seed}",
        f"Star: {system.star_name}, {system.star_class}-class {system.star_description}",
        "",
        render_ascii(system),
        "",
        "WORLDS",
    ]
    for planet in system.planets:
        flag = "  <-- habitable" if planet.habitable else ""
        lines.append(
            f"- {planet.name}: {planet.distance_au} AU, {planet.radius_earth} R-earth, "
            f"{planet.moons} moon(s), {planet.biome}, habitability {planet.habitability}{flag}"
        )
    habitable = system.habitable_worlds
    lines.append("")
    lines.append(
        f"Verdict: {len(habitable)} habitable world(s) out of {len(system.planets)}."
        if habitable
        else f"Verdict: no habitable worlds among {len(system.planets)}. Beautiful, hostile, honest."
    )
    return "\n".join(lines)
