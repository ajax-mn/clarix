import { useState, useEffect } from "react";
import { getProfile, saveProfile } from "../api/client";
import {
  Save,
  Plus,
  Trash2,
  CheckCircle2,
} from "lucide-react";

const INPUT =
  "w-full bg-[#181922] text-zinc-100 text-xs rounded-xl px-3.5 py-2.5 border border-zinc-800 outline-none focus:border-indigo-500 transition-colors placeholder-zinc-500";
const LABEL = "text-xs text-zinc-400 mb-1.5 block font-medium";

export default function ProfilePage() {
  const [form, setForm] = useState({
    name: "",
    branch: "",
    year: 1,
    cgpa: 0,
    college: "",
    subjects: [],
    upcoming_exams: [],
    deadlines: [],
  });
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [subjectInput, setSubjectInput] = useState("");

  useEffect(() => {
    getProfile().then((r) => {
      if (r?.data && Object.keys(r.data).length > 0) {
        setForm({
          ...form,
          ...r.data,
          subjects: r.data.subjects || [],
          upcoming_exams: r.data.upcoming_exams || [],
          deadlines: Array.isArray(r.data.deadlines)
            ? r.data.deadlines
            : typeof r.data.deadlines === "object"
            ? Object.entries(r.data.deadlines).flatMap(([subj, items]) =>
                Array.isArray(items)
                  ? items.map((it) => ({
                      subject: subj,
                      task: it.task,
                      date: it.date,
                    }))
                  : []
              )
            : [],
        });
      }
    });
  }, []);

  const update = (key, val) =>
    setForm((prev) => ({ ...prev, [key]: val }));

  const addSubject = () => {
    if (!subjectInput.trim()) return;
    if (form.subjects.includes(subjectInput.trim())) return;
    update("subjects", [...form.subjects, subjectInput.trim()]);
    setSubjectInput("");
  };

  const removeSubject = (i) =>
    update(
      "subjects",
      form.subjects.filter((_, idx) => idx !== i)
    );

  const addExam = () =>
    update("upcoming_exams", [
      ...form.upcoming_exams,
      { subject: "", date: "" },
    ]);

  const updateExam = (i, key, val) => {
    const updated = [...form.upcoming_exams];
    updated[i] = { ...updated[i], [key]: val };
    update("upcoming_exams", updated);
  };

  const removeExam = (i) =>
    update(
      "upcoming_exams",
      form.upcoming_exams.filter((_, idx) => idx !== i)
    );

  const addDeadline = () =>
    update("deadlines", [
      ...form.deadlines,
      { subject: "", task: "", date: "" },
    ]);

  const updateDeadline = (i, key, val) => {
    const updated = [...form.deadlines];
    updated[i] = { ...updated[i], [key]: val };
    update("deadlines", updated);
  };

  const removeDeadline = (i) =>
    update(
      "deadlines",
      form.deadlines.filter((_, idx) => idx !== i)
    );

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveProfile(form);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      console.error("Save error:", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 md:p-8 overflow-y-auto h-screen bg-[#0c0d10] text-zinc-100">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
          <div>
            <h1 className="text-2xl font-bold text-white">Student Profile</h1>
            <p className="text-xs text-zinc-400 mt-1">
              Your details help the AI personalize study plans and recommendations.
            </p>
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-colors disabled:opacity-50"
          >
            {saved ? (
              <>
                <CheckCircle2 size={14} />
                <span>Saved!</span>
              </>
            ) : (
              <>
                <Save size={14} />
                <span>{saving ? "Saving..." : "Save Profile"}</span>
              </>
            )}
          </button>
        </div>

        {/* Basic Information */}
        <div className="bg-[#14151c] rounded-2xl p-5 border border-zinc-800 space-y-4">
          <h2 className="text-sm font-semibold text-white">
            Basic Information
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={LABEL}>Full Name</label>
              <input
                type="text"
                placeholder="e.g. Alex Johnson"
                className={INPUT}
                value={form.name || ""}
                onChange={(e) => update("name", e.target.value)}
              />
            </div>

            <div>
              <label className={LABEL}>Current CGPA</label>
              <input
                type="number"
                step="0.01"
                placeholder="e.g. 8.5"
                className={INPUT}
                value={form.cgpa || ""}
                onChange={(e) => update("cgpa", e.target.value)}
              />
            </div>

            <div>
              <label className={LABEL}>Branch / Major</label>
              <input
                type="text"
                placeholder="e.g. Computer Science"
                className={INPUT}
                value={form.branch || ""}
                onChange={(e) => update("branch", e.target.value)}
              />
            </div>

            <div>
              <label className={LABEL}>Year of Study</label>
              <select
                className={INPUT}
                value={form.year || 1}
                onChange={(e) => update("year", parseInt(e.target.value) || 1)}
              >
                <option value={1}>1st Year</option>
                <option value={2}>2nd Year</option>
                <option value={3}>3rd Year</option>
                <option value={4}>4th Year</option>
              </select>
            </div>
          </div>
        </div>

        {/* Subjects */}
        <div className="bg-[#14151c] rounded-2xl p-5 border border-zinc-800 space-y-4">
          <h2 className="text-sm font-semibold text-white">Current Subjects</h2>

          <div className="flex gap-2">
            <input
              className={INPUT}
              placeholder="Type subject (e.g. Operating Systems)..."
              value={subjectInput}
              onChange={(e) => setSubjectInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addSubject()}
            />
            <button
              onClick={addSubject}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shrink-0"
            >
              Add
            </button>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {form.subjects.map((s, i) => (
              <span
                key={i}
                className="flex items-center gap-2 text-xs bg-zinc-800 text-zinc-200 px-3 py-1.5 rounded-lg border border-zinc-700"
              >
                <span>{s}</span>
                <button
                  onClick={() => removeSubject(i)}
                  className="text-zinc-500 hover:text-rose-400"
                >
                  <Trash2 size={12} />
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Upcoming Exams */}
        <div className="bg-[#14151c] rounded-2xl p-5 border border-zinc-800 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Upcoming Exams</h2>
            <button
              onClick={addExam}
              className="flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 font-medium"
            >
              <Plus size={14} /> Add Exam
            </button>
          </div>

          <div className="space-y-2">
            {form.upcoming_exams.map((exam, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  className={INPUT}
                  placeholder="Subject (e.g. OS)"
                  value={exam.subject || ""}
                  onChange={(e) => updateExam(i, "subject", e.target.value)}
                />
                <input
                  type="date"
                  className={`${INPUT} w-44 shrink-0`}
                  value={exam.date || ""}
                  onChange={(e) => updateExam(i, "date", e.target.value)}
                />
                <button
                  onClick={() => removeExam(i)}
                  className="p-2 text-zinc-500 hover:text-rose-400"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Deadlines */}
        <div className="bg-[#14151c] rounded-2xl p-5 border border-zinc-800 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">
              Assignment Deadlines
            </h2>
            <button
              onClick={addDeadline}
              className="flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 font-medium"
            >
              <Plus size={14} /> Add Deadline
            </button>
          </div>

          <div className="space-y-2">
            {form.deadlines.map((dl, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  className={`${INPUT} w-1/3`}
                  placeholder="Subject (e.g. DBMS)"
                  value={dl.subject || ""}
                  onChange={(e) => updateDeadline(i, "subject", e.target.value)}
                />
                <input
                  className={`${INPUT} flex-1`}
                  placeholder="Task (e.g. Lab Record)"
                  value={dl.task || ""}
                  onChange={(e) => updateDeadline(i, "task", e.target.value)}
                />
                <input
                  type="date"
                  className={`${INPUT} w-40 shrink-0`}
                  value={dl.date || ""}
                  onChange={(e) => updateDeadline(i, "date", e.target.value)}
                />
                <button
                  onClick={() => removeDeadline(i)}
                  className="p-2 text-zinc-500 hover:text-rose-400"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}