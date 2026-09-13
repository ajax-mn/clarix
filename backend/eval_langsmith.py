"""
LangSmith Validation & Evaluation Script for Clarix LangGraph Agent
-------------------------------------------------------------------
This script sends test prompts across different academic categories
(Notes Doubt, Study Plan, Practice Questions, Deadlines, Web Fallback)
and logs full execution traces, latency, and tool choices directly to LangSmith.

Requirements:
1. Add your LangSmith API Key to backend/.env:
   LANGCHAIN_TRACING_V2=true
   LANGCHAIN_API_KEY=your_langsmith_api_key_here
   LANGCHAIN_PROJECT=clarix-evaluation
2. Run this script:
   python eval_langsmith.py
"""

import os
import time
from dotenv import load_dotenv
from agent.graph import app, run_agent_with_trace

load_dotenv()

# Test evaluation dataset
TEST_CASES = [
    {
        "id": "TC-01",
        "category": "Notes Doubt (RAG)",
        "question": "Explain Banker's Algorithm from my notes with a simple example.",
        "expected_tool": "solve_doubt"
    },
    {
        "id": "TC-02",
        "category": "Study Plan Generator",
        "question": "Create a 5-day study plan for Operating Systems exam based on my syllabus.",
        "expected_tool": "create_study_plan"
    },
    {
        "id": "TC-03",
        "category": "Exam Questions",
        "question": "Generate 5 university exam questions on Normalization in DBMS.",
        "expected_tool": "generate_exam_questions"
    },
    {
        "id": "TC-04",
        "category": "Deadline Tracker",
        "question": "What assignment deadlines or lab submissions do I have due?",
        "expected_tool": "check_deadlines"
    },
    {
        "id": "TC-05",
        "category": "Research Papers (Web API)",
        "question": "Find recent research papers on transformer attention mechanisms.",
        "expected_tool": "find_research_papers"
    },
    {
        "id": "TC-06",
        "category": "General Conversation (Direct LLM)",
        "question": "Hi, what topics can you help me study today?",
        "expected_tool": "none"
    }
]

def validate_with_langsmith():
    print("=" * 70)
    print("🚀 Clarix LangGraph LangSmith Validation Suite")
    print("=" * 70)
    
    is_tracing = os.getenv("LANGCHAIN_TRACING_V2", "").lower() == "true"
    project_name = os.getenv("LANGCHAIN_PROJECT", "clarix-evaluation")
    api_key = os.getenv("LANGCHAIN_API_KEY")

    if is_tracing and api_key:
        print(f"✅ LangSmith Tracing Active! Project: '{project_name}'")
        print("🔗 View live trace dashboard: https://smith.langchain.com")
    else:
        print("⚠️ LangSmith environment variables not detected in .env.")
        print("   Set LANGCHAIN_TRACING_V2=true and LANGCHAIN_API_KEY=... in backend/.env")
    print("-" * 70)

    results = []
    for test in TEST_CASES:
        print(f"\n▶ Running [{test['id']}] {test['category']}...")
        print(f"  Query: \"{test['question']}\"")
        start_time = time.time()
        
        try:
            res = run_agent_with_trace(test["question"], history=[])
            duration = time.time() - start_time
            tools = res.get("tools_used", [])
            is_from_notes = res.get("is_from_notes", False)
            
            print(f"  ⏱️ Latency: {duration:.2f}s")
            print(f"  🛠️ Tools Called: {tools if tools else 'None (Direct LLM)'}")
            print(f"  📚 Taken from Notes: {'YES' if is_from_notes else 'NO'}")
            print(f"  📝 Answer Preview: {res['reply'][:120]}...")
            
            results.append({
                "id": test["id"],
                "status": "PASS",
                "latency": f"{duration:.2f}s",
                "tools": tools,
                "from_notes": is_from_notes
            })
        except Exception as e:
            print(f"  ❌ Error: {str(e)}")
            results.append({
                "id": test["id"],
                "status": "FAIL",
                "error": str(e)
            })

    print("\n" + "=" * 70)
    print("📊 Evaluation Summary:")
    print("=" * 70)
    for r in results:
        status_icon = "✅" if r["status"] == "PASS" else "❌"
        print(f"{status_icon} {r['id']}: Status: {r['status']} | Latency: {r.get('latency', 'N/A')} | Tools: {r.get('tools', [])}")

    if is_tracing and api_key:
        print("\n✨ All execution graphs, node states, and tool spans are now viewable in LangSmith:")
        print(f"👉 https://smith.langchain.com/o/default/projects/p/{project_name}")

if __name__ == "__main__":
    validate_with_langsmith()
