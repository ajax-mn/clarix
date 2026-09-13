import { useState, useRef, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { sendMessage } from "../api/client";
import MessageBubble from "../components/Chat/MessageBubble";
import ControlFlowInspector from "../components/Chat/ControlFlowInspector";
import {
  Send,
  Trash2,
  BookOpen,
  Calendar,
  HelpCircle,
  Clock,
  Sparkles,
  Cpu,
} from "lucide-react";

const SUGGESTED_PROMPTS = [
  {
    icon: BookOpen,
    label: "Explain a concept",
    prompt: "Explain Banker's Algorithm from my notes with a simple example.",
  },
  {
    icon: Calendar,
    label: "Create study plan",
    prompt: "Create a 5-day study plan for my Operating Systems exam.",
  },
  {
    icon: HelpCircle,
    label: "Generate questions",
    prompt: "Generate 5 university exam-style questions on DBMS Normalization.",
  },
  {
    icon: Clock,
    label: "Check deadlines",
    prompt: "What are my upcoming assignment deadlines and exam dates?",
  },
];

const WELCOME_MESSAGE = {
  role: "assistant",
  content: `Hi! I'm **Clarix**, your AI study assistant. 

I can help you:
- **Understand concepts** from your uploaded notes
- **Create study timetables** for upcoming exams
- **Generate practice questions** in university exam style
- **Track deadlines** for assignments and exams

Ask me any academic question or pick a topic below to get started!`,
  flow_steps: [
    {
      step: 1,
      title: "1. System Initialized",
      node: "input",
      source_type: "user",
      source: "Clarix Workspace",
      description: "Assistant ready to process student doubts & syllabus queries."
    },
    {
      step: 2,
      title: "2. Vector Retrieval (RAG) Ready",
      node: "tool",
      source_type: "rag",
      source: "ChromaDB (Notes, Syllabus, Exams)",
      description: "PDF embeddings loaded for real-time document search."
    },
    {
      step: 3,
      title: "3. Web Fallback API Ready",
      node: "tool",
      source_type: "web_api",
      source: "Tavily Search API",
      description: "Internet fallback active for topics outside uploaded notes."
    }
  ],
  tools_used: ["solve_doubt", "create_study_plan"],
  used_rag: true,
  used_api: false
};

const STORAGE_KEY = "clarix_chat_messages";

const loadStoredMessages = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn("Could not load stored messages from localStorage:", err);
  }
  return [WELCOME_MESSAGE];
};

