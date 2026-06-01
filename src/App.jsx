import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import AccountDashboard from "./components/AccountDashboard";
import AddressScanner from "./components/AddressScanner";
import CloudScanHistory from "./components/CloudScanHistory";
import OfficialSourcePanel from "./components/OfficialSourcePanel";
import ScanHistory from "./components/ScanHistory";
import ScanResultCard from "./components/ScanResultCard";
import SyncPanel from "./components/SyncPanel";
import WatchlistBackup from "./components/WatchlistBackup";
import WatchlistPanel from "./components/WatchlistPanel";
import { scanAddress } from "./utils/scanAddress";
import {
  createWatchlistItem,
  loadWatchlist,
  removeWatchlistItem,
  saveWatchlist,
  upsertWatchlistItem,
} from "./utils/watchlistStorage";
import { mergeWatchlists, replaceWatchlist } from "./utils/watchlistBackup";
import {
  enhanceScanResultWithExplorer,
  enhanceScanResultWithExplorerError,
  getAddressExplorerData,
} from "./services/lightscanApi";
import {
  deleteCloudWatchlistItem,
  fetchCloudWatchlist,
  getCurrentSession,
  onAuthChange,
  pushWatchlistToCloud,
  sendMagicLink,
  signOut,
} from "./services/watchlistSyncService";
import {
  fetchCloudScanHistory,
  saveCloudScan,
} from "./services/cloudScanHistoryService";

