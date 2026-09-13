"""
Root runner script for Clarix AI Academic Assistant
"""
import subprocess
import sys
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
BACKEND_DIR = BASE_DIR / "backend"
VENV_PYTHON = BACKEND_DIR / "venv" / "Scripts" / "python.exe"
VENV_UVICORN = BACKEND_DIR / "venv" / "Scripts" / "uvicorn.exe"

def run_backend():
    print("Starting FastAPI Backend on http://localhost:8000...")
    if VENV_UVICORN.exists():
        subprocess.run([str(VENV_UVICORN), "main:app", "--reload", "--port", "8000"], cwd=str(BACKEND_DIR))
    else:
        subprocess.run([sys.executable, "-m", "uvicorn", "main:app", "--reload", "--port", "8000"], cwd=str(BACKEND_DIR))

if __name__ == "__main__":
    run_backend()
