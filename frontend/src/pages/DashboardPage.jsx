import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getDashboard } from "../api/client";

const ACTION_CARDS = [
  {
    icon: "calendar_month",
    color: "text-primary",
    title: "Build Exam Study Timetable",
    desc: "Personalized day-by-day revision schedule mapped to your syllabus units.",
    cta: "Generate Schedule",
    ctaColor: "text-primary",
    prompt: "Create a 5-day study plan for my upcoming exam based on my syllabus",
  },
  {
    icon: "quiz",
    color: "text-secondary",
    title: "Practice University Questions",
    desc: "Synthesize 2-mark & 10-mark questions from past exam papers.",
    cta: "Start Mock Drill",
    ctaColor: "text-secondary",
    prompt: "Generate 5 university exam-style questions on the most important topic in my notes",
  },
  {
    icon: "lightbulb",
    color: "text-primary-fixed",
    title: "Clarify a Tough Concept",
    desc: "Breakdowns with diagrams, analogies, and step-by-step algorithms.",
    cta: "Ask Concept",
    ctaColor: "text-primary",
    prompt: "Explain the hardest concept from my uploaded notes with a clear example",
  },
  {
    icon: "bolt",
    color: "text-tertiary",
    title: "Flashcard Recall Drill",
    desc: "5-minute high-yield active recall focusing on formulas and edge cases.",
    cta: "Launch Cards",
    ctaColor: "text-tertiary",
    prompt: "Create 10 flashcard questions from my uploaded notes for quick revision",
  },
];

