import { ExternalLink, ShieldQuestion } from "lucide-react";
import {
  OFFICIAL_SOURCE_LINKS,
  getOfficialVerificationStatus,
} from "../utils/officialSources";

const statusStyles = {
  empty: "border-slate-700 bg-slate-950/60 text-slate-300",
  match: "border-emerald-500/40 bg-emerald-950/30 text-emerald-200",
  "no-match": "border-yellow-500/40 bg-yellow-950/30 text-yellow-100",
};

function OfficialSourcePanel({ latestScan, officialAddresses }) {
  const verification = getOfficialVerificationStatus(
    latestScan,
    officialAddresses
  );

  const scannedAddress = latestScan.normalizedAddress || latestScan.rawAddress;

  return (
    <aside className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-2xl bg-emerald-500/10 p-3">
          <ShieldQuestion className="h-6 w-6 text-emerald-400" />
        </div>

        <div>
          <h2 className="text-2xl font-bold">Official source verification</h2>
          <p className="text-sm text-slate-400">
            Compare scanned addresses with your trusted local registry.
          </p>
        </div>
      </div>

      <div
        className={`mb-5 rounded-2xl border p-4 ${
          statusStyles[verification.status] || statusStyles.empty
        }`}
      >
        <p className="font-semibold">{verification.title}</p>
        <p className="mt-2 text-sm opacity-80">{verification.message}</p>

        {scannedAddress && (
          <p className="mt-3 break-all font-mono text-xs opacity-80">
            {scannedAddress}
          </p>
        )}

        {verification.match && (
          <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-3 text-sm">
            <p className="font-semibold">{verification.match.name}</p>
            <p className="mt-1 opacity-80">
              Category: {verification.match.category}
            </p>

            {verification.match.sourceUrl && (
              <a
                href={verification.match.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-2 text-emerald-300 underline"
              >
                Verification source
                <ExternalLink className="h-4 w-4" />
              </a>
            )}

            {verification.match.note && (
              <p className="mt-2 opacity-80">{verification.match.note}</p>
            )}
          </div>
        )}
      </div>

      <div className="mb-5 rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
        <p className="text-sm uppercase tracking-[0.2em] text-slate-500">
          Local official address registry
        </p>

        <p className="mt-2 text-3xl font-bold">{officialAddresses.length}</p>

        <p className="mt-2 text-sm text-slate-400">
          These are addresses you manually saved after checking official
          sources.
        </p>
      </div>

      <div>
        <h3 className="mb-3 text-lg font-semibold">Official links to check</h3>

        <div className="space-y-3">
          {OFFICIAL_SOURCE_LINKS.map((source) => (
            <a
              key={source.id}
              href={source.url}
              target="_blank"
              rel="noreferrer"
              className="block rounded-2xl border border-slate-800 bg-slate-950/60 p-4 transition hover:border-emerald-500/50 hover:bg-emerald-950/20"
            >
              <div className="mb-2 flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-slate-100">{source.name}</p>
                  <p className="mt-1 text-xs uppercase tracking-[0.2em] text-emerald-400">
                    {source.category}
                  </p>
                </div>

                <ExternalLink className="h-4 w-4 text-slate-400" />
              </div>

              <p className="text-sm text-slate-400">{source.note}</p>
            </a>
          ))}
        </div>
      </div>

      <div className="mt-5 rounded-2xl border border-red-500/30 bg-red-950/20 p-4">
        <p className="font-semibold text-red-300">Important warning</p>
        <p className="mt-2 text-sm text-red-100/80">
          A match in your registry only means you manually saved this address as
          official. It is not a full contract audit.
        </p>
      </div>
    </aside>
  );
}

export default OfficialSourcePanel;
