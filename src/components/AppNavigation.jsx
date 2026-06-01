import {
  Cloud,
  History,
  ListChecks,
  Radar,
  ShieldQuestion,
  ShieldCheck,
  ClipboardCheck,
} from "lucide-react";

const navItems = [
  {
    id: "scanner",
    label: "Scanner",
    description: "Scan and review addresses",
    icon: Radar,
  },
  {
    id: "watchlist",
    label: "Watchlist",
    description: "Saved addresses and backups",
    icon: ListChecks,
  },
  {
    id: "cloud",
    label: "Cloud",
    description: "Account, sync, and cloud scans",
    icon: Cloud,
  },
  {
    id: "sources",
    label: "Sources",
    description: "Official verification links",
    icon: ShieldQuestion,
  },
  {
    id: "history",
    label: "History",
    description: "Local and cloud scan records",
    icon: History,
  },
  {
    id: "security",
    label: "Security",
    description: "Pre-deployment safety review",
    icon: ShieldCheck,
  },
  {
    id: "release",
    label: "Release",
    description: "Final QA checklist",
    icon: ClipboardCheck,
  },
];

function AppNavigation({ activeSection, onChangeSection }) {
  return (
    <nav className="mb-8 rounded-3xl border border-slate-800 bg-slate-900/80 p-3 shadow-xl">
      <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-7">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeSection(item.id)}
              className={`rounded-2xl border p-4 text-left transition ${
                isActive
                  ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-200"
                  : "border-slate-800 bg-slate-950/60 text-slate-300 hover:border-emerald-500/30 hover:bg-slate-900"
              }`}
            >
              <div className="mb-3 flex items-center gap-2">
                <Icon
                  className={`h-5 w-5 ${
                    isActive ? "text-emerald-400" : "text-slate-500"
                  }`}
                />

                <span className="font-semibold">{item.label}</span>
              </div>

              <p className="text-xs text-slate-500">{item.description}</p>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export default AppNavigation;
