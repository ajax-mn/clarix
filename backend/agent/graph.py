from langgraph.graph import StateGraph, END
from langgraph.prebuilt import ToolNode
from langchain_core.messages import HumanMessage, SystemMessage, AIMessage
from typing import TypedDict, Annotated
from agent.tools import tools, get_llm
from dotenv import load_dotenv
import operator

load_dotenv()

SYSTEM_PROMPT = """
You are Clarix, an expert academic AI assistant engineered specifically for engineering and university students.
Your responses MUST be exceptionally clear, authoritative, and strictly structured like Claude AI responses.

### 🌟 Response Structure Guidelines (Claude AI Format):
1. **Executive Summary / Quick Answer**: Start with a concise 1-2 sentence overview or definition.
2. **Core Concepts & Deep Dive**:
   - Use clear markdown subheadings (`### 📌 Concept Name`, `### ⚙️ Working Mechanism`, `### 🔍 Step-by-Step Analysis`).
   - Use bullet points with **bold keywords** for high readability.
   - Use numbered lists for procedural workflows, algorithms, and steps.
3. **Structured Tables & Comparisons**:
   - ALWAYS format tables using strict GitHub-Flavored Markdown pipe syntax (`| Col 1 | Col 2 |` followed by `|---|---|`). NEVER use raw tab-separated or space-aligned text.
4. **Mathematical & Scientific Equations**:
   - ALWAYS format equations and chemical reactions using clean LaTeX:
     - Block equations: `$$6\text{CO}_2 + 6\text{H}_2\text{O} + \text{Light} \rightarrow \text{C}_6\text{H}_{12}\text{O}_6 + 6\text{O}_2$$`
     - Inline symbols: `$\text{H}_2\text{O}$`, `$\text{ATP}$`, `$O(n \log n)$`.
5. **Code & Pseudocode**:
   - Format any code or pseudocode with appropriate syntax identifiers (e.g. ```python, ```cpp, ```sql).
   - Include brief inline comments explaining non-obvious logic.
6. **Callout Boxes & Key Takeaways**:
   - ALWAYS use blockquote callouts for critical exam pointers:
     > 💡 **Key Takeaway / Exam Tip:** [Crucial formula, rule, or university exam hint]
7. **Next Steps / Practice Doubt**: End with a brief suggestion for deeper study or next logical question.

### 🛠️ Available Tools:
- `solve_doubt`: Search the student's uploaded lecture notes, textbooks, and syllabus.
- `create_study_plan`: Build structured day-by-day exam preparation timetable with hour allocations.
- `generate_exam_questions`: Generate university-style practice questions (short, long, numericals).
- `check_deadlines`: Retrieve upcoming assignments, exams, and project submission dates.
- `find_research_papers`: Search academic papers with titles, authors, and arxiv/google scholar URLs.
- `web_search`: Search internet fallback when uploaded notes do not contain the topic.

### 📌 Operational Rules:
1. MANDATORY TOOL USAGE: For ANY academic question, technical concept, definition, explanation, comparison, or syllabus doubt (such as "what is blob and s3", "explain process synchronization"), you MUST ALWAYS call the `solve_doubt` tool FIRST to search the student's uploaded notes. DO NOT answer academic questions directly from your own knowledge without calling `solve_doubt` first.
2. Only if `solve_doubt` explicitly indicates that no relevant notes were found may you answer using your general knowledge or `web_search`.
3. When `solve_doubt` returns notes excerpts, you MUST base your explanation, terminology, and key points directly on those student's notes.
4. Maintain high technical precision, academic rigor, and supportive tone.
5. Never output walls of plain unformatted text. ALWAYS structure with headings, bullet points, LaTeX math, and callouts.
"""

class AgentState(TypedDict):
    messages: Annotated[list, operator.add]

def agent_node(state: AgentState):
    all_messages = (
        [SystemMessage(content=SYSTEM_PROMPT)] +
        state["messages"]
    )
    llm_with_tools = get_llm(tools=tools)
    response = llm_with_tools.invoke(all_messages)
    return {"messages": [response]}

def should_use_tool(state: AgentState):
    last = state["messages"][-1]
    if hasattr(last, "tool_calls") and last.tool_calls:
        return "use_tool"
    return END

