import { useState, useEffect } from "react";
import { getProfile, saveProfile } from "../api/client";
import { Loader2 } from "lucide-react";

const INPUT_CLASS = "w-full bg-surface-container text-on-surface text-sm rounded-lg px-4 py-2.5 border border-surface-container-high outline-none focus:border-primary focus:shadow-[0_0_0_3px_rgba(79,219,200,0.15)] transition-all placeholder:text-outline";
const LABEL_CLASS = "text-xs text-on-surface-variant mb-1.5 block font-medium";

export default function ProfilePage() {
  const [form, setForm] = useState({
    name: "", branch: "", year: 1, cgpa: 0, college: "",
    subjects: [], upcoming_exams: [], deadlines: [],
  });
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [subjectInput, setSubjectInput] = useState("");

  useEffect(() => {
    getProfile().then((r) => {
      if (r?.data && Object.keys(r.data).length > 0) {
        setForm({
          ...form, ...r.data,
          subjects: r.data.subjects || [],
          upcoming_exams: r.data.upcoming_exams || [],
          deadlines: Array.isArray(r.data.deadlines)
            ? r.data.deadlines
            : typeof r.data.deadlines === "object"
            ? Object.entries(r.data.deadlines).flatMap(([subj, items]) =>
                Array.isArray(items) ? items.map((it) => ({ subject: subj, task: it.task, date: it.date })) : []
              )
            : [],
        });
      }
    });
  }, []);

  const update = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));
  const addSubject = () => {
    if (!subjectInput.trim() || form.subjects.includes(subjectInput.trim())) return;
    update("subjects", [...form.subjects, subjectInput.trim()]);
    setSubjectInput("");
  };
  const removeSubject = (i) => update("subjects", form.subjects.filter((_, idx) => idx !== i));
  const addExam = () => update("upcoming_exams", [...form.upcoming_exams, { subject: "", date: "" }]);
  const updateExam = (i, key, val) => { const u = [...form.upcoming_exams]; u[i] = { ...u[i], [key]: val }; update("upcoming_exams", u); };
  const removeExam = (i) => update("upcoming_exams", form.upcoming_exams.filter((_, idx) => idx !== i));
  const addDeadline = () => update("deadlines", [...form.deadlines, { subject: "", task: "", date: "" }]);
  const updateDeadline = (i, key, val) => { const u = [...form.deadlines]; u[i] = { ...u[i], [key]: val }; update("deadlines", u); };
  const removeDeadline = (i) => update("deadlines", form.deadlines.filter((_, idx) => idx !== i));

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveProfile(form);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) { console.error("Save error:", err); }
    finally { setSaving(false); }
  };

  return (
    <div className="p-6 md:p-8 overflow-y-auto h-screen bg-surface text-on-surface">
      <div className="max-w-[1200px] mx-auto flex flex-col gap-6">

        {/* Header */}
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-2 border-b border-outline-variant/30">
          <div className="flex flex-col gap-1 max-w-2xl">
            <div className="flex items-center gap-2 text-primary text-xs font-medium">
              <span className="material-symbols-outlined text-[16px]">school</span>
              <span className="tracking-wide uppercase">Curriculum & Intelligence Anchor</span>
            </div>
            <h1 className="font-display text-2xl font-bold text-on-surface tracking-tight">Student Profile & Academic Settings</h1>
            <p className="text-on-surface-variant text-sm leading-relaxed">
              Your academic curriculum and exam timeline train the AI to generate personalized revision plans and answers matching your university grading criteria.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2.5 rounded-lg bg-surface-container text-on-surface text-sm transition-all hover:bg-surface-container-high flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">history</span>
              Reset Draft
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary-container to-secondary-container text-on-primary font-semibold text-sm shadow-[0_0_20px_rgba(79,219,200,0.3)] hover:shadow-[0_0_28px_rgba(79,219,200,0.5)] transition-all flex items-center gap-2 disabled:opacity-50 active:scale-95"
            >
              <span className="material-symbols-outlined text-[18px]">{saved ? "check_circle" : "verified"}</span>
              {saved ? "Saved!" : saving ? "Saving..." : "Save Profile Changes"}
            </button>
          </div>
        </div>

        {/* RAG sync banner */}
        <div className="p-4 rounded-xl bg-surface-container-low/90 backdrop-blur-md flex items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
              <span className="material-symbols-outlined text-[22px]">sync</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-on-surface font-semibold text-sm">Curriculum Sync Active</span>
                <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-primary/15 text-primary">Live RAG</span>
              </div>
              <p className="text-on-surface-variant text-xs">Your profile data is used to personalize AI answers and study plans.</p>
            </div>
          </div>
        </div>

        {/* 2-col grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT COLUMN */}
          <div className="lg:col-span-7 flex flex-col gap-6">

            {/* Basic Info */}
            <div className="bg-surface-container-low rounded-xl p-5 shadow-sm flex flex-col gap-4">
              <div className="flex items-center justify-between pb-3 border-b border-surface-container-high/60">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[20px]">badge</span>
                  <h2 className="font-display font-semibold text-on-surface text-sm">Basic Information & University Details</h2>
                </div>
                <span className="text-on-surface-variant text-xs">Primary Academic Record</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={LABEL_CLASS}>Full Name</label>
                  <div className="flex items-center rounded-lg bg-surface-container border border-surface-container-high focus-within:border-primary focus-within:shadow-[0_0_0_3px_rgba(79,219,200,0.15)] transition-all">
                    <span className="material-symbols-outlined text-outline text-[18px] ml-3">person</span>
                    <input type="text" placeholder="e.g. Alex Johnson" className="bg-transparent w-full text-on-surface text-sm px-3 py-2.5 outline-none" value={form.name || ""} onChange={(e) => update("name", e.target.value)} />
                  </div>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Current CGPA</label>
                  <div className="flex items-center rounded-lg bg-surface-container border border-surface-container-high focus-within:border-primary focus-within:shadow-[0_0_0_3px_rgba(79,219,200,0.15)] transition-all">
                    <span className="material-symbols-outlined text-outline text-[18px] ml-3">grade</span>
                    <input type="number" step="0.01" placeholder="e.g. 8.5" className="bg-transparent w-full text-on-surface text-sm px-3 py-2.5 outline-none" value={form.cgpa || ""} onChange={(e) => update("cgpa", e.target.value)} />
                  </div>
                </div>
                <div className="md:col-span-2">
                  <label className={LABEL_CLASS}>University / College</label>
                  <div className="flex items-center rounded-lg bg-surface-container border border-surface-container-high focus-within:border-primary focus-within:shadow-[0_0_0_3px_rgba(79,219,200,0.15)] transition-all">
                    <span className="material-symbols-outlined text-outline text-[18px] ml-3">account_balance</span>
                    <input type="text" placeholder="e.g. MIT / IIT Delhi" className="bg-transparent w-full text-on-surface text-sm px-3 py-2.5 outline-none" value={form.college || ""} onChange={(e) => update("college", e.target.value)} />
                  </div>
                </div>
                <div className="md:col-span-2">
                  <label className={LABEL_CLASS}>Branch / Major</label>
                  <div className="flex items-center rounded-lg bg-surface-container border border-surface-container-high focus-within:border-primary focus-within:shadow-[0_0_0_3px_rgba(79,219,200,0.15)] transition-all">
                    <span className="material-symbols-outlined text-outline text-[18px] ml-3">terminal</span>
                    <input type="text" placeholder="e.g. Computer Science & Engineering" className="bg-transparent w-full text-on-surface text-sm px-3 py-2.5 outline-none" value={form.branch || ""} onChange={(e) => update("branch", e.target.value)} />
                  </div>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Academic Year</label>
                  <div className="relative flex items-center rounded-lg bg-surface-container border border-surface-container-high focus-within:border-primary transition-all">
                    <span className="material-symbols-outlined text-outline text-[18px] ml-3">calendar_month</span>
                    <select className="bg-transparent w-full text-on-surface text-sm px-3 py-2.5 outline-none appearance-none cursor-pointer" value={form.year || 1} onChange={(e) => update("year", parseInt(e.target.value) || 1)}>
                      <option value={1}>1st Year</option>
                      <option value={2}>2nd Year</option>
                      <option value={3}>3rd Year</option>
                      <option value={4}>4th Year (Senior)</option>
                    </select>
                    <span className="material-symbols-outlined text-outline absolute right-3 pointer-events-none text-[18px]">expand_more</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Enrolled Subjects */}
            <div className="bg-surface-container-low rounded-xl p-5 shadow-sm flex flex-col gap-4">
              <div className="flex items-center justify-between pb-3 border-b border-surface-container-high/60">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[20px]">menu_book</span>
                  <h2 className="font-display font-semibold text-on-surface text-sm">Enrolled Subjects & Syllabi</h2>
                </div>
                <span className="px-2 py-0.5 rounded bg-surface-container-high text-secondary text-xs">{form.subjects.length} Courses</span>
              </div>
              <p className="text-on-surface-variant text-xs">Courses tagged below allow Clarix AI to isolate search vectors and generate targeted problem sets.</p>
              <div className="flex flex-wrap gap-2" id="subject-list">
                {form.subjects.map((s, i) => (
                  <div key={i} className="flex items-center gap-2 px-3 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high transition-all shadow-sm">
                    <span className="h-2 w-2 rounded-full bg-primary inline-block"></span>
                    <span className="text-on-surface font-semibold text-xs">{s}</span>
                    <button onClick={() => removeSubject(i)} className="text-outline hover:text-error transition-colors flex items-center">
                      <span className="material-symbols-outlined text-[14px]">close</span>
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-2 pt-1">
                <div className="flex-1 flex items-center rounded-lg bg-surface-container border border-surface-container-high focus-within:border-primary transition-all">
                  <span className="material-symbols-outlined text-outline text-[18px] ml-3">library_add</span>
                  <input
                    className="bg-transparent w-full text-on-surface placeholder:text-outline text-sm px-3 py-2.5 outline-none"
                    placeholder="Add course code or subject title..."
                    value={subjectInput}
                    onChange={(e) => setSubjectInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addSubject()}
                  />
                </div>
                <button onClick={addSubject} className="px-4 py-2.5 rounded-lg bg-surface-container-high text-primary hover:bg-primary hover:text-on-primary text-sm font-medium transition-all shrink-0 flex items-center gap-1">
                  <span className="material-symbols-outlined text-[18px]">add</span>
                  Add
                </button>
              </div>
            </div>

            {/* Upcoming Exams */}
            <div className="bg-surface-container-low rounded-xl p-5 shadow-sm flex flex-col gap-4">
              <div className="flex items-center justify-between pb-3 border-b border-surface-container-high/60">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[20px]">event_note</span>
                  <h2 className="font-display font-semibold text-on-surface text-sm">Upcoming Exam Schedule</h2>
                </div>
                <button onClick={addExam} className="text-primary hover:text-secondary text-xs flex items-center gap-1 font-semibold transition-colors">
                  <span className="material-symbols-outlined text-[16px]">add_circle</span>
                  Add Exam
                </button>
              </div>
              <div className="flex flex-col gap-3">
                {form.upcoming_exams.length === 0 ? (
                  <p className="text-outline text-xs text-center py-4">No exams scheduled. Click "Add Exam" to get started.</p>
                ) : form.upcoming_exams.map((exam, i) => (
                  <div key={i} className="p-4 rounded-xl bg-surface-container flex flex-col md:flex-row md:items-center gap-3 hover:bg-surface-container-high/70 transition-all">
                    <input
                      className="flex-1 bg-surface-container-high text-on-surface text-sm px-4 py-2.5 rounded-lg border border-surface-container-highest outline-none focus:border-primary transition-all placeholder:text-outline"
                      placeholder="Subject (e.g. Operating Systems)"
                      value={exam.subject || ""}
                      onChange={(e) => updateExam(i, "subject", e.target.value)}
                    />
                    <input
                      type="date"
                      className="bg-surface-container-high text-on-surface text-sm px-4 py-2.5 rounded-lg border border-surface-container-highest outline-none focus:border-primary transition-all w-auto shrink-0"
                      value={exam.date || ""}
                      onChange={(e) => updateExam(i, "date", e.target.value)}
                    />
                    <button onClick={() => removeExam(i)} className="p-2 text-outline hover:text-error transition-colors self-end md:self-auto">
                      <span className="material-symbols-outlined text-[20px]">delete</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Assignment Deadlines */}
            <div className="bg-surface-container-low rounded-xl p-5 shadow-sm flex flex-col gap-4">
              <div className="flex items-center justify-between pb-3 border-b border-surface-container-high/60">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[20px]">assignment_turned_in</span>
                  <h2 className="font-display font-semibold text-on-surface text-sm">Assignment Deadlines</h2>
                </div>
                <button onClick={addDeadline} className="text-primary hover:text-secondary text-xs flex items-center gap-1 font-semibold transition-colors">
                  <span className="material-symbols-outlined text-[16px]">add_circle</span>
                  Add Deadline
                </button>
              </div>
              <div className="flex flex-col gap-3">
                {form.deadlines.length === 0 ? (
                  <p className="text-outline text-xs text-center py-4">No deadlines. Click "Add Deadline" to track assignments.</p>
                ) : form.deadlines.map((dl, i) => (
                  <div key={i} className="flex items-center gap-2 p-3 rounded-xl bg-surface-container">
                    <input
                      className="bg-surface-container-high text-on-surface text-sm px-3 py-2 rounded-lg border border-surface-container-highest outline-none focus:border-primary w-1/4 shrink-0 placeholder:text-outline"
                      placeholder="Subject"
                      value={dl.subject || ""}
                      onChange={(e) => updateDeadline(i, "subject", e.target.value)}
                    />
                    <input
                      className="bg-surface-container-high text-on-surface text-sm px-3 py-2 rounded-lg border border-surface-container-highest outline-none focus:border-primary flex-1 placeholder:text-outline"
                      placeholder="Task (e.g. Lab Record)"
                      value={dl.task || ""}
                      onChange={(e) => updateDeadline(i, "task", e.target.value)}
                    />
                    <input
                      type="date"
                      className="bg-surface-container-high text-on-surface text-sm px-3 py-2 rounded-lg border border-surface-container-highest outline-none focus:border-primary w-36 shrink-0"
                      value={dl.date || ""}
                      onChange={(e) => updateDeadline(i, "date", e.target.value)}
                    />
                    <button onClick={() => removeDeadline(i)} className="p-2 text-outline hover:text-error transition-colors">
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN - Academic overview card */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="bg-surface-container-low rounded-xl p-5 shadow-sm flex flex-col gap-4 relative overflow-hidden">
              <div className="pointer-events-none absolute top-0 right-0 h-40 w-40 bg-gradient-to-bl from-primary/10 via-transparent to-transparent"></div>
              <div className="flex items-center gap-4">
                <div className="relative shrink-0">
                  <div className="h-20 w-20 rounded-full bg-surface-container-high ring-2 ring-primary/40 shadow-lg flex items-center justify-center">
                    <span className="material-symbols-outlined text-primary text-[40px]">person</span>
                  </div>
                  <span className="absolute bottom-0 right-0 h-5 w-5 rounded-full bg-primary flex items-center justify-center text-on-primary ring-2 ring-surface">
                    <span className="material-symbols-outlined text-[12px] font-bold">check</span>
                  </span>
                </div>
                <div className="flex flex-col min-w-0">
                  <h3 className="font-display font-bold text-on-surface text-lg truncate">{form.name || "Student"}</h3>
                  <p className="text-on-surface-variant text-xs uppercase tracking-wider">{form.college || "University Student"}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="px-2 py-0.5 rounded bg-surface-container-high text-secondary text-xs font-mono">Year {form.year || 1}</span>
                    <span className="px-2 py-0.5 rounded bg-primary/10 text-primary text-xs">Active Scholar</span>
                  </div>
                </div>
              </div>
              {/* Academic metrics */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 rounded-xl bg-surface-container flex flex-col gap-1">
                  <div className="flex items-center justify-between text-on-surface-variant">
                    <span className="text-xs">CGPA</span>
                    <span className="material-symbols-outlined text-primary text-[18px]">grade</span>
                  </div>
                  <span className="font-display font-bold text-on-surface text-2xl">{form.cgpa || "—"}</span>
                </div>
                <div className="p-4 rounded-xl bg-surface-container flex flex-col gap-1">
                  <div className="flex items-center justify-between text-on-surface-variant">
                    <span className="text-xs">Subjects</span>
                    <span className="material-symbols-outlined text-secondary text-[18px]">menu_book</span>
                  </div>
                  <span className="font-display font-bold text-on-surface text-2xl">{form.subjects.length}</span>
                </div>
                <div className="p-4 rounded-xl bg-surface-container flex flex-col gap-1">
                  <div className="flex items-center justify-between text-on-surface-variant">
                    <span className="text-xs">Upcoming Exams</span>
                    <span className="material-symbols-outlined text-primary text-[18px]">event</span>
                  </div>
                  <span className="font-display font-bold text-on-surface text-2xl">{form.upcoming_exams.length}</span>
                </div>
                <div className="p-4 rounded-xl bg-surface-container flex flex-col gap-1">
                  <div className="flex items-center justify-between text-on-surface-variant">
                    <span className="text-xs">Deadlines</span>
                    <span className="material-symbols-outlined text-error text-[18px]">assignment_late</span>
                  </div>
                  <span className="font-display font-bold text-on-surface text-2xl">{form.deadlines.length}</span>
                </div>
              </div>
            </div>

            {/* AI Config card */}
            <div className="bg-surface-container-low rounded-xl p-5 shadow-sm flex flex-col gap-4 border border-primary/20">
              <div className="flex items-center justify-between pb-3 border-b border-surface-container-high/60">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[20px]">tune</span>
                  <h2 className="font-display font-semibold text-on-surface text-sm">AI Study Assistant Config</h2>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-primary-container text-on-primary-container">Cognitive Engine</span>
              </div>
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between py-2 border-b border-surface-container-high/40">
                  <div>
                    <p className="text-on-surface font-semibold text-sm">Strict Syllabus Anchor</p>
                    <p className="text-on-surface-variant text-xs">Prohibits hallucinations outside course reader</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input defaultChecked type="checkbox" className="sr-only peer" />
                    <div className="w-11 h-6 bg-surface-container-high peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-on-surface font-semibold text-sm">Daily Revision Reminder</p>
                    <p className="text-on-surface-variant text-xs">Sends smart 15-min flash-quizzes at 7:00 PM</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input defaultChecked type="checkbox" className="sr-only peer" />
                    <div className="w-11 h-6 bg-surface-container-high peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
                <div className="p-3 rounded-lg bg-surface-container-high/40 flex items-center justify-between text-on-surface-variant">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="material-symbols-outlined text-primary text-[16px]">memory</span>
                    <span>Memory Context Weight</span>
                  </div>
                  <span className="font-mono text-secondary font-semibold text-xs">32k Tokens / Topic</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
