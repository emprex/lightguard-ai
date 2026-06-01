import { RefreshCw, UserCircle } from "lucide-react";

function formatTime(value) {
  if (!value) return "Not synced yet";

  return new Date(value).toLocaleString([], {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function AccountDashboard({
  session,
  localWatchlistCount,
  cloudWatchlistCount,
  cloudScanCount,
  lastSyncAt,
  isLoading,
  onRefresh,
}) {
  return (
    <aside className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-2xl bg-emerald-500/10 p-3">
          <UserCircle className="h-6 w-6 text-emerald-400" />
        </div>

        <div>
          <h2 className="text-2xl font-bold">Account dashboard</h2>
          <p className="text-sm text-slate-400">
            Your local and cloud account overview.
          </p>
        </div>
      </div>

      {session ? (
        <div className="mb-5 rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-4">
          <p className="font-semibold text-emerald-300">Signed in</p>
          <p className="mt-1 break-all text-sm text-emerald-100/80">
            {session.user.email}
          </p>
        </div>
      ) : (
        <div className="mb-5 rounded-2xl border border-yellow-500/30 bg-yellow-950/20 p-4">
          <p className="font-semibold text-yellow-200">Not signed in</p>
          <p className="mt-1 text-sm text-yellow-100/80">
            Sign in from Cloud sync to unlock cloud dashboard data.
          </p>
        </div>
      )}

      <div className="mb-5 grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
          <p className="text-sm text-slate-500">Local watchlist</p>
          <p className="mt-1 text-2xl font-bold">{localWatchlistCount}</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
          <p className="text-sm text-slate-500">Cloud watchlist</p>
          <p className="mt-1 text-2xl font-bold">
            {session ? cloudWatchlistCount : "—"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
          <p className="text-sm text-slate-500">Cloud scans</p>
          <p className="mt-1 text-2xl font-bold">
            {session ? cloudScanCount : "—"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
          <p className="text-sm text-slate-500">Last sync</p>
          <p className="mt-1 text-sm font-semibold text-slate-200">
            {formatTime(lastSyncAt)}
          </p>
        </div>
      </div>

      <button
        type="button"
        disabled={!session || isLoading}
        onClick={onRefresh}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-500/40 px-5 py-3 font-semibold text-emerald-300 transition hover:bg-emerald-500/10 disabled:cursor-not-allowed disabled:border-slate-700 disabled:text-slate-500"
      >
        <RefreshCw className="h-5 w-5" />
        {isLoading ? "Refreshing..." : "Refresh account data"}
      </button>
    </aside>
  );
}

export default AccountDashboard;