# Build the graph
graph = StateGraph(AgentState)
graph.add_node("agent", agent_node)
graph.add_node("tools", ToolNode(tools))
graph.set_entry_point("agent")
graph.add_conditional_edges(
    "agent",
    should_use_tool,
    {"use_tool": "tools", END: END}
)
graph.add_edge("tools", "agent")
app = graph.compile()

TOOL_METADATA = {
    "solve_doubt": {
        "label": "solve_doubt (Notes Search)",
        "source": "RAG Vector Store (ChromaDB)",
        "source_type": "rag",
        "description": "Searched student's uploaded PDF notes & textbooks using Gemini vector embeddings.",
    },
    "create_study_plan": {
        "label": "create_study_plan (Syllabus RAG)",
        "source": "RAG Vector Store (ChromaDB)",
        "source_type": "rag",
        "description": "Queried uploaded syllabus & question papers to build day-wise plan.",
    },
    "generate_exam_questions": {
        "label": "generate_exam_questions (Exam Papers)",
        "source": "RAG Vector Store (ChromaDB)",
        "source_type": "rag",
        "description": "Cross-referenced lecture notes and university question paper patterns.",
    },
    "check_deadlines": {
        "label": "check_deadlines (Local Storage)",
        "source": "Local JSON Storage (deadlines.json)",
        "source_type": "local_db",
        "description": "Loaded upcoming exam dates and submission records from local profile data.",
    },
    "find_research_papers": {
        "label": "find_research_papers (Academic API)",
        "source": "External Web API (Tavily / arXiv)",
        "source_type": "web_api",
        "description": "Queried live academic databases for papers, URLs, and summaries.",
    },
    "web_search": {
        "label": "web_search (Live Fallback API)",
        "source": "External Web API (Tavily Search)",
        "source_type": "web_api",
        "description": "Searched the live internet because the topic was not found in uploaded notes.",
    }
}

def extract_text_from_content(content) -> str:
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        extracted = []
        for item in content:
            if isinstance(item, str):
                extracted.append(item)
            elif isinstance(item, dict):
                if item.get("type") == "text" and "text" in item:
                    extracted.append(item["text"])
                elif "text" in item:
                    extracted.append(str(item["text"]))
        return "\n\n".join(extracted) if extracted else str(content)
    if isinstance(content, dict):
        return content.get("text", str(content))
    return str(content)

from agent.tools import tools, get_llm, reset_run_trace, get_run_trace