export default function ChatPage() {
  const location = useLocation();
  const [messages, setMessages] = useState(loadStoredMessages);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedTrace, setSelectedTrace] = useState(null);
  const [isTraceOpen, setIsTraceOpen] = useState(false);
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch (err) {
      console.warn("Could not save messages to localStorage:", err);
    }
  }, [messages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    if (location.state?.initialPrompt) {
      handleSend(location.state.initialPrompt);
    }
  }, [location.state]);

  const handleInputChange = (e) => {
    setInput(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        140
      )}px`;
    }
  };

  const handleSend = async (textToSend) => {
    const userMsg = textToSend || input.trim();
    if (!userMsg || loading) return;

    const newMessages = [...messages, { role: "user", content: userMsg }];
    setMessages(newMessages);
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
    setLoading(true);

    try {
      const historyPayload = newMessages.slice(1, -1);
      const res = await sendMessage(userMsg, historyPayload);
      const replyData = res.data;

      setMessages([
        ...newMessages,
        {
          role: "assistant",
          content: replyData.reply,
          flow_steps: replyData.flow_steps || [],
          tools_used: replyData.tools_used || [],
          is_from_notes: replyData.is_from_notes || false,
          rag_status: replyData.rag_status || "NO",
          rag_message: replyData.rag_message || "",
          source_files: replyData.source_files || [],
          used_rag: replyData.used_rag || false,
          used_api: replyData.used_api || false,
          used_local_db: replyData.used_local_db || false,
        },
      ]);
    } catch {
      setMessages([
        ...newMessages,
        {
          role: "assistant",
          content:
            "Sorry, I encountered an error connecting to the assistant. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const openTraceModal = (msg) => {
    setSelectedTrace(msg);
    setIsTraceOpen(true);
  };

  const handleRetry = () => {
    if (messages.length < 2) return;
    const lastUserIndex = [...messages]
      .reverse()
      .findIndex((m) => m.role === "user");
    if (lastUserIndex !== -1) {
      const actualIndex = messages.length - 1 - lastUserIndex;
      const lastUserMsg = messages[actualIndex].content;
      const trimmedHistory = messages.slice(0, actualIndex);
      setMessages(trimmedHistory);
      handleSend(lastUserMsg);
    }
  };

  const handleClearChat = () => {
    setMessages([WELCOME_MESSAGE]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      console.warn("Could not remove messages from localStorage:", err);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#0c0d10] text-zinc-100">
      {/* Top Header */}
      <div className="h-14 border-b border-zinc-800/80 px-6 flex items-center justify-between bg-[#111216] shrink-0">
        <div>
          <h2 className="text-sm font-semibold text-white">Clarix Chat</h2>
          <p className="text-xs text-zinc-500">
            Answers from your uploaded study materials
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => openTraceModal(messages[messages.length - 1] || WELCOME_MESSAGE)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-indigo-400 hover:text-indigo-300 bg-indigo-950/40 hover:bg-indigo-950/80 border border-indigo-800/50 rounded-lg transition-colors font-mono"
            title="View system control flow & tool trace"
          >
            <Cpu size={13} />
            <span>Control Flow</span>
          </button>

          {messages.length > 1 && (
            <button
              onClick={handleClearChat}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-lg transition-colors"
              title="Clear Chat"
            >
              <Trash2 size={13} />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* Message List */}
      <div className="flex-1 overflow-y-auto px-4 md:px-6 py-6">
        <div className="max-w-3xl mx-auto">
          {messages.map((msg, idx) => (
            <MessageBubble
              key={idx}
              msg={msg}
              onRetry={handleRetry}
              onInspectTrace={openTraceModal}
              isLast={idx === messages.length - 1}
            />
          ))}

          {/* Clean Typing Indicator */}
          {loading && (
            <div className="flex items-center gap-3 mb-6">
              <div className="w-7 h-7 rounded-lg bg-zinc-800 border border-zinc-700/60 flex items-center justify-center text-indigo-400">
                <Sparkles size={14} className="animate-spin" />
              </div>
              <div className="bg-[#15161c] border border-zinc-800 px-4 py-2.5 rounded-2xl rounded-tl-sm flex items-center gap-2 text-xs text-zinc-400">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce [animation-delay:0ms]" />
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce [animation-delay:150ms]" />
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce [animation-delay:300ms]" />
                <span className="ml-1">Thinking & indexing notes...</span>
              </div>
            </div>
          )}

          {/* Simple Prompt Suggestions (when starting) */}
          {messages.length === 1 && !loading && (
            <div className="mt-6 pt-4 border-t border-zinc-800/60">
              <p className="text-xs text-zinc-500 mb-3">Suggested questions:</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {SUGGESTED_PROMPTS.map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={i}
                      onClick={() => handleSend(item.prompt)}
                      className="text-left p-3 rounded-xl bg-[#14151c] hover:bg-[#1a1c24] border border-zinc-800 hover:border-zinc-700 transition-colors group"
                    >
                      <div className="flex items-center gap-2 mb-1 text-xs font-medium text-zinc-300 group-hover:text-white">
                        <Icon size={14} className="text-indigo-400" />
                        <span>{item.label}</span>
                      </div>
                      <p className="text-[11px] text-zinc-500 line-clamp-1">
                        {item.prompt}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      {/* Simple Floating Input */}
      <div className="p-4 bg-[#0c0d10] border-t border-zinc-800/80 shrink-0">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-2 bg-[#161720] border border-zinc-800 rounded-2xl px-4 py-2 focus-within:border-zinc-600 transition-colors">
            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder="Ask a question about your notes or syllabus..."
              className="flex-1 bg-transparent text-sm text-white placeholder-zinc-500 outline-none resize-none max-h-32 py-1 leading-relaxed"
            />
            <button
              onClick={() => handleSend()}
              disabled={loading || !input.trim()}
              className="w-8 h-8 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center disabled:opacity-30 transition-colors shrink-0"
              title="Send"
            >
              <Send size={15} />
            </button>
          </div>
          <p className="text-[11px] text-zinc-600 text-center mt-2">
            Press Enter to send, Shift + Enter for new line
          </p>
        </div>
      </div>

      {/* Control Flow & Tool Trace Modal */}
      <ControlFlowInspector
        traceData={selectedTrace}
        isOpen={isTraceOpen}
        onClose={() => setIsTraceOpen(false)}
      />
    </div>
  );
}