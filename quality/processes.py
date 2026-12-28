"""Run a bounded check and stop its subprocess tree on timeout."""
import os
import signal
import subprocess


def run_bounded(args, *, seconds, **options):
    """Return the exit status, or raise TimeoutExpired after cleaning up."""
    group = {} if os.name == 'nt' else {'start_new_session': True}
    with subprocess.Popen(args, **group, **options) as process:
        try:
            return process.wait(timeout=seconds)
        except subprocess.TimeoutExpired:
            if os.name == 'nt':
                try:
                    subprocess.run(
                        ['taskkill.exe', '/PID', str(process.pid), '/T', '/F'],
                        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=15,
                    )
                except (OSError, subprocess.TimeoutExpired):
                    pass
            else:
                try:
                    os.killpg(process.pid, signal.SIGKILL)
                except ProcessLookupError:
                    pass
            if process.poll() is None:
                process.kill()
            process.wait()
            raise
