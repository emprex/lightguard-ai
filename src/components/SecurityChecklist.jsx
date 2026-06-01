import {
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  ShieldQuestion,
} from "lucide-react";
import { isSupabaseConfigured } from "../lib/supabaseClient";

function getSupabaseKeyStatus() {
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "";

  if (!anonKey) {
    return {
      status: "warning",
      title: "Supabase key missing",
      message:
        "No Supabase anon key was detected. Cloud features will not work until .env.local is configured.",
    };
  }

  const looksDangerous =
    anonKey.toLowerCase().includes("service_role") ||
    anonKey.toLowerCase().includes("secret");

  if (looksDangerous) {
    return {
      status: "danger",
      title: "Possible secret key detected",
      message:
        "The frontend key looks suspicious. Never use a Supabase service_role or secret key in a React app.",
    };
  }

  return {
    status: "success",
    title: "Supabase browser key present",
    message:
      "The app has a Supabase client key. Confirm manually that it is the public anon/publishable key, not a service_role key.",
  };
}

const checklistItems = [
  {
    title: "App remains read-only",
    status: "success",
    detail:
      "LightGuard AI does not ask users to sign transactions or send funds.",
  },
  {
    title: "No seed phrase collection",
    status: "success",
    detail:
      "The app never asks users to enter a seed phrase, mnemonic, or private key.",
  },
  {
    title: "Official addresses are user-managed",
    status: "success",
    detail:
      "No Lightchain contract address is hardcoded unless manually verified first.",
  },
  {
    title: "Backup import is validated",
    status: "success",
    detail:
      "Imported watchlist files are normalized before being added to local data.",
  },
  {
    title: "Supabase RLS must be checked manually",
    status: "warning",
    detail:
      "Confirm in Supabase that RLS is enabled on watchlist_items and scan_history_items.",
  },
  {
    title: ".env.local must stay out of Git",
    status: "warning",
    detail:
      "Confirm .env.local is listed in .gitignore and does not appear in git status.",
  },
];

const statusStyles = {
  success: "border-emerald-500/30 bg-emerald-950/20 text-emerald-100",
  warning: "border-yellow-500/30 bg-yellow-950/20 text-yellow-100",
  danger: "border-red-500/30 bg-red-950/20 text-red-100",
};

function StatusIcon({ status }) {
  if (status === "success") {
    return <CheckCircle2 className="h-5 w-5 text-emerald-400" />;
  }

  if (status === "danger") {
    return <AlertTriangle className="h-5 w-5 text-red-300" />;
  }

  return <ShieldQuestion className="h-5 w-5 text-yellow-300" />;
}

function SecurityChecklist() {
  const supabaseKeyStatus = getSupabaseKeyStatus();

  return (
    <section className="space-y-6">
      <aside className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-2xl bg-emerald-500/10 p-3">
            <ShieldCheck className="h-6 w-6 text-emerald-400" />
          </div>

          <div>
            <h2 className="text-2xl font-bold">Security hardening</h2>
            <p className="text-sm text-slate-400">
              Pre-deployment safety checks for LightGuard AI.
            </p>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div
            className={`rounded-2xl border p-4 ${
              isSupabaseConfigured
                ? statusStyles.success
                : statusStyles.warning
            }`}
          >
            <div className="mb-2 flex items-center gap-2">
              <StatusIcon
                status={isSupabaseConfigured ? "success" : "warning"}
              />
              <p className="font-semibold">Supabase configuration</p>
            </div>

            <p className="text-sm opacity-80">
              {isSupabaseConfigured
                ? "Supabase environment variables are configured."
                : "Supabase is not configured or still contains placeholder values."}
            </p>
          </div>

          <div
            className={`rounded-2xl border p-4 ${
              statusStyles[supabaseKeyStatus.status]
            }`}
          >
            <div className="mb-2 flex items-center gap-2">
              <StatusIcon status={supabaseKeyStatus.status} />
              <p className="font-semibold">{supabaseKeyStatus.title}</p>
            </div>

            <p className="text-sm opacity-80">{supabaseKeyStatus.message}</p>
          </div>
        </div>
      </aside>

      <aside className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
        <h2 className="mb-4 text-2xl font-bold">Checklist</h2>

        <div className="space-y-3">
          {checklistItems.map((item) => (
            <div
              key={item.title}
              className={`rounded-2xl border p-4 ${
                statusStyles[item.status]
              }`}
            >
              <div className="mb-2 flex items-center gap-2">
                <StatusIcon status={item.status} />
                <p className="font-semibold">{item.title}</p>
              </div>

              <p className="text-sm opacity-80">{item.detail}</p>
            </div>
          ))}
        </div>
      </aside>

      <aside className="rounded-3xl border border-red-500/30 bg-red-950/20 p-6 shadow-xl">
        <h2 className="mb-3 text-2xl font-bold text-red-200">
          Never publish these
        </h2>

        <div className="space-y-3 text-sm text-red-100/80">
          <p>Never publish a wallet seed phrase or private key.</p>
          <p>Never publish a Supabase service_role key in React code.</p>
          <p>Never hardcode unverified token or contract addresses.</p>
          <p>Never ask users to sign transactions unless the app clearly explains why.</p>
        </div>
      </aside>
    </section>
  );
}

export default SecurityChecklist;
