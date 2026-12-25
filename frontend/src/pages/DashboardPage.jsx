import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getDashboard } from "../api/client";
import {
  Calendar,
  FileText,
  Clock,
  MessageSquare,
  Upload,
  ArrowRight,
  BookOpen,
  HelpCircle,
  Lightbulb,
} from "lucide-react";

const QUICK_ACTIONS = [
  {
    icon: Calendar,
    title: "Study Timetable",
    desc: "Generate a day-by-day revision plan from your syllabus.",
    prompt: "Create a 5-day study plan for my upcoming exam based on my syllabus",
  },
  {
    icon: HelpCircle,
    title: "Practice Questions",
    desc: "Generate exam-style short and long answer questions.",
    prompt: "Generate 5 university exam-style questions on the most important topic in my notes",
  },
  {
    icon: Lightbulb,
    title: "Explain a Concept",
    desc: "Get a clear breakdown of any topic from your notes.",
    prompt: "Explain the hardest concept from my uploaded notes with a clear example",
  },
  {
    icon: BookOpen,
    title: "Quick Revision",
    desc: "Create short recall questions for fast review.",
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
      .then((r) => {
        if (r?.data) setData(r.data);
      })
      .catch((err) => console.warn("Dashboard fetch error:", err));
  }, []);

  const profile = data?.profile || {};
  const upcoming_exams = data?.upcoming_exams || [];
  const deadlines = data?.deadlines || {};
  const file_counts = data?.file_counts || {
    notes: 0,
    syllabus: 0,
    qpapers: 0,
    textbooks: 0,
  };

  const name = profile?.name ? profile.name.split(" ")[0] : "Student";
  const totalFiles = Object.values(file_counts).reduce((a, b) => a + b, 0);
  const pendingDeadlines = Object.values(deadlines).flat().length;

  const handleLaunchChat = (prompt) =>
    navigate("/chat", { state: { initialPrompt: prompt } });

  return (
    <div className="p-6 md:p-8 overflow-y-auto h-screen bg-zinc-950 text-zinc-100">
      <div className="max-w-5xl mx-auto flex flex-col gap-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-800 pb-6">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
              Welcome back, {name}
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              {profile?.branch || "Student"}
              {profile?.year ? ` · Year ${profile.year}` : ""}
              {profile?.cgpa ? ` · CGPA ${profile.cgpa}` : ""}
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => navigate("/upload")}
              className="flex items-center gap-2 px-3.5 py-2 rounded-lg border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 text-sm font-medium transition-colors"
            >
              <Upload size={15} />
              <span>Upload Notes</span>
            </button>
            <button
              onClick={() => navigate("/chat")}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-sm font-medium transition-colors"
            >
              <MessageSquare size={15} />
              <span>Open Chat</span>
            </button>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
              <span>Uploaded Documents</span>
              <FileText size={15} />
            </div>
            <div className="text-2xl font-semibold text-zinc-100 mt-2">
              {totalFiles}
            </div>
            <p className="text-xs text-zinc-500 mt-1">
              {file_counts.notes || 0} notes · {file_counts.qpapers || 0} papers
            </p>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
              <span>Upcoming Exams</span>
              <Calendar size={15} />
            </div>
            <div className="text-2xl font-semibold text-zinc-100 mt-2">
              {upcoming_exams.length}
            </div>
            <p className="text-xs text-zinc-500 mt-1 truncate">
              {upcoming_exams[0]
                ? `Next: ${upcoming_exams[0].subject} in ${upcoming_exams[0].days_left}d`
                : "No exams scheduled"}
            </p>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
              <span>Pending Deadlines</span>
              <Clock size={15} />
            </div>
            <div className="text-2xl font-semibold text-zinc-100 mt-2">
              {pendingDeadlines}
            </div>
            <p className="text-xs text-zinc-500 mt-1">
              {pendingDeadlines > 0
                ? "Tracked from your profile"
                : "All caught up"}
            </p>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Quick Actions */}
          <div className="lg:col-span-7 flex flex-col gap-3">
            <h2 className="text-sm font-medium text-zinc-300">Quick Actions</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {QUICK_ACTIONS.map((item, i) => {
                const Icon = item.icon;
                return (
                  <button
                    key={i}
                    onClick={() => handleLaunchChat(item.prompt)}
                    className="text-left rounded-xl border border-zinc-800 bg-zinc-900/40 hover:bg-zinc-900 hover:border-zinc-700 p-4 transition-colors flex flex-col justify-between gap-3 group"
                  >
                    <div>
                      <div className="flex items-center justify-between text-zinc-400 mb-2">
                        <Icon size={17} className="text-teal-400" />
                        <ArrowRight
                          size={14}
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-zinc-400"
                        />
                      </div>
                      <h3 className="text-sm font-medium text-zinc-100">
                        {item.title}
                      </h3>
                      <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Schedule & Deadlines */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-medium text-zinc-200">
                  Upcoming Exams
                </h2>
                <button
                  onClick={() => navigate("/profile")}
                  className="text-xs text-zinc-400 hover:text-zinc-200"
                >
                  Edit
                </button>
              </div>
              <div className="flex flex-col divide-y divide-zinc-800/80">
                {upcoming_exams.length === 0 ? (
                  <p className="text-xs text-zinc-500 py-4 text-center">
                    No exams added yet.
                  </p>
                ) : (
                  upcoming_exams.map((e, i) => (
                    <div
                      key={i}
                      className="py-2.5 flex items-center justify-between gap-3 first:pt-1 last:pb-1"
                    >
                      <div className="min-w-0">
                        <p className="text-sm text-zinc-200 truncate">
                          {e.subject}
                        </p>
                        <p className="text-xs text-zinc-500">{e.date}</p>
                      </div>
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-md ${
                          e.days_left <= 3
                            ? "bg-red-950/60 text-red-300 border border-red-900/50"
                            : "bg-zinc-800 text-zinc-300"
                        }`}
                      >
                        {e.days_left}d
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {pendingDeadlines > 0 && (
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 flex flex-col gap-3">
                <h2 className="text-sm font-medium text-zinc-200">Deadlines</h2>
                <div className="flex flex-col divide-y divide-zinc-800/80">
                  {Object.entries(deadlines)
                    .slice(0, 4)
                    .map(([subj, items], i) =>
                      Array.isArray(items)
                        ? items.slice(0, 1).map((item, j) => (
                            <div
                              key={`${i}-${j}`}
                              className="py-2.5 flex items-center justify-between gap-3 first:pt-1 last:pb-1"
                            >
                              <div className="min-w-0">
                                <p className="text-sm text-zinc-200 truncate">
                                  {item.task || item}
                                </p>
                                <p className="text-xs text-zinc-500">{subj}</p>
                              </div>
                              <span className="text-xs text-zinc-400 whitespace-nowrap">
                                {item.date}
                              </span>
                            </div>
                          ))
                        : null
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
