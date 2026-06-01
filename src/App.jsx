import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import AccountDashboard from "./components/AccountDashboard";
import AddressScanner from "./components/AddressScanner";
import AppNavigation from "./components/AppNavigation";
import AutoSyncStatus from "./components/AutoSyncStatus";
import CloudScanHistory from "./components/CloudScanHistory";
import OfficialAddressManager from "./components/OfficialAddressManager";
import OfficialSourcePanel from "./components/OfficialSourcePanel";
import ReleaseChecklist from "./components/ReleaseChecklist";
import ScanHistory from "./components/ScanHistory";
import ScanResultCard from "./components/ScanResultCard";
import SecurityChecklist from "./components/SecurityChecklist";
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
  loadOfficialAddresses,
  removeOfficialAddress,
  saveOfficialAddresses,
  upsertOfficialAddress,
} from "./utils/officialAddressStorage";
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
  saveWatchlistItemToCloud,
  sendMagicLink,
  signOut,
} from "./services/watchlistSyncService";
import {
  fetchCloudScanHistory,
  saveCloudScan,
} from "./services/cloudScanHistoryService";

function SafetyRules() {
  return (
    <aside className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
      <h2 className="mb-4 text-2xl font-bold">Safety rules</h2>

      <div className="space-y-4 text-slate-300">
        <p>
          Never share your seed phrase or private key with any website, app, or
          person.
        </p>

        <p>
          Never send funds to an address just because it appears in a Telegram,
          X, Discord, or random website post.
        </p>

        <p>
          Always verify contract addresses from official sources before swapping
          or transferring tokens.
        </p>

        <p>
          This scanner is read-only. It does not connect your wallet and does
          not ask you to sign anything.
        </p>

        <p>
          Only import backup files you created yourself. Never import unknown
          files from strangers.
        </p>
      </div>
    </aside>
  );
}

function SectionHeader({ title, description }) {
  return (
    <div className="mb-6 rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl">
      <h2 className="text-2xl font-bold md:text-3xl">{title}</h2>
      <p className="mt-2 max-w-3xl text-slate-300">{description}</p>
    </div>
  );
}