function App() {
  const [latestScan, setLatestScan] = useState(scanAddress(""));
  const [scanHistory, setScanHistory] = useState([]);
  const [watchlist, setWatchlist] = useState(() => loadWatchlist());
  const [isScanning, setIsScanning] = useState(false);
  const [session, setSession] = useState(null);
  const [cloudWatchlistCount, setCloudWatchlistCount] = useState(0);
  const [cloudScanHistory, setCloudScanHistory] = useState([]);
  const [cloudScanCount, setCloudScanCount] = useState(0);
  const [lastSyncAt, setLastSyncAt] = useState(null);
  const [isAccountLoading, setIsAccountLoading] = useState(false);

  useEffect(() => {
    saveWatchlist(watchlist);
  }, [watchlist]);

  useEffect(() => {
    getCurrentSession()
      .then((currentSession) => setSession(currentSession))
      .catch(() => setSession(null));

    return onAuthChange((newSession) => {
      setSession(newSession);
    });
  }, []);

  useEffect(() => {
    if (!session?.user?.id) {
      setCloudWatchlistCount(0);
      setCloudScanHistory([]);
      setCloudScanCount(0);
      setLastSyncAt(null);
      return;
    }

    refreshAccountData();
  }, [session]);

  async function refreshAccountData() {
    if (!session?.user?.id) {
      return;
    }

    setIsAccountLoading(true);

    try {
      const [cloudWatchlist, cloudScans] = await Promise.all([
        fetchCloudWatchlist(session.user.id),
        fetchCloudScanHistory(session.user.id, 10),
      ]);

      setCloudWatchlistCount(cloudWatchlist.length);
      setCloudScanHistory(cloudScans.items);
      setCloudScanCount(cloudScans.count);
      setLastSyncAt(new Date().toISOString());
    } finally {
      setIsAccountLoading(false);
    }
  }

  function addToHistory(result) {
    if (result.status === "empty") {
      return;
    }

    setScanHistory((currentHistory) => [result, ...currentHistory].slice(0, 5));
  }

  async function recordScan(result) {
    addToHistory(result);

    if (!session?.user?.id || result.status === "empty") {
      return;
    }

    try {
      const savedScan = await saveCloudScan(result, session.user.id);

      if (savedScan) {
        setCloudScanHistory((currentScans) =>
          [savedScan, ...currentScans].slice(0, 10)
        );
        setCloudScanCount((currentCount) => currentCount + 1);
        setLastSyncAt(new Date().toISOString());
      }
    } catch (error) {
      console.warn("Could not save cloud scan:", error);
    }
  }

  function handleSaveToWatchlist(details) {
    const addressToSave = latestScan.normalizedAddress || latestScan.rawAddress;

    if (!addressToSave || latestScan.status === "empty") {
      return;
    }

    const newItem = createWatchlistItem(latestScan, details);

    setWatchlist((currentWatchlist) =>
      upsertWatchlistItem(currentWatchlist, newItem)
    );
  }

  async function handleRemoveFromWatchlist(itemId) {
    const itemToRemove = watchlist.find((item) => item.id === itemId);

    setWatchlist((currentWatchlist) =>
      removeWatchlistItem(currentWatchlist, itemId)
    );

    if (session?.user?.id && itemToRemove?.address) {
      try {
        await deleteCloudWatchlistItem(itemToRemove.address, session.user.id);
        await refreshAccountData();
      } catch (error) {
        console.warn("Could not remove cloud item:", error);
      }
    }
  }

  function handleImportWatchlist(importedItems, mode) {
    setWatchlist((currentWatchlist) => {
      if (mode === "replace") {
        return replaceWatchlist(importedItems);
      }

      return mergeWatchlists(currentWatchlist, importedItems);
    });
  }

  async function handlePushToCloud() {
    if (!session?.user?.id) {
      throw new Error("You must be signed in first.");
    }

    const syncedItems = await pushWatchlistToCloud(watchlist, session.user.id);
    setWatchlist((currentWatchlist) =>
      mergeWatchlists(currentWatchlist, syncedItems)
    );

    await refreshAccountData();
  }

  async function handlePullFromCloud() {
    if (!session?.user?.id) {
      throw new Error("You must be signed in first.");
    }

    const cloudItems = await fetchCloudWatchlist(session.user.id);
    setWatchlist((currentWatchlist) =>
      mergeWatchlists(currentWatchlist, cloudItems)
    );

    await refreshAccountData();
  }

  async function handleScan(address) {
    const localResult = scanAddress(address);

    setLatestScan(localResult);

    if (localResult.status === "empty" || localResult.status === "invalid") {
      await recordScan(localResult);
      return;
    }

    setIsScanning(true);

    try {
      const explorerData = await getAddressExplorerData(
        localResult.normalizedAddress
      );

      const enhancedResult = enhanceScanResultWithExplorer(
        localResult,
        explorerData
      );

      setLatestScan(enhancedResult);
      await recordScan(enhancedResult);
    } catch (error) {
      const errorResult = enhanceScanResultWithExplorerError(
        localResult,
        error
      );

      setLatestScan(errorResult);
      await recordScan(errorResult);
    } finally {
      setIsScanning(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-white">
      <section className="mx-auto max-w-7xl">
        <div className="mb-10 rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-2xl bg-emerald-500/10 p-3">
              <ShieldCheck className="h-8 w-8 text-emerald-400" />
            </div>

            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-emerald-400">
                LightGuard AI
              </p>

              <h1 className="text-3xl font-bold md:text-5xl">
                Lightchain Safety Scanner
              </h1>
            </div>
          </div>

          <p className="max-w-3xl text-lg text-slate-300">
            A read-only scanner for wallet, token, and contract addresses.
            Phase 11 adds an account dashboard and cloud scan history so signed
            in users can review previous scans.
          </p>
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-6">
            <AddressScanner onScan={handleScan} isScanning={isScanning} />
            <ScanResultCard result={latestScan} isScanning={isScanning} />
            <OfficialSourcePanel latestScan={latestScan} />
          </div>

          <div className="space-y-6">
            <AccountDashboard
              session={session}
              localWatchlistCount={watchlist.length}
              cloudWatchlistCount={cloudWatchlistCount}
              cloudScanCount={cloudScanCount}
              lastSyncAt={lastSyncAt}
              isLoading={isAccountLoading}
              onRefresh={refreshAccountData}
            />

            <SyncPanel
              session={session}
              watchlistCount={watchlist.length}
              onSendMagicLink={sendMagicLink}
              onSignOut={signOut}
              onPushToCloud={handlePushToCloud}
              onPullFromCloud={handlePullFromCloud}
            />

            <CloudScanHistory
              session={session}
              scans={cloudScanHistory}
              totalCount={cloudScanCount}
            />

            <WatchlistPanel
              latestScan={latestScan}
              watchlist={watchlist}
              onSave={handleSaveToWatchlist}
              onRemove={handleRemoveFromWatchlist}
            />

            <WatchlistBackup
              watchlist={watchlist}
              onImport={handleImportWatchlist}
            />

            <ScanHistory history={scanHistory} />

            <aside className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
              <h2 className="mb-4 text-2xl font-bold">Safety rules</h2>

              <div className="space-y-4 text-slate-300">
                <p>
                  Never share your seed phrase or private key with any website,
                  app, or person.
                </p>

                <p>
                  Never send funds to an address just because it appears in a
                  Telegram, X, Discord, or random website post.
                </p>

                <p>
                  Always verify contract addresses from official sources before
                  swapping or transferring tokens.
                </p>

                <p>
                  This scanner is read-only. It does not connect your wallet and
                  does not ask you to sign anything.
                </p>

                <p>
                  Only import backup files you created yourself. Never import
                  unknown files from strangers.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </main>
  );
}

export default App;
