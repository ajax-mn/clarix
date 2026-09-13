import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  MessageSquare,
  Upload,
  User,
  Plus,
  BookOpen,
} from "lucide-react";

const links = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/chat", icon: MessageSquare, label: "Chat" },
  { to: "/upload", icon: Upload, label: "Upload Notes" },
  { to: "/profile", icon: User, label: "Profile" },
];

export default function Sidebar() {
  const navigate = useNavigate();

  return (
    <aside className="w-56 bg-[#111216] border-r border-zinc-800/80 flex flex-col p-4 shrink-0 select-none">
      {/* Simple Logo */}
      <div className="flex items-center gap-2.5 px-2 mb-6">
        <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-sm">
          <BookOpen size={16} />
        </div>
        <div>
          <h1 className="text-sm font-bold text-white tracking-tight">
            Clarix
          </h1>
          <p className="text-[11px] text-zinc-500">AI Study Assistant</p>
        </div>
      </div>

      {/* New Chat Button */}
      <button
        onClick={() => navigate("/chat")}
        className="w-full flex items-center justify-center gap-2 px-3 py-2.5 mb-6 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition-all shadow-sm active:scale-[0.98]"
      >
        <Plus size={15} />
        <span>New Chat</span>
      </button>

      {/* Navigation Links */}
      <nav className="flex flex-col gap-1 flex-1">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-colors ${
                isActive
                  ? "bg-zinc-800 text-white"
                  : "text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  size={16}
                  className={isActive ? "text-indigo-400" : "text-zinc-400"}
                />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Simple Footer */}
      <div className="pt-3 border-t border-zinc-800/60 px-2 text-[11px] text-zinc-500 text-center">
        Notes & Syllabus RAG
      </div>
    </aside>
  );
}