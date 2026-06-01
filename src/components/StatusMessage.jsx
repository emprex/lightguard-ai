import {
  AlertTriangle,
  CheckCircle2,
  Info,
  ShieldAlert,
} from "lucide-react";

const toneStyles = {
  info: {
    box: "border-slate-700 bg-slate-950/60 text-slate-300",
    icon: "text-slate-400",
    Icon: Info,
  },
  success: {
    box: "border-emerald-500/30 bg-emerald-950/20 text-emerald-100",
    icon: "text-emerald-400",
    Icon: CheckCircle2,
  },
  warning: {
    box: "border-yellow-500/30 bg-yellow-950/20 text-yellow-100",
    icon: "text-yellow-300",
    Icon: AlertTriangle,
  },
  danger: {
    box: "border-red-500/30 bg-red-950/20 text-red-100",
    icon: "text-red-300",
    Icon: ShieldAlert,
  },
};

function StatusMessage({ tone = "info", title, message }) {
  const style = toneStyles[tone] || toneStyles.info;
  const Icon = style.Icon;

  return (
    <div className={`rounded-2xl border p-4 ${style.box}`}>
      <div className="flex gap-3">
        <Icon className={`mt-0.5 h-5 w-5 ${style.icon}`} />

        <div>
          <p className="font-semibold">{title}</p>

          {message && (
            <p className="mt-1 text-sm opacity-80">{message}</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default StatusMessage;
