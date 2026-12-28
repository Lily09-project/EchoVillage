import subprocess
import sys
import tempfile
import time
import unittest
from pathlib import Path

from processes import run_bounded


class TimeoutTest(unittest.TestCase):
    def test_timeout_cleans_up_grandchild(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            ready, release, escaped = (root / name for name in ('ready', 'release', 'escaped'))
            child_code = (
                "from pathlib import Path; import sys, time;"
                "ready, release, escaped = map(Path, sys.argv[1:]); ready.touch();"
                "\nfor _ in range(100):\n"
                " if release.exists():\n  escaped.touch(); break\n"
                " time.sleep(.2)\n"
            )
            child_args = [sys.executable, '-c', child_code, str(ready), str(release), str(escaped)]
            parent = "import subprocess, time; subprocess.Popen(" + repr(child_args) + "); time.sleep(30)"
            try:
                with self.assertRaises(subprocess.TimeoutExpired):
                    run_bounded([sys.executable, '-c', parent], seconds=12)
                self.assertTrue(ready.exists(), 'grandchild never started')
            finally:
                release.touch()
                time.sleep(1)
            self.assertFalse(escaped.exists(), 'timed out command left a running grandchild')


if __name__ == '__main__':
    unittest.main()
