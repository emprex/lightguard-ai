import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ExternalLink,
  HelpCircle,
  Lock,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { getRuleImpact } from "../utils/riskEngine";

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

const ruleStyles = {
  positive: "border-emerald-500/30 bg-emerald-950/30 text-emerald-200",
  caution: "border-yellow-500/30 bg-yellow-950/30 text-yellow-100",
  danger: "border-red-500/30 bg-red-950/30 text-red-100",
  neutral: "border-slate-700 bg-slate-950/50 text-slate-300",
};

function CheckIcon({ status }) {
  if (status === "pass") {
    return <CheckCircle2 className="h-5 w-5 text-emerald-400" />;
  }

  if (status === "fail") {
    return <XCircle className="h-5 w-5 text-red-400" />;
  }

  if (status === "warning") {
    return <AlertTriangle className="h-5 w-5 text-yellow-400" />;
  }

  if (status === "locked") {
    return <Lock className="h-5 w-5 text-slate-500" />;
  }

  if (status === "pending") {
    return <Clock className="h-5 w-5 text-slate-400" />;
  }

  return <HelpCircle className="h-5 w-5 text-slate-400" />;
}

function ScanResultCard({ result, isScanning }) {
  return (
    <section
      className={`rounded-3xl border p-6 shadow-xl ${cardStyles[result.status]}`}
    >
      <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <div className="mb-3 flex items-center gap-3">
            <ShieldCheck className="h-7 w-7 text-emerald-400" />
            <h2 className="text-2xl font-bold">
              {isScanning ? "Reading explorer data..." : result.title}
            </h2>
          </div>

          <p className="max-w-2xl text-slate-300">{result.summary}</p>
        </div>

        <div
          className={`w-fit rounded-full px-4 py-2 text-sm font-semibold ${
            badgeStyles[result.status]
          }`}
        >
          {isScanning ? "Scanning" : result.riskLevel}
        </div>
      </div>

      <div className="mb-6 grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
          <p className="text-sm uppercase tracking-[0.2em] text-slate-500">
            Risk score
          </p>

          <p className="mt-2 text-3xl font-bold">
            {result.score === null ? "—" : `${result.score}/100`}
          </p>

          <p className="mt-2 text-sm text-slate-400">
            Lower is safer. This is an early warning system, not a full audit.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
          <p className="text-sm uppercase tracking-[0.2em] text-slate-500">
            Confidence
          </p>

          <p className="mt-2 text-3xl font-bold">
            {result.riskReport
              ? `${result.riskReport.confidenceLabel} · ${result.riskReport.confidence}/100`
              : "—"}
          </p>

          <p className="mt-2 text-sm text-slate-400">
            Confidence means how much useful evidence the scanner found.
          </p>
        </div>
      </div>

      {result.riskReport && (
        <div className="mb-6 rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
          <div className="mb-4 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-slate-500">
                Risk engine
              </p>

              <p className="mt-2 font-semibold text-slate-200">
                {result.riskReport.version}
              </p>
            </div>

            <div className="rounded-full border border-slate-700 px-4 py-2 text-sm text-slate-300">
              Final label: {result.riskReport.riskLevel}
            </div>
          </div>

          <div className="mb-4 rounded-2xl border border-emerald-500/20 bg-emerald-950/20 p-4">
            <p className="font-semibold text-emerald-300">
              Recommended action
            </p>

            <p className="mt-2 text-sm text-emerald-100/80">
              {result.riskReport.recommendedAction}
            </p>
          </div>

          <div className="space-y-3">
            {result.riskReport.rules.map((rule) => (
              <div
                key={rule.id}
                className={`rounded-2xl border p-4 ${
                  ruleStyles[rule.status] || ruleStyles.neutral
                }`}
              >
                <div className="mb-2 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                  <p className="font-semibold">{rule.title}</p>

                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-full border border-current px-3 py-1 text-xs font-bold">
                      Risk {getRuleImpact(rule.scoreChange)}
                    </span>

                    <span className="rounded-full border border-current px-3 py-1 text-xs font-bold opacity-80">
                      Confidence {getRuleImpact(rule.confidenceChange)}
                    </span>
                  </div>
                </div>

                <p className="text-sm opacity-80">{rule.detail}</p>
              </div>
            ))}
          </div>
        </div>
      )}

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

      {result.explorer && (
        <div className="mb-6 rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
          <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-slate-500">
                Explorer layer
              </p>

              <p className="mt-2 text-slate-300">
                API base:{" "}
                <span className="font-mono text-sm">
                  {result.explorer.apiBaseUrl}
                </span>
              </p>
            </div>

            {result.explorer.url && (
              <a
                href={result.explorer.url}
                target="_blank"
                rel="noreferrer"
                className="flex w-fit items-center gap-2 rounded-2xl border border-emerald-500/40 px-4 py-2 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-500/10"
              >
                Open explorer
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
              <p className="text-sm text-slate-500">Transactions</p>
              <p className="mt-1 text-2xl font-bold">
                {result.explorer.transactionCount}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
              <p className="text-sm text-slate-500">Recent loaded</p>
              <p className="mt-1 text-2xl font-bold">
                {result.explorer.recentTransactionCount}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
              <p className="text-sm text-slate-500">Contract</p>
              <p className="mt-1 text-2xl font-bold">
                {result.explorer.isContract ? "Yes" : "No"}
              </p>
            </div>
          </div>

          {result.explorer.warnings.length > 0 && (
            <div className="mt-4 rounded-2xl border border-yellow-500/30 bg-yellow-950/30 p-4">
              <p className="font-semibold text-yellow-300">Explorer warning</p>

              <ul className="mt-2 list-inside list-disc text-sm text-yellow-100/80">
                {result.explorer.warnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            </div>
          )}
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