function App() {
  const [activeSection, setActiveSection] = useState("scanner");
  const [latestScan, setLatestScan] = useState(scanAddress(""));
  const [scanHistory, setScanHistory] = useState([]);
  const [watchlist, setWatchlist] = useState(() => loadWatchlist());
  const [officialAddresses, setOfficialAddresses] = useState(() =>
    loadOfficialAddresses()
  );
  const [isScanning, setIsScanning] = useState(false);
  const [session, setSession] = useState(null);
  const [cloudWatchlistCount, setCloudWatchlistCount] = useState(0);
  const [cloudScanHistory, setCloudScanHistory] = useState([]);
  const [cloudScanCount, setCloudScanCount] = useState(0);
  const [lastSyncAt, setLastSyncAt] = useState(null);
  const [isAccountLoading, setIsAccountLoading] = useState(false);
  const [autoSyncStatus, setAutoSyncStatus] = useState("idle");
  const [autoSyncMessage, setAutoSyncMessage] = useState("");
  const [lastAutoSyncAt, setLastAutoSyncAt] = useState(null);

  useEffect(() => {
    saveWatchlist(watchlist);
  }, [watchlist]);

  useEffect(() => {
    saveOfficialAddresses(officialAddresses);
  }, [officialAddresses]);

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
      setAutoSyncStatus("idle");
      setAutoSyncMessage("");
      setLastAutoSyncAt(null);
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

  async function autoSyncWatchlistItem(newItem) {
    if (!session?.user?.id) {
      return;
    }

    setAutoSyncStatus("syncing");
    setAutoSyncMessage("Saving watchlist item to Supabase...");

    try {
      const syncedItem = await saveWatchlistItemToCloud(
        newItem,
        session.user.id
      );

      setWatchlist((currentWatchlist) =>
        upsertWatchlistItem(currentWatchlist, syncedItem)
      );

      setCloudWatchlistCount((currentCount) => {
        const alreadyCounted = watchlist.some(
          (item) =>
            item.address.toLowerCase() === syncedItem.address.toLowerCase()
        );

        return alreadyCounted ? currentCount : currentCount + 1;
      });

      setAutoSyncStatus("success");
      setAutoSyncMessage("Watchlist item auto-synced to Supabase.");
      setLastAutoSyncAt(new Date().toISOString());
      setLastSyncAt(new Date().toISOString());
    } catch (error) {
      console.warn("Auto-sync save failed:", error);
      setAutoSyncStatus("error");
      setAutoSyncMessage(
        error.message || "Auto-sync failed. Your local item is still saved."
      );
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

    autoSyncWatchlistItem(newItem);
  }

  async function handleRemoveFromWatchlist(itemId) {
    const itemToRemove = watchlist.find((item) => item.id === itemId);

    setWatchlist((currentWatchlist) =>
      removeWatchlistItem(currentWatchlist, itemId)
    );

    if (session?.user?.id && itemToRemove?.address) {
      setAutoSyncStatus("syncing");
      setAutoSyncMessage("Removing watchlist item from Supabase...");

      try {
        await deleteCloudWatchlistItem(itemToRemove.address, session.user.id);
        await refreshAccountData();

        setAutoSyncStatus("success");
        setAutoSyncMessage("Watchlist item removed from Supabase.");
        setLastAutoSyncAt(new Date().toISOString());
      } catch (error) {
        console.warn("Could not remove cloud item:", error);
        setAutoSyncStatus("error");
        setAutoSyncMessage(
          error.message ||
            "Cloud delete failed. The local item was removed, but cloud may still have it."
        );
      }
    }
  }

  function handleAddOfficialAddress(newItem) {
    setOfficialAddresses((currentAddresses) =>
      upsertOfficialAddress(currentAddresses, newItem)
    );
  }

  function handleRemoveOfficialAddress(itemId) {
    setOfficialAddresses((currentAddresses) =>
      removeOfficialAddress(currentAddresses, itemId)
    );
  }

  function handleImportWatchlist(importedItems, mode) {
    setWatchlist((currentWatchlist) => {
      if (mode === "replace") {
        return replaceWatchlist(importedItems);
      }

      return mergeWatchlists(currentWatchlist, importedItems);
    });

    if (session?.user?.id) {
      setAutoSyncStatus("idle");
      setAutoSyncMessage(
        "Imported locally. Use Push local to cloud when you are ready to sync the full imported list."
      );
    }
  }

  async function handlePushToCloud() {
    if (!session?.user?.id) {
      throw new Error("You must be signed in first.");
    }

    const syncedItems = await pushWatchlistToCloud(watchlist, session.user.id);
    setWatchlist((currentWatchlist) =>
      mergeWatchlists(currentWatchlist, syncedItems)
    );

    setAutoSyncStatus("success");
    setAutoSyncMessage("Full watchlist pushed to Supabase.");
    setLastAutoSyncAt(new Date().toISOString());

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

    setAutoSyncStatus("success");
    setAutoSyncMessage("Cloud watchlist pulled into local app.");
    setLastAutoSyncAt(new Date().toISOString());

    await refreshAccountData();
  }

  async function handleScan(address) {
    const localResult = scanAddress(address);

    setLatestScan(localResult);
    setActiveSection("scanner");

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
        <div className="mb-8 rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl">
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
            A read-only safety dashboard for wallet, token, and contract
            addresses. Phase 14 adds a local registry for manually verified
            official addresses.
          </p>
        </div>

        <AppNavigation
          activeSection={activeSection}
          onChangeSection={setActiveSection}
        />

        {activeSection === "scanner" && (
          <section>
            <SectionHeader
              title="Scanner"
              description="Paste an address, run a read-only scan, review the risk score, and check the recommended action."
            />

            <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
              <AddressScanner onScan={handleScan} isScanning={isScanning} />
              <ScanResultCard result={latestScan} isScanning={isScanning} />
            </div>
          </section>
        )}

        {activeSection === "watchlist" && (
          <section>
            <SectionHeader
              title="Watchlist"
              description="Save important addresses, label them, search your notes, and export or import backups."
            />

            <div className="grid gap-6 xl:grid-cols-[1fr_0.8fr]">
              <WatchlistPanel
                latestScan={latestScan}
                watchlist={watchlist}
                onSave={handleSaveToWatchlist}
                onRemove={handleRemoveFromWatchlist}
              />

              <div className="space-y-6">
                <AutoSyncStatus
                  session={session}
                  status={autoSyncStatus}
                  message={autoSyncMessage}
                  lastAutoSyncAt={lastAutoSyncAt}
                />

                <WatchlistBackup
                  watchlist={watchlist}
                  onImport={handleImportWatchlist}
                />
              </div>
            </div>
          </section>
        )}

        {activeSection === "cloud" && (
          <section>
            <SectionHeader
              title="Cloud"
              description="Manage your Supabase account, sync your watchlist, and review cloud scan records."
            />

            <div className="grid gap-6 xl:grid-cols-[0.8fr_1fr]">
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

                <AutoSyncStatus
                  session={session}
                  status={autoSyncStatus}
                  message={autoSyncMessage}
                  lastAutoSyncAt={lastAutoSyncAt}
                />

                <SyncPanel
                  session={session}
                  watchlistCount={watchlist.length}
                  onSendMagicLink={sendMagicLink}
                  onSignOut={signOut}
                  onPushToCloud={handlePushToCloud}
                  onPullFromCloud={handlePullFromCloud}
                />
              </div>

              <CloudScanHistory
                session={session}
                scans={cloudScanHistory}
                totalCount={cloudScanCount}
              />
            </div>
          </section>
        )}

        {activeSection === "sources" && (
          <section>
            <SectionHeader
              title="Official Sources"
              description="Save manually verified official addresses and compare scanned addresses with your trusted local registry."
            />

            <div className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
              <OfficialSourcePanel
                latestScan={latestScan}
                officialAddresses={officialAddresses}
              />

              <div className="space-y-6">
                <OfficialAddressManager
                  officialAddresses={officialAddresses}
                  onAdd={handleAddOfficialAddress}
                  onRemove={handleRemoveOfficialAddress}
                />

                <SafetyRules />
              </div>
            </div>
          </section>
        )}

        {activeSection === "history" && (
          <section>
            <SectionHeader
              title="History"
              description="Review local scans from this session and cloud scans saved to your Supabase account."
            />

            <div className="grid gap-6 xl:grid-cols-[0.8fr_1fr]">
              <ScanHistory history={scanHistory} />

              <CloudScanHistory
                session={session}
                scans={cloudScanHistory}
                totalCount={cloudScanCount}
              />
            </div>
          </section>
        )}

        {activeSection === "security" && (
          <section>
            <SectionHeader
              title="Security"
              description="Review frontend secrets, Supabase safety, read-only behaviour, and deployment risks before going public."
            />

            <SecurityChecklist />
          </section>
        )}


        {activeSection === "release" && (
          <section>
            <SectionHeader
              title="Release Review"
              description="Run the full QA checklist before deployment. This helps catch broken features before real users see the app."
            />

            <ReleaseChecklist />
          </section>
        )}

      </section>
    </main>
  );
}

export default App;
