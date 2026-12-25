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
    <div className="my-3 rounded-lg overflow-hidden border border-zinc-800 bg-zinc-950">
      <div className="flex items-center justify-between px-3.5 py-2 bg-zinc-900 border-b border-zinc-800 text-xs text-zinc-400 font-mono">
        <div className="flex items-center gap-2">
          <Code2 size={13} />
          <span>{language || "code"}</span>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 text-zinc-400 hover:text-zinc-200 transition-colors text-xs font-sans"
          title="Copy code"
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
      </div>
      <div className="p-3.5 overflow-x-auto text-sm font-mono leading-relaxed text-zinc-200">
        <pre className="!bg-transparent !p-0 !m-0 !border-none">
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
    if (
      trimmed.startsWith("[{") &&
      (trimmed.includes("'text':") || trimmed.includes('"text":'))
    ) {
      try {
        const matches = [
          ...trimmed.matchAll(
            /['"]text['"]:\s*(['"])((?:\\\1|(?!\1).)*)\1/gs
          ),
        ];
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
          h1: ({ children }) => (
            <h1 className="text-lg font-semibold text-zinc-100 mt-5 mb-2.5 pb-1 border-b border-zinc-800">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-base font-semibold text-zinc-100 mt-4 mb-2">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-sm font-semibold text-zinc-100 mt-3 mb-1.5">
              {children}
            </h3>
          ),
          p: ({ children }) => (
            <p className="my-2 leading-relaxed text-zinc-200 text-sm">
              {children}
            </p>
          ),
          ul: ({ children }) => (
            <ul className="space-y-1 my-2.5 pl-5 list-disc text-zinc-200 text-sm">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="space-y-1 my-2.5 pl-5 list-decimal text-zinc-200 text-sm">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="leading-relaxed">{children}</li>,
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
                className="px-1.5 py-0.5 rounded bg-zinc-900 text-zinc-200 font-mono text-xs border border-zinc-800"
                {...props}
              >
                {children}
              </code>
            );
          },
          blockquote: ({ children }) => (
            <blockquote className="my-3 border-l-2 border-zinc-600 bg-zinc-900/60 px-4 py-2.5 text-zinc-300 text-sm rounded-r-lg">
              {children}
            </blockquote>
          ),
          table: ({ children }) => (
            <div className="my-3 overflow-x-auto rounded-lg border border-zinc-800">
              <table className="w-full text-left text-sm text-zinc-300 border-collapse">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-zinc-900 text-xs uppercase text-zinc-400 border-b border-zinc-800">
              {children}
            </thead>
          ),
          tbody: ({ children }) => (
            <tbody className="divide-y divide-zinc-800/80">{children}</tbody>
          ),
          tr: ({ children }) => (
            <tr className="hover:bg-zinc-900/40 transition-colors">
              {children}
            </tr>
          ),
          th: ({ children }) => (
            <th className="px-3.5 py-2.5 font-medium text-zinc-200">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-3.5 py-2 text-zinc-300 align-top">{children}</td>
          ),
          strong: ({ children }) => (
            <strong className="font-semibold text-zinc-100">{children}</strong>
          ),
          hr: () => <hr className="my-5 border-zinc-800" />,
        }}
      >
        {cleanContent}
      </ReactMarkdown>
    </div>
  );
}
