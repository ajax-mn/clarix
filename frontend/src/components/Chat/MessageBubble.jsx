import React, { useState } from "react";
import StructuredMarkdown from "./StructuredMarkdown";
import { Sparkles, Copy, Check, RotateCcw, Cpu, Database, Globe } from "lucide-react";

export default function MessageBubble({ msg, onRetry, onInspectTrace, isLast }) {
  const isUser = msg.role === "user";
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(msg.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isUser) {
    return (
      <div className="flex justify-end mb-5 animate-fade-in">
        <div className="bg-indigo-600 text-white px-4 py-3 rounded-2xl rounded-tr-sm max-w-xl text-sm leading-relaxed shadow-sm">
          {msg.content}
        </div>
      </div>
    );
  }

  const hasTrace = msg.flow_steps && msg.flow_steps.length > 0;

  return (
    <div className="flex justify-start mb-6 animate-fade-in group">
      <div className="flex items-start gap-3 w-full max-w-3xl">
        {/* Assistant Avatar */}
        <div className="w-7 h-7 rounded-lg bg-zinc-800 border border-zinc-700/60 flex items-center justify-center shrink-0 text-indigo-400 mt-1">
          <Sparkles size={14} />
        </div>

        {/* Message Body */}
        <div className="flex-1 min-w-0">
          <div className="bg-[#15161c] border border-zinc-800/80 rounded-2xl rounded-tl-sm p-4 text-zinc-200 text-sm leading-relaxed shadow-sm">
            <StructuredMarkdown content={msg.content} />
          </div>

          {/* Clean Action & Flow Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 mt-1.5 px-1 text-zinc-500 text-xs">
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 hover:text-zinc-300 py-1 transition-colors"
                title="Copy answer"
              >
                {copied ? (
                  <>
                    <Check size={12} className="text-emerald-400" />
                    <span className="text-emerald-400">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={12} />
                    <span>Copy</span>
                  </>
                )}
              </button>

              {isLast && onRetry && (
                <button
                  onClick={onRetry}
                  className="flex items-center gap-1 hover:text-zinc-300 py-1 transition-colors ml-2"
                  title="Try again"
                >
                  <RotateCcw size={12} />
                  <span>Retry</span>
                </button>
              )}
            </div>

            {/* Trace / Control Flow Inspector Button */}
            {hasTrace && (
              <button
                onClick={() => onInspectTrace && onInspectTrace(msg)}
                className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono transition-colors border ${
                  msg.is_from_notes || msg.rag_status === "YES"
                    ? "bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-300 border-emerald-800/60"
                    : "bg-zinc-800/80 hover:bg-zinc-750 text-zinc-400 border-zinc-700/60"
                }`}
                title="Click to see full control flow and notes source verification"
              >
                <Cpu size={11} className={msg.is_from_notes ? "text-emerald-400" : "text-zinc-400"} />
                <span className="font-semibold">
                  {msg.is_from_notes || msg.rag_status === "YES"
                    ? "From Notes: YES"
                    : "From Notes: NO"}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
