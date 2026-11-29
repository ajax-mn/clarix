from fastapi import APIRouter, UploadFile, File, Form, BackgroundTasks, HTTPException
from pathlib import Path
import shutil
import asyncio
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
    file: UploadFile = File(...),
    category: str   = Form(...)
):
    dest = Path(UPLOAD_DIRS.get(category, "data/uploads/"))
    dest.mkdir(parents=True, exist_ok=True)

    file_path = dest / file.filename
    with open(file_path, "wb") as f:
        shutil.copyfileobj(file.file, f)

    # Index document synchronously so ChromaDB has embeddings immediately ready for chat
    try:
        num_chunks = await asyncio.to_thread(ingest_single_file, file_path, category)
    except Exception as e:
        print(f"Indexing error for {file.filename}: {e}")
        num_chunks = 0

    return {
        "message":  f"{file.filename} uploaded and indexed successfully ({num_chunks} chunks)",
        "category": category,
        "chunks":   num_chunks,
        "status":   "indexed" if num_chunks > 0 else "saved_unindexed"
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

@router.delete("/files/{category}/{filename}")
def delete_file(category: str, filename: str):
    folder = UPLOAD_DIRS.get(category)
    if not folder:
        raise HTTPException(status_code=400, detail="Invalid category")
    file_path = Path(folder) / filename
    if file_path.exists():
        file_path.unlink()
        return {"message": f"{filename} deleted successfully"}
    raise HTTPException(status_code=404, detail="File not found")
