import { useEffect, useMemo, useState } from "react";
import { get } from "./lib/api";
import ListingCard from "./components/ListingCard";

export default function App() {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState("");
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const base = useMemo(
    () => import.meta.env.VITE_API_BASE || "http://localhost:5174",
    []
  );

  const loadLatest = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await get("/api/listings");
      setItems(data?.data || []);
    } catch (e) {
      setError(e?.response?.data?.error || e.message || "Failed to load");
    } finally {
      setLoading(false);
    }
  };

  const doSearch = async (e) => {
    e?.preventDefault();
    setLoading(true);
    setError("");
    try {
      const params = { q };
      if (min) params.min = min;
      if (max) params.max = max;
      const { data } = await get("/api/search", params);
      setItems(data?.data || []);
    } catch (e) {
      setError(e?.response?.data?.error || e.message || "Search failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLatest();
  }, []);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-white/10 bg-black/40 backdrop-blur">
        <div className="container max-w-6xl py-4 text-white">
          <div className="flex items-center justify-between gap-3">
            {/* Logo + Title (keep the writing) */}
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-extrabold tracking-wide text-white">TechTrove</h1>
            </div>

            <a
              href={base + "/api/health"}
              target="_blank"
              className="text-xs text-white/70 hover:text-white"
            >
              API Health
            </a>
          </div>

          {/* Message / announcement */}
          <p className="mt-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/90">
            Welcome to TechTrove — hand-picked gadgets for your CSE370 project. Search,
            filter and explore live data connected to your MySQL backend.
          </p>

          {/* Search bar */}
          <form onSubmit={doSearch} className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-5">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search gadgets… (title/description)"
              className="col-span-3 rounded-xl border border-white/15 bg-white/90 px-4 py-2 text-black placeholder:text-gray-500"
            />
            <input
              value={min}
              onChange={(e) => setMin(e.target.value)}
              placeholder="Min ৳"
              type="number"
              className="rounded-xl border border-white/15 bg-white/90 px-4 py-2 text-black placeholder:text-gray-500"
            />
            <input
              value={max}
              onChange={(e) => setMax(e.target.value)}
              placeholder="Max ৳"
              type="number"
              className="rounded-xl border border-white/15 bg-white/90 px-4 py-2 text-black placeholder:text-gray-500"
            />
            <div className="col-span-1 flex items-center gap-2 sm:col-span-5">
              <button className="rounded-xl bg-fuchsia-600 px-4 py-2 font-medium text-white hover:bg-fuchsia-700">
                Search
              </button>
              <button
                type="button"
                onClick={loadLatest}
                className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-white hover:bg-white/20"
              >
                Reset
              </button>
            </div>
          </form>
        </div>
      </header>

      {/* Content */}
      <main className="container max-w-6xl pb-16 pt-6">
        {loading && <p className="py-10 text-white/80">Loading…</p>}
        {error && (
          <div className="mb-4 rounded-xl border border-red-400/40 bg-red-900/20 p-3 text-sm text-red-200">
            {error}
          </div>
        )}
        {!loading && !error && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((it) => (
              <ListingCard key={it.listing_id} item={it} />
            ))}
            {items.length === 0 && (
              <div className="col-span-full rounded-xl border border-white/10 bg-white/5 p-6 text-center text-white/80">
                No items found.
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="border-t border-white/10 bg-black/40 text-center text-xs text-white/70">
        <div className="container max-w-6xl py-6">
          Frontend connected to <code className="text-white/90">{base}</code>
        </div>
      </footer>
    </div>
  );
}
