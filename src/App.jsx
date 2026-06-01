import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import AddressScanner from "./components/AddressScanner";
import OfficialSourcePanel from "./components/OfficialSourcePanel";
import ScanHistory from "./components/ScanHistory";
import ScanResultCard from "./components/ScanResultCard";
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

function App() {
  const [latestScan, setLatestScan] = useState(scanAddress(""));
  const [scanHistory, setScanHistory] = useState([]);
  const [watchlist, setWatchlist] = useState(() => loadWatchlist());
  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    saveWatchlist(watchlist);
  }, [watchlist]);

  function addToHistory(result) {
    if (result.status === "empty") {
      return;
    }

    setScanHistory((currentHistory) => [result, ...currentHistory].slice(0, 5));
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

  function handleRemoveFromWatchlist(itemId) {
    setWatchlist((currentWatchlist) =>
      removeWatchlistItem(currentWatchlist, itemId)
    );
  }

  function handleImportWatchlist(importedItems, mode) {
    setWatchlist((currentWatchlist) => {
      if (mode === "replace") {
        return replaceWatchlist(importedItems);
      }

      return mergeWatchlists(currentWatchlist, importedItems);
    });
  }

  async function handleScan(address) {
    const localResult = scanAddress(address);

    setLatestScan(localResult);

    if (localResult.status === "empty" || localResult.status === "invalid") {
      addToHistory(localResult);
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
      addToHistory(enhancedResult);
    } catch (error) {
      const errorResult = enhanceScanResultWithExplorerError(
        localResult,
        error
      );

      setLatestScan(errorResult);
      addToHistory(errorResult);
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
            Phase 9 adds official source verification so users learn to compare
            scanned addresses with trusted project links before interacting.
          </p>
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-6">
            <AddressScanner onScan={handleScan} isScanning={isScanning} />
            <ScanResultCard result={latestScan} isScanning={isScanning} />
            <OfficialSourcePanel latestScan={latestScan} />
          </div>

          <div className="space-y-6">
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
