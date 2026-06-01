import { useMemo, useState } from "react";
import {
  CheckCircle2,
  ClipboardCheck,
  RotateCcw,
  ShieldAlert,
} from "lucide-react";

const STORAGE_KEY = "lightguard_release_checklist_v1";

const tests = [
  {
    id: "scanner-invalid",
    category: "Scanner",
    title: "Invalid address scan",
    steps: "Scan: hello",
    expected: "The app shows Invalid address and does not crash.",
  },
  {
    id: "scanner-zero",
    category: "Scanner",
    title: "Zero address scan",
    steps: "Scan: 0x0000000000000000000000000000000000000000",
    expected: "The app shows Zero address warning and risk result.",
  },
  {
    id: "scanner-valid",
    category: "Scanner",
    title: "Valid address scan",
    steps: "Scan: 0x742d35Cc6634C0532925a3b844Bc454e4438f44e",
    expected: "The app shows a risk score, confidence, and recommended action.",
  },
  {
    id: "watchlist-save",
    category: "Watchlist",
    title: "Save address to watchlist",
    steps: "Scan an address, go to Watchlist, add label and note, save it.",
    expected: "The address appears in saved addresses.",
  },
  {
    id: "watchlist-search",
    category: "Watchlist",
    title: "Search and filter watchlist",
    steps: "Search by note, then filter by Risky, Watch, Safe, or Unknown.",
    expected: "Only matching saved addresses appear.",
  },
  {
    id: "backup-export",
    category: "Backup",
    title: "Export backup",
    steps: "Go to Watchlist and click Export backup.",
    expected: "A JSON backup file downloads.",
  },
  {
    id: "backup-import",
    category: "Backup",
    title: "Import backup",
    steps: "Import your exported JSON file using merge mode.",
    expected: "The app imports valid watchlist items.",
  },
  {
    id: "cloud-login",
    category: "Cloud",
    title: "Magic link login",
    steps: "Go to Cloud, send magic link, open the newest email link.",
    expected: "The app shows your signed-in email.",
  },
  {
    id: "cloud-push-pull",
    category: "Cloud",
    title: "Push and pull watchlist",
    steps: "Click Push local to cloud, then Pull cloud to local.",
    expected: "Both actions complete without errors.",
  },
  {
    id: "cloud-scan-history",
    category: "Cloud",
    title: "Cloud scan history",
    steps: "Sign in, scan an address, then check Cloud scan history.",
    expected: "The scan appears in cloud history.",
  },
  {
    id: "sources-official",
    category: "Sources",
    title: "Official address matching",
    steps: "Add a test official address, scan the same address, check Sources.",
    expected: "The app shows Official match found.",
  },
  {
    id: "security-tab",
    category: "Security",
    title: "Security checklist visible",
    steps: "Open the Security tab.",
    expected: "Security hardening checklist appears.",
  },
  {
    id: "env-ignored",
    category: "Security",
    title: ".env.local ignored by Git",
    steps: "Run: git status --ignored -s | grep .env.local",
    expected: "Terminal shows: !! .env.local",
  },
  {
    id: "build-test",
    category: "Build",
    title: "Production build passes",
    steps: "Run: npm run build",
    expected: "Build completes successfully.",
  },
  {
    id: "mobile-layout",
    category: "UX",
    title: "Mobile layout check",
    steps: "Open browser dev tools and test mobile screen size.",
    expected: "Tabs, cards, and forms remain usable on small screens.",
  },
];

function loadCheckedItems() {
  try {
    const savedData = localStorage.getItem(STORAGE_KEY);

    if (!savedData) {
      return {};
    }

    return JSON.parse(savedData);
  } catch {
    return {};
  }
}

function saveCheckedItems(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function ReleaseChecklist() {
  const [checkedItems, setCheckedItems] = useState(() => loadCheckedItems());

  const completedCount = useMemo(() => {
    return tests.filter((test) => checkedItems[test.id]).length;
  }, [checkedItems]);

  const progressPercent = Math.round((completedCount / tests.length) * 100);

  const categories = useMemo(() => {
    return [...new Set(tests.map((test) => test.category))];
  }, []);

  function toggleTest(testId) {
    setCheckedItems((currentItems) => {
      const nextItems = {
        ...currentItems,
        [testId]: !currentItems[testId],
      };

      saveCheckedItems(nextItems);
      return nextItems;
    });
  }

  function resetChecklist() {
    localStorage.removeItem(STORAGE_KEY);
    setCheckedItems({});
  }

  return (
    <section className="space-y-6">
      <aside className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-2xl bg-emerald-500/10 p-3">
            <ClipboardCheck className="h-6 w-6 text-emerald-400" />
          </div>

          <div>
            <h2 className="text-2xl font-bold">Release checklist</h2>
            <p className="text-sm text-slate-400">
              Tick each test after you manually confirm it works.
            </p>
          </div>
        </div>

        <div className="mb-5 rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="font-semibold text-slate-200">
              Progress: {completedCount}/{tests.length}
            </p>

            <p className="text-sm text-slate-400">{progressPercent}%</p>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={resetChecklist}
          className="flex items-center justify-center gap-2 rounded-2xl border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-300 transition hover:bg-slate-800"
        >
          <RotateCcw className="h-4 w-4" />
          Reset checklist
        </button>
      </aside>

      {categories.map((category) => (
        <aside
          key={category}
          className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-xl"
        >
          <h3 className="mb-4 text-2xl font-bold">{category}</h3>

          <div className="space-y-3">
            {tests
              .filter((test) => test.category === category)
              .map((test) => {
                const isChecked = Boolean(checkedItems[test.id]);

                return (
                  <label
                    key={test.id}
                    className={`block cursor-pointer rounded-2xl border p-4 transition ${
                      isChecked
                        ? "border-emerald-500/40 bg-emerald-950/20"
                        : "border-slate-800 bg-slate-950/60 hover:border-emerald-500/30"
                    }`}
                  >
                    <div className="flex gap-3">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleTest(test.id)}
                        className="mt-1 h-5 w-5 accent-emerald-500"
                      />

                      <div className="flex-1">
                        <div className="mb-2 flex items-center gap-2">
                          <p className="font-semibold text-slate-100">
                            {test.title}
                          </p>

                          {isChecked && (
                            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                          )}
                        </div>

                        <p className="text-sm text-slate-400">
                          <span className="font-semibold text-slate-300">
                            Steps:
                          </span>{" "}
                          {test.steps}
                        </p>

                        <p className="mt-1 text-sm text-slate-400">
                          <span className="font-semibold text-slate-300">
                            Expected:
                          </span>{" "}
                          {test.expected}
                        </p>
                      </div>
                    </div>
                  </label>
                );
              })}
          </div>
        </aside>
      ))}

      <aside className="rounded-3xl border border-yellow-500/30 bg-yellow-950/20 p-6 shadow-xl">
        <div className="mb-3 flex items-center gap-2">
          <ShieldAlert className="h-5 w-5 text-yellow-300" />
          <h2 className="text-2xl font-bold text-yellow-100">
            Release rule
          </h2>
        </div>

        <p className="text-sm text-yellow-100/80">
          Do not deploy until all critical tests pass: scanner, watchlist,
          backup, cloud login, cloud sync, security checklist, and production
          build.
        </p>
      </aside>
    </section>
  );
}

export default ReleaseChecklist;
