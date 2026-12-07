import json
import unittest

from starforge import generate_system, render_ascii, render_report
from starforge.cli import main


class TestDeterminism(unittest.TestCase):
    def test_same_seed_same_system(self):
        self.assertEqual(generate_system(8472).to_dict(), generate_system(8472).to_dict())

    def test_different_seed_different_system(self):
        self.assertNotEqual(generate_system(8472).to_dict(), generate_system(42).to_dict())


class TestSystemShape(unittest.TestCase):
    def test_planet_count_bounds(self):
        for seed in range(50):
            system = generate_system(seed)
            self.assertTrue(3 <= len(system.planets) <= 8, seed)

    def test_orbits_strictly_increase(self):
        for seed in range(50):
            distances = [p.distance_au for p in generate_system(seed).planets]
            self.assertEqual(distances, sorted(distances))
            self.assertEqual(len(distances), len(set(distances)))

    def test_habitability_bounds(self):
        for seed in range(50):
            for planet in generate_system(seed).planets:
                self.assertTrue(0 <= planet.habitability <= 100)

    def test_habitable_flag_matches_score(self):
        for seed in range(50):
            for planet in generate_system(seed).planets:
                self.assertEqual(planet.habitable, planet.habitability >= 60)


class TestRendering(unittest.TestCase):
    def test_report_names_every_planet(self):
        system = generate_system(8472)
        report = render_report(system)
        for planet in system.planets:
            self.assertIn(planet.name, report)

    def test_ascii_chart_has_a_line_per_planet(self):
        system = generate_system(8472)
        self.assertEqual(len(render_ascii(system).splitlines()), len(system.planets) + 1)

    def test_dict_is_json_serializable(self):
        json.dumps(generate_system(8472).to_dict())


class TestCli(unittest.TestCase):
    def test_cli_runs(self):
        self.assertEqual(main(["--seed", "8472"]), 0)

    def test_cli_json_runs(self):
        self.assertEqual(main(["--seed", "8472", "--json"]), 0)


if __name__ == "__main__":
    unittest.main()
