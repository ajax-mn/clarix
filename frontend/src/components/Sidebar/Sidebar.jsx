import { NavLink, useNavigate } from "react-router-dom";

const links = [
  { to: "/", icon: "space_dashboard", label: "Dashboard" },
  { to: "/chat", icon: "chat_bubble", label: "Chat" },
  { to: "/upload", icon: "upload_file", label: "Upload Notes" },
  { to: "/profile", icon: "person", label: "Profile" },
];

export default function Sidebar() {
  const navigate = useNavigate();

  return (
    <aside className="w-64 bg-surface-container-low flex flex-col justify-between p-4 shrink-0 select-none shadow-[1px_0_0_rgba(60,73,71,0.4)]">
      <div className="flex flex-col gap-6">
        {/* Logo */}
        <div className="flex items-center gap-2 px-1">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-container to-secondary flex items-center justify-center shadow-glow-sm">
            <span className="material-symbols-outlined text-on-primary text-[18px]">psychology</span>
          </div>
          <span className="font-display font-bold text-on-surface tracking-tight text-base">Clarix</span>
          <span className="px-1.5 py-0.5 rounded bg-primary-container text-on-primary-container text-[10px] font-bold uppercase tracking-wider">AI</span>
        </div>

        {/* New Chat Button */}
        <button
          onClick={() => navigate("/chat")}
          className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-primary text-on-primary font-semibold text-sm transition-all hover:bg-primary-container hover:text-on-primary-container shadow-[0_0_16px_rgba(79,219,200,0.2)] active:scale-[0.98]"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>New Chat</span>
        </button>

        {/* Nav Links */}
        <nav className="flex flex-col gap-1">
          {links.map(({ to, icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? "bg-surface-container-high text-primary font-semibold"
                    : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                }`
              }
            >
              <span className="material-symbols-outlined text-[20px]">{icon}</span>
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Footer RAG Status */}
      <div className="p-3 rounded-lg bg-surface-container flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
          </span>
          <span className="text-primary text-xs font-semibold">Notes & Syllabus RAG</span>
        </div>
        <div className="flex items-center justify-between text-on-surface-variant text-xs">
          <span>Status</span>
          <span className="text-on-surface font-medium">Connected</span>
        </div>
      </div>
    </aside>
  );
}
