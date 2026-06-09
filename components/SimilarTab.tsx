"use client";
import { useState } from "react";
import {
  GitMerge,
  CheckCircle,
  AlertCircle,
  ChevronDown,
  Cpu,
  Search,
  Layers,
} from "lucide-react";
import type {
  NewsArticle,
  CategorizedArticle,
  SimilarityCluster,
  Category,
} from "@/lib/types";
import CategoryBadge from "@/components/ui/CategoryBadge";
import SourceTag from "@/components/ui/SourceTag";

interface SimilarTabProps {
  articles: NewsArticle[];
  categorized: CategorizedArticle[];
  onClusters: (clusters: SimilarityCluster[]) => void;
}

/* ── Similarity bar ─────────────────────────────────────────── */
function SimBar({ score }: { score: number }) {
  const pct = Math.round(score * 100);
  const color =
    pct >= 80
      ? "bg-green-500"
      : pct >= 60
        ? "bg-accent-400"
        : pct >= 40
          ? "bg-amber-400"
          : "bg-gray-300";
  const text =
    pct >= 80
      ? "text-green-600"
      : pct >= 60
        ? "text-accent-600"
        : pct >= 40
          ? "text-amber-600"
          : "text-ink-400";
  return (
    <div className="flex items-center gap-2 w-full">
      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span
        className={`text-xs font-mono font-semibold w-9 text-right ${text}`}
      >
        {pct}%
      </span>
    </div>
  );
}