export default function DashboardPage() {
  const navigate = useNavigate();
  const [data, setData] = useState({
    profile: {},
    upcoming_exams: [],
    deadlines: {},
    file_counts: { notes: 0, syllabus: 0, qpapers: 0, textbooks: 0 },
  });

  useEffect(() => {
    getDashboard()
      .then((r) => { if (r?.data) setData(r.data); })
      .catch((err) => console.warn("Dashboard fetch error:", err));
  }, []);

  const profile = data?.profile || {};
  const upcoming_exams = data?.upcoming_exams || [];
  const deadlines = data?.deadlines || {};
  const file_counts = data?.file_counts || { notes: 0, syllabus: 0, qpapers: 0, textbooks: 0 };
  const name = profile?.name ? profile.name.split(" ")[0] : "Student";
  const totalFiles = Object.values(file_counts).reduce((a, b) => a + b, 0);
  const pendingDeadlines = Object.values(deadlines).flat().length;
  const nextExam = upcoming_exams[0];

  const handleLaunchChat = (prompt) => navigate("/chat", { state: { initialPrompt: prompt } });

  return (
    <div className="p-6 md:p-8 overflow-y-auto h-screen bg-surface text-on-surface">
      <div className="max-w-[1400px] mx-auto flex flex-col gap-6">

        {/* Welcome Banner */}
        <div className="relative overflow-hidden rounded-xl bg-surface-container p-6 shadow-xl">
          <div className="absolute -right-16 -top-16 w-72 h-72 rounded-full bg-primary/10 blur-3xl pointer-events-none"></div>
          <div className="absolute -left-16 -bottom-16 w-56 h-56 rounded-full bg-secondary/5 blur-3xl pointer-events-none"></div>
          <div className="relative z-10 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
            <div className="flex flex-col gap-1">
              <h1 className="font-display text-2xl font-bold text-on-surface tracking-tight">
                Welcome back, {name} 👋
              </h1>
              <div className="flex items-center gap-4 flex-wrap text-on-surface-variant text-sm">
                <span className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-primary text-[16px]">school</span>
                  {profile?.branch || "Computer Science"} · Year {profile?.year || 3}
                  {profile?.cgpa ? ` · CGPA ${profile.cgpa}` : ""}
                </span>
                {nextExam && (
                  <span className="flex items-center gap-1.5 text-secondary">
                    <span className="material-symbols-outlined text-[16px]">event_upcoming</span>
                    Next Exam: {nextExam.subject} in {nextExam.days_left} days
                  </span>
                )}
              </div>
            </div>
            <button
              onClick={() => navigate("/chat")}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary-container via-primary to-secondary text-on-primary font-semibold text-sm transition-all hover:shadow-[0_0_24px_rgba(79,219,200,0.35)] active:scale-[0.98] self-start xl:self-auto shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]">smart_toy</span>
              <span>Ask a Doubt with AI</span>
            </button>
          </div>
        </div>

        {/* 3 Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl bg-surface-container p-4 shadow-md flex flex-col justify-between hover:bg-surface-container-high transition-colors">
            <div className="flex items-start justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-on-surface-variant text-xs flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-primary text-[16px]">menu_book</span>
                  Upcoming Exams
                </span>
                <span className="text-3xl font-bold text-on-surface font-display mt-1">{upcoming_exams.length}</span>
              </div>
            </div>
            <div className="mt-4 flex flex-col gap-1">
              {upcoming_exams.slice(0, 2).map((e, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className={`px-2 py-0.5 rounded-full text-xs flex items-center gap-1 ${e.days_left <= 3 ? "bg-error-container/40 text-error" : e.days_left <= 7 ? "bg-secondary/10 text-secondary" : "bg-surface-container-lowest text-on-surface"}`}>
                    {e.days_left <= 3 && <span className="w-1.5 h-1.5 rounded-full bg-error animate-pulse inline-block"></span>}
                    {e.subject} in {e.days_left}d
                  </span>
                </div>
              ))}
              {upcoming_exams.length === 0 && <span className="text-xs text-outline">No exams scheduled</span>}
            </div>
          </div>

          <div className="rounded-xl bg-surface-container p-4 shadow-md flex flex-col justify-between hover:bg-surface-container-high transition-colors">
            <div className="flex items-start justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-on-surface-variant text-xs flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-secondary text-[16px]">assignment_late</span>
                  Pending Deadlines
                </span>
                <span className="text-3xl font-bold text-on-surface font-display mt-1">{pendingDeadlines}</span>
              </div>
            </div>
            <div className="mt-4 flex flex-col gap-1.5">
              {Object.entries(deadlines).slice(0, 2).map(([subj, items], i) =>
                Array.isArray(items) ? items.slice(0, 1).map((item, j) => (
                  <div key={`${i}-${j}`} className="flex items-center justify-between p-1.5 rounded bg-surface-container-lowest text-xs">
                    <span className="truncate pr-2 text-on-surface font-medium">{item.task || item}</span>
                    <span className="text-outline whitespace-nowrap">{item.date || subj}</span>
                  </div>
                )) : null
              )}
              {pendingDeadlines === 0 && <span className="text-xs text-outline">No pending deadlines</span>}
            </div>
          </div>

          <div className="rounded-xl bg-surface-container p-4 shadow-md flex flex-col justify-between hover:bg-surface-container-high transition-colors">
            <div className="flex items-start justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-on-surface-variant text-xs flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-tertiary text-[16px]">hub</span>
                  Knowledge Base
                </span>
                <span className="text-3xl font-bold text-on-surface font-display mt-1">{totalFiles}</span>
              </div>
              <span className="px-2 py-0.5 rounded bg-surface-container-lowest text-primary text-xs flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-primary inline-block"></span>
                Synced
              </span>
            </div>
            <div className="mt-4 flex flex-col gap-1">
              <div className="flex items-center justify-between text-xs text-on-surface-variant">
                <span>Notes / Syllabus / Papers</span>
                <span className="text-on-surface font-semibold">{file_counts.notes || 0} / {file_counts.syllabus || 0} / {file_counts.qpapers || 0}</span>
              </div>
              <div className="flex items-center gap-1.5 p-1.5 rounded bg-surface-container-lowest">
                <span className="material-symbols-outlined text-primary text-[14px]">verified</span>
                <span className="text-xs text-on-surface">RAG Indexed & Ready</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main 2-col grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Quick Actions + Doubt History */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* Quick AI Actions */}
            <div className="rounded-xl bg-surface-container p-5 shadow-lg flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[22px]">auto_awesome</span>
                  <h2 className="font-display font-semibold text-on-surface text-lg">Quick AI Study Actions</h2>
                </div>
                <span className="text-on-surface-variant text-xs">High-Yield Tools</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ACTION_CARDS.map((card, i) => (
                  <button
                    key={i}
                    onClick={() => handleLaunchChat(card.prompt)}
                    className="text-left rounded-xl bg-surface-container-low p-4 transition-all hover:bg-surface-container-high hover:shadow-[0_0_20px_rgba(79,219,200,0.12)] flex flex-col justify-between group min-h-[120px]"
                  >
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <span className={`h-9 w-9 rounded-lg bg-surface-container-highest flex items-center justify-center ${card.color} group-hover:scale-105 transition-transform`}>
                          <span className="material-symbols-outlined text-[20px]">{card.icon}</span>
                        </span>
                        <span className={`material-symbols-outlined text-on-surface-variant text-[18px] group-hover:${card.ctaColor} transition-colors`}>arrow_forward</span>
                      </div>
                      <h3 className="font-display font-semibold text-on-surface text-sm mt-1">{card.title}</h3>
                      <p className="text-on-surface-variant text-xs leading-relaxed">{card.desc}</p>
                    </div>
                    <span className={`mt-3 text-xs font-semibold flex items-center gap-1 ${card.ctaColor}`}>
                      {card.cta}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Recent Exams */}
            <div className="rounded-xl bg-surface-container p-5 shadow-lg flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-[22px]">event_note</span>
                  <h2 className="font-display font-semibold text-on-surface text-lg">Upcoming Exams</h2>
                </div>
                <button onClick={() => navigate("/profile")} className="text-primary text-xs hover:underline font-medium">Edit Schedule</button>
              </div>
              <div className="flex flex-col gap-2">
                {upcoming_exams.length === 0 ? (
                  <div className="text-center py-6 text-outline text-sm">No upcoming exams. Add them in your profile.</div>
                ) : upcoming_exams.map((e, i) => (
                  <div key={i} className="rounded-xl bg-surface-container-low p-3 flex items-center justify-between gap-3 hover:bg-surface-container-high transition-colors">
                    <div className="flex items-start gap-3">
                      <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${e.days_left <= 3 ? "bg-error-container/20 text-error" : "bg-secondary/10 text-secondary"}`}>
                        <span className="material-symbols-outlined text-[18px]">event</span>
                      </div>
                      <div>
                        <p className="font-semibold text-on-surface text-sm">{e.subject}</p>
                        <p className="text-on-surface-variant text-xs">{e.date}</p>
                      </div>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${e.days_left <= 3 ? "bg-error-container/30 text-error" : e.days_left <= 7 ? "bg-secondary/15 text-secondary" : "bg-surface-container-highest text-on-surface"}`}>
                      {e.days_left}d left
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Focus panel + Documents */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {/* Knowledge Base Status */}
            <div className="rounded-xl bg-surface-container p-5 shadow-lg flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[22px]">folder_open</span>
                <h2 className="font-display font-semibold text-on-surface text-lg">Knowledge Base</h2>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Lecture Notes", count: file_counts.notes, icon: "menu_book", color: "text-primary" },
                  { label: "Syllabus Files", count: file_counts.syllabus, icon: "schema", color: "text-secondary" },
                  { label: "Question Papers", count: file_counts.qpapers, icon: "quiz", color: "text-tertiary" },
                  { label: "Textbooks", count: file_counts.textbooks, icon: "auto_stories", color: "text-primary-fixed" },
                ].map((item, i) => (
                  <div key={i} className="rounded-xl bg-surface-container-low p-3 flex flex-col gap-1 hover:bg-surface-container-high transition-colors">
                    <div className="flex items-center gap-2">
                      <span className={`material-symbols-outlined ${item.color} text-[18px]`}>{item.icon}</span>
                      <span className="text-on-surface-variant text-xs">{item.label}</span>
                    </div>
                    <span className="text-on-surface font-bold text-xl font-display">{item.count}</span>
                  </div>
                ))}
              </div>
              <button
                onClick={() => navigate("/upload")}
                className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-primary text-on-primary font-semibold text-sm hover:bg-primary-container hover:text-on-primary-container transition-all shadow-glow-sm"
              >
                <span className="material-symbols-outlined text-[18px]">upload_file</span>
                Upload New Documents
              </button>
            </div>

            {/* Deadlines */}
            {pendingDeadlines > 0 && (
              <div className="rounded-xl bg-surface-container p-5 shadow-lg flex flex-col gap-4">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-error text-[22px]">assignment_late</span>
                  <h2 className="font-display font-semibold text-on-surface text-lg">Assignment Deadlines</h2>
                </div>
                <div className="flex flex-col gap-2">
                  {Object.entries(deadlines).slice(0, 4).map(([subj, items], i) =>
                    Array.isArray(items) ? items.slice(0, 1).map((item, j) => (
                      <div key={`${i}-${j}`} className="p-3 rounded-xl bg-surface-container-low flex items-center justify-between gap-3">
                        <div>
                          <p className="text-on-surface font-medium text-sm">{item.task || item}</p>
                          <p className="text-on-surface-variant text-xs">{subj}</p>
                        </div>
                        <span className="text-error text-xs font-semibold whitespace-nowrap">{item.date}</span>
                      </div>
                    )) : null
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
