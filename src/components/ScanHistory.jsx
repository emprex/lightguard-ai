import EmptyState from "./EmptyState";

function shortenAddress(address) {
  if (!address) return "Unknown";
  if (address.length < 12) return address;

  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function formatScanTime(scannedAt) {
  if (!scannedAt) return "Not scanned";

  return new Date(scannedAt).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function ScanHistory({ history }) {
  return (
    <aside className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
      <h2 className="mb-4 text-2xl font-bold">Recent local scans</h2>

      {history.length === 0 ? (
        <EmptyState
          title="No local scans yet"
          message="Scan an address from the Scanner section. The latest local scans from this session will appear here."
        />
      ) : (
        <div className="space-y-3">
          {history.map((item) => (
            <div
              key={`${item.rawAddress}-${item.scannedAt}`}
              className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4"
            >
              <div className="mb-2 flex items-center justify-between gap-3">
                <p className="font-mono text-sm text-slate-200">
                  {shortenAddress(item.normalizedAddress || item.rawAddress)}
                </p>

                <p className="text-xs text-slate-500">
                  {formatScanTime(item.scannedAt)}
                </p>
              </div>

              <p className="text-sm font-semibold text-slate-300">
                {item.riskLevel}
              </p>

              <p className="mt-1 text-sm text-slate-500">{item.title}</p>
            </div>
          ))}
        </div>
      )}
    </aside>
  );
}

export default ScanHistory;
