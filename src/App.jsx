import { useMemo, useState } from "react";
import { isAddress } from "ethers";
import { ShieldCheck, Search, AlertTriangle, Info } from "lucide-react";

function App() {
  const [address, setAddress] = useState("");

  const scanResult = useMemo(() => {
    const cleanAddress = address.trim();

    if (!cleanAddress) {
      return {
        status: "empty",
        title: "Waiting for address",
        risk: "No scan yet",
        message: "Paste a wallet, token, or contract address to begin.",
      };
    }

    if (!isAddress(cleanAddress)) {
      return {
        status: "invalid",
        title: "Invalid address",
        risk: "High risk",
        message:
          "This does not look like a valid EVM-style address. Do not send funds or connect your wallet to unknown addresses.",
      };
    }

    if (cleanAddress === "0x0000000000000000000000000000000000000000") {
      return {
        status: "warning",
        title: "Zero address detected",
        risk: "Warning",
        message:
          "This is the zero address. It is often used for burns, minting records, or empty values. You should not treat it like a normal wallet.",
      };
    }

    return {
      status: "valid",
      title: "Valid address format",
      risk: "Needs more data",
      message:
        "The address format is valid. In the next phases, we will check explorer data, contract verification, token transfers, and activity history.",
    };
  }, [address]);

  const resultStyles = {
    empty: "border-slate-700 bg-slate-900/70",
    invalid: "border-red-500/60 bg-red-950/40",
    warning: "border-yellow-500/60 bg-yellow-950/40",
    valid: "border-emerald-500/60 bg-emerald-950/40",
  };

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-white">
      <section className="mx-auto max-w-5xl">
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
            Paste a wallet, token, or contract address. This first version only
            checks the address format. Later we will connect official blockchain
            data and build a real risk score.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
            <label className="mb-3 block text-sm font-medium text-slate-300">
              Address to scan
            </label>

            <div className="flex flex-col gap-3 md:flex-row">
              <input
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                placeholder="Paste address here, for example 0x..."
                className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-4 text-white outline-none transition focus:border-emerald-400"
              />

              <button className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-6 py-4 font-semibold text-slate-950 transition hover:bg-emerald-400">
                <Search className="h-5 w-5" />
                Scan
              </button>
            </div>

            <div
              className={`mt-6 rounded-3xl border p-6 ${
                resultStyles[scanResult.status]
              }`}
            >
              <div className="mb-3 flex items-center gap-3">
                {scanResult.status === "invalid" ? (
                  <AlertTriangle className="h-6 w-6 text-red-400" />
                ) : (
                  <Info className="h-6 w-6 text-emerald-400" />
                )}

                <h2 className="text-2xl font-bold">{scanResult.title}</h2>
              </div>

              <p className="mb-2 text-sm uppercase tracking-[0.2em] text-slate-400">
                Risk level
              </p>

              <p className="mb-4 text-xl font-semibold">{scanResult.risk}</p>

              <p className="text-slate-300">{scanResult.message}</p>
            </div>
          </div>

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
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}

export default App;
