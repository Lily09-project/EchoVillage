"""Independent checks for the final acceptance report, without launching browsers."""
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from final_acceptance import GAME, metrics_for, run_step, verify_index, verify_system


class FinalAcceptanceTest(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name)

    def test_inventory_rejects_missing_and_duplicate_entries(self):
        index = self.root / 'inventory.md'
        for rows in ('| S01 | One |\n', '| S01 | One |\n| S01 | Duplicate |\n'):
            with self.subTest(rows=rows):
                index.write_text(rows, encoding='utf-8')
                with self.assertRaises(ValueError):
                    verify_index(index, 'S', 1, 2)
        index.write_text('| S01 | One |\n| S02 | Two |\n', encoding='utf-8')
        self.assertEqual(verify_index(index, 'S', 1, 2), 2)

    def test_system_requires_distinct_checks_and_the_same_game(self):
        out = self.root / 'system'
        out.mkdir()
        log = self.root / 'system.log'
        log.write_text(str(out) + '\n', encoding='utf-8')
        (out / 'inputs.json').write_text(json.dumps({GAME: 'baseline'}), encoding='utf-8')
        checks = out / 'checks.json'
        cases = [
            ('[["rules","通過"],["rules","通過"]]', 'baseline', False),
            ('[["rules","通過"],["pages","失敗"]]', 'baseline', False),
            ('[["rules","通過"],["pages","通過"]]', 'other', False),
            ('[["rules","通過"],["pages","通過"]]', 'baseline', True),
        ]
        for value, sha, expected in cases:
            with self.subTest(value=value, sha=sha), patch('final_acceptance.REPORTS', self.root):
                step = {'passed': True, 'log': log.name}
                checks.write_text(value, encoding='utf-8')
                verify_system(self.root, step, 2, sha)
                self.assertEqual(step['passed'], expected)

    def test_missing_fresh_metrics_fails_gate(self):
        step = {'name': 'profile-1', 'passed': True}
        self.assertEqual(metrics_for(self.root, [step], {'profile': 'profile.json'}), {'profile': []})
        self.assertFalse(step['passed'])

    def test_failed_child_leaves_log(self):
        script = self.root / 'example.py'
        script.write_text("print('failure evidence')\nraise SystemExit(2)\n", encoding='utf-8')
        result = run_step(self.root, 'example', script, timeout=15)
        self.assertFalse(result['passed'])
        self.assertEqual(result['exit_code'], 2)
        self.assertIn('failure evidence', (self.root / result['log']).read_text(encoding='utf-8'))


if __name__ == '__main__':
    unittest.main()
