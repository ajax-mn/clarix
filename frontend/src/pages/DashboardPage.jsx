import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getDashboard } from "../api/client";
import {
  BookOpen,
  Clock,
  FileText,
  Calendar,
  Sparkles,
  ArrowRight,
  Plus,
} from "lucide-react";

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
        if (r && r.data) setData(r.data);
      })
      .catch((err) => {
        console.warn("Could not fetch dashboard data:", err);
      });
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

  const handleLaunchChat = (prompt) => {
    navigate("/chat", { state: { initialPrompt: prompt } });
  };

  return (
    <div className="p-6 md:p-8 overflow-y-auto h-screen bg-[#0c0d10] text-zinc-100">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Simple Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
          <div>
            <h1 className="text-2xl font-bold text-white">Hello, {name} 👋</h1>
            <p className="text-xs text-zinc-400 mt-1">
              {profile?.branch || "Computer Science"} · Year {profile?.year || 3}{" "}
              {profile?.cgpa ? `· CGPA ${profile.cgpa}` : ""}
            </p>
          </div>
          <button
            onClick={() => navigate("/chat")}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-medium transition-colors self-start sm:self-auto"
          >
            <Sparkles size={14} />
            <span>Ask a Doubt</span>
          </button>
        </div>

        {/* 3 Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[#14151c] border border-zinc-800 rounded-2xl p-4">
            <div className="flex items-center gap-2 text-zinc-400 text-xs mb-1">
              <Calendar size={15} className="text-indigo-400" />
              <span>Upcoming Exams</span>
            </div>
            <p className="text-2xl font-bold text-white">
              {upcoming_exams.length}
            </p>
          </div>

          <div className="bg-[#14151c] border border-zinc-800 rounded-2xl p-4">
            <div className="flex items-center gap-2 text-zinc-400 text-xs mb-1">
              <Clock size={15} className="text-amber-400" />
              <span>Pending Deadlines</span>
            </div>
            <p className="text-2xl font-bold text-white">
              {Object.values(deadlines).flat().length}
            </p>
          </div>

          <div className="bg-[#14151c] border border-zinc-800 rounded-2xl p-4">
            <div className="flex items-center gap-2 text-zinc-400 text-xs mb-1">
              <FileText size={15} className="text-emerald-400" />
              <span>Uploaded Notes</span>
            </div>
            <p className="text-2xl font-bold text-white">{totalFiles}</p>
          </div>
        </div>

        {/* Main 2-Column Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Quick Study Starters */}
          <div className="bg-[#14151c] border border-zinc-800 rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-semibold text-white">
              Quick AI Actions
            </h2>
            <div className="space-y-2.5">
              <button
                onClick={() =>
                  handleLaunchChat(
                    "Create a 5-day study plan for my upcoming exam based on my syllabus"
                  )
                }
                className="w-full text-left p-3.5 rounded-xl bg-[#1a1c24] hover:bg-[#20222e] border border-zinc-800 transition-colors flex items-center justify-between group"
              >
                <div>
                  <p className="text-xs font-semibold text-zinc-200 group-hover:text-white">
                    📅 Build Exam Study Plan
                  </p>
                  <p className="text-[11px] text-zinc-400 mt-0.5">
                    Day-by-day timetable tailored to your syllabus
                  </p>
                </div>
                <ArrowRight
                  size={14}
                  className="text-zinc-500 group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all"
                />
              </button>

              <button
                onClick={() =>
                  handleLaunchChat(
                    "Generate 5 exam practice questions on the most important topic in my notes"
                  )
                }
                className="w-full text-left p-3.5 rounded-xl bg-[#1a1c24] hover:bg-[#20222e] border border-zinc-800 transition-colors flex items-center justify-between group"
              >
                <div>
                  <p className="text-xs font-semibold text-zinc-200 group-hover:text-white">
                    ✍️ Practice Exam Questions
                  </p>
                  <p className="text-[11px] text-zinc-400 mt-0.5">
                    Generate short and long questions in university format
                  </p>
                </div>
                <ArrowRight
                  size={14}
                  className="text-zinc-500 group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all"
                />
              </button>

              <button
                onClick={() =>
                  handleLaunchChat(
                    "Explain the hardest concept from my uploaded notes with a clear example"
                  )
                }
                className="w-full text-left p-3.5 rounded-xl bg-[#1a1c24] hover:bg-[#20222e] border border-zinc-800 transition-colors flex items-center justify-between group"
              >
                <div>
                  <p className="text-xs font-semibold text-zinc-200 group-hover:text-white">
                    💡 Clarify a Tough Concept
                  </p>
                  <p className="text-[11px] text-zinc-400 mt-0.5">
                    Clear explanations with working steps and tips
                  </p>
                </div>
                <ArrowRight
                  size={14}
                  className="text-zinc-500 group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all"
                />
              </button>
            </div>
          </div>

          {/* Upcoming Exams & Deadlines */}
          <div className="bg-[#14151c] border border-zinc-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">
                Upcoming Exams
              </h2>
              <button
                onClick={() => navigate("/profile")}
                className="text-xs text-indigo-400 hover:text-indigo-300"
              >
                Edit
              </button>
            </div>

            {upcoming_exams.length === 0 ? (
              <p className="text-xs text-zinc-500 py-4 text-center">
                No upcoming exams scheduled.
              </p>
            ) : (
              <div className="space-y-2">
                {upcoming_exams.map((e, i) => (
                  <div
                    key={i}
                    className="flex justify-between items-center p-3 rounded-xl bg-[#1a1c24] border border-zinc-800 text-xs"
                  >
                    <div>
                      <p className="font-medium text-zinc-200">{e.subject}</p>
                      <p className="text-[11px] text-zinc-500">{e.date}</p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                        e.days_left <= 3
                          ? "bg-rose-950 text-rose-300"
                          : e.days_left <= 7
                          ? "bg-amber-950 text-amber-300"
                          : "bg-emerald-950 text-emerald-300"
                      }`}
                    >
                      {e.days_left}d left
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}