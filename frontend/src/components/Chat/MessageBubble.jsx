import React, { useState } from "react";
import StructuredMarkdown from "./StructuredMarkdown";
import { Check, Copy, RotateCcw, GitBranch } from "lucide-react";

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
      <div className="flex justify-end w-full mb-5 animate-fade-in">
        <div className="max-w-xl px-4 py-2.5 rounded-2xl bg-zinc-800 text-zinc-100 text-sm leading-relaxed">
          {msg.content}
        </div>
      </div>
    );
  }

  const hasTrace = msg.flow_steps && msg.flow_steps.length > 0;
  const fromNotes = msg.is_from_notes || msg.rag_status === "YES";
  const showNotFromNotes = msg.rag_status === "NO" || (hasTrace && !fromNotes);

  return (
    <div className="flex flex-col gap-2 w-full mb-6 animate-fade-in">
      {/* Subtle Source Label */}
      {(fromNotes || showNotFromNotes) && (
        <div className="flex items-center gap-2 text-xs">
          {fromNotes ? (
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-teal-950/70 text-teal-300 border border-teal-800/60 font-medium">
              From Notes
              {msg.source_files?.length
                ? ` · ${msg.source_files.join(", ")}`
                : ""}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-zinc-900 text-zinc-400 border border-zinc-800">
              General AI · Not in uploaded notes
            </span>
          )}
        </div>
      )}

      {/* Message Content */}
      <div className="clarix-prose text-zinc-200">
        <StructuredMarkdown content={msg.content} />
      </div>

      {/* Action Row */}
      <div className="flex items-center gap-3 pt-1 text-zinc-500 text-xs">
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 hover:text-zinc-300 transition-colors"
        >
          {copied ? (
            <>
              <Check size={12} className="text-teal-400" />
              <span className="text-teal-400">Copied</span>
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
            className="flex items-center gap-1 hover:text-zinc-300 transition-colors"
          >
            <RotateCcw size={12} />
            <span>Retry</span>
          </button>
        )}

        {hasTrace && (
          <button
            onClick={() => onInspectTrace && onInspectTrace(msg)}
            className="flex items-center gap-1 hover:text-zinc-300 transition-colors ml-auto"
          >
            <GitBranch size={12} />
            <span>{fromNotes ? "Trace (Notes)" : "Trace (AI)"}</span>
          </button>
        )}
      </div>
    </div>
  );
}
