from fastapi import APIRouter, UploadFile, File, Form, BackgroundTasks
from pathlib import Path
import shutil
from ingest import ingest_single_file

router = APIRouter()

UPLOAD_DIRS = {
    "notes":     "data/notes/",
    "syllabus":  "data/syllabus/",
    "qpapers":   "data/qpapers/",
    "textbooks": "data/textbooks/",
}

@router.post("/upload")
async def upload_file(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    category: str   = Form(...)
):
    dest = Path(UPLOAD_DIRS.get(category, "data/uploads/"))
    dest.mkdir(parents=True, exist_ok=True)

    file_path = dest / file.filename
    with open(file_path, "wb") as f:
        shutil.copyfileobj(file.file, f)

    # Automatically index document into ChromaDB in background
    background_tasks.add_task(ingest_single_file, file_path, category)

    return {
        "message":  f"{file.filename} uploaded successfully",
        "category": category,
        "status":   "indexed"
    }

@router.get("/files")
def list_files():
    files = []
    for category, folder in UPLOAD_DIRS.items():
        path = Path(folder)
        if path.exists():
            for f in path.glob("*.pdf"):
                files.append({
                    "name":     f.name,
                    "category": category,
                    "size":     f"{f.stat().st_size // 1024} KB"
                })
    return files