/* ── API source pill ────────────────────────────────────────── */
function SourcePill({ source }: { source: "sbert" | "jaccard" | "tfidf" }) {
  const sbert = source === "sbert";
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full ${
        sbert
          ? "bg-green-50 text-green-700 border border-green-200"
          : "bg-amber-50 text-amber-700 border border-amber-200"
      }`}
    >
      <Cpu size={11} />
      {sbert
        ? "Sinhala Sentence-BERT (port 5002)"
        : "Fallback mode — start flask_similarity_api.py for SBERT"}
    </span>
  );
}

/* ── Cluster card (for same-category results) ───────────────── */
function ClusterCard({ cluster }: { cluster: SimilarityCluster }) {
  const [open, setOpen] = useState(false);
  const pct = Math.round(cluster.consensus_score * 100);
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden card-lift">
      <div
        className="flex items-start gap-3 p-4 cursor-pointer hover:bg-gray-50/50 transition-colors"
        onClick={() => setOpen((o) => !o)}
      >
        <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-ink-50 border border-ink-100 flex items-center justify-center">
          <span className="text-xs font-mono font-semibold text-ink-500">
            {cluster.cluster_id.split("-")[1]}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <CategoryBadge category={cluster.category} />
            <span className="text-xs text-ink-400">
              {cluster.articles.length} sources
            </span>
            <div className="flex gap-1 flex-wrap">
              {cluster.articles.map((a) => (
                <SourceTag key={a.id} source={a.source} />
              ))}
            </div>
          </div>
          <p className="sinhala-text text-sm text-ink-700 leading-snug line-clamp-2">
            {cluster.event_label}
          </p>
          <div className="flex items-center gap-2 mt-1.5">
            <div className="h-1 w-24 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-accent-400 rounded-full"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="text-xs text-ink-400">{pct}% consensus</span>
          </div>
        </div>
        <div className="flex-shrink-0 flex items-center gap-2 ml-2">
          <div
            className={`w-9 h-9 rounded-full border-2 flex items-center justify-center text-xs font-mono font-bold ${
              pct >= 80
                ? "border-green-400 text-green-600"
                : pct >= 60
                  ? "border-accent-400 text-accent-600"
                  : "border-amber-400 text-amber-600"
            }`}
          >
            {pct}%
          </div>
          <ChevronDown
            size={14}
            className={`text-ink-400 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </div>
      </div>

      {open && (
        <div className="border-t border-gray-100 bg-gray-50/40">
          <div className="p-3 space-y-2">
            {cluster.articles.map((article) => (
              <div
                key={article.id}
                className="bg-white rounded-lg border border-gray-100 p-3 flex flex-col gap-2"
              >
                {/* First row: Source left, Score right */}
                <div className="flex items-center justify-between gap-3">
                  <SourceTag source={article.source} />
                  <SimBar score={article.similarity_score} />
                </div>

                {/* Second row: Content */}
                <p className="sinhala-text text-xs !text-black line-clamp-3 leading-loose">
                  {article.content}
                </p>
              </div>
            ))}
          </div>
          <p className="px-4 pb-3 text-xs text-ink-400 font-mono">
            {cluster.cluster_id} · {cluster.category}
          </p>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   Shared cluster result section
═══════════════════════════════════════════════════════════════ */
function ClusterResults({
  clusters,
  filter,
  onFilterChange,
}: {
  clusters: SimilarityCluster[];
  filter: Category | "all";
  onFilterChange: (f: Category | "all") => void;
}) {
  const categories = clusters
    .map((c) => c.category)
    .filter((v, i, a) => a.indexOf(v) === i) as Category[];
  const displayed =
    filter === "all" ? clusters : clusters.filter((c) => c.category === filter);

  return (
    <div className="space-y-3">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-xl border border-gray-200 p-4 text-center">
          <p className="text-2xl font-display font-semibold text-ink-900">
            {clusters.length}
          </p>
          <p className="text-xs text-ink-400 mt-0.5">Event Clusters</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 text-center">
          <p className="text-2xl font-display font-semibold text-ink-900">
            {clusters.reduce((s, c) => s + c.articles.length, 0)}
          </p>
          <p className="text-xs text-ink-400 mt-0.5">Articles Grouped</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 text-center">
          <p className="text-2xl font-display font-semibold text-ink-900">
            {Math.round(
              (clusters.reduce((s, c) => s + c.consensus_score, 0) /
                clusters.length) *
                100,
            )}
            %
          </p>
          <p className="text-xs text-ink-400 mt-0.5">Avg Consensus</p>
        </div>
      </div>

      {/* Category filter */}
      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={() => onFilterChange("all")}
          className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${filter === "all" ? "bg-ink-800 text-white" : "bg-white border border-gray-200 text-ink-600 hover:border-gray-300"}`}
        >
          All ({clusters.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => onFilterChange(filter === cat ? "all" : cat)}
            className={`transition-opacity ${filter === cat ? "opacity-100" : "opacity-60 hover:opacity-100"}`}
          >
            <CategoryBadge category={cat} size="sm" />
          </button>
        ))}
      </div>

      {/* Cluster cards */}
      {displayed.map((cluster) => (
        <ClusterCard key={cluster.cluster_id} cluster={cluster} />
      ))}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   Main component
═══════════════════════════════════════════════════════════════ */
export default function SimilarTab({
  articles,
  categorized,
  onClusters,
}: SimilarTabProps) {
  const isCategorized = categorized.length > 0;

  // ── Active tab: default to "category" if categorized, else "similar" ──
  const [activeTab, setActiveTab] = useState<"similar" | "category">(
    isCategorized ? "category" : "similar"
  );

  // ── Button 1 state (all-articles cross-platform cluster, no category) ──
  const [btn1Clusters, setBtn1Clusters] = useState<SimilarityCluster[]>([]);
  const [btn1Loading, setBtn1Loading]   = useState(false);
  const [btn1Error, setBtn1Error]       = useState<string | null>(null);
  const [btn1Source, setBtn1Source]     = useState<"sbert" | "jaccard" | null>(null);
  const [btn1Filter, setBtn1Filter]     = useState<Category | "all">("all");

  // ── Button 2 state (same-category cross-platform cluster) ──
  const [btn2Clusters, setBtn2Clusters] = useState<SimilarityCluster[]>([]);
  const [btn2Loading, setBtn2Loading]   = useState(false);
  const [btn2Error, setBtn2Error]       = useState<string | null>(null);
  const [btn2Source, setBtn2Source]     = useState<"sbert" | "jaccard" | null>(null);
  const [btn2Filter, setBtn2Filter]     = useState<Category | "all">("all");

  /* ── Button 1: compare every article vs every article on other platforms (no category grouping) ── */
  async function runDetect() {
    if (articles.length < 2) return;
    setBtn1Loading(true);
    setBtn1Error(null);
    setBtn1Clusters([]);
    setBtn1Source(null);

    try {
      const res = await fetch("/api/similar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          articles,
          threshold: 0.75,
          cross_platform: true,
          ignore_category: true,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setBtn1Clusters(data.clusters);
        setBtn1Source(data.source);
        if (data.source !== "sbert") {
          setBtn1Error(
            "Sentence-BERT API unavailable (port 5002) — showing Jaccard fallback. Run flask_similarity_api.py for accurate Sinhala results.",
          );
        }
      } else {
        setBtn1Error("Similarity detection failed.");
      }
    } catch {
      setBtn1Error("Cannot reach /api/similar.");
    } finally {
      setBtn1Loading(false);
    }
  }

  /* ── Button 2: same-category cross-platform cluster ── */
  async function runCategoryCluster() {
    setBtn2Loading(true);
    setBtn2Error(null);
    setBtn2Clusters([]);
    setBtn2Source(null);

    try {
      const res = await fetch("/api/similar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          articles: categorized,
          threshold: 0.75,
          cross_platform: true,
          ignore_category: false,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setBtn2Clusters(data.clusters);
        setBtn2Source(data.source);
        onClusters(data.clusters); // push to Dashboard
        if (data.source !== "sbert") {
          setBtn2Error(
            "Sentence-BERT API unavailable (port 5002) — using Jaccard fallback. Run flask_similarity_api.py for full accuracy.",
          );
        }
      } else {
        setBtn2Error("Clustering failed.");
      }
    } catch {
      setBtn2Error("Cannot reach /api/similar.");
    } finally {
      setBtn2Loading(false);
    }
  }

  /* ── No articles yet ── */
  if (articles.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 py-20 flex flex-col items-center text-ink-400 animate-fade-in">
        <GitMerge size={40} className="mb-3 opacity-25" />
        <p className="font-medium text-sm">No articles uploaded yet</p>
        <p className="text-xs mt-1">Add articles in the News Articles tab first</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">

      {/* ══ Toggle selector ══ */}
      <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1 w-fit">
        <button
          onClick={() => setActiveTab("similar")}
          className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
            activeTab === "similar"
              ? "bg-white text-violet-600 shadow-sm"
              : "text-ink-400 hover:text-ink-700"
          }`}
        >
          <Search size={13} />
          Detect Similar News
        </button>
        <button
          onClick={() => setActiveTab("category")}
          disabled={!isCategorized}
          title={!isCategorized ? "Categorize articles first to unlock this mode" : undefined}
          className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
            activeTab === "category"
              ? "bg-white text-accent-600 shadow-sm"
              : "text-ink-400 hover:text-ink-700"
          }`}
        >
          <Layers size={13} />
          Same Category
          {isCategorized && (
            <span className="text-xs bg-accent-50 border border-accent-200 text-accent-700 px-1.5 py-0.5 rounded-full leading-none">
              {categorized.length}
            </span>
          )}
        </button>
      </div>

      {/* ══ SECTION 1: All-article cross-platform similarity ══ */}
      {activeTab === "similar" && (
        <>
          <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
            <div>
              <h3 className="font-display font-semibold text-ink-800 text-sm flex items-center gap-2">
                <Search size={14} className="text-violet-DEFAULT" />
                Detect Similar News
              </h3>
              <p className="text-xs text-ink-400 mt-0.5">
                Compares <strong>every article</strong> against all articles from{" "}
                <strong>other platforms</strong> — clusters those covering the same event (no category filter)
              </p>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <button
                onClick={runDetect}
                disabled={btn1Loading || articles.length < 2}
                className="flex items-center gap-2 px-5 py-2.5 bg-violet-400 text-white rounded-lg font-medium text-sm hover:bg-violet-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow-md active:scale-95"
              >
                {btn1Loading ? (
                  <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Detecting…</>
                ) : (
                  <><Search size={14} />Detect Similar News</>
                )}
              </button>
              <span className="text-xs text-ink-400">
                {articles.length} articles · {new Set(articles.map((a) => a.source)).size} platforms
              </span>
            </div>

            {btn1Loading && (
              <div>
                <div className="processing-bar" />
                <p className="text-xs text-ink-400 mt-1.5">
                  Encoding {articles.length} articles with Sinhala Sentence-BERT — this may take a moment…
                </p>
              </div>
            )}
            {btn1Source && <SourcePill source={btn1Source} />}
            {btn1Error && (
              <div className="flex items-start gap-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                <AlertCircle size={13} className="flex-shrink-0 mt-0.5" /><span>{btn1Error}</span>
              </div>
            )}
          </div>

          {btn1Clusters.length > 0 && (
            <ClusterResults
              clusters={btn1Clusters}
              filter={btn1Filter}
              onFilterChange={setBtn1Filter}
            />
          )}
          {!btn1Loading && btn1Clusters.length === 0 && btn1Source !== null && (
            <div className="bg-white rounded-xl border border-gray-200 py-12 flex flex-col items-center text-ink-400">
              <GitMerge size={32} className="mb-3 opacity-25" />
              <p className="font-medium text-sm">No similar news clusters found</p>
              <p className="text-xs mt-1">Articles may be too distinct — try adding more articles from multiple platforms</p>
            </div>
          )}

          {!isCategorized && (
            <div className="bg-white rounded-xl border border-dashed border-accent-300 p-5 flex items-start gap-3">
              <Layers size={16} className="text-accent-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-ink-700">
                  Categorize articles to unlock same-category clustering
                </p>
                <p className="text-xs text-ink-400 mt-0.5">
                  After running categorization, the <strong>Same Category</strong> tab above unlocks and groups
                  same-event news per category across platforms — results appear on the Dashboard.
                </p>
              </div>
            </div>
          )}
        </>
      )}

      {/* ══ SECTION 2: Same-category cross-platform clustering ══ */}
      {activeTab === "category" && isCategorized && (
        <>
          <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-display font-semibold text-ink-800 text-sm flex items-center gap-2">
                  <Layers size={14} className="text-accent-500" />
                  Detect Similarity of Same Category
                </h3>
                <p className="text-xs text-ink-400 mt-0.5">
                  Groups articles from <strong>different platforms</strong> covering the{" "}
                  <strong>same event within each category</strong> — results appear on the Dashboard
                </p>
              </div>
              <span className="flex-shrink-0 text-xs bg-accent-50 border border-accent-200 text-accent-700 px-2 py-1 rounded-full">
                {categorized.length} categorized
              </span>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <button
                onClick={runCategoryCluster}
                disabled={btn2Loading}
                className="flex items-center gap-2 px-5 py-2.5 bg-accent text-white rounded-lg font-medium text-sm hover:bg-accent-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow-md active:scale-95"
              >
                {btn2Loading ? (
                  <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Clustering…</>
                ) : (
                  <><Layers size={14} />Detect Similarity of Same Category</>
                )}
              </button>
              {btn2Clusters.length > 0 && !btn2Loading && (
                <span className="flex items-center gap-1.5 text-xs text-accent-600">
                  <CheckCircle size={12} />{btn2Clusters.length} event clusters → Dashboard updated
                </span>
              )}
            </div>

            {btn2Loading && (
              <div>
                <div className="processing-bar" />
                <p className="text-xs text-ink-400 mt-1.5">
                  Encoding {categorized.length} articles with Sinhala Sentence-BERT — this may take a moment…
                </p>
              </div>
            )}
            {btn2Source && <SourcePill source={btn2Source} />}
            {btn2Error && (
              <div className="flex items-start gap-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                <AlertCircle size={13} className="flex-shrink-0 mt-0.5" /><span>{btn2Error}</span>
              </div>
            )}
          </div>

          {btn2Clusters.length > 0 && (
            <ClusterResults
              clusters={btn2Clusters}
              filter={btn2Filter}
              onFilterChange={setBtn2Filter}
            />
          )}
          {!btn2Loading && btn2Clusters.length === 0 && btn2Source !== null && (
            <div className="bg-white rounded-xl border border-gray-200 py-12 flex flex-col items-center text-ink-400">
              <Layers size={32} className="mb-3 opacity-25" />
              <p className="font-medium text-sm">No same-category clusters found</p>
              <p className="text-xs mt-1">Try adding more articles from multiple platforms in the same category</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
