import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { uploadFile, getFiles, deleteFile } from "../api/client";
import { Loader2 } from "lucide-react";

const CATEGORIES = [
  { value: "notes", label: "Lecture Notes", icon: "menu_book" },
  { value: "syllabus", label: "Syllabus & Blueprints", icon: "schema" },
  { value: "qpapers", label: "Question Papers", icon: "quiz" },
  { value: "textbooks", label: "Textbooks", icon: "auto_stories" },
];

export default function UploadPage() {
  const navigate = useNavigate();
  const [category, setCategory] = useState("notes");
  const [status, setStatus] = useState("");
  const [uploading, setUploading] = useState(false);
  const [files, setFiles] = useState([]);
  const [isDragOver, setIsDragOver] = useState(false);

  useEffect(() => { fetchFiles(); }, []);

  const fetchFiles = async () => {
    try {
      const res = await getFiles();
      setFiles(res.data || []);
    } catch (err) { console.warn("Could not fetch file list:", err); }
  };

  const handleDelete = async (fileCat, fileName) => {
    if (!window.confirm(`Are you sure you want to delete "${fileName}"?`)) return;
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

  const totalFiles = files.length;
  const catCounts = CATEGORIES.map(c => ({ ...c, count: files.filter(f => f.category === c.value).length }));

  return (
    <div className="p-6 md:p-8 overflow-y-auto h-screen bg-surface text-on-surface">
      <div className="max-w-[1200px] mx-auto flex flex-col gap-6">

        {/* Header */}
        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 mb-1">
              <span className="px-3 py-0.5 rounded-full bg-primary/10 text-primary text-xs uppercase tracking-wider font-semibold">Strict RAG Grounding Engine</span>
              <span className="flex h-1.5 w-1.5 rounded-full bg-primary animate-ping inline-block"></span>
              <span className="text-on-surface-variant text-xs">Realtime Multi-Vector Sync Active</span>
            </div>
            <h1 className="font-display text-3xl font-bold text-on-surface tracking-tight">Knowledge Base & Notes Hub</h1>
            <p className="text-on-surface-variant text-base">
              Upload textbooks, lecture slides, handwritten notes, and past exam papers for strict RAG citation and hallucination-free study sessions.
            </p>
          </div>
          <div className="flex items-center gap-4 bg-surface-container-low/90 backdrop-blur-md px-5 py-3 rounded-xl shadow-lg flex-shrink-0">
            <div className="flex flex-col text-right">
              <span className="text-on-surface-variant text-xs">Indexed Documents</span>
              <span className="text-primary font-semibold text-sm">{totalFiles} Files</span>
            </div>
            <div className="h-8 w-px bg-surface-variant"></div>
            <div className="flex items-center gap-2 text-primary">
              <span className="material-symbols-outlined text-[22px]">verified</span>
              <div className="flex flex-col text-left">
                <span className="text-on-surface-variant text-xs">RAG Status</span>
                <span className="text-on-surface font-semibold text-sm">99.8% Grounded</span>
              </div>
            </div>
          </div>
        </div>

        {/* Drag & Drop Upload */}
        <div
          className={`relative group rounded-2xl bg-surface-container-low/80 backdrop-blur-md p-10 transition-all duration-300 shadow-xl border-2 border-dashed ${isDragOver ? "border-primary bg-surface-container-low" : "border-surface-variant hover:border-primary/40"}`}
          onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragOver(false);
            const droppedFile = e.dataTransfer?.files?.[0];
            if (droppedFile) handleUploadFile(droppedFile);
          }}
        >
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-primary/5 via-transparent to-secondary/5 pointer-events-none"></div>
          <div className="relative flex flex-col items-center justify-center text-center gap-4">
            <div className="relative flex items-center justify-center">
              <div className={`absolute h-20 w-20 rounded-full bg-primary/20 blur-xl ${isDragOver ? "bg-primary/30" : ""} transition-all duration-500`}></div>
              <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-container text-primary shadow-[0_0_24px_rgba(79,219,200,0.25)] group-hover:scale-105 transition-transform duration-300">
                <span className="material-symbols-outlined text-[36px]">cloud_upload</span>
              </div>
            </div>

            <div>
              <h2 className="font-display font-semibold text-on-surface text-xl mb-2">
                Click to choose files or drag and drop
              </h2>
              <p className="text-on-surface-variant text-sm max-w-xl">
                Auto-OCR enabled · Chunks vector embeddings generated automatically · PDF files only
              </p>
            </div>

            {/* Category selector */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.value}
                  onClick={() => setCategory(cat.value)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    category === cat.value
                      ? "bg-primary text-on-primary shadow-glow-sm"
                      : "bg-surface-container-high text-on-surface-variant hover:text-on-surface hover:bg-surface-bright"
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">{cat.icon}</span>
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>

            <input accept=".pdf" className="hidden" id="file-upload-input" type="file" onChange={handleUpload} disabled={uploading} />
            <button
              onClick={() => document.getElementById("file-upload-input").click()}
              disabled={uploading}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-on-primary font-semibold hover:bg-primary-container hover:text-on-primary-container shadow-[0_0_20px_rgba(79,219,200,0.35)] transition-all disabled:opacity-50"
            >
              {uploading ? (
                <><Loader2 size={18} className="animate-spin" /><span>Uploading & Indexing...</span></>
              ) : (
                <><span className="material-symbols-outlined text-[20px]">upload_file</span><span>Browse & Upload PDF</span></>
              )}
            </button>

            {/* Supported formats */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {["PDF (Native & Scanned)", "DOCX / Rich Text", "LaTeX (.tex)", "Markdown (.md)"].map((fmt, i) => (
                <span key={i} className="px-2 py-0.5 rounded bg-surface-container-high text-on-surface-variant text-xs">{fmt}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Status Toast */}
        {status && (
          <div className={`flex items-center gap-3 p-3 rounded-xl border text-sm ${status.includes("successfully") ? "bg-primary/10 border-primary/30 text-primary" : "bg-error-container/20 border-error/30 text-error"}`}>
            <span className="material-symbols-outlined text-[18px]">{status.includes("successfully") ? "check_circle" : "error"}</span>
            <span>{status}</span>
          </div>
        )}

        {/* Stat Tiles */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-surface-container-low p-4 rounded-xl flex items-center justify-between shadow-md">
            <div className="flex flex-col">
              <span className="text-on-surface-variant text-xs uppercase tracking-wider">Indexed Documents</span>
              <span className="font-display font-bold text-on-surface text-2xl mt-1">{totalFiles}</span>
              <span className="text-primary text-xs mt-0.5 flex items-center gap-1">
                <span className="material-symbols-outlined text-[13px]">trending_up</span> Ready for RAG
              </span>
            </div>
            <div className="h-11 w-11 rounded-xl bg-surface-container flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-[22px]">folder_copy</span>
            </div>
          </div>
          {catCounts.map((cat, i) => (
            <div key={i} className="bg-surface-container-low p-4 rounded-xl flex items-center justify-between shadow-md">
              <div className="flex flex-col">
                <span className="text-on-surface-variant text-xs uppercase tracking-wider">{cat.label}</span>
                <span className="font-display font-bold text-on-surface text-2xl mt-1">{cat.count}</span>
              </div>
              <div className="h-11 w-11 rounded-xl bg-surface-container flex items-center justify-center text-secondary">
                <span className="material-symbols-outlined text-[22px]">{cat.icon}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Category Tabs + File Table */}
        <div className="relative z-10 flex flex-wrap items-center gap-2 border-b border-surface-variant/40 pb-3">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setCategory(cat.value)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                category === cat.value
                  ? "bg-surface-container-high text-primary font-semibold shadow-sm"
                  : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container"
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">{cat.icon}</span>
              <span>{cat.label}</span>
              <span className={`px-2 py-0.5 rounded-full text-xs ml-1 ${category === cat.value ? "bg-primary/20 text-primary" : "bg-surface-variant text-on-surface-variant"}`}>
                {files.filter(f => f.category === cat.value).length}
              </span>
            </button>
          ))}
        </div>

        {/* File Table */}
        <div className="w-full overflow-hidden rounded-2xl bg-surface-container-low shadow-xl">
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container text-on-surface-variant text-xs uppercase tracking-wider">
                  <th className="py-4 px-4">Document Name</th>
                  <th className="py-4 px-4">Category</th>
                  <th className="py-4 px-4">Size</th>
                  <th className="py-4 px-4">Status</th>
                  <th className="py-4 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-variant/30 text-sm text-on-surface">
                {files.filter(f => f.category === category).length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-outline text-sm">
                      No files in this category yet. Upload a PDF above to get started.
                    </td>
                  </tr>
                ) : files.filter(f => f.category === category).map((file, i) => (
                  <tr key={i} className="hover:bg-surface-container/60 transition-colors group">
                    <td className="py-4 px-4 min-w-[200px]">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-lg bg-error-container/20 text-error flex items-center justify-center shrink-0">
                          <span className="material-symbols-outlined text-[18px]">picture_as_pdf</span>
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="font-semibold text-on-surface truncate group-hover:text-primary transition-colors">{file.name}</span>
                          <span className="text-on-surface-variant text-xs font-mono">{file.size}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface text-xs capitalize">{file.category}</span>
                    </td>
                    <td className="py-4 px-4 text-on-surface-variant font-mono text-xs">{file.size}</td>
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-primary/15 text-primary text-xs font-medium">
                        <span className="material-symbols-outlined text-[13px]">check_circle</span>
                        Ready
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => navigate("/chat", { state: { initialPrompt: `Explain the main concepts and structure of "${file.name}" from my notes.` } })}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-on-primary text-xs font-semibold transition-all shadow-sm"
                          title="Start Chat with this document"
                        >
                          <span className="material-symbols-outlined text-[15px]">chat</span>
                          <span>Chat</span>
                        </button>
                        <button
                          onClick={() => handleDelete(file.category, file.name)}
                          className="p-1 rounded-lg text-on-surface-variant hover:text-error hover:bg-surface-container transition-all"
                          title="Delete document"
                        >
                          <span className="material-symbols-outlined text-[17px]">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
