const STORAGE_KEY = "lightguard_watchlist_v1";

export function loadWatchlist() {
  try {
    const savedData = localStorage.getItem(STORAGE_KEY);

    if (!savedData) {
      return [];
    }

    const parsedData = JSON.parse(savedData);

    if (!Array.isArray(parsedData)) {
      return [];
    }

    return parsedData;
  } catch (error) {
    console.warn("Could not load watchlist:", error);
    return [];
  }
}

export function saveWatchlist(watchlist) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(watchlist));
  } catch (error) {
    console.warn("Could not save watchlist:", error);
  }
}

export function createWatchlistItem(scanResult, details) {
  const address = scanResult.normalizedAddress || scanResult.rawAddress;

  return {
    id: `${Date.now()}-${address}`,
    address,
    label: details.label,
    note: details.note,
    title: scanResult.title,
    riskLevel: scanResult.riskLevel,
    score: scanResult.score,
    savedAt: new Date().toISOString(),
  };
}

export function upsertWatchlistItem(currentWatchlist, newItem) {
  const withoutDuplicate = currentWatchlist.filter(
    (item) => item.address.toLowerCase() !== newItem.address.toLowerCase()
  );

  return [newItem, ...withoutDuplicate].slice(0, 20);
}

export function removeWatchlistItem(currentWatchlist, itemId) {
  return currentWatchlist.filter((item) => item.id !== itemId);
}
