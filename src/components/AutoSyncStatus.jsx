import { CloudOff, Cloud, Loader2 } from "lucide-react";

const statusStyles = {
  idle: "border-slate-800 bg-slate-900 text-slate-300",
  syncing: "border-yellow-500/30 bg-yellow-950/20 text-yellow-100",
  success: "border-emerald-500/30 bg-emerald-950/20 text-emerald-100",
  error: "border-red-500/30 bg-red-950/20 text-red-100",
};

function formatTime(value) {
  if (!value) return "No auto-sync yet";

  return new Date(value).toLocaleString([], {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function AutoSyncStatus({ session, status, message, lastAutoSyncAt }) {
  const isSignedIn = Boolean(session?.user?.id);

  return (
    <aside
      className={`rounded-3xl border p-6 shadow-xl ${
        statusStyles[status] || statusStyles.idle
      }`}
    >
      <div className="mb-4 flex items-center gap-3">
        <div className="rounded-2xl bg-slate-950/40 p-3">
          {!isSignedIn ? (
            <CloudOff className="h-6 w-6" />
          ) : status === "syncing" ? (
            <Loader2 className="h-6 w-6 animate-spin" />
          ) : (
            <Cloud className="h-6 w-6" />
          )}
        </div>

        <div>
          <h2 className="text-2xl font-bold">Auto-sync status</h2>
          <p className="text-sm opacity-80">
            Automatic watchlist sync for signed-in users.
          </p>
        </div>
      </div>

      {!isSignedIn ? (
        <p className="text-sm opacity-80">
          Sign in from the Cloud section to enable automatic watchlist sync.
        </p>
      ) : (
        <>
          <p className="font-semibold">
            {message || "Auto-sync is ready."}
          </p>

          <p className="mt-2 text-sm opacity-80">
            Last auto-sync: {formatTime(lastAutoSyncAt)}
          </p>
        </>
      )}

      <div className="mt-5 rounded-2xl border border-current/20 bg-slate-950/30 p-4">
        <p className="font-semibold">How it works</p>
        <p className="mt-2 text-sm opacity-80">
          The app updates your local watchlist first, then tries to sync the
          change to Supabase. If cloud sync fails, your local copy remains safe.
        </p>
      </div>
    </aside>
  );
}

export default AutoSyncStatus;
