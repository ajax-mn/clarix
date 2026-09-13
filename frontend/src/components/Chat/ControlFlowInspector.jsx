import React from "react";
import {
  X,
  Database,
  Globe,
  FileText,
  Bot,
  User,
  CheckCircle2,
  XCircle,
  Cpu,
  Layers,
  FileCheck,
} from "lucide-react";

export default function ControlFlowInspector({ traceData, isOpen, onClose }) {
  if (!isOpen) return null;

  const flowSteps = traceData?.flow_steps || [];
  const isFromNotes =
    traceData?.is_from_notes === true || traceData?.rag_status === "YES";
  const sourceFiles = traceData?.source_files || [];
  const usedApi = traceData?.used_api;
  const usedLocalDb = traceData?.used_local_db;

  const getSourceIcon = (sourceType) => {
    switch (sourceType) {
      case "rag":
      case "rag_success":
        return <CheckCircle2 size={15} className="text-emerald-400" />;
      case "rag_miss":
        return <XCircle size={15} className="text-rose-400" />;
      case "web_api":
        return <Globe size={15} className="text-amber-400" />;
      case "local_db":
        return <FileText size={15} className="text-cyan-400" />;
      case "user":
        return <User size={15} className="text-zinc-300" />;
      case "llm":
      default:
        return <Bot size={15} className="text-indigo-400" />;
    }
  };

  const getSourceBadge = (sourceType) => {
    switch (sourceType) {
      case "rag":
      case "rag_success":
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-950/80 text-emerald-300 border border-emerald-800/60 flex items-center gap-1 font-semibold">
            <CheckCircle2 size={10} /> Notes RAG: YES
          </span>
        );
      case "rag_miss":
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-rose-950/80 text-rose-300 border border-rose-800/60 flex items-center gap-1 font-semibold">
            <XCircle size={10} /> Notes RAG: NO
          </span>
        );
      case "web_api":
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-amber-950/80 text-amber-300 border border-amber-800/60 flex items-center gap-1">
            <Globe size={10} /> Web Search API
          </span>
        );
      case "local_db":
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-cyan-950/80 text-cyan-300 border border-cyan-800/60 flex items-center gap-1">
            <FileText size={10} /> Local JSON Storage
          </span>
        );
      case "user":
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-zinc-800 text-zinc-300 border border-zinc-700">
            User Prompt
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-indigo-950/80 text-indigo-300 border border-indigo-800/60 flex items-center gap-1">
            <Bot size={10} /> General AI Model
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#121319] border border-zinc-800 rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 px-6 border-b border-zinc-800 flex items-center justify-between bg-[#15161f]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Cpu size={16} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                Prompt Execution Trace
              </h2>
              <p className="text-[11px] text-zinc-400">
                Data source verification & tool routing for this response
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-zinc-200">
          {/* Key Question: Was this taken from notes? */}
          <div
            className={`rounded-2xl p-4.5 border transition-all ${
              isFromNotes
                ? "bg-emerald-950/30 border-emerald-800/80 text-emerald-200"
                : "bg-rose-950/20 border-rose-900/60 text-rose-200"
            }`}
          >
            <div className="flex items-start gap-3">
              {isFromNotes ? (
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
                  <CheckCircle2 size={20} />
                </div>
              ) : (
                <div className="w-9 h-9 rounded-xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400 shrink-0">
                  <XCircle size={20} />
                </div>
              )}

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-mono uppercase tracking-wider text-zinc-400">
                    Source Verification:
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-bold font-mono ${
                      isFromNotes
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                        : "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                    }`}
                  >
                    {isFromNotes ? "YES — TAKEN FROM NOTES" : "NO — NOT FROM NOTES"}
                  </span>
                </div>

                <p className="text-xs leading-relaxed text-zinc-300">
                  {isFromNotes
                    ? "This answer was successfully searched, retrieved, and generated using your uploaded notes from the RAG knowledge vault."
                    : "This answer was NOT taken from your uploaded notes. It was generated using Gemini AI's general academic training / live web search."}
                </p>

                {isFromNotes && sourceFiles.length > 0 && (
                  <div className="mt-3 pt-2.5 border-t border-emerald-800/40 flex flex-wrap items-center gap-2">
                    <span className="text-[11px] text-emerald-400 font-medium flex items-center gap-1 font-mono">
                      <FileCheck size={12} /> Referenced Documents:
                    </span>
                    {sourceFiles.map((file, i) => (
                      <span
                        key={i}
                        className="text-[11px] bg-emerald-900/60 text-emerald-200 px-2 py-0.5 rounded border border-emerald-700/50 font-mono"
                      >
                        {file}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Execution Timeline Steps */}
          <div>
            <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider font-mono mb-3">
              Step-by-Step Execution
            </h3>

            <div className="space-y-3 relative before:absolute before:left-4 before:top-3 before:bottom-3 before:w-0.5 before:bg-zinc-800">
              {flowSteps.map((step, idx) => (
                <div key={idx} className="relative flex items-start gap-3.5 pl-1 group">
                  {/* Step Dot Icon */}
                  <div className="w-6 h-6 rounded-full bg-[#1b1c28] border border-zinc-700 flex items-center justify-center shrink-0 z-10 text-zinc-300 shadow-sm">
                    {getSourceIcon(step.node || step.source_type)}
                  </div>

                  {/* Step Card */}
                  <div className="flex-1 bg-[#161720] border border-zinc-800/90 rounded-xl p-3.5 hover:border-zinc-700 transition-colors">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <p className="text-xs font-semibold text-white">
                        {step.title}
                      </p>
                      {getSourceBadge(step.node || step.source_type)}
                    </div>

                    <p className="text-xs text-zinc-400 leading-relaxed">
                      {step.description}
                    </p>

                    {step.source && (
                      <div className="mt-2 pt-2 border-t border-zinc-800/60 flex items-center gap-1.5 text-[11px] text-zinc-500 font-mono">
                        <span>Source:</span>
                        <span className="text-zinc-300 font-medium">
                          {step.source}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick System Blueprint Guide */}
          <div className="bg-[#15161f] border border-zinc-800 rounded-xl p-4 space-y-2">
            <h4 className="text-xs font-semibold text-zinc-300 flex items-center gap-2">
              <Layers size={14} className="text-indigo-400" />
              How the Decision Works:
            </h4>
            <div className="text-xs text-zinc-400 space-y-1 leading-relaxed">
              <p>
                • <strong>If topic exists in your PDF notes:</strong> ChromaDB vector search returns matching text chunks ➔ <strong>Status: YES (From Notes)</strong>.
              </p>
              <p>
                • <strong>If topic is NOT in your PDF notes:</strong> Vector search finds 0 matches ➔ System falls back to Gemini General Model or Web Search ➔ <strong>Status: NO (Not From Notes)</strong>.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3.5 px-6 border-t border-zinc-800 bg-[#15161f] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg text-xs font-medium transition-colors"
          >
            Close Trace
          </button>
        </div>
      </div>
    </div>
  );
}
