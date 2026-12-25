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
  { to: "/upload", icon: Upload, label: "Notes" },
  { to: "/profile", icon: User, label: "Profile" },
];

export default function Sidebar() {
  const navigate = useNavigate();

  return (
    <aside className="w-60 bg-zinc-900/70 border-r border-zinc-800 flex flex-col justify-between p-4 shrink-0 select-none">
      <div className="flex flex-col gap-5">
        {/* Brand */}
        <div className="flex items-center gap-2.5 px-2 pt-1">
          <div className="w-7 h-7 rounded-md bg-teal-600 flex items-center justify-center text-white">
            <BookOpen size={15} />
          </div>
          <span className="font-semibold text-zinc-100 tracking-tight text-base">
            Clarix
          </span>
        </div>

        {/* New Chat */}
        <button
          onClick={() => navigate("/chat")}
          className="flex items-center justify-center gap-2 w-full py-2 px-3 rounded-lg bg-zinc-100 text-zinc-950 hover:bg-white font-medium text-sm transition-colors"
        >
          <Plus size={16} />
          <span>New Chat</span>
        </button>

        {/* Navigation */}
        <nav className="flex flex-col gap-1">
          {links.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                  isActive
                    ? "bg-zinc-800 text-zinc-100 font-medium"
                    : "text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200"
                }`
              }
            >
              <Icon size={17} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Minimal Footer */}
      <div className="px-2 py-2 border-t border-zinc-800/80 text-xs text-zinc-500 flex items-center justify-between">
        <span>Study Assistant</span>
        <span className="text-zinc-400">v1.0</span>
      </div>
    </aside>
  );
}
