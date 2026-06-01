const BACKUP_TYPE = "lightguard_watchlist_backup_v1";

const VALID_LABELS = ["Safe", "Watch", "Risky", "Unknown"];

function safeString(value, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function safeScore(value) {
  if (typeof value !== "number") {
    return null;
  }

  return Math.max(0, Math.min(100, value));
}

function safeDate(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString();
  }

  return date.toISOString();
}

export function buildWatchlistBackup(watchlist) {
  return {
    type: BACKUP_TYPE,
    app: "LightGuard AI",
    version: 1,
    exportedAt: new Date().toISOString(),
    itemCount: watchlist.length,
    items: watchlist,
  };
}

export function downloadWatchlistBackup(watchlist) {
  const backup = buildWatchlistBackup(watchlist);
  const json = JSON.stringify(backup, null, 2);

  const blob = new Blob([json], {
    type: "application/json",
  });

  const url = URL.createObjectURL(blob);
  const today = new Date().toISOString().slice(0, 10);
  const filename = `lightguard-watchlist-${today}.json`;

  const link = document.createElement("a");
  link.href = url;
  link.download = filename;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

export function readBackupFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      try {
        const parsedData = JSON.parse(reader.result);
        resolve(parsedData);
      } catch {
        reject(new Error("This file is not valid JSON."));
      }
    };

    reader.onerror = () => {
      reject(new Error("Could not read the selected file."));
    };

    reader.readAsText(file);
  });
}

export function normalizeBackupItems(backupData) {
  const rawItems = Array.isArray(backupData)
    ? backupData
    : Array.isArray(backupData?.items)
      ? backupData.items
      : [];

  return rawItems
    .map((item, index) => {
      const address = safeString(item.address).trim();

      if (!address) {
        return null;
      }

      const label = VALID_LABELS.includes(item.label)
        ? item.label
        : "Unknown";

      return {
        id: safeString(item.id, `${Date.now()}-${index}-${address}`),
        address,
        label,
        note: safeString(item.note),
        title: safeString(item.title, "Imported address"),
        riskLevel: safeString(item.riskLevel, "Unknown"),
        score: safeScore(item.score),
        savedAt: safeDate(item.savedAt),
      };
    })
    .filter(Boolean);
}

export function mergeWatchlists(currentWatchlist, importedWatchlist) {
  const byAddress = new Map();

  currentWatchlist.forEach((item) => {
    byAddress.set(item.address.toLowerCase(), item);
  });

  importedWatchlist.forEach((item) => {
    byAddress.set(item.address.toLowerCase(), item);
  });

  return Array.from(byAddress.values()).sort((a, b) => {
    return new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime();
  });
}

export function replaceWatchlist(importedWatchlist) {
  return [...importedWatchlist].sort((a, b) => {
    return new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime();
  });
}
