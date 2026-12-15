from pathlib import Path
import signal
import subprocess
import sys

PROJECT_ROOT = Path(__file__).resolve().parent


def main() -> None:
    backend_proc = subprocess.Popen(
        [sys.executable, str(PROJECT_ROOT / "run_backend.py")],
        cwd=str(PROJECT_ROOT),
    )
    frontend_proc = subprocess.Popen(
        [sys.executable, str(PROJECT_ROOT / "run_frontend.py")],
        cwd=str(PROJECT_ROOT),
    )

    def terminate_all(_signum=None, _frame=None) -> None:
        for proc in (backend_proc, frontend_proc):
            if proc.poll() is None:
                proc.terminate()

    signal.signal(signal.SIGINT, terminate_all)
    signal.signal(signal.SIGTERM, terminate_all)

    try:
        while backend_proc.poll() is None and frontend_proc.poll() is None:
            try:
                backend_proc.wait(timeout=1)
            except subprocess.TimeoutExpired:
                continue
    except KeyboardInterrupt:
        terminate_all()
    finally:
        terminate_all()
        for proc in (backend_proc, frontend_proc):
            try:
                proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                proc.kill()


if __name__ == "__main__":
    main()
