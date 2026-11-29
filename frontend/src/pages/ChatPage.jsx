import { useState, useRef, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { sendMessage } from "../api/client";
import MessageBubble from "../components/Chat/MessageBubble";
import ControlFlowInspector from "../components/Chat/ControlFlowInspector";
import { Sparkles } from "lucide-react";

const SUGGESTED_PROMPTS = [
  { icon: "menu_book", label: "Explain a concept", prompt: "Explain Banker's Algorithm from my notes with a simple example." },
  { icon: "calendar_month", label: "Create study plan", prompt: "Create a 5-day study plan for my Operating Systems exam." },
  { icon: "quiz", label: "Generate questions", prompt: "Generate 5 university exam-style questions on DBMS Normalization." },
  { icon: "schedule", label: "Check deadlines", prompt: "What are my upcoming assignment deadlines and exam dates?" },
];

const WELCOME_MESSAGE = {
  role: "assistant",
  content: `Hi! I'm **Clarix**, your AI study assistant.\n\nI can help you:\n- **Understand concepts** from your uploaded notes\n- **Create study timetables** for upcoming exams\n- **Generate practice questions** in university exam style\n- **Track deadlines** for assignments and exams\n\nAsk me any academic question or pick a topic below to get started!`,
  flow_steps: [
    { step: 1, title: "1. System Initialized", node: "input", source_type: "user", source: "Clarix Workspace", description: "Assistant ready to process student doubts & syllabus queries." },
    { step: 2, title: "2. Vector Retrieval (RAG) Ready", node: "tool", source_type: "rag", source: "ChromaDB (Notes, Syllabus, Exams)", description: "PDF embeddings loaded for real-time document search." },
    { step: 3, title: "3. Web Fallback API Ready", node: "tool", source_type: "web_api", source: "Tavily Search API", description: "Internet fallback active for topics outside uploaded notes." }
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
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (err) { console.warn("Could not load stored messages:", err); }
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
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(messages)); }
    catch (err) { console.warn("Could not save messages:", err); }
  }, [messages]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);

  useEffect(() => {
    if (location.state?.initialPrompt) handleSend(location.state.initialPrompt);
  }, [location.state]);

  const handleInputChange = (e) => {
    setInput(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 140)}px`;
    }
  };

  const handleSend = async (textToSend) => {
    const userMsg = textToSend || input.trim();
    if (!userMsg || loading) return;
    const newMessages = [...messages, { role: "user", content: userMsg }];
    setMessages(newMessages);
    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    setLoading(true);
    try {
      const historyPayload = newMessages.slice(1, -1);
      const res = await sendMessage(userMsg, historyPayload);
      const replyData = res.data;
      setMessages([...newMessages, {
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
      }]);
    } catch {
      setMessages([...newMessages, { role: "assistant", content: "Sorry, I encountered an error connecting to the assistant. Please try again." }]);
    } finally { setLoading(false); }
  };

  const openTraceModal = (msg) => { setSelectedTrace(msg); setIsTraceOpen(true); };

  const handleRetry = () => {
    if (messages.length < 2) return;
    const lastUserIndex = [...messages].reverse().findIndex((m) => m.role === "user");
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
    try { localStorage.removeItem(STORAGE_KEY); } catch (err) { console.warn(err); }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  return (
    <div className="flex flex-col h-screen bg-surface text-on-surface">
      {/* Session Context Header */}
      <header className="flex-none px-6 py-3 bg-surface-container-low shadow-sm flex items-center justify-between z-10 border-b border-outline-variant/20">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-surface-container-high text-primary shadow-sm flex-shrink-0">
            <span className="material-symbols-outlined text-[22px]">smart_toy</span>
          </div>
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-display font-semibold text-on-surface text-sm truncate">Clarix AI Study Assistant</h1>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs flex-shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse inline-block"></span>
                Live RAG Active
              </span>
            </div>
            <span className="text-on-surface-variant text-xs">Grounded in your uploaded notes & syllabus</span>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={() => openTraceModal(messages[messages.length - 1] || WELCOME_MESSAGE)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container text-secondary hover:bg-surface-container-high transition-colors text-xs font-medium"
          >
            <span className="material-symbols-outlined text-[16px]">account_tree</span>
            <span>Control Flow</span>
          </button>
          {messages.length > 1 && (
            <button
              onClick={handleClearChat}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-outline hover:text-error hover:bg-error-container/20 transition-colors text-xs"
            >
              <span className="material-symbols-outlined text-[16px]">delete_sweep</span>
              <span className="hidden xl:inline">Clear</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Chat Feed */}
      <div className="flex-1 overflow-y-auto px-6 py-6">
        <div className="max-w-4xl mx-auto flex flex-col gap-1">
          {/* Session Timestamp */}
          <div className="flex items-center justify-center my-3">
            <div className="px-4 py-1 rounded-full bg-surface-container text-outline text-xs uppercase tracking-wider">
              Today · Exam Prep Session
            </div>
          </div>

          {messages.map((msg, idx) => (
            <MessageBubble
              key={idx}
              msg={msg}
              onRetry={handleRetry}
              onInspectTrace={openTraceModal}
              isLast={idx === messages.length - 1}
            />
          ))}

          {/* Loading indicator */}
          {loading && (
            <div className="flex items-start gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary-container to-secondary flex items-center justify-center text-on-primary flex-shrink-0 mt-1 shadow-lg">
                <span className="material-symbols-outlined text-[18px]">psychology</span>
              </div>
              <div className="bg-surface-container border border-primary/15 px-5 py-3 rounded-2xl rounded-tl-sm flex items-center gap-2 text-on-surface-variant text-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce [animation-delay:0ms] inline-block" />
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce [animation-delay:150ms] inline-block" />
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce [animation-delay:300ms] inline-block" />
                <span className="ml-1">Thinking & indexing notes...</span>
              </div>
            </div>
          )}

          {/* Suggested prompts when empty */}
          {messages.length === 1 && !loading && (
            <div className="mt-4 flex flex-col gap-3">
              <span className="text-outline text-xs uppercase tracking-wider flex items-center gap-1">
                <span className="material-symbols-outlined text-secondary text-[14px]">bolt</span>
                Suggested Prompts
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {SUGGESTED_PROMPTS.map((item, i) => (
                  <button
                    key={i}
                    onClick={() => handleSend(item.prompt)}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-surface-container-high hover:bg-surface-bright text-on-surface transition-all text-sm font-medium group shadow-sm"
                  >
                    <span className="material-symbols-outlined text-primary text-[16px] group-hover:scale-110 transition-transform">{item.icon}</span>
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      {/* Bottom Input Bar */}
      <footer className="flex-none px-6 py-4 bg-surface-container-low border-t border-outline-variant/20 shadow-xl">
        <div className="max-w-4xl mx-auto flex flex-col gap-2">
          <div className="relative flex items-center rounded-2xl bg-surface-container p-1.5 shadow-inner focus-within:ring-2 focus-within:ring-primary/40 transition-all">
            <button className="p-2 rounded-xl text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors" title="Upload Audio/Lecture">
              <span className="material-symbols-outlined text-[20px]">mic</span>
            </button>
            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder="Ask a question about your uploaded notes, lecture slides, or exam syllabus..."
              className="flex-1 bg-transparent px-3 py-2 text-on-surface placeholder:text-outline focus:outline-none resize-none text-sm max-h-32 leading-relaxed"
            />
            <button
              onClick={() => handleSend()}
              disabled={loading || !input.trim()}
              className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-r from-primary to-primary-container text-on-primary hover:opacity-90 transition-all shadow-[0_0_12px_rgba(79,219,200,0.3)] flex-shrink-0 disabled:opacity-30 group"
              title="Send"
            >
              <span className="material-symbols-outlined text-[20px] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">send</span>
            </button>
          </div>
          <div className="flex items-center justify-between px-1 text-outline text-xs">
            <div className="flex items-center gap-3">
              <span>Press <kbd className="px-1.5 py-0.5 rounded bg-surface-container text-on-surface font-mono text-[10px]">Enter ↵</kbd> to send</span>
              <span>•</span>
              <span><kbd className="px-1.5 py-0.5 rounded bg-surface-container text-on-surface font-mono text-[10px]">Shift+Enter</kbd> for new line</span>
            </div>
            <span className="text-secondary font-medium">Clarix Academic Engine</span>
          </div>
        </div>
      </footer>

      <ControlFlowInspector traceData={selectedTrace} isOpen={isTraceOpen} onClose={() => setIsTraceOpen(false)} />
    </div>
  );
}
