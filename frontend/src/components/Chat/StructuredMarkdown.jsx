import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { Check, Copy, Code2 } from "lucide-react";

function CodeBlock({ language, value }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-4 rounded-xl overflow-hidden border border-zinc-800 bg-[#121318] shadow-lg">
      {/* Code Block Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#181922] border-b border-zinc-800/80 text-xs text-zinc-400 font-mono">
        <div className="flex items-center gap-2">
          <Code2 size={14} className="text-indigo-400" />
          <span className="uppercase tracking-wider font-semibold text-zinc-300">
            {language || "code"}
          </span>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-zinc-750 bg-zinc-800/60 border border-zinc-700/50 transition-all text-xs font-sans"
          title="Copy code"
        >
          {copied ? (
            <>
              <Check size={12} className="text-emerald-400" />
              <span className="text-emerald-400 font-medium">Copied!</span>
            </>
          ) : (
            <>
              <Copy size={12} />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Code Content */}
      <div className="p-4 overflow-x-auto text-sm font-mono leading-relaxed text-zinc-200 selection:bg-indigo-900 selection:text-white">
        <pre className="!bg-transparent !p-0 !m-0">
          <code>{value}</code>
        </pre>
      </div>
    </div>
  );
}

function sanitizeContent(raw) {
  if (!raw) return "";
  let text = "";

  if (typeof raw === "string") {
    text = raw;
    const trimmed = text.trim();
    // Check if it's a stringified python list of dicts like `[{'type': 'text', 'text': ...}]`
    if (trimmed.startsWith("[{") && (trimmed.includes("'text':") || trimmed.includes('"text":'))) {
      try {
        const matches = [...trimmed.matchAll(/['"]text['"]:\s*(['"])((?:\\\1|(?!\1).)*)\1/gs)];
        if (matches.length > 0) {
          text = matches
            .map((m) =>
              m[2]
                .replace(/\\n/g, "\n")
                .replace(/\\'/g, "'")
                .replace(/\\"/g, '"')
            )
            .join("\n\n");
        }
      } catch (e) {
        // fallback
      }
    }
  } else if (Array.isArray(raw)) {
    text = raw
      .map((item) => (typeof item === "string" ? item : item?.text || ""))
      .join("\n\n");
  } else if (typeof raw === "object" && raw?.text) {
    text = String(raw.text);
  } else {
    text = String(raw);
  }

  // 1. Auto-convert tab-separated tables into clean Markdown tables
  const lines = text.split("\n");
  const processedLines = [];
  let tableBuffer = [];

  const flushTableBuffer = () => {
    if (tableBuffer.length > 0) {
      const maxCols = Math.max(...tableBuffer.map((r) => r.length));
      if (maxCols >= 2) {
        const header = tableBuffer[0];
        while (header.length < maxCols) header.push("-");
        processedLines.push("| " + header.join(" | ") + " |");
        processedLines.push("| " + Array(maxCols).fill("---").join(" | ") + " |");
        for (let r = 1; r < tableBuffer.length; r++) {
          const row = tableBuffer[r];
          while (row.length < maxCols) row.push("-");
          processedLines.push("| " + row.join(" | ") + " |");
        }
      } else {
        tableBuffer.forEach((r) => processedLines.push(r.join(" ")));
      }
      tableBuffer = [];
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.includes("\t") && !line.trim().startsWith("|")) {
      const cells = line.split("\t").map((c) => c.trim()).filter((c) => c.length > 0);
      if (cells.length >= 2) {
        tableBuffer.push(cells);
        continue;
      }
    }
    flushTableBuffer();
    processedLines.push(line);
  }
  flushTableBuffer();
  text = processedLines.join("\n");

  // 2. Ensure Key Takeaway / Exam Tip callouts are converted to blockquotes
  text = text.replace(/^(\s*)(💡\s*\*\*?[^:\n]+[:\*]+\s*)/gm, "$1> $2");

  return text;
}

export default function StructuredMarkdown({ content }) {
  const cleanContent = sanitizeContent(content);

  return (
    <div className="claude-prose leading-relaxed">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          // Headers
          h1: ({ children }) => (
            <h1 className="text-xl font-bold text-zinc-100 mt-6 mb-3 pb-1 border-b border-zinc-800/70 font-display flex items-center gap-2">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-lg font-semibold text-zinc-100 mt-5 mb-2.5 font-display flex items-center gap-2">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-base font-semibold text-zinc-200 mt-4 mb-2 font-display">
              {children}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="text-sm font-semibold text-zinc-300 mt-3 mb-1 font-display">
              {children}
            </h4>
          ),

          // Paragraphs & Lists
          p: ({ children }) => (
            <p className="mb-3 text-zinc-300 leading-relaxed last:mb-0 text-[14.5px]">
              {children}
            </p>
          ),
          ul: ({ children }) => (
            <ul className="space-y-1.5 my-3 pl-5 list-disc marker:text-indigo-400 text-zinc-300 text-[14.5px]">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="space-y-1.5 my-3 pl-5 list-decimal marker:text-indigo-400 marker:font-semibold text-zinc-300 text-[14.5px]">
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className="leading-relaxed pl-1">{children}</li>
          ),

          // Code
          code: ({ inline, className, children, ...props }) => {
            const match = /language-(\w+)/.exec(className || "");
            const codeString = String(children).replace(/\n$/, "");
            if (!inline && (match || codeString.includes("\n"))) {
              return (
                <CodeBlock
                  language={match ? match[1] : ""}
                  value={codeString}
                />
              );
            }
            return (
              <code
                className="px-1.5 py-0.5 mx-0.5 rounded bg-zinc-800 text-indigo-300 font-mono text-[13px] border border-zinc-700/50"
                {...props}
              >
                {children}
              </code>
            );
          },

          // Blockquotes (Callouts)
          blockquote: ({ children }) => (
            <div className="my-4 rounded-xl border-l-4 border-indigo-500 bg-indigo-950/20 p-4 text-zinc-200 border border-zinc-800/80 shadow-sm">
              <div className="text-[14px] leading-relaxed italic text-zinc-200">
                {children}
              </div>
            </div>
          ),

          // Tables
          table: ({ children }) => (
            <div className="my-4 overflow-x-auto rounded-xl border border-zinc-800 bg-[#13141b] shadow-md">
              <table className="w-full text-left text-sm text-zinc-300 border-collapse">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-[#1b1c26] text-xs uppercase font-semibold text-zinc-200 border-b border-zinc-800">
              {children}
            </thead>
          ),
          tbody: ({ children }) => (
            <tbody className="divide-y divide-zinc-800/60 font-normal">
              {children}
            </tbody>
          ),
          tr: ({ children }) => (
            <tr className="hover:bg-zinc-800/40 transition-colors">
              {children}
            </tr>
          ),
          th: ({ children }) => (
            <th className="px-4 py-3 font-medium tracking-wider text-zinc-200">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-4 py-2.5 text-zinc-300 align-top">
              {children}
            </td>
          ),

          // Strong & Emphasis
          strong: ({ children }) => (
            <strong className="font-semibold text-zinc-100">
              {children}
            </strong>
          ),
          hr: () => <hr className="my-6 border-zinc-800" />,
        }}
      >
        {cleanContent}
      </ReactMarkdown>
    </div>
  );
}
