import argparse
import hashlib
from pathlib import Path
import subprocess
import sys

PROJECT_ROOT = Path(__file__).resolve().parent
VENV_DIR = PROJECT_ROOT / ".venv"
REQUIREMENTS_FILE = PROJECT_ROOT / "requirements.txt"
HASH_FILE = VENV_DIR / ".requirements.sha256"


def get_venv_executable(name: str) -> Path:
    if sys.platform == "win32":
        return VENV_DIR / "Scripts" / f"{name}.exe"
    return VENV_DIR / "bin" / name


def compute_file_hash(file_path: Path) -> str:
    return hashlib.sha256(file_path.read_bytes()).hexdigest()


def ensure_virtualenv() -> None:
    if not VENV_DIR.exists():
        print("Creating virtual environment in .venv...")
        subprocess.run(
            [sys.executable, "-m", "venv", str(VENV_DIR)],
            check=True,
        )


def ensure_dependencies(force_reinstall: bool) -> None:
    pip_exe = get_venv_executable("pip")
    current_hash = compute_file_hash(REQUIREMENTS_FILE)
    saved_hash = HASH_FILE.read_text(encoding="utf-8").strip() if HASH_FILE.exists() else ""

    if force_reinstall or current_hash != saved_hash:
        print("Installing backend dependencies from requirements.txt...")
        subprocess.run(
            [str(pip_exe), "install", "--upgrade", "pip"],
            check=True,
        )
        subprocess.run(
            [str(pip_exe), "install", "-r", str(REQUIREMENTS_FILE)],
            check=True,
        )
        HASH_FILE.write_text(current_hash, encoding="utf-8")
    else:
        print("Dependencies are already up to date.")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Setup environment and launch FastAPI backend server."
    )
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8000)
    parser.add_argument("--no-reload", action="store_true")
    parser.add_argument("--reinstall", action="store_true")
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    ensure_virtualenv()
    ensure_dependencies(force_reinstall=args.reinstall)

    python_exe = get_venv_executable("python")
    command = [
        str(python_exe),
        "-m",
        "uvicorn",
        "backend.main:app",
        "--host",
        args.host,
        "--port",
        str(args.port),
    ]
    if not args.no_reload:
        command.append("--reload")

    print(f"Starting FastAPI backend at http://{args.host}:{args.port} (docs: /docs)")
    subprocess.run(command, cwd=str(PROJECT_ROOT), check=True)


if __name__ == "__main__":
    main()
