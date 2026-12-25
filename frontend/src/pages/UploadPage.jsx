import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { uploadFile, getFiles, deleteFile } from "../api/client";
import {
  Upload,
  FileText,
  Trash2,
  MessageSquare,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

const CATEGORIES = [
  { value: "notes", label: "Lecture Notes" },
  { value: "syllabus", label: "Syllabus" },
  { value: "qpapers", label: "Question Papers" },
  { value: "textbooks", label: "Textbooks" },
];

export default function UploadPage() {
  const navigate = useNavigate();
  const [category, setCategory] = useState("notes");
  const [status, setStatus] = useState("");
  const [uploading, setUploading] = useState(false);
  const [files, setFiles] = useState([]);
  const [isDragOver, setIsDragOver] = useState(false);

  useEffect(() => {
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
    try {
      const res = await getFiles();
      setFiles(res.data || []);
    } catch (err) {
      console.warn("Could not fetch file list:", err);
    }
  };

  const handleDelete = async (fileCat, fileName) => {
    if (!window.confirm(`Delete "${fileName}"?`)) return;
    try {
      await deleteFile(fileCat, fileName);
      setStatus(`"${fileName}" deleted successfully.`);
      await fetchFiles();
    } catch {
      setStatus("Failed to delete file.");
    }
  };

  const handleUploadFile = async (file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setStatus("Please upload PDF files only.");
      return;
    }
    setUploading(true);
    setStatus("");
    try {
      await uploadFile(file, category);
      setStatus(`"${file.name}" uploaded and indexed successfully.`);
      await fetchFiles();
    } catch {
      setStatus("Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    await handleUploadFile(file);
    e.target.value = "";
  };

  const filteredFiles = files.filter((f) => f.category === category);

  return (
    <div className="p-6 md:p-8 overflow-y-auto h-screen bg-zinc-950 text-zinc-100">
      <div className="max-w-5xl mx-auto flex flex-col gap-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-zinc-800 pb-5">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
              Notes & Documents
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              Upload PDFs to search and reference them in Chat.
            </p>
          </div>
          <span className="text-xs text-zinc-400">
            {files.length} {files.length === 1 ? "file" : "files"} indexed
          </span>
        </div>

        {/* Upload Dropzone */}
        <div
          className={`rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
            isDragOver
              ? "border-teal-500 bg-zinc-900"
              : "border-zinc-800 bg-zinc-900/40 hover:border-zinc-700"
          }`}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragOver(false);
            const droppedFile = e.dataTransfer?.files?.[0];
            if (droppedFile) handleUploadFile(droppedFile);
          }}
        >
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-zinc-800 flex items-center justify-center text-zinc-300">
              <Upload size={18} />
            </div>
            <div>
              <p className="text-sm font-medium text-zinc-200">
                Drag and drop a PDF here, or browse
              </p>
              <p className="text-xs text-zinc-500 mt-1">
                PDF files only · Selected category:{" "}
                <span className="text-zinc-300">
                  {CATEGORIES.find((c) => c.value === category)?.label}
                </span>
              </p>
            </div>

            <input
              accept=".pdf"
              className="hidden"
              id="file-upload-input"
              type="file"
              onChange={handleUpload}
              disabled={uploading}
            />
            <button
              onClick={() =>
                document.getElementById("file-upload-input").click()
              }
              disabled={uploading}
              className="mt-1 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 text-sm font-medium transition-colors disabled:opacity-50"
            >
              {uploading ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Uploading & Indexing...</span>
                </>
              ) : (
                <span>Choose PDF</span>
              )}
            </button>
          </div>
        </div>

        {/* Status Message */}
        {status && (
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-lg border text-sm ${
              status.includes("successfully")
                ? "bg-teal-950/40 border-teal-800/60 text-teal-300"
                : "bg-red-950/40 border-red-900/60 text-red-300"
            }`}
          >
            {status.includes("successfully") ? (
              <CheckCircle2 size={16} />
            ) : (
              <AlertCircle size={16} />
            )}
            <span>{status}</span>
          </div>
        )}

        {/* Category Tabs */}
        <div className="flex flex-wrap items-center gap-1 border-b border-zinc-800 pb-3">
          {CATEGORIES.map((cat) => {
            const count = files.filter((f) => f.category === cat.value).length;
            const active = category === cat.value;
            return (
              <button
                key={cat.value}
                onClick={() => setCategory(cat.value)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                  active
                    ? "bg-zinc-800 text-zinc-100 font-medium"
                    : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900"
                }`}
              >
                <span>{cat.label}</span>
                <span className="text-xs text-zinc-500">{count}</span>
              </button>
            );
          })}
        </div>

        {/* File Table */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-800 bg-zinc-900/60 text-xs font-medium text-zinc-400">
                  <th className="py-3 px-4">File Name</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Size</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/70 text-sm">
                {filteredFiles.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-10 text-center text-zinc-500 text-sm"
                    >
                      No files in this category yet.
                    </td>
                  </tr>
                ) : (
                  filteredFiles.map((file, i) => (
                    <tr
                      key={i}
                      className="hover:bg-zinc-900/50 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FileText
                            size={16}
                            className="text-zinc-400 shrink-0"
                          />
                          <span className="text-zinc-200 truncate">
                            {file.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-zinc-400 capitalize text-xs">
                        {file.category}
                      </td>
                      <td className="py-3 px-4 text-zinc-400 font-mono text-xs">
                        {file.size}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() =>
                              navigate("/chat", {
                                state: {
                                  initialPrompt: `Explain the main concepts and structure of "${file.name}" from my notes.`,
                                },
                              })
                            }
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-zinc-800 hover:bg-zinc-800 text-zinc-200 text-xs transition-colors"
                          >
                            <MessageSquare size={12} />
                            <span>Chat</span>
                          </button>
                          <button
                            onClick={() =>
                              handleDelete(file.category, file.name)
                            }
                            className="p-1.5 rounded-md text-zinc-500 hover:text-red-400 hover:bg-zinc-800 transition-colors"
                            title="Delete file"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
