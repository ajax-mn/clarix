from langchain.tools import tool
from langchain_community.vectorstores import Chroma
from langchain_google_genai import (
    GoogleGenerativeAIEmbeddings,
    ChatGoogleGenerativeAI
)
from langchain_community.tools.tavily_search import TavilySearchResults
from dotenv import load_dotenv
import json, os
from pathlib import Path

load_dotenv()

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
VECTORSTORE_DIR = Path(__file__).resolve().parent.parent / "vectorstore"

def get_google_api_key():
    return os.getenv("GOOGLE_API_KEY") or os.getenv("GEMINI_API_KEY") or "MISSING_API_KEY"

def get_embeddings():
    api_key = get_google_api_key()
    return GoogleGenerativeAIEmbeddings(
        model="models/gemini-embedding-001",
        google_api_key=api_key
    )

def get_llm():
    api_key = get_google_api_key()
    return ChatGoogleGenerativeAI(
        model="gemini-3.1-flash-lite",
        google_api_key=api_key
    )

def get_vectorstore():
    try:
        if not VECTORSTORE_DIR.exists():
            return None
        embeddings = get_embeddings()
        return Chroma(
            persist_directory=str(VECTORSTORE_DIR),
            embedding_function=embeddings
        )
    except Exception as e:
        print(f"Warning: Vectorstore unavailable: {e}")
        return None

def search_notes_with_threshold(query: str, threshold: float = 0.75, k: int = 4):
    """
    Searches the ChromaDB vectorstore and filters out irrelevant results
    where cosine distance > threshold (e.g. > 0.75).
    Returns only truly relevant document chunks.
    """
    vs = get_vectorstore()
    if not vs:
        return []
    try:
        results_with_score = vs.similarity_search_with_score(query, k=k)
        valid_docs = [
            doc for doc, score in results_with_score
            if score <= threshold
        ]
        return valid_docs
    except Exception as e:
        print(f"Search with threshold error: {e}")
        return []

# Runtime trace tracking for prompt control flow
RUN_TRACE = {
    "rag_queried": False,
    "rag_matched": False,
    "matched_files": [],
    "chunk_count": 0,
    "web_api_used": False,
    "local_db_used": False,
    "details": ""
}

def reset_run_trace():
    global RUN_TRACE
    RUN_TRACE = {
        "rag_queried": False,
        "rag_matched": False,
        "matched_files": [],
        "chunk_count": 0,
        "web_api_used": False,
        "local_db_used": False,
        "details": ""
    }

def get_run_trace():
    return RUN_TRACE

# ─── TOOL 1 — Solve Doubt ────────────────────────────────────────
@tool
def solve_doubt(query: str) -> str:
    """
    Answer academic doubts by searching the student's
    own uploaded lecture notes, textbooks and syllabus.
    Use this for any subject-related concept questions,
    definitions, explanations, or theory questions.
    Always use this tool first before web search.
    """
    global RUN_TRACE
    RUN_TRACE["rag_queried"] = True

    # Use strict similarity threshold (distance <= 0.75) to verify if query is in notes
    docs = search_notes_with_threshold(query, threshold=0.75, k=4)

    if not docs:
        RUN_TRACE["rag_matched"] = False
        RUN_TRACE["matched_files"] = []
        RUN_TRACE["chunk_count"] = 0
        RUN_TRACE["details"] = "Searched uploaded notes, but this topic was NOT found in your documents (similarity distance > 0.75)."
        return (
            "NO_RELEVANT_NOTES_FOUND: The student's uploaded notes do not contain information about this topic. "
            "Please answer the question clearly using your general academic AI knowledge or web_search, "
            "and do NOT state that it was taken from their notes."
        )

    files = list(set([
        d.metadata.get("filename", "uploaded_notes.pdf")
        for d in docs
        if d.metadata and d.metadata.get("filename")
    ]))
    if not files:
        files = ["uploaded_notes.pdf"]

    RUN_TRACE["rag_matched"] = True
    RUN_TRACE["matched_files"] = files
    RUN_TRACE["chunk_count"] = len(docs)
    RUN_TRACE["details"] = f"Retrieved {len(docs)} text chunks from: {', '.join(files)}"

    context = "\n\n".join([
        f"[From: {d.metadata.get('filename','uploaded_notes.pdf')}]\n{d.page_content}"
        for d in docs
    ])

    prompt = f"""
    You are Clarix, an expert academic tutor.
    Answer the student's question based strictly on the verified lecture notes below.
    Format your response in a clear, highly structured Claude AI style:
    - ### 📌 Overview / Concept
    - ### ⚙️ Step-by-Step Breakdown (with bold key points and bullet lists)
    - ### 📊 Comparison Table or Mathematical Formula (if applicable)
    - > 💡 **Exam Tip / Key Takeaway** (highlighting common mistakes or key formulas)

    Student's Notes:
    {context}

    Question: {query}

    Answer:
    """
    llm = get_llm()
    return llm.invoke(prompt).content


