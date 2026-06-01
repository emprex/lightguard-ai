import { useState } from "react";
import { Search } from "lucide-react";

function AddressScanner({ onScan, isScanning }) {
  const [address, setAddress] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    onScan(address);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-xl"
    >
      <label className="mb-3 block text-sm font-medium text-slate-300">
        Address to scan
      </label>

      <div className="flex flex-col gap-3 md:flex-row">
        <input
          value={address}
          onChange={(event) => setAddress(event.target.value)}
          placeholder="Paste wallet, token, or contract address here..."
          className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-4 text-white outline-none transition focus:border-emerald-400"
        />

        <button
          type="submit"
          disabled={isScanning}
          className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-6 py-4 font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-slate-600 disabled:text-slate-300"
        >
          <Search className="h-5 w-5" />
          {isScanning ? "Scanning..." : "Scan"}
        </button>
      </div>

      <p className="mt-4 text-sm text-slate-400">
        This scanner is read-only. It does not connect your wallet or ask for a
        signature.
      </p>
    </form>
  );
}

export default AddressScanner;
