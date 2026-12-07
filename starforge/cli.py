"""Command line entry point: python -m starforge --seed 8472 [--json]"""

from __future__ import annotations

import argparse
import json

from .generator import generate_system, render_report


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        prog="starforge",
        description="Generate a deterministic procedural star system from a seed.",
    )
    parser.add_argument("--seed", type=int, default=8472, help="Seed for the system (default: 8472)")
    parser.add_argument("--json", action="store_true", help="Emit JSON instead of the survey report")
    args = parser.parse_args(argv)

    system = generate_system(args.seed)
    if args.json:
        print(json.dumps(system.to_dict(), indent=2))
    else:
        print(render_report(system))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