# ─── TOOL 2 — Create Study Plan ──────────────────────────────────
@tool
def create_study_plan(details: str) -> str:
    """
    Create a detailed day-by-day study plan for upcoming exams.
    Input format: 'subject: OS, days: 5' or
    'subjects: OS in 5 days, DBMS in 8 days'.
    Reads the syllabus to identify topics and prioritizes
    based on previous question paper patterns.
    """
    global RUN_TRACE
    RUN_TRACE["rag_queried"] = True

    syllabus_docs = search_notes_with_threshold(f"syllabus units topics {details}", threshold=0.75, k=4)
    qpaper_docs = search_notes_with_threshold(f"important questions {details}", threshold=0.75, k=4)

    all_found = syllabus_docs + qpaper_docs
    files = list(set([
        d.metadata.get("filename", "syllabus.pdf")
        for d in all_found
        if d.metadata and d.metadata.get("filename")
    ]))

    if files:
        RUN_TRACE["rag_matched"] = True
        RUN_TRACE["matched_files"] = files
        RUN_TRACE["chunk_count"] = len(all_found)
        RUN_TRACE["details"] = f"Retrieved curriculum and questions from: {', '.join(files)}"
    else:
        RUN_TRACE["rag_matched"] = False
        RUN_TRACE["matched_files"] = []
        RUN_TRACE["details"] = "No uploaded syllabus documents found in vectorstore. Generating plan based on standard university curricula."

    syllabus_ctx = "\n".join([d.page_content for d in syllabus_docs]) if syllabus_docs else "Standard curriculum topics."
    qpaper_ctx = "\n".join([d.page_content for d in qpaper_docs]) if qpaper_docs else "Standard university pattern."

    prompt = f"""
    Create a structured, high-yield day-by-day study plan for an engineering student.

    Exam Details: {details}

    Syllabus Content:
    {syllabus_ctx}

    Previous Question Patterns:
    {qpaper_ctx}

    Structure the plan cleanly:
    1. **Study Strategy Overview** (Core focus areas, weightage priority)
    2. **Day-wise Schedule Table**:
       | Day | Focus Module / Topics | Priority / Weightage | Target Hours | Key Output |
       |---|---|---|---|---|
    3. **High-Yield Revision Checklist**
    4. > 💡 **Exam Day Advice & Strategy**
    """
    llm = get_llm()
    return llm.invoke(prompt).content


