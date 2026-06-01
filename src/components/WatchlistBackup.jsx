import { useRef, useState } from "react";
import { Download, FileUp, ShieldAlert } from "lucide-react";
import {
  downloadWatchlistBackup,
  normalizeBackupItems,
  readBackupFile,
} from "../utils/watchlistBackup";

function WatchlistBackup({ watchlist, onImport }) {
  const fileInputRef = useRef(null);
  const [importMode, setImportMode] = useState("merge");
  const [message, setMessage] = useState("");

  const canExport = watchlist.length > 0;

  function handleExport() {
    if (!canExport) {
      setMessage("There is nothing to export yet.");
      return;
    }

    downloadWatchlistBackup(watchlist);
    setMessage(`Exported ${watchlist.length} saved address(es).`);
  }

  async function handleImportFile(event) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    try {
      const backupData = await readBackupFile(file);
      const importedItems = normalizeBackupItems(backupData);

      if (importedItems.length === 0) {
        setMessage("No valid watchlist items were found in this file.");
        return;
      }

      onImport(importedItems, importMode);

      setMessage(
        `Imported ${importedItems.length} item(s) using ${importMode} mode.`
      );
    } catch (error) {
      setMessage(error.message || "Import failed.");
    } finally {
      event.target.value = "";
    }
  }

  function openFilePicker() {
    fileInputRef.current?.click();
  }

  return (
    <aside className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-2xl bg-emerald-500/10 p-3">
          <ShieldAlert className="h-6 w-6 text-emerald-400" />
        </div>

        <div>
          <h2 className="text-2xl font-bold">Backup</h2>
          <p className="text-sm text-slate-400">
            Export or restore your watchlist as a JSON file.
          </p>
        </div>
      </div>

      <div className="mb-4 rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
        <p className="text-sm text-slate-400">Saved addresses</p>
        <p className="mt-1 text-3xl font-bold">{watchlist.length}</p>
      </div>

      <div className="space-y-3">
        <button
          type="button"
          onClick={handleExport}
          disabled={!canExport}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
        >
          <Download className="h-5 w-5" />
          Export backup
        </button>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-300">
            Import mode
          </label>

          <select
            value={importMode}
            onChange={(event) => setImportMode(event.target.value)}
            className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-emerald-400"
          >
            <option value="merge">Merge with current watchlist</option>
            <option value="replace">Replace current watchlist</option>
          </select>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          onChange={handleImportFile}
          className="hidden"
        />

        <button
          type="button"
          onClick={openFilePicker}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-500/40 px-5 py-3 font-semibold text-emerald-300 transition hover:bg-emerald-500/10"
        >
          <FileUp className="h-5 w-5" />
          Import backup
        </button>
      </div>

      <div className="mt-5 rounded-2xl border border-yellow-500/30 bg-yellow-950/20 p-4">
        <p className="font-semibold text-yellow-200">Security note</p>
        <p className="mt-2 text-sm text-yellow-100/80">
          Only import backup files you created yourself. Do not import random
          files from strangers.
        </p>
      </div>

      {message && (
        <p className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/60 p-3 text-sm text-slate-300">
          {message}
        </p>
      )}
    </aside>
  );
}

export default WatchlistBackup;
