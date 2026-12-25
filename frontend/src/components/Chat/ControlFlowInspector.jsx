import React from "react";
import {
  X,
  Globe,
  FileText,
  Bot,
  User,
  CheckCircle2,
  XCircle,
  GitBranch,
} from "lucide-react";

export default function ControlFlowInspector({ traceData, isOpen, onClose }) {
  if (!isOpen) return null;

  const flowSteps = traceData?.flow_steps || [];
  const isFromNotes =
    traceData?.is_from_notes === true || traceData?.rag_status === "YES";
  const sourceFiles = traceData?.source_files || [];

  const getSourceIcon = (sourceType) => {
    switch (sourceType) {
      case "rag":
      case "rag_success":
        return <CheckCircle2 size={14} className="text-teal-400" />;
      case "rag_miss":
        return <XCircle size={14} className="text-zinc-400" />;
      case "web_api":
        return <Globe size={14} className="text-zinc-300" />;
      case "local_db":
        return <FileText size={14} className="text-zinc-300" />;
      case "user":
        return <User size={14} className="text-zinc-400" />;
      default:
        return <Bot size={14} className="text-zinc-300" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl w-full max-w-xl max-h-[80vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/50">
          <div className="flex items-center gap-2">
            <GitBranch size={16} className="text-zinc-400" />
            <h2 className="text-sm font-semibold text-zinc-100">
              Execution Trace
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-zinc-400 hover:text-zinc-200 rounded-md hover:bg-zinc-800 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-3.5">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-xs font-medium text-zinc-400">
                Source Verification
              </span>
              <span
                className={`text-xs font-medium px-2 py-0.5 rounded ${
                  isFromNotes
                    ? "bg-teal-950/70 text-teal-300 border border-teal-800/60"
                    : "bg-zinc-800 text-zinc-300"
                }`}
              >
                {isFromNotes ? "From Uploaded Notes" : "General AI / Web"}
              </span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              {isFromNotes
                ? "Retrieved matching excerpts from your uploaded documents."
                : "No matching notes found; answered using general model knowledge or web search."}
            </p>
            {isFromNotes && sourceFiles.length > 0 && (
              <div className="mt-2.5 pt-2.5 border-t border-zinc-800 flex flex-wrap gap-1.5">
                {sourceFiles.map((file, i) => (
                  <span
                    key={i}
                    className="text-xs bg-zinc-900 text-zinc-300 px-2 py-0.5 rounded border border-zinc-800 font-mono"
                  >
                    {file}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-medium text-zinc-400">Steps</h3>
            {flowSteps.map((step, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 p-3 rounded-lg border border-zinc-800/80 bg-zinc-900/30"
              >
                <div className="mt-0.5 shrink-0">
                  {getSourceIcon(step.node || step.source_type)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-zinc-200">
                    {step.title}
                  </p>
                  <p className="text-xs text-zinc-400 mt-0.5 leading-relaxed">
                    {step.description}
                  </p>
                  {step.source && (
                    <p className="text-[11px] text-zinc-500 mt-1 font-mono">
                      {step.source}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-zinc-800 bg-zinc-900/30 flex justify-end">
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-md text-xs font-medium transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