# ─── TOOL 3 — Generate Exam Questions ────────────────────────────
@tool
def generate_exam_questions(topic: str) -> str:
    """
    Generate university exam-style practice questions
    on a specific topic. Uses the student's own notes
    and previous question papers to match the exact
    exam pattern of their university.
    Input: topic name like 'deadlock' or 'normalization'
    """
    global RUN_TRACE
    RUN_TRACE["rag_queried"] = True

    notes_docs = search_notes_with_threshold(f"{topic} explanation theory", threshold=0.75, k=4)
    qpaper_docs = search_notes_with_threshold(f"{topic} questions exam", threshold=0.75, k=4)

    all_found = notes_docs + qpaper_docs
    files = list(set([
        d.metadata.get("filename", "notes.pdf")
        for d in all_found
        if d.metadata and d.metadata.get("filename")
    ]))

    if files:
        RUN_TRACE["rag_matched"] = True
        RUN_TRACE["matched_files"] = files
        RUN_TRACE["chunk_count"] = len(all_found)
        RUN_TRACE["details"] = f"Retrieved exam pattern chunks from: {', '.join(files)}"
    else:
        RUN_TRACE["rag_matched"] = False
        RUN_TRACE["matched_files"] = []
        RUN_TRACE["details"] = "No uploaded exam papers found for this topic. Generated standard university questions."

    notes_ctx = "\n".join([d.page_content for d in notes_docs]) if notes_docs else "Key concepts and principles."
    qpaper_ctx = "\n".join([d.page_content for d in qpaper_docs]) if qpaper_docs else "Standard exam format."

    prompt = f"""
    Generate university exam-style practice questions on: {topic}

    Based on Notes:
    {notes_ctx}

    And Previous Exam Patterns:
    {qpaper_ctx}

    Structure as follows:
    ### 📝 Section A: Short Answer Questions (2–3 Marks)
    (Provide 2 concise concept-testing questions with brief model hints)

    ### 📑 Section B: Long Analytical Questions (8–10 Marks)
    (Provide 2 in-depth theoretical / architecture / workflow questions)

    ### 🔢 Section C: Numerical / Problem-Solving Question (if applicable)
    (Provide 1 practical problem scenario with step-by-step resolution outline)

    > 💡 **University Scoring Tip:** Highlight what examiners look for to award full marks.
    """
    llm = get_llm()
    return llm.invoke(prompt).content


# ─── TOOL 4 — Check Deadlines ────────────────────────────────────
@tool
def check_deadlines(query: str) -> str:
    """
    Check upcoming assignment deadlines, exam dates,
    submission schedules, and lab records due dates.
    Input: subject name or 'all' for all deadlines.
    """
    global RUN_TRACE
    RUN_TRACE["local_db_used"] = True

    deadlines_path = DATA_DIR / "deadlines.json"

    if not deadlines_path.exists():
        return "No deadlines file found. Please add your deadlines."

    try:
        with open(deadlines_path, "r", encoding="utf-8") as f:
            deadlines = json.load(f)
    except Exception:
        deadlines = {}

    if query.lower() == "all":
        return json.dumps(deadlines, indent=2)

    # Search for matching subject
    results = {}
    if isinstance(deadlines, dict):
        for subject, items in deadlines.items():
            if query.lower() in subject.lower():
                results[subject] = items
    elif isinstance(deadlines, list):
        results = [d for d in deadlines if query.lower() in str(d).lower()]

    if results:
        return json.dumps(results, indent=2)
    return f"No deadlines found for: {query}"


# ─── TOOL 5 — Find Research Papers ───────────────────────────────
@tool
def find_research_papers(topic: str) -> str:
    """
    Search for recent research papers on a topic.
    Use this when student needs papers for their
    project, seminar, or literature survey.
    Searches the web for recent academic papers.
    """
    global RUN_TRACE
    RUN_TRACE["web_api_used"] = True

    try:
        search = TavilySearchResults(max_results=5)
        results = search.invoke(
            f"recent research papers on {topic} site:arxiv.org OR "
            f"site:researchgate.net OR site:scholar.google.com 2023 2024"
        )

        formatted = []
        for r in results:
            formatted.append(
                f"Title: {r.get('title','N/A')}\n"
                f"URL: {r.get('url','N/A')}\n"
                f"Summary: {r.get('content','N/A')[:200]}"
            )
        return "\n\n".join(formatted) if formatted else "No research papers found."
    except Exception as e:
        return f"Research search unavailable: {str(e)}"


# ─── TOOL 6 — Web Search Fallback ────────────────────────────────
web_search = TavilySearchResults(
    max_results=3,
    description="""
    Search the internet for topics not covered in
    the student's uploaded notes, or for current
    information. Use ONLY when solve_doubt returns
    no relevant results from notes.
    """
)

# All tools list
tools = [
    solve_doubt,
    create_study_plan,
    generate_exam_questions,
    check_deadlines,
    find_research_papers,
    web_search
]
