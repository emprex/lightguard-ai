import { useState } from "react";
import { BookmarkPlus, Trash2 } from "lucide-react";

function shortenAddress(address) {
  if (!address) return "Unknown";
  if (address.length < 14) return address;

  return `${address.slice(0, 8)}...${address.slice(-6)}`;
}

function formatSavedTime(savedAt) {
  if (!savedAt) return "Unknown time";

  return new Date(savedAt).toLocaleString([], {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const labelStyles = {
  Safe: "border-emerald-500/40 bg-emerald-950/40 text-emerald-300",
  Watch: "border-yellow-500/40 bg-yellow-950/40 text-yellow-200",
  Risky: "border-red-500/40 bg-red-950/40 text-red-300",
  Unknown: "border-slate-600 bg-slate-950/60 text-slate-300",
};

function WatchlistPanel({ latestScan, watchlist, onSave, onRemove }) {
  const [label, setLabel] = useState("Watch");
  const [note, setNote] = useState("");

  const addressToSave = latestScan.normalizedAddress || latestScan.rawAddress;
  const canSave = Boolean(addressToSave) && latestScan.status !== "empty";

  function handleSubmit(event) {
    event.preventDefault();

    if (!canSave) {
      return;
    }

    onSave({
      label,
      note: note.trim(),
    });

    setNote("");
  }

  return (
    <aside className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-2xl bg-emerald-500/10 p-3">
          <BookmarkPlus className="h-6 w-6 text-emerald-400" />
        </div>

        <div>
          <h2 className="text-2xl font-bold">Watchlist</h2>
          <p className="text-sm text-slate-400">
            Save addresses and your safety notes locally.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mb-6 space-y-3">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-300">
            Current address
          </label>

          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-3 font-mono text-sm text-slate-300">
            {addressToSave || "Scan an address first"}
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-300">
            Label
          </label>

          <select
            value={label}
            onChange={(event) => setLabel(event.target.value)}
            className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-emerald-400"
          >
            <option>Safe</option>
            <option>Watch</option>
            <option>Risky</option>
            <option>Unknown</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-300">
            Note
          </label>

          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Example: verify official source before using..."
            rows="3"
            className="w-full resize-none rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-emerald-400"
          />
        </div>

        <button
          type="submit"
          disabled={!canSave}
          className="w-full rounded-2xl bg-emerald-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
        >
          Save to watchlist
        </button>
      </form>

      <div>
        <h3 className="mb-3 text-lg font-semibold">
          Saved addresses ({watchlist.length})
        </h3>

        {watchlist.length === 0 ? (
          <p className="text-sm text-slate-400">
            No saved addresses yet. Scan one and save it here.
          </p>
        ) : (
          <div className="space-y-3">
            {watchlist.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4"
              >
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-sm text-slate-200">
                      {shortenAddress(item.address)}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Saved {formatSavedTime(item.savedAt)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    className="rounded-xl border border-red-500/30 p-2 text-red-300 transition hover:bg-red-500/10"
                    aria-label="Remove address from watchlist"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div
                  className={`mb-3 w-fit rounded-full border px-3 py-1 text-xs font-semibold ${
                    labelStyles[item.label] || labelStyles.Unknown
                  }`}
                >
                  {item.label}
                </div>

                <p className="text-sm text-slate-400">
                  Score: {item.score === null ? "—" : `${item.score}/100`} ·{" "}
                  {item.riskLevel}
                </p>

                {item.note && (
                  <p className="mt-3 rounded-xl border border-slate-800 bg-slate-900 p-3 text-sm text-slate-300">
                    {item.note}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}

export default WatchlistPanel;
