from fastapi import APIRouter
from pathlib import Path
from datetime import datetime
import json

router = APIRouter(tags=["dashboard"])

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"

@router.get("/dashboard")
def get_dashboard():
    profile_path   = DATA_DIR / "student_profile.json"
    deadlines_path = DATA_DIR / "deadlines.json"

    profile = {}
    deadlines = {}

    if profile_path.exists():
        try:
            with open(profile_path, "r", encoding="utf-8") as f:
                profile = json.load(f)
        except Exception:
            profile = {}

    if deadlines_path.exists():
        try:
            with open(deadlines_path, "r", encoding="utf-8") as f:
                deadlines = json.load(f)
        except Exception:
            deadlines = {}

    # Calculate days left for each exam
    exams_with_days = []
    for exam in profile.get("upcoming_exams", []):
        try:
            exam_date = datetime.strptime(exam["date"], "%Y-%m-%d")
            days_left = (exam_date - datetime.now()).days
            exams_with_days.append({**exam, "days_left": max(0, days_left)})
        except Exception:
            exams_with_days.append({**exam, "days_left": "?"})

    # Count uploaded files
    file_counts = {}
    for folder in ["notes", "syllabus", "qpapers", "textbooks"]:
        path = DATA_DIR / folder
        file_counts[folder] = (
            len(list(path.glob("*.pdf"))) if path.exists() else 0
        )

    return {
        "profile":        profile,
        "upcoming_exams": exams_with_days,
        "deadlines":      deadlines,
        "file_counts":    file_counts,
    }
