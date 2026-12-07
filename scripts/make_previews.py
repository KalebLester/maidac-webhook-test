"""Generate the README preview images (SVG orbital charts).

Usage: python scripts/make_previews.py
Writes previews/seed-<seed>.svg for each seed in SEEDS, drawn from the
real generator output, so the previews can never drift from the code.
"""

from __future__ import annotations

import html
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from starforge import generate_system

SEEDS = [8472, 1234]
STAR_COLORS = {"M": "#f87171", "K": "#fb923c", "G": "#facc15", "F": "#fde68a", "A": "#e0e7ff"}
LUMINOSITY = {"M": 0.45, "K": 0.8, "G": 1.0, "F": 1.3, "A": 1.9}


def render_svg(seed: int) -> str:
    system = generate_system(seed)
    size = 460
    cx = cy = size / 2
    max_distance = max(p.distance_au for p in system.planets)
    scale = (size / 2 - 24) / max_distance
    goldilocks = LUMINOSITY[system.star_class]
    gz_outer = (goldilocks + 0.5 * goldilocks) * scale
    gz_inner = max(0.0, (goldilocks - 0.5 * goldilocks) * scale)

    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="940" height="{size}" viewBox="0 0 940 {size}">',
        '<rect width="940" height="460" fill="#0b0714"/>',
        f'<circle cx="{cx}" cy="{cy}" r="{gz_outer:.1f}" fill="rgba(167,139,250,0.13)"/>',
        f'<circle cx="{cx}" cy="{cy}" r="{gz_inner:.1f}" fill="#0b0714"/>',
    ]
    for i, planet in enumerate(system.planets):
        r = planet.distance_au * scale
        angle = -math.pi / 2 + i * 2.399963
        x = cx + r * math.cos(angle)
        y = cy + r * math.sin(angle)
        pr = 3 + planet.radius_earth * 2.2
        fill = "#4ade80" if planet.habitable else "#a78bfa"
        parts.append(f'<circle cx="{cx}" cy="{cy}" r="{r:.1f}" fill="none" stroke="#342a5e"/>')
        parts.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{pr:.1f}" fill="{fill}"/>')
    star_r = 10 + goldilocks * 4
    parts.append(f'<circle cx="{cx}" cy="{cy}" r="{star_r:.1f}" fill="{STAR_COLORS[system.star_class]}"/>')

    tx = 500
    parts.append(
        f'<text x="{tx}" y="52" fill="#ece7fa" font-family="monospace" font-size="24">'
        f"STARFORGE :: seed {seed}</text>"
    )
    parts.append(
        f'<text x="{tx}" y="82" fill="#b3a8d4" font-family="monospace" font-size="16">'
        f"Star: {html.escape(system.star_name)}, {system.star_class}-class "
        f"{html.escape(system.star_description)}</text>"
    )
    y = 122
    for planet in system.planets:
        flag = "  habitable" if planet.habitable else ""
        color = "#4ade80" if planet.habitable else "#ece7fa"
        parts.append(
            f'<text x="{tx}" y="{y}" fill="{color}" font-family="monospace" font-size="15">'
            f"{html.escape(planet.name)}: {planet.distance_au} AU, {planet.radius_earth} R-earth, "
            f"{planet.moons} moon(s)</text>"
        )
        y += 24
        parts.append(
            f'<text x="{tx + 16}" y="{y}" fill="#b3a8d4" font-family="monospace" font-size="14">'
            f"{html.escape(planet.biome)}, habitability {planet.habitability}{flag}</text>"
        )
        y += 32
    habitable = len(system.habitable_worlds)
    verdict = (
        f"Verdict: {habitable} habitable world(s) out of {len(system.planets)}."
        if habitable
        else f"Verdict: no habitable worlds among {len(system.planets)}."
    )
    parts.append(
        f'<text x="{tx}" y="{y + 6}" fill="#a78bfa" font-family="monospace" font-size="15">{verdict}</text>'
    )
    parts.append("</svg>")
    return "\n".join(parts)


def main() -> int:
    out_dir = Path(__file__).resolve().parent.parent / "previews"
    out_dir.mkdir(exist_ok=True)
    for seed in SEEDS:
        path = out_dir / f"seed-{seed}.svg"
        path.write_text(render_svg(seed), encoding="utf-8")
        print(f"wrote {path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