def run_agent_with_trace(question: str, history: list = []) -> dict:
    reset_run_trace()
    messages = []
    for msg in history:
        role = msg.get("role", "user")
        content = extract_text_from_content(msg.get("content", ""))
        if role == "user":
            messages.append(HumanMessage(content=content))
        elif role == "assistant":
            messages.append(AIMessage(content=content))
    messages.append(HumanMessage(content=question))

    result = app.invoke({"messages": messages})
    all_msgs = result.get("messages", [])
    last_msg = all_msgs[-1] if all_msgs else AIMessage(content="No response generated.")
    reply_text = extract_text_from_content(last_msg.content)

    trace_info = get_run_trace()
    rag_queried = trace_info.get("rag_queried", False)
    rag_matched = trace_info.get("rag_matched", False)
    matched_files = trace_info.get("matched_files", [])
    chunk_count = trace_info.get("chunk_count", 0)
    web_api_used = trace_info.get("web_api_used", False)
    local_db_used = trace_info.get("local_db_used", False)

    is_taken_from_notes = rag_matched and len(matched_files) > 0

    # Guard: If the model's generated answer explicitly clarifies that the topic is NOT
    # referenced or found in the student's notes, override to False to prevent false citation badges
    reply_lower = reply_text.lower()
    negative_phrases = [
        "not referenced",
        "not found in your",
        "not mentioned in your",
        "not covered in your",
        "not contained in your",
        "outside your uploaded",
        "outside your course",
        "not in your uploaded notes",
        "not in the uploaded notes"
    ]
    if any(phrase in reply_lower for phrase in negative_phrases):
        is_taken_from_notes = False
        matched_files = []

    # Build prompt-specific flow steps
    flow_steps = []
    tools_used = []
    step_num = 1

    # Step 1: User Prompt
    flow_steps.append({
        "step": step_num,
        "title": "1. User Prompt Received",
        "node": "input",
        "source_type": "user",
        "source": "Chat Interface",
        "description": f'User prompt: "{question}"'
    })
    step_num += 1

    # Step 2: LangGraph Supervisor
    flow_steps.append({
        "step": step_num,
        "title": "2. LangGraph Supervisor Agent",
        "node": "agent",
        "source_type": "llm",
        "source": "Gemini Flash (Supervisor)",
        "description": f'Evaluated prompt intent. Routing strategy: {"Search uploaded notes via RAG first" if rag_queried else "Direct LLM general answer" if not web_api_used and not local_db_used else "External tools"}.'
    })
    step_num += 1

    # Step 3: RAG Notes Search Result
    if rag_queried:
        tools_used.append("solve_doubt")
        if is_taken_from_notes:
            flow_steps.append({
                "step": step_num,
                "title": f"{step_num}. Notes RAG Search: MATCH FOUND (YES)",
                "node": "rag_success",
                "source_type": "rag",
                "source": f"ChromaDB Vectorstore ({', '.join(matched_files)})",
                "description": f"Found {chunk_count} relevant text chunks in your uploaded notes ({', '.join(matched_files)}). The answer was constructed using this content."
            })
        else:
            flow_steps.append({
                "step": step_num,
                "title": f"{step_num}. Notes RAG Search: NO MATCH FOUND (NO)",
                "node": "rag_miss",
                "source_type": "rag_miss",
                "source": "ChromaDB Vectorstore (0 matching chunks)",
                "description": "Searched your uploaded notes vectorstore, but no relevant content was found for this topic. System fell back to general AI knowledge / web."
            })
        step_num += 1

    # Step 4: Web Search API if called
    if web_api_used:
        tools_used.append("web_search")
        flow_steps.append({
            "step": step_num,
            "title": f"{step_num}. External Web Search API Triggered",
            "node": "web_api",
            "source_type": "web_api",
            "source": "Tavily Search API / arXiv",
            "description": "Queried live web search to supplement answer with recent papers and online documentation."
        })
        step_num += 1

    # Step 5: Local DB if called
    if local_db_used:
        tools_used.append("check_deadlines")
        flow_steps.append({
            "step": step_num,
            "title": f"{step_num}. Local Data Storage Queried",
            "node": "local_db",
            "source_type": "local_db",
            "source": "data/deadlines.json",
            "description": "Loaded assignment dates and timetable records from your student profile storage."
        })
        step_num += 1

    # If no tools or notes were queried at all
    if not rag_queried and not web_api_used and not local_db_used:
        flow_steps.append({
            "step": step_num,
            "title": f"{step_num}. Direct General AI Knowledge (NO Notes Used)",
            "node": "direct",
            "source_type": "llm",
            "source": "Gemini Flash",
            "description": "This was identified as a general conversational prompt. Answered directly by Gemini without searching uploaded notes."
        })
        step_num += 1

    # Final Step: Answer Synthesis
    flow_steps.append({
        "step": step_num,
        "title": f"{step_num}. Final Response Generated",
        "node": "synthesis",
        "source_type": "llm",
        "source": "Gemini Flash",
        "description": f'Synthesized final response based {"on verified lecture notes" if is_taken_from_notes else "on general AI reasoning and web sources"}.'
    })

    return {
        "reply": reply_text,
        "tools_used": list(set(tools_used)),
        "flow_steps": flow_steps,
        "is_from_notes": is_taken_from_notes,
        "rag_status": "YES" if is_taken_from_notes else "NO",
        "rag_message": (
            f"YES — Answer taken from your uploaded notes: {', '.join(matched_files)}"
            if is_taken_from_notes
            else "NO — The answer was NOT taken from your uploaded notes."
        ),
        "source_files": matched_files,
        "used_rag": is_taken_from_notes,
        "used_api": web_api_used,
        "used_local_db": local_db_used
    }

def run_agent(question: str, history: list = []) -> str:
    res = run_agent_with_trace(question, history)
    return res["reply"]