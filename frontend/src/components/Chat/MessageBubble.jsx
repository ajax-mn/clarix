import React, { useState } from "react";
import StructuredMarkdown from "./StructuredMarkdown";
import { Check, RotateCcw } from "lucide-react";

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
      <div className="flex items-start justify-end gap-3 max-w-4xl ml-auto w-full mb-5 animate-fade-in">
        <div className="flex flex-col items-end gap-1 max-w-2xl">
          <div className="p-4 rounded-2xl rounded-tr-sm bg-surface-container-high text-on-surface shadow-md text-sm leading-relaxed">
            {msg.content}
          </div>
        </div>
      </div>
    );
  }

  const hasTrace = msg.flow_steps && msg.flow_steps.length > 0;
  const fromNotes = msg.is_from_notes || msg.rag_status === "YES";

  return (
    <div className="flex items-start gap-3 max-w-4xl mr-auto w-full mb-6 animate-fade-in group">
      <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary-container to-secondary flex items-center justify-center text-on-primary flex-shrink-0 shadow-lg mt-1">
        <span className="material-symbols-outlined text-[20px]">psychology</span>
      </div>

      <div className="flex flex-col gap-2 w-full">
        {/* Main bubble */}
        <div className="p-5 rounded-2xl rounded-tl-sm bg-surface-container text-on-surface shadow-lg relative overflow-hidden">
          {/* Left accent bar */}
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-primary via-secondary to-primary-container"></div>

          {/* Source Citation Banner */}
          {fromNotes ? (
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-3 bg-surface-container-low/60 -mx-5 -mt-5 px-5 pt-4 border-b border-primary/20">
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
                <span className="material-symbols-outlined text-[14px]">verified</span>
                Taken From Your Uploaded Notes
              </span>
              <span className="text-xs text-secondary bg-surface-container px-2 py-0.5 rounded font-mono">
                {msg.source_files?.length ? msg.source_files.join(", ") : "RAG Grounded"}
              </span>
            </div>
          ) : (msg.rag_status === "NO" || (hasTrace && !fromNotes)) ? (
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-3 bg-surface-container-low/60 -mx-5 -mt-5 px-5 pt-4 border-b border-outline-variant/30">
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-high text-on-surface-variant text-xs font-medium">
                <span className="material-symbols-outlined text-[14px] text-secondary">public</span>
                General AI Knowledge (Topic not in uploaded notes)
              </span>
              <span className="text-xs text-on-surface-variant bg-surface-container px-2 py-0.5 rounded font-mono">
                Notes RAG: 0 matches
              </span>
            </div>
          ) : null}

          <div className="clarix-prose">
            <StructuredMarkdown content={msg.content} />
          </div>
        </div>

        {/* Action bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-outline text-xs">
          <div className="flex items-center gap-2">
            <button onClick={handleCopy} className="flex items-center gap-1 hover:text-on-surface py-1 transition-colors">
              {copied ? (
                <><Check size={12} className="text-primary" /><span className="text-primary">Copied</span></>
              ) : (
                <><span className="material-symbols-outlined text-[14px]">content_copy</span><span>Copy</span></>
              )}
            </button>
            {isLast && onRetry && (
              <button onClick={onRetry} className="flex items-center gap-1 hover:text-on-surface py-1 transition-colors ml-2">
                <RotateCcw size={12} />
                <span>Retry</span>
              </button>
            )}
          </div>

          {hasTrace && (
            <button
              onClick={() => onInspectTrace && onInspectTrace(msg)}
              className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium transition-colors border ${
                fromNotes
                  ? "bg-primary/10 hover:bg-primary/20 text-primary border-primary/30"
                  : "bg-surface-container hover:bg-surface-container-high text-on-surface-variant border-outline-variant/40"
              }`}
            >
              <span className="material-symbols-outlined text-[13px]">account_tree</span>
              <span>{fromNotes ? "From Notes: YES" : "From Notes: NO"}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
