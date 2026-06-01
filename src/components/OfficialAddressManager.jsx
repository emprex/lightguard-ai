import { useState } from "react";
import { ShieldCheck, Trash2 } from "lucide-react";
import {
  createOfficialAddressItem,
  getOfficialAddressCategories,
} from "../utils/officialAddressStorage";

function shortenAddress(address) {
  if (!address) return "Unknown";
  if (address.length < 14) return address;

  return `${address.slice(0, 8)}...${address.slice(-6)}`;
}

function formatDate(value) {
  if (!value) return "Unknown";

  return new Date(value).toLocaleString([], {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function OfficialAddressManager({ officialAddresses, onAdd, onRemove }) {
  const [form, setForm] = useState({
    name: "",
    address: "",
    category: "Token",
    sourceUrl: "",
    note: "",
  });

  const [message, setMessage] = useState("");

  const categories = getOfficialAddressCategories();

  function updateField(field, value) {
    setForm((currentForm) => ({
      ...currentForm,
      [field]: value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    try {
      const newItem = createOfficialAddressItem(form);
      onAdd(newItem);

      setForm({
        name: "",
        address: "",
        category: "Token",
        sourceUrl: "",
        note: "",
      });

      setMessage("Official address saved locally.");
    } catch (error) {
      setMessage(error.message || "Could not save official address.");
    }
  }

  return (
    <aside className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-2xl bg-emerald-500/10 p-3">
          <ShieldCheck className="h-6 w-6 text-emerald-400" />
        </div>

        <div>
          <h2 className="text-2xl font-bold">Manage official addresses</h2>
          <p className="text-sm text-slate-400">
            Add only addresses you manually verified from trusted sources.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mb-6 space-y-3">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-300">
            Name
          </label>

          <input
            value={form.name}
            onChange={(event) => updateField("name", event.target.value)}
            placeholder="Example: Official token contract"
            className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-emerald-400"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-300">
            Address
          </label>

          <input
            value={form.address}
            onChange={(event) => updateField("address", event.target.value)}
            placeholder="0x..."
            className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 font-mono text-sm text-white outline-none focus:border-emerald-400"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-300">
            Category
          </label>

          <select
            value={form.category}
            onChange={(event) => updateField("category", event.target.value)}
            className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-emerald-400"
          >
            {categories.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-300">
            Source URL
          </label>

          <input
            value={form.sourceUrl}
            onChange={(event) => updateField("sourceUrl", event.target.value)}
            placeholder="https://official-source..."
            className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-emerald-400"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-300">
            Verification note
          </label>

          <textarea
            value={form.note}
            onChange={(event) => updateField("note", event.target.value)}
            placeholder="Example: Verified from official docs on 2026-06-01."
            rows="3"
            className="w-full resize-none rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-emerald-400"
          />
        </div>

        <button
          type="submit"
          className="w-full rounded-2xl bg-emerald-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400"
        >
          Save official address
        </button>
      </form>

      {message && (
        <p className="mb-5 rounded-2xl border border-slate-800 bg-slate-950/60 p-3 text-sm text-slate-300">
          {message}
        </p>
      )}

      <div className="mb-5 rounded-2xl border border-yellow-500/30 bg-yellow-950/20 p-4">
        <p className="font-semibold text-yellow-200">Verification rule</p>
        <p className="mt-2 text-sm text-yellow-100/80">
          Do not save addresses from random Telegram, X, Discord, or influencer
          posts. Use official docs, official websites, and official explorer
          pages.
        </p>
      </div>

      <div>
        <h3 className="mb-3 text-lg font-semibold">
          Saved official addresses ({officialAddresses.length})
        </h3>

        {officialAddresses.length === 0 ? (
          <p className="text-sm text-slate-400">
            No official addresses saved yet.
          </p>
        ) : (
          <div className="space-y-3">
            {officialAddresses.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4"
              >
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-100">{item.name}</p>
                    <p className="mt-1 font-mono text-sm text-slate-400">
                      {shortenAddress(item.address)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    className="rounded-xl border border-red-500/30 p-2 text-red-300 transition hover:bg-red-500/10"
                    aria-label="Remove official address"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mb-3 w-fit rounded-full border border-emerald-500/40 bg-emerald-950/30 px-3 py-1 text-xs font-semibold text-emerald-300">
                  {item.category}
                </div>

                <p className="text-xs text-slate-500">
                  Verified: {formatDate(item.verifiedAt)}
                </p>

                {item.sourceUrl && (
                  <a
                    href={item.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 block break-all text-sm text-emerald-300 underline"
                  >
                    {item.sourceUrl}
                  </a>
                )}

                {item.note && (
                  <p className="mt-3 rounded-xl border border-slate-800 bg-slate-900 p-3 text-sm text-slate-300">
                    {item.note}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}

export default OfficialAddressManager;
