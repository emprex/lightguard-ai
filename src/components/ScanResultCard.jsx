import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  HelpCircle,
  Lock,
  ShieldCheck,
  XCircle,
} from "lucide-react";

const cardStyles = {
  empty: "border-slate-700 bg-slate-900/70",
  invalid: "border-red-500/60 bg-red-950/40",
  warning: "border-yellow-500/60 bg-yellow-950/40",
  valid: "border-emerald-500/60 bg-emerald-950/40",
};

const badgeStyles = {
  empty: "bg-slate-700 text-slate-200",
  invalid: "bg-red-500/20 text-red-300",
  warning: "bg-yellow-500/20 text-yellow-300",
  valid: "bg-emerald-500/20 text-emerald-300",
};

function CheckIcon({ status }) {
  if (status === "pass") return <CheckCircle2 className="h-5 w-5 text-emerald-400" />;
  if (status === "fail") return <XCircle className="h-5 w-5 text-red-400" />;
  if (status === "warning") return <AlertTriangle className="h-5 w-5 text-yellow-400" />;
  if (status === "locked") return <Lock className="h-5 w-5 text-slate-500" />;
  if (status === "pending") return <Clock className="h-5 w-5 text-slate-400" />;

  return <HelpCircle className="h-5 w-5 text-slate-400" />;
}

function ScanResultCard({ result }) {
  return (
    <section
      className={`rounded-3xl border p-6 shadow-xl ${
        cardStyles[result.status]
      }`}
    >
      <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <div className="mb-3 flex items-center gap-3">
            <ShieldCheck className="h-7 w-7 text-emerald-400" />
            <h2 className="text-2xl font-bold">{result.title}</h2>
          </div>

          <p className="max-w-2xl text-slate-300">{result.summary}</p>
        </div>

        <div
          className={`w-fit rounded-full px-4 py-2 text-sm font-semibold ${
            badgeStyles[result.status]
          }`}
        >
          {result.riskLevel}
        </div>
      </div>

      <div className="mb-6 rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
        <p className="text-sm uppercase tracking-[0.2em] text-slate-500">
          Risk score
        </p>

        <p className="mt-2 text-3xl font-bold">
          {result.score === null ? "—" : `${result.score}/100`}
        </p>

        <p className="mt-2 text-sm text-slate-400">
          Lower is safer. This score is only local for now. Real blockchain data
          will be added later.
        </p>
      </div>

      {result.normalizedAddress && (
        <div className="mb-6 rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
          <p className="text-sm uppercase tracking-[0.2em] text-slate-500">
            Normalized address
          </p>

          <p className="mt-2 break-all font-mono text-sm text-slate-200">
            {result.normalizedAddress}
          </p>
        </div>
      )}

      <div>
        <h3 className="mb-3 text-lg font-semibold">Checks</h3>

        <div className="space-y-3">
          {result.checks.map((check) => (
            <div
              key={check.name}
              className="flex gap-3 rounded-2xl border border-slate-800 bg-slate-950/50 p-4"
            >
              <div className="mt-0.5">
                <CheckIcon status={check.status} />
              </div>

              <div>
                <p className="font-semibold text-slate-100">{check.name}</p>
                <p className="text-sm text-slate-400">{check.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ScanResultCard;
