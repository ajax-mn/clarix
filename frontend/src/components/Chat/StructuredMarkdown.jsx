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
    <div className="my-4 rounded-xl overflow-hidden border border-surface-container-high bg-surface-container-lowest shadow-lg">
      {/* Code Block Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-surface-container border-b border-surface-container-high text-xs text-on-surface-variant font-mono">
        <div className="flex items-center gap-2">
          <Code2 size={14} className="text-primary" />
          <span className="uppercase tracking-wider font-semibold text-on-surface">
            {language || "code"}
          </span>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest bg-surface-container-high/80 border border-outline-variant/50 transition-all text-xs font-sans"
          title="Copy code"
        >
          {copied ? (
            <>
              <Check size={12} className="text-primary" />
              <span className="text-primary font-medium">Copied!</span>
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
      <div className="p-4 overflow-x-auto text-sm font-mono leading-relaxed text-on-surface selection:bg-primary-container/30">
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
        while (header.length < maxCols) header.push("");
        processedLines.push("| " + header.join(" | ") + " |");
        processedLines.push("| " + Array(maxCols).fill("---").join(" | ") + " |");

        for (let i = 1; i < tableBuffer.length; i++) {
          const row = tableBuffer[i];
          while (row.length < maxCols) row.push("");
          processedLines.push("| " + row.join(" | ") + " |");
        }
      } else {
        tableBuffer.forEach((r) => processedLines.push(r.join("\t")));
      }
      tableBuffer = [];
    }
  };

  for (const line of lines) {
    if (line.includes("\t")) {
      const parts = line.split("\t").map((p) => p.trim());
      if (parts.filter(Boolean).length >= 2) {
        tableBuffer.push(parts);
        continue;
      }
    }
    flushTableBuffer();
    processedLines.push(line);
  }
  flushTableBuffer();

  return processedLines.join("\n");
}

export default function StructuredMarkdown({ content }) {
  const cleanContent = sanitizeContent(content);

  return (
    <div className="clarix-prose leading-relaxed">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          // Headers
          h1: ({ children }) => (
            <h1 className="text-xl font-bold text-on-surface mt-6 mb-3 pb-1 border-b border-surface-container-high font-display flex items-center gap-2">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-lg font-semibold text-on-surface mt-5 mb-2.5 font-display flex items-center gap-2">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-base font-semibold text-on-surface mt-4 mb-2 font-display">
              {children}
            </h3>
          ),

          // Paragraphs & Lists
          p: ({ children }) => (
            <p className="my-2.5 leading-relaxed text-on-surface/90 text-[14.5px]">
              {children}
            </p>
          ),
          ul: ({ children }) => (
            <ul className="space-y-1.5 my-3 pl-5 list-disc marker:text-primary text-on-surface/90 text-[14.5px]">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="space-y-1.5 my-3 pl-5 list-decimal marker:text-primary marker:font-semibold text-on-surface/90 text-[14.5px]">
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
                className="px-1.5 py-0.5 mx-0.5 rounded bg-surface-container-high text-primary font-mono text-[13px] border border-outline-variant/50"
                {...props}
              >
                {children}
              </code>
            );
          },

          // Blockquotes (Callouts)
          blockquote: ({ children }) => (
            <div className="my-4 rounded-xl border-l-4 border-primary bg-primary/10 p-4 text-on-surface border border-surface-container-high shadow-sm">
              <div className="text-[14px] leading-relaxed italic text-on-surface">
                {children}
              </div>
            </div>
          ),

          // Tables
          table: ({ children }) => (
            <div className="my-4 overflow-x-auto rounded-xl border border-surface-container-high bg-surface-container-lowest shadow-md">
              <table className="w-full text-left text-sm text-on-surface border-collapse">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-surface-container text-xs uppercase font-semibold text-on-surface-variant border-b border-surface-container-high">
              {children}
            </thead>
          ),
          tbody: ({ children }) => (
            <tbody className="divide-y divide-surface-container-high/60 font-normal">
              {children}
            </tbody>
          ),
          tr: ({ children }) => (
            <tr className="hover:bg-surface-container/50 transition-colors">
              {children}
            </tr>
          ),
          th: ({ children }) => (
            <th className="px-4 py-3 font-medium tracking-wider text-on-surface">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-4 py-2.5 text-on-surface/90 align-top">
              {children}
            </td>
          ),

          // Strong & Emphasis
          strong: ({ children }) => (
            <strong className="font-semibold text-on-surface">
              {children}
            </strong>
          ),
          hr: () => <hr className="my-6 border-surface-container-high" />,
        }}
      >
        {cleanContent}
      </ReactMarkdown>
    </div>
  );
}
