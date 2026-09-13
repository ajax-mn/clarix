from fastapi import APIRouter
from pydantic import BaseModel
from pathlib import Path
from typing import Optional
import json

router = APIRouter(tags=["profile"])

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
PROFILE_PATH = DATA_DIR / "student_profile.json"
DEADLINES_PATH = DATA_DIR / "deadlines.json"

class Exam(BaseModel):
    subject: str
    date: str

class Deadline(BaseModel):
    subject: str
    task: str
    date: str

class Profile(BaseModel):
    name:           Optional[str] = ""
    branch:         Optional[str] = ""
    year:           Optional[int] = 1
    cgpa:           Optional[float] = 0.0
    college:        Optional[str] = ""
    subjects:       list = []
    upcoming_exams: list = []
    deadlines:      list = []

@router.get("/profile")
def get_profile():
    if PROFILE_PATH.exists():
        try:
            with open(PROFILE_PATH, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            return {}
    return {}

@router.post("/profile")
def save_profile(profile: Profile):
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    data = profile.model_dump()
    with open(PROFILE_PATH, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)

    # Also update deadlines.json
    deadlines = {}
    for item in data.get("deadlines", []):
        subj = item.get("subject", "General")
        if subj not in deadlines:
            deadlines[subj] = []
        deadlines[subj].append({
            "task": item.get("task", ""),
            "date": item.get("date", "")
        })
    with open(DEADLINES_PATH, "w", encoding="utf-8") as f:
        json.dump(deadlines, f, indent=2)

    return {"message": "Profile saved successfully"}
