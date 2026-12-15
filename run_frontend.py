import argparse
import hashlib
from pathlib import Path
import subprocess

PROJECT_ROOT = Path(__file__).resolve().parent
FRONTEND_DIR = PROJECT_ROOT / "frontend"
PACKAGE_JSON = FRONTEND_DIR / "package.json"
NODE_MODULES = FRONTEND_DIR / "node_modules"
HASH_FILE = NODE_MODULES / ".package.sha256"


def compute_file_hash(file_path: Path) -> str:
    return hashlib.sha256(file_path.read_bytes()).hexdigest()


def ensure_node_dependencies(force_reinstall: bool) -> None:
    current_hash = compute_file_hash(PACKAGE_JSON)
    saved_hash = HASH_FILE.read_text(encoding="utf-8").strip() if HASH_FILE.exists() else ""

    if force_reinstall or not NODE_MODULES.exists() or current_hash != saved_hash:
        print("Installing frontend npm packages...")
        subprocess.run(["npm", "install"], cwd=str(FRONTEND_DIR), check=True)
        HASH_FILE.write_text(current_hash, encoding="utf-8")
    else:
        print("Frontend dependencies are already up to date.")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Install dependencies and launch Next.js frontend."
    )
    parser.add_argument("--port", type=int, default=3000)
    parser.add_argument("--reinstall", action="store_true")
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    ensure_node_dependencies(force_reinstall=args.reinstall)
    print(f"Starting Next.js frontend at http://localhost:{args.port}")
    subprocess.run(
        ["npx", "next", "dev", "--port", str(args.port)],
        cwd=str(FRONTEND_DIR),
        check=True,
    )


if __name__ == "__main__":
    main()
