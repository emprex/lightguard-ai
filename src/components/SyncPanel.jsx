import { useState } from "react";
import { Cloud, LogOut, Mail, RefreshCw, UploadCloud } from "lucide-react";
import { isSupabaseConfigured } from "../lib/supabaseClient";

function SyncPanel({
  session,
  watchlistCount,
  onSendMagicLink,
  onSignOut,
  onPullFromCloud,
  onPushToCloud,
}) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isWorking, setIsWorking] = useState(false);

  async function runAction(action, successMessage) {
    setIsWorking(true);
    setMessage("");

    try {
      await action();
      setMessage(successMessage);
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
    } finally {
      setIsWorking(false);
    }
  }

  function handleMagicLink(event) {
    event.preventDefault();

    if (!email.trim()) {
      setMessage("Enter your email first.");
      return;
    }

    runAction(
      () => onSendMagicLink(email.trim()),
      "Magic link sent. Check your email."
    );
  }

  if (!isSupabaseConfigured) {
    return (
      <aside className="rounded-3xl border border-yellow-500/30 bg-yellow-950/20 p-6 shadow-xl">
        <div className="mb-3 flex items-center gap-3">
          <Cloud className="h-6 w-6 text-yellow-300" />
          <h2 className="text-2xl font-bold">Cloud sync</h2>
        </div>

        <p className="text-sm text-yellow-100/80">
          Supabase is not configured yet. Add your project URL and anon key to
          <span className="font-mono"> .env.local </span>
          and restart the dev server.
        </p>
      </aside>
    );
  }

  return (
    <aside className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-2xl bg-emerald-500/10 p-3">
          <Cloud className="h-6 w-6 text-emerald-400" />
        </div>

        <div>
          <h2 className="text-2xl font-bold">Cloud sync</h2>
          <p className="text-sm text-slate-400">
            Sync your local watchlist with Supabase.
          </p>
        </div>
      </div>

      <div className="mb-5 rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
        <p className="text-sm text-slate-400">Local saved addresses</p>
        <p className="mt-1 text-3xl font-bold">{watchlistCount}</p>
      </div>

      {session ? (
        <div className="space-y-3">
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-4">
            <p className="font-semibold text-emerald-300">Signed in</p>
            <p className="mt-1 break-all text-sm text-emerald-100/80">
              {session.user.email}
            </p>
          </div>

          <button
            type="button"
            disabled={isWorking}
            onClick={() =>
              runAction(
                onPushToCloud,
                "Local watchlist pushed to Supabase."
              )
            }
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
          >
            <UploadCloud className="h-5 w-5" />
            Push local to cloud
          </button>

          <button
            type="button"
            disabled={isWorking}
            onClick={() =>
              runAction(
                onPullFromCloud,
                "Cloud watchlist loaded into the app."
              )
            }
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-500/40 px-5 py-3 font-semibold text-emerald-300 transition hover:bg-emerald-500/10 disabled:cursor-not-allowed disabled:border-slate-700 disabled:text-slate-500"
          >
            <RefreshCw className="h-5 w-5" />
            Pull cloud to local
          </button>

          <button
            type="button"
            disabled={isWorking}
            onClick={() => runAction(onSignOut, "Signed out.")}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-red-500/40 px-5 py-3 font-semibold text-red-300 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:border-slate-700 disabled:text-slate-500"
          >
            <LogOut className="h-5 w-5" />
            Sign out
          </button>
        </div>
      ) : (
        <form onSubmit={handleMagicLink} className="space-y-3">
          <label className="block text-sm font-medium text-slate-300">
            Email for magic link
          </label>

          <input
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-emerald-400"
          />

          <button
            type="submit"
            disabled={isWorking}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
          >
            <Mail className="h-5 w-5" />
            Send magic link
          </button>
        </form>
      )}

      {message && (
        <p className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/60 p-3 text-sm text-slate-300">
          {message}
        </p>
      )}

      <div className="mt-5 rounded-2xl border border-yellow-500/30 bg-yellow-950/20 p-4">
        <p className="font-semibold text-yellow-200">Security note</p>
        <p className="mt-2 text-sm text-yellow-100/80">
          Cloud sync stores your saved addresses and notes. It never stores your
          seed phrase, private key, or wallet permissions.
        </p>
      </div>
    </aside>
  );
}

export default SyncPanel;
