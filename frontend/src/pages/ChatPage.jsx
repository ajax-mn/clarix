import { useState, useRef, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { sendMessage } from "../api/client";
import MessageBubble from "../components/Chat/MessageBubble";
import ControlFlowInspector from "../components/Chat/ControlFlowInspector";
import { Send, Trash2, GitBranch } from "lucide-react";

const SUGGESTED_PROMPTS = [
  {
    label: "Explain a concept",
    prompt: "Explain Banker's Algorithm from my notes with a simple example.",
  },
  {
    label: "Create study plan",
    prompt: "Create a 5-day study plan for my Operating Systems exam.",
  },
  {
    label: "Generate questions",
    prompt: "Generate 5 university exam-style questions on DBMS Normalization.",
  },
  {
    label: "Check deadlines",
    prompt: "What are my upcoming assignment deadlines and exam dates?",
  },
];

const WELCOME_MESSAGE = {
  role: "assistant",
  content:
    "Hi, I'm **Clarix**. Ask me anything about your uploaded notes, generate study plans or practice questions, or check your upcoming deadlines.",
  flow_steps: [
    {
      step: 1,
      title: "1. System Initialized",
      node: "input",
      source_type: "user",
      source: "Clarix Workspace",
      description: "Ready to answer questions from your uploaded notes.",
    },
  ],
  tools_used: [],
  used_rag: false,
  used_api: false,
};

const STORAGE_KEY = "clarix_chat_messages";

const loadStoredMessages = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (err) {
    console.warn("Could not load stored messages:", err);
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
      console.warn("Could not save messages:", err);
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
    if (textareaRef.current) textareaRef.current.style.height = "auto";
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
      console.warn(err);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-screen bg-zinc-950 text-zinc-100">
      {/* Minimal Top Bar */}
      <header className="flex-none px-6 py-3 border-b border-zinc-800 flex items-center justify-between bg-zinc-950">
        <div className="flex items-center gap-2">
          <h1 className="text-sm font-medium text-zinc-200">Chat</h1>
          <span className="text-xs text-zinc-500">·</span>
          <span className="text-xs text-zinc-400">
            Searches uploaded notes first
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() =>
              openTraceModal(messages[messages.length - 1] || WELCOME_MESSAGE)
            }
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-zinc-800 hover:bg-zinc-900 text-zinc-300 text-xs transition-colors"
          >
            <GitBranch size={13} />
            <span>Trace</span>
          </button>
          {messages.length > 1 && (
            <button
              onClick={handleClearChat}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 text-xs transition-colors"
              title="Clear conversation"
            >
              <Trash2 size={13} />
              <span>Clear</span>
            </button>
          )}
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
        <div className="max-w-3xl mx-auto flex flex-col">
          {messages.map((msg, idx) => (
            <MessageBubble
              key={idx}
              msg={msg}
              onRetry={handleRetry}
              onInspectTrace={openTraceModal}
              isLast={idx === messages.length - 1}
            />
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-zinc-400 text-sm py-3">
              <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-pulse" />
              <span>Thinking...</span>
            </div>
          )}

          {messages.length === 1 && !loading && (
            <div className="mt-4 flex flex-wrap gap-2">
              {SUGGESTED_PROMPTS.map((item, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(item.prompt)}
                  className="px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-900/60 hover:bg-zinc-800 text-zinc-300 text-xs transition-colors"
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input Area */}
      <footer className="flex-none px-4 sm:px-6 py-4 bg-zinc-950">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-end gap-2 rounded-xl border border-zinc-800 bg-zinc-900/70 p-2 focus-within:border-zinc-600 transition-colors">
            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder="Ask a question..."
              className="flex-1 bg-transparent px-2 py-1.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none resize-none max-h-36 leading-relaxed"
            />
            <button
              onClick={() => handleSend()}
              disabled={loading || !input.trim()}
              className="flex items-center justify-center w-8 h-8 rounded-lg bg-zinc-100 text-zinc-950 hover:bg-white transition-colors disabled:opacity-30 shrink-0"
              title="Send"
            >
              <Send size={15} />
            </button>
          </div>
          <p className="text-[11px] text-zinc-500 mt-2 text-center">
            Press Enter to send · Shift + Enter for new line
          </p>
        </div>
      </footer>

      <ControlFlowInspector
        traceData={selectedTrace}
        isOpen={isTraceOpen}
        onClose={() => setIsTraceOpen(false)}
      />
    </div>
  );
}
