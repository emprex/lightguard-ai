import { Clock3, ExternalLink } from "lucide-react";
import EmptyState from "./EmptyState";
import StatusMessage from "./StatusMessage";

function shortenAddress(address) {
  if (!address) return "Unknown";
  if (address.length < 14) return address;

  return `${address.slice(0, 8)}...${address.slice(-6)}`;
}

function formatScanTime(scannedAt) {
  if (!scannedAt) return "Unknown time";

  return new Date(scannedAt).toLocaleString([], {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function CloudScanHistory({ session, scans, totalCount }) {
  return (
    <aside className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-2xl bg-emerald-500/10 p-3">
          <Clock3 className="h-6 w-6 text-emerald-400" />
        </div>

        <div>
          <h2 className="text-2xl font-bold">Cloud scan history</h2>
          <p className="text-sm text-slate-400">
            Recent scans saved to your Supabase account.
          </p>
        </div>
      </div>

      {!session ? (
        <StatusMessage
          tone="warning"
          title="Sign in required"
          message="Use the Cloud section to sign in with a magic link. Then your scans can be saved to Supabase."
        />
      ) : scans.length === 0 ? (
        <EmptyState
          title="No cloud scans yet"
          message="Scan an address while signed in. Your cloud scan history will appear here."
        />
      ) : (
        <>
          <p className="mb-3 text-sm text-slate-400">
            Showing {scans.length} of {totalCount} cloud scan(s).
          </p>

          <div className="space-y-3">
            {scans.map((scan) => (
              <div
                key={scan.id}
                className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4"
              >
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-sm text-slate-200">
                      {shortenAddress(scan.address)}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {formatScanTime(scan.scannedAt)}
                    </p>
                  </div>

                  {scan.explorerUrl && (
                    <a
                      href={scan.explorerUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-xl border border-emerald-500/30 p-2 text-emerald-300 transition hover:bg-emerald-500/10"
                      aria-label="Open explorer"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                </div>

                <p className="font-semibold text-slate-200">{scan.title}</p>

                <p className="mt-2 text-sm text-slate-400">
                  Score: {scan.score === null ? "—" : `${scan.score}/100`} ·{" "}
                  {scan.riskLevel}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Confidence:{" "}
                  {scan.confidence === null ? "—" : `${scan.confidence}/100`}
                </p>

                {scan.summary && (
                  <p className="mt-3 rounded-xl border border-slate-800 bg-slate-900 p-3 text-sm text-slate-300">
                    {scan.summary}
                  </p>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </aside>
  );
}

export default CloudScanHistory;
