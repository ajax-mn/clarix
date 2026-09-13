import { useState, useEffect } from "react";
import { uploadFile, getFiles } from "../api/client";
import {
  Upload,
  FileText,
  CheckCircle2,
  Loader2,
  AlertCircle,
  FolderOpen,
} from "lucide-react";

const CATEGORIES = [
  { value: "notes", label: "Lecture Notes" },
  { value: "syllabus", label: "Syllabus" },
  { value: "qpapers", label: "Question Papers" },
  { value: "textbooks", label: "Textbooks" },
];

export default function UploadPage() {
  const [category, setCategory] = useState("notes");
  const [status, setStatus] = useState("");
  const [uploading, setUploading] = useState(false);
  const [files, setFiles] = useState([]);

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

  const handleUpload = async (e) => {
    const file = e.target.files[0];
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
      e.target.value = "";
    }
  };

  return (
    <div className="p-6 md:p-8 overflow-y-auto h-screen bg-[#0c0d10] text-zinc-100">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="pb-4 border-b border-zinc-800">
          <h1 className="text-2xl font-bold text-white">Upload Notes</h1>
          <p className="text-xs text-zinc-400 mt-1">
            Upload your lecture notes, syllabus, and question papers for the AI to study from.
          </p>
        </div>

        {/* Category Picker Tabs */}
        <div>
          <label className="text-xs text-zinc-400 font-medium block mb-2">
            Select Category
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setCategory(cat.value)}
                className={`py-2.5 px-3 rounded-xl text-xs font-medium border transition-colors ${
                  category === cat.value
                    ? "bg-indigo-600 text-white border-indigo-500"
                    : "bg-[#14151c] text-zinc-400 border-zinc-800 hover:text-zinc-200"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Upload Drag & Drop Area */}
        <label className="flex flex-col items-center justify-center w-full h-44 border-2 border-dashed border-zinc-700 bg-[#14151c] hover:bg-[#181924] rounded-2xl cursor-pointer transition-colors p-6 text-center">
          {uploading ? (
            <div className="flex flex-col items-center gap-2">
              <Loader2 size={24} className="text-indigo-400 animate-spin" />
              <p className="text-xs text-zinc-300">
                Uploading and indexing document...
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <Upload size={24} className="text-zinc-400 mb-2" />
              <p className="text-xs font-semibold text-zinc-200">
                Click to choose PDF or drag and drop
              </p>
              <p className="text-[11px] text-zinc-500 mt-1">
                Uploading to:{" "}
                <span className="text-indigo-400 font-medium">
                  {CATEGORIES.find((c) => c.value === category)?.label}
                </span>
              </p>
            </div>
          )}
          <input
            type="file"
            accept=".pdf"
            className="hidden"
            onChange={handleUpload}
            disabled={uploading}
          />
        </label>

        {/* Status Toast */}
        {status && (
          <div className="flex items-center gap-2 text-xs p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-200">
            {status.includes("successfully") ? (
              <CheckCircle2 size={15} className="text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle size={15} className="text-rose-400 shrink-0" />
            )}
            <span>{status}</span>
          </div>
        )}

        {/* Uploaded Documents List */}
        <div className="bg-[#14151c] border border-zinc-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <FolderOpen size={16} className="text-indigo-400" />
              Uploaded Documents ({files.length})
            </h2>
          </div>

          {files.length === 0 ? (
            <p className="text-xs text-zinc-500 text-center py-6">
              No files uploaded yet. Upload a PDF above to get started.
            </p>
          ) : (
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {files.map((file, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-3 rounded-xl bg-[#191a24] border border-zinc-800 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <FileText size={16} className="text-indigo-400 shrink-0" />
                    <div>
                      <p className="font-medium text-zinc-200">{file.name}</p>
                      <p className="text-[11px] text-zinc-500 capitalize">
                        {file.category} · {file.size}
                      </p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-950 text-emerald-300 font-medium">
                    Ready
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}