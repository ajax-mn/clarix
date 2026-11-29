"""
Complete Document Ingestion Pipeline for Clarix
-----------------------------------------------
Extracts text from PDF documents (both digital and scanned/image PDFs),
chunks the content, generates vector embeddings, and stores them in ChromaDB.
"""
import os
import time
from pathlib import Path
from pypdf import PdfReader
from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.vectorstores import Chroma
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from google import genai
from dotenv import load_dotenv

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
VECTORSTORE_DIR = BASE_DIR / "vectorstore"

def get_google_api_key():
    return os.getenv("GOOGLE_API_KEY") or os.getenv("GEMINI_API_KEY") or "MISSING_API_KEY"

def get_embeddings():
    return GoogleGenerativeAIEmbeddings(
        model="models/gemini-embedding-001",
        google_api_key=get_google_api_key()
    )

def extract_pdf_content(pdf_path: Path, category: str = "notes") -> list[Document]:
    """
    Extracts content from a PDF file.
    - First attempts fast digital text extraction with pypdf.
    - If the PDF is scanned (contains images with 0 text layer), uses Gemini Multimodal to transcribe.
    """
    documents = []
    digital_text = ""
    
    try:
        reader = PdfReader(str(pdf_path))
        for i, page in enumerate(reader.pages):
            txt = page.extract_text() or ""
            cleaned = txt.replace("Downloaded from Ktunotes.in", "").strip()
            if cleaned:
                digital_text += f"\n\n[Page {i+1}]\n" + cleaned
    except Exception as e:
        print(f"pypdf reader warning for {pdf_path.name}: {e}")

    # If digital text was found (> 100 chars), use digital text
    if len(digital_text.strip()) > 100:
        print(f"[PDF] '{pdf_path.name}': Extracted {len(digital_text)} chars of digital text.")
        splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=200)
        chunks = splitter.split_text(digital_text)
        for chunk in chunks:
            documents.append(Document(
                page_content=chunk,
                metadata={"filename": pdf_path.name, "category": category, "source": str(pdf_path)}
            ))
        return documents

    # Otherwise, it's a scanned/photocopied image PDF (like KTU notes)
    print(f"[OCR] '{pdf_path.name}' is a scanned image PDF. Using Gemini Multimodal OCR...")
    try:
        client = genai.Client(api_key=get_google_api_key())
        uploaded_file = client.files.upload(file=str(pdf_path))
        
        # Wait for file processing
        time.sleep(2)
        
        prompt = (
            "Transcribe and extract the full academic study notes from this document in complete detail. "
            "Include all topics, definitions (e.g. simple reflex agent, goal-based agent, utility agent, environment types), "
            "algorithms, diagrams explained in words, formulas, and examples."
        )
        response = client.models.generate_content(
            model="gemini-3.1-flash-lite",
            contents=[uploaded_file, prompt]
        )
        
        transcribed_text = response.text or ""
        if transcribed_text.strip():
            print(f"[SUCCESS] Gemini OCR transcription succeeded: {len(transcribed_text)} characters extracted.")
            splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=200)
            chunks = splitter.split_text(transcribed_text)
            for chunk in chunks:
                documents.append(Document(
                    page_content=chunk,
                    metadata={"filename": pdf_path.name, "category": category, "source": str(pdf_path)}
                ))
    except Exception as e:
        print(f"[ERROR] Gemini OCR transcription failed for {pdf_path.name}: {e}")

    return documents

def ingest_all_documents():
    """
    Scans all category folders in data/ (notes, syllabus, qpapers, textbooks, uploads)
    and indexes all PDFs into ChromaDB vectorstore.
    """
    print(f"[START] Ingestion Pipeline in {DATA_DIR}...")
    categories = ["notes", "syllabus", "qpapers", "textbooks", "uploads"]
    all_docs = []

    for cat in categories:
        folder = DATA_DIR / cat
        if folder.exists():
            pdf_files = list(folder.glob("*.pdf"))
            print(f"[FOUND] {len(pdf_files)} PDFs in {cat}/")
            for pdf in pdf_files:
                docs = extract_pdf_content(pdf, category=cat)
                all_docs.extend(docs)

    if not all_docs:
        print("[WARNING] No documents found to ingest.")
        return 0

    print(f"[CHUNKS] Total text chunks to index: {len(all_docs)}")
    embeddings = get_embeddings()
    VECTORSTORE_DIR.mkdir(parents=True, exist_ok=True)
    
    vectorstore = Chroma.from_documents(
        documents=all_docs,
        embedding=embeddings,
        persist_directory=str(VECTORSTORE_DIR)
    )
    print(f"[SUCCESS] Successfully indexed {len(all_docs)} chunks into ChromaDB at {VECTORSTORE_DIR}!")
    return len(all_docs)

def ingest_single_file(file_path: Path, category: str = "notes"):
    """
    Ingests a single newly uploaded PDF file into the existing ChromaDB vectorstore.
    """
    docs = extract_pdf_content(file_path, category=category)
    if not docs:
        print(f"[WARNING] No text could be extracted from {file_path.name}")
        return 0
    
    embeddings = get_embeddings()
    VECTORSTORE_DIR.mkdir(parents=True, exist_ok=True)
    vectorstore = Chroma(
        persist_directory=str(VECTORSTORE_DIR),
        embedding_function=embeddings
    )
    vectorstore.add_documents(docs)
    print(f"[SUCCESS] Added {len(docs)} chunks from '{file_path.name}' to ChromaDB!")
    try:
        from agent.tools import invalidate_vectorstore_cache
        invalidate_vectorstore_cache()
    except Exception:
        pass
    return len(docs)

if __name__ == "__main__":
    ingest_all_documents()
