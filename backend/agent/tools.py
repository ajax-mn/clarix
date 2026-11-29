from langchain.tools import tool
from langchain_community.vectorstores import Chroma
from langchain_google_genai import (
    GoogleGenerativeAIEmbeddings,
    ChatGoogleGenerativeAI
)
from langchain_groq import ChatGroq
from langchain_community.tools.tavily_search import TavilySearchResults
from dotenv import load_dotenv
import json, os
from pathlib import Path

load_dotenv()

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
VECTORSTORE_DIR = Path(__file__).resolve().parent.parent / "vectorstore"

_cached_embeddings = None
_cached_vectorstore = None

def get_google_api_key():
    return os.getenv("GOOGLE_API_KEY") or os.getenv("GEMINI_API_KEY") or "MISSING_API_KEY"

def get_groq_api_key():
    key = os.getenv("GROQ_API_KEY", "").strip()
    return key if key and not key.startswith("your_") else None

def get_embeddings():
    global _cached_embeddings
    if _cached_embeddings is None:
        api_key = get_google_api_key()
        _cached_embeddings = GoogleGenerativeAIEmbeddings(
            model="models/gemini-embedding-001",
            google_api_key=api_key
        )
    return _cached_embeddings

def get_vectorstore():
    global _cached_vectorstore
    if _cached_vectorstore is not None:
        return _cached_vectorstore
    try:
        if not VECTORSTORE_DIR.exists():
            return None
        embeddings = get_embeddings()
        _cached_vectorstore = Chroma(
            persist_directory=str(VECTORSTORE_DIR),
            embedding_function=embeddings
        )
        return _cached_vectorstore
    except Exception as e:
        print(f"Warning: Vectorstore unavailable: {e}")
        return None

def invalidate_vectorstore_cache():
    global _cached_vectorstore
    _cached_vectorstore = None

def get_llm(tools=None):
    api_key = get_google_api_key()
    groq_key = get_groq_api_key()

    # 1. Primary Model: Fast, ultra-low-latency Gemini Flash
    primary = ChatGoogleGenerativeAI(
        model="gemini-flash-lite-latest",
        google_api_key=api_key,
        max_retries=1
    )

    fallbacks = []

    # 2. First Fallback: Gemini Flash Latest
    fallbacks.append(
        ChatGoogleGenerativeAI(
            model="gemini-flash-latest",
            google_api_key=api_key,
            max_retries=1
        )
    )

    # 3. Second Fallback: Groq LPU (Llama 3.3 70B) or Gemini 3.1 Flash Lite
    if groq_key:
        fallbacks.append(
            ChatGroq(
                model_name="llama-3.3-70b-versatile",
                groq_api_key=groq_key,
                max_retries=1
            )
        )
    else:
        fallbacks.append(
            ChatGoogleGenerativeAI(
                model="gemini-3.1-flash-lite",
                google_api_key=api_key,
                max_retries=1
            )
        )

    if tools:
        primary_bound = primary.bind_tools(tools)
        fallbacks_bound = [fb.bind_tools(tools) for fb in fallbacks]
        return primary_bound.with_fallbacks(fallbacks_bound)

    return primary.with_fallbacks(fallbacks)

import re

STOPWORDS = {
    "what", "is", "a", "an", "the", "and", "or", "of", "in", "for", "on", "with",
    "at", "by", "from", "to", "how", "why", "when", "where", "can", "you", "explain",
    "define", "describe", "discuss", "give", "brief", "about", "does", "do", "me", "my",
    "are", "was", "were", "been", "being", "have", "has", "had", "will", "would", "should"
}

def has_lexical_overlap(query: str, text: str) -> bool:
    """
    Checks if at least one substantive keyword from the query actually exists
    in the retrieved chunk text. Prevents false positive vector neighbors
    (e.g. 'parasite' matching 'para-virtualization').
    """
    words = re.findall(r'\b[a-zA-Z]{3,}\b', query.lower())
    content_words = set(words) - STOPWORDS
    if not content_words:
        return True
    
    text_lower = text.lower()
    for word in content_words:
        # 1. Exact word boundary match
        if re.search(r'\b' + re.escape(word) + r'\b', text_lower):
            return True
        # 2. Stem/plural check (e.g. process/processes, thread/threads)
        if len(word) > 4:
            stem = word[:-1] if word.endswith('s') else word
            if stem in text_lower:
                return True
    return False

def search_notes_with_threshold(query: str, threshold: float = 0.65, k: int = 4):
    """
    Searches the ChromaDB vectorstore and filters out irrelevant results:
    1. Cosine distance must be <= threshold (0.65 for Gemini embeddings).
    2. Document chunk must have lexical/keyword overlap with the query.
    Returns only truly relevant document chunks.
    """
    vs = get_vectorstore()
    if not vs:
        return []
    try:
        results_with_score = vs.similarity_search_with_score(query, k=k)
        valid_docs = [
            doc for doc, score in results_with_score
            if score <= threshold and has_lexical_overlap(query, doc.page_content)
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

    # Use strict similarity threshold (distance <= 0.65) + keyword validation
    docs = search_notes_with_threshold(query, threshold=0.65, k=4)

    if not docs:
        RUN_TRACE["rag_matched"] = False
        RUN_TRACE["matched_files"] = []
        RUN_TRACE["chunk_count"] = 0
        RUN_TRACE["details"] = "Searched uploaded notes, but this topic was NOT found in your documents (relevance threshold <= 0.65 with keyword overlap)."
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

    return (
        f"Verified excerpts from student's uploaded notes ({', '.join(files)}):\n\n"
        f"{context}\n\n"
        f"Instructions: Base your answer strictly on these verified excerpts. Answer the question: {query}"
    )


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

    syllabus_docs = search_notes_with_threshold(f"syllabus units topics {details}", threshold=0.65, k=4)
    qpaper_docs = search_notes_with_threshold(f"important questions {details}", threshold=0.65, k=4)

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

    return (
        f"Exam Details: {details}\n\n"
        f"Syllabus Content:\n{syllabus_ctx}\n\n"
        f"Previous Question Patterns:\n{qpaper_ctx}\n\n"
        f"Instructions: Create a structured day-by-day study timetable table, priority weightage, high-yield revision checklist, and exam day advice."
    )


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

    return (
        f"Target Topic: {topic}\n\n"
        f"Notes Excerpts:\n{notes_ctx}\n\n"
        f"Previous Exam Patterns:\n{qpaper_ctx}\n\n"
        f"Instructions: Generate university exam-style questions with Section A (Short 2-3 Marks), Section B (Long 8-10 Marks), Section C (Numerical / Problem-Solving), and a scoring tip."
    )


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
