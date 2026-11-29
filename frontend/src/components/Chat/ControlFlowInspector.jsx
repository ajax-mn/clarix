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
        return <CheckCircle2 size={15} className="text-primary" />;
      case "rag_miss":
        return <XCircle size={15} className="text-error" />;
      case "web_api":
        return <Globe size={15} className="text-secondary" />;
      case "local_db":
        return <FileText size={15} className="text-primary-container" />;
      case "user":
        return <User size={15} className="text-on-surface-variant" />;
      case "llm":
      default:
        return <Bot size={15} className="text-primary" />;
    }
  };

  const getSourceBadge = (sourceType) => {
    switch (sourceType) {
      case "rag":
      case "rag_success":
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-primary/20 text-primary border border-primary/40 flex items-center gap-1 font-semibold">
            <CheckCircle2 size={10} /> Notes RAG: YES
          </span>
        );
      case "rag_miss":
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-error-container text-on-error-container border border-error/40 flex items-center gap-1 font-semibold">
            <XCircle size={10} /> Notes RAG: NO
          </span>
        );
      case "web_api":
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-secondary-container/20 text-secondary border border-secondary/40 flex items-center gap-1">
            <Globe size={10} /> Web Search API
          </span>
        );
      case "local_db":
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-surface-container-high text-on-surface border border-outline-variant/60 flex items-center gap-1">
            <FileText size={10} /> Local JSON Storage
          </span>
        );
      case "user":
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-surface-container-high text-on-surface-variant border border-outline-variant/50">
            User Prompt
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-surface-container-high text-primary border border-primary/30 flex items-center gap-1">
            <Bot size={10} /> General AI Model
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-surface-container border border-surface-container-high rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 px-6 border-b border-surface-container-high flex items-center justify-between bg-surface-container-low">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary/15 border border-primary/30 flex items-center justify-center text-primary">
              <Cpu size={16} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-on-surface flex items-center gap-2 font-display">
                Prompt Execution Trace
              </h2>
              <p className="text-[11px] text-on-surface-variant">
                Data source verification & tool routing for this response
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high rounded-lg transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-on-surface">
          {/* Key Question: Was this taken from notes? */}
          <div
            className={`rounded-2xl p-4.5 border transition-all ${
              isFromNotes
                ? "bg-primary/10 border-primary/40 text-on-surface"
                : "bg-error/10 border-error/40 text-on-surface"
            }`}
          >
            <div className="flex items-start gap-3">
              {isFromNotes ? (
                <div className="w-9 h-9 rounded-xl bg-primary/20 border border-primary/40 flex items-center justify-center text-primary shrink-0">
                  <CheckCircle2 size={20} />
                </div>
              ) : (
                <div className="w-9 h-9 rounded-xl bg-error/20 border border-error/40 flex items-center justify-center text-error shrink-0">
                  <XCircle size={20} />
                </div>
              )}

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-mono uppercase tracking-wider text-on-surface-variant">
                    Source Verification:
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-bold font-mono ${
                      isFromNotes
                        ? "bg-primary/20 text-primary border border-primary/40"
                        : "bg-error-container text-on-error-container border border-error/40"
                    }`}
                  >
                    {isFromNotes ? "YES — TAKEN FROM NOTES" : "NO — NOT FROM NOTES"}
                  </span>
                </div>

                <p className="text-xs leading-relaxed text-on-surface/90">
                  {isFromNotes
                    ? "This answer was successfully searched, retrieved, and generated using your uploaded notes from the RAG knowledge vault."
                    : "This answer was NOT taken from your uploaded notes. It was generated using Gemini AI's general academic training / live web search."}
                </p>

                {isFromNotes && sourceFiles.length > 0 && (
                  <div className="mt-3 pt-2.5 border-t border-primary/20 flex flex-wrap items-center gap-2">
                    <span className="text-[11px] text-primary font-medium flex items-center gap-1 font-mono">
                      <FileCheck size={12} /> Referenced Documents:
                    </span>
                    {sourceFiles.map((file, i) => (
                      <span
                        key={i}
                        className="text-[11px] bg-surface-container-high text-on-surface px-2 py-0.5 rounded border border-outline-variant/60 font-mono"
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
            <h3 className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider font-mono mb-3">
              Step-by-Step Execution
            </h3>

            <div className="space-y-3 relative before:absolute before:left-4 before:top-3 before:bottom-3 before:w-0.5 before:bg-surface-container-high">
              {flowSteps.map((step, idx) => (
                <div key={idx} className="relative flex items-start gap-3.5 pl-1 group">
                  {/* Step Dot Icon */}
                  <div className="w-6 h-6 rounded-full bg-surface-container-high border border-outline-variant/60 flex items-center justify-center shrink-0 z-10 text-on-surface shadow-sm">
                    {getSourceIcon(step.node || step.source_type)}
                  </div>

                  {/* Step Card */}
                  <div className="flex-1 bg-surface-container-low border border-surface-container-high rounded-xl p-3.5 hover:border-outline-variant transition-colors">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <p className="text-xs font-semibold text-on-surface">
                        {step.title}
                      </p>
                      {getSourceBadge(step.node || step.source_type)}
                    </div>

                    <p className="text-xs text-on-surface-variant leading-relaxed">
                      {step.description}
                    </p>

                    {step.source && (
                      <div className="mt-2 pt-2 border-t border-surface-container-high/60 flex items-center gap-1.5 text-[11px] text-on-surface-variant font-mono">
                        <span>Source:</span>
                        <span className="text-on-surface font-medium">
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
          <div className="bg-surface-container-low border border-surface-container-high rounded-xl p-4 space-y-2">
            <h4 className="text-xs font-semibold text-on-surface flex items-center gap-2">
              <Layers size={14} className="text-primary" />
              How the Decision Works:
            </h4>
            <div className="text-xs text-on-surface-variant space-y-1 leading-relaxed">
              <p>
                • <strong className="text-on-surface">If topic exists in your PDF notes:</strong> ChromaDB vector search returns matching text chunks ➔ <strong className="text-primary">Status: YES (From Notes)</strong>.
              </p>
              <p>
                • <strong className="text-on-surface">If topic is NOT in your PDF notes:</strong> Vector search finds 0 matches ➔ System falls back to Gemini General Model or Web Search ➔ <strong className="text-error">Status: NO (Not From Notes)</strong>.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3.5 px-6 border-t border-surface-container-high bg-surface-container-low flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-surface-container-high hover:bg-surface-bright text-on-surface rounded-lg text-xs font-medium transition-colors"
          >
            Close Trace
          </button>
        </div>
      </div>
    </div>
  );
}
