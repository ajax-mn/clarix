import { useState, useEffect } from "react";
import { getProfile, saveProfile } from "../api/client";
import { Plus, Trash2, X, Check, Loader2 } from "lucide-react";

const INPUT_CLASS =
  "w-full bg-zinc-900 text-zinc-100 text-sm rounded-lg px-3 py-2 border border-zinc-800 outline-none focus:border-zinc-600 transition-colors placeholder:text-zinc-500";
const LABEL_CLASS = "text-xs text-zinc-400 mb-1.5 block font-medium";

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
        setForm((prev) => ({
          ...prev,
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
        }));
      }
    });
  }, []);

  const update = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  const addSubject = () => {
    if (!subjectInput.trim() || form.subjects.includes(subjectInput.trim()))
      return;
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
    const u = [...form.upcoming_exams];
    u[i] = { ...u[i], [key]: val };
    update("upcoming_exams", u);
  };
  const removeExam = (i) =>
    update(
      "upcoming_exams",
      form.upcoming_exams.filter((_, idx) => idx !== i)
    );

  const addDeadline = () =>
    update("deadlines", [...form.deadlines, { subject: "", task: "", date: "" }]);
  const updateDeadline = (i, key, val) => {
    const u = [...form.deadlines];
    u[i] = { ...u[i], [key]: val };
    update("deadlines", u);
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
    <div className="p-6 md:p-8 overflow-y-auto h-screen bg-zinc-950 text-zinc-100">
      <div className="max-w-4xl mx-auto flex flex-col gap-6 pb-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-5">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
              Student Profile
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              Manage your academic details, subjects, exams, and deadlines.
            </p>
          </div>
          <button
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-sm font-medium transition-colors disabled:opacity-50 self-start sm:self-auto"
          >
            {saving ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                <span>Saving...</span>
              </>
            ) : saved ? (
              <>
                <Check size={15} />
                <span>Saved</span>
              </>
            ) : (
              <span>Save Changes</span>
            )}
          </button>
        </div>

        {/* Basic Information */}
        <section className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5 flex flex-col gap-4">
          <h2 className="text-sm font-semibold text-zinc-200">
            Basic Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={LABEL_CLASS}>Full Name</label>
              <input
                type="text"
                placeholder="e.g. Alex Johnson"
                className={INPUT_CLASS}
                value={form.name || ""}
                onChange={(e) => update("name", e.target.value)}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>CGPA</label>
              <input
                type="number"
                step="0.01"
                placeholder="e.g. 8.5"
                className={INPUT_CLASS}
                value={form.cgpa || ""}
                onChange={(e) => update("cgpa", e.target.value)}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>College / University</label>
              <input
                type="text"
                placeholder="e.g. MIT"
                className={INPUT_CLASS}
                value={form.college || ""}
                onChange={(e) => update("college", e.target.value)}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Branch / Major</label>
              <input
                type="text"
                placeholder="e.g. Computer Science"
                className={INPUT_CLASS}
                value={form.branch || ""}
                onChange={(e) => update("branch", e.target.value)}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Year</label>
              <select
                className={INPUT_CLASS}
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
        </section>

        {/* Subjects */}
        <section className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-zinc-200">Subjects</h2>
            <span className="text-xs text-zinc-500">
              {form.subjects.length} enrolled
            </span>
          </div>

          {form.subjects.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {form.subjects.map((s, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-zinc-800 text-zinc-200 text-xs"
                >
                  <span>{s}</span>
                  <button
                    onClick={() => removeSubject(i)}
                    className="text-zinc-400 hover:text-zinc-100"
                  >
                    <X size={13} />
                  </button>
                </span>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2">
            <input
              className={INPUT_CLASS}
              placeholder="Add a subject..."
              value={subjectInput}
              onChange={(e) => setSubjectInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addSubject()}
            />
            <button
              onClick={addSubject}
              className="px-3.5 py-2 rounded-lg border border-zinc-700 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-sm font-medium shrink-0 inline-flex items-center gap-1.5 transition-colors"
            >
              <Plus size={15} />
              <span>Add</span>
            </button>
          </div>
        </section>

        {/* Upcoming Exams */}
        <section className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-zinc-200">
              Upcoming Exams
            </h2>
            <button
              onClick={addExam}
              className="inline-flex items-center gap-1 text-xs text-teal-400 hover:text-teal-300 font-medium"
            >
              <Plus size={14} />
              <span>Add Exam</span>
            </button>
          </div>

          <div className="flex flex-col gap-2.5">
            {form.upcoming_exams.length === 0 ? (
              <p className="text-xs text-zinc-500 py-2">
                No exams scheduled.
              </p>
            ) : (
              form.upcoming_exams.map((exam, i) => (
                <div
                  key={i}
                  className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
                >
                  <input
                    className={INPUT_CLASS}
                    placeholder="Subject (e.g. Operating Systems)"
                    value={exam.subject || ""}
                    onChange={(e) => updateExam(i, "subject", e.target.value)}
                  />
                  <input
                    type="date"
                    className={`${INPUT_CLASS} sm:w-44 shrink-0`}
                    value={exam.date || ""}
                    onChange={(e) => updateExam(i, "date", e.target.value)}
                  />
                  <button
                    onClick={() => removeExam(i)}
                    className="p-2 text-zinc-500 hover:text-red-400 transition-colors self-end sm:self-auto"
                    title="Remove exam"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Deadlines */}
        <section className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-zinc-200">
              Assignment Deadlines
            </h2>
            <button
              onClick={addDeadline}
              className="inline-flex items-center gap-1 text-xs text-teal-400 hover:text-teal-300 font-medium"
            >
              <Plus size={14} />
              <span>Add Deadline</span>
            </button>
          </div>

          <div className="flex flex-col gap-2.5">
            {form.deadlines.length === 0 ? (
              <p className="text-xs text-zinc-500 py-2">
                No deadlines tracked.
              </p>
            ) : (
              form.deadlines.map((dl, i) => (
                <div
                  key={i}
                  className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
                >
                  <input
                    className={`${INPUT_CLASS} sm:w-40 shrink-0`}
                    placeholder="Subject"
                    value={dl.subject || ""}
                    onChange={(e) => updateDeadline(i, "subject", e.target.value)}
                  />
                  <input
                    className={INPUT_CLASS}
                    placeholder="Task (e.g. Lab Record)"
                    value={dl.task || ""}
                    onChange={(e) => updateDeadline(i, "task", e.target.value)}
                  />
                  <input
                    type="date"
                    className={`${INPUT_CLASS} sm:w-40 shrink-0`}
                    value={dl.date || ""}
                    onChange={(e) => updateDeadline(i, "date", e.target.value)}
                  />
                  <button
                    onClick={() => removeDeadline(i)}
                    className="p-2 text-zinc-500 hover:text-red-400 transition-colors self-end sm:self-auto"
                    title="Remove deadline"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
