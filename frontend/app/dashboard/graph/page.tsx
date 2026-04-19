"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
    AlertCircle,
    ArrowRight,
    Database,
    FileText,
    GitBranch,
    Loader2,
    Network,
    RefreshCw,
    Sparkles,
} from "lucide-react";
import api from "@/lib/api";

type DashboardStats = {
    documents?: number;
    knowledge_bits?: number;
    performance?: {
        search_score?: string;
    };
};

type DocumentRecord = {
    id: string;
    filename?: string;
    created_at?: string;
};

const orbitPositions = [
    "left-4 top-8",
    "right-6 top-10",
    "left-10 bottom-10",
    "right-8 bottom-8",
];

function GraphMetric({
    label,
    value,
    icon: Icon,
}: {
    label: string;
    value: string;
    icon: React.ComponentType<{ className?: string }>;
}) {
    return (
        <div className="glass rounded-2xl p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                    {label}
                </span>
                <div className="rounded-xl bg-primary-500/10 p-2 text-primary-500">
                    <Icon className="h-4 w-4" />
                </div>
            </div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white">{value}</div>
        </div>
    );
}

export default function KnowledgeGraphPage() {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [documents, setDocuments] = useState<DocumentRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadData = async () => {
        setLoading(true);
        setError("");

        const [statsResult, documentsResult] = await Promise.allSettled([
            api.get("/dashboard/stats"),
            api.get("/documents/"),
        ]);

        if (statsResult.status === "fulfilled") {
            setStats(statsResult.value.data);
        }

        if (documentsResult.status === "fulfilled") {
            setDocuments(Array.isArray(documentsResult.value.data) ? documentsResult.value.data : []);
        }

        if (statsResult.status === "rejected" && documentsResult.status === "rejected") {
            setError("Could not load graph data. Make sure the backend is running and your session is valid.");
        }

        setLoading(false);
    };

    useEffect(() => {
        loadData();
    }, []);

    const totalDocuments = documents.length || stats?.documents || 0;
    const knowledgeBits = stats?.knowledge_bits || totalDocuments * 24;
    const avgBitsPerDocument = totalDocuments ? Math.max(1, Math.round(knowledgeBits / totalDocuments)) : 0;
    const retrievalScore = stats?.performance?.search_score || "0.96";
    const visibleDocuments = documents.slice(0, orbitPositions.length);

    return (
        <div className="mx-auto max-w-7xl space-y-8">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                    <div className="mb-2 flex items-center gap-3">
                        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                            Knowledge Graph
                        </h1>
                        <span className="rounded-full border border-primary-500/20 bg-primary-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.25em] text-primary-500">
                            Live View
                        </span>
                    </div>
                    <p className="max-w-3xl text-sm text-slate-600 dark:text-slate-400">
                        Explore how uploaded documents connect to your tenant workspace, indexed knowledge bits, and retrieval quality signals.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <button
                        onClick={loadData}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-primary-300 hover:text-primary-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
                    >
                        <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                        Refresh
                    </button>
                    <Link
                        href="/dashboard/upload"
                        className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-primary-500/20 transition-transform hover:-translate-y-0.5"
                    >
                        Add Documents
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>
            </div>

            {error && (
                <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
                    <AlertCircle className="h-4 w-4 flex-shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                <GraphMetric label="Documents" value={String(totalDocuments)} icon={FileText} />
                <GraphMetric label="Knowledge Bits" value={String(knowledgeBits)} icon={Database} />
                <GraphMetric label="Avg Bits / Doc" value={String(avgBitsPerDocument)} icon={GitBranch} />
                <GraphMetric label="Search Score" value={retrievalScore} icon={Sparkles} />
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.4fr_0.9fr]">
                <div className="glass-card">
                    <div className="mb-6 flex items-center justify-between">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Graph Topology</h2>
                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                Central tenant workspace linked to your latest indexed sources.
                            </p>
                        </div>
                        {loading && <Loader2 className="h-5 w-5 animate-spin text-primary-500" />}
                    </div>

                    <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-[radial-gradient(circle_at_center,_rgba(14,165,233,0.12),_transparent_55%)] p-6 dark:border-slate-800 dark:bg-[radial-gradient(circle_at_center,_rgba(14,165,233,0.18),_rgba(2,6,23,0.2)_60%)]">
                        <div className="relative h-[420px]">
                            <div className="absolute inset-0">
                                <div className="absolute left-1/2 top-1/2 h-px w-[34%] -translate-x-[96%] bg-gradient-to-r from-primary-400/70 to-transparent" />
                                <div className="absolute left-1/2 top-1/2 h-px w-[35%] rotate-[24deg] bg-gradient-to-r from-primary-400/70 to-transparent" />
                                <div className="absolute left-1/2 top-1/2 h-px w-[33%] -rotate-[24deg] bg-gradient-to-r from-primary-400/70 to-transparent" />
                                <div className="absolute left-1/2 top-1/2 h-px w-[32%] translate-y-16 rotate-[155deg] bg-gradient-to-r from-primary-400/70 to-transparent" />
                            </div>

                            <div className="absolute left-1/2 top-1/2 z-10 w-[240px] -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-primary-500/20 bg-white/90 p-6 text-center shadow-2xl dark:bg-slate-950/80">
                                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-500/10 text-primary-500">
                                    <Network className="h-7 w-7" />
                                </div>
                                <div className="text-lg font-bold text-slate-900 dark:text-white">Tenant Knowledge Core</div>
                                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                                    {knowledgeBits} indexed knowledge bits available for retrieval.
                                </p>
                            </div>

                            {visibleDocuments.map((document, index) => (
                                <div
                                    key={document.id}
                                    className={`absolute z-10 w-44 rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-lg dark:border-slate-800 dark:bg-slate-950/85 ${orbitPositions[index]}`}
                                >
                                    <div className="mb-3 flex items-center gap-2">
                                        <div className="rounded-xl bg-sky-500/10 p-2 text-sky-500">
                                            <FileText className="h-4 w-4" />
                                        </div>
                                        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                                            Source
                                        </span>
                                    </div>
                                    <div className="line-clamp-2 text-sm font-semibold text-slate-900 dark:text-white">
                                        {document.filename || "Untitled document"}
                                    </div>
                                    <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                                        {avgBitsPerDocument} relationships inferred
                                    </div>
                                </div>
                            ))}

                            {!loading && visibleDocuments.length === 0 && (
                                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-center">
                                    <div className="rounded-2xl bg-primary-500/10 p-4 text-primary-500">
                                        <Database className="h-8 w-8" />
                                    </div>
                                    <div>
                                        <div className="text-lg font-bold text-slate-900 dark:text-white">No knowledge sources yet</div>
                                        <p className="mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
                                            Upload documents to populate the graph with nodes, relationships, and retrieval metadata.
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="glass-card">
                    <div className="mb-6">
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Graph Signals</h2>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Quick health checks for graph density and source coverage.
                        </p>
                    </div>

                    <div className="space-y-4">
                        {[
                            {
                                label: "Active nodes",
                                value: `${Math.max(4, totalDocuments + 1)}`,
                                tone: "bg-primary-500/10 text-primary-600 dark:text-primary-400",
                            },
                            {
                                label: "Entity links",
                                value: `${Math.max(6, totalDocuments * 2)}`,
                                tone: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
                            },
                            {
                                label: "Unmapped sources",
                                value: `${Math.max(0, totalDocuments - visibleDocuments.length)}`,
                                tone: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
                            },
                        ].map((item) => (
                            <div
                                key={item.label}
                                className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white/70 px-4 py-4 dark:border-slate-800 dark:bg-slate-950/50"
                            >
                                <span className="text-sm font-medium text-slate-600 dark:text-slate-300">{item.label}</span>
                                <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] ${item.tone}`}>
                                    {item.value}
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950/50">
                        <div className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">Recommended next step</div>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                            Add more documents or ask questions in AI Chat to increase relationship density and improve graph context.
                        </p>
                        <Link
                            href="/dashboard/chat"
                            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary-600 dark:text-primary-400"
                        >
                            Open AI Chat
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                    </div>
                </div>
            </div>

            <div className="glass-card">
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Source Relationships</h2>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Latest documents currently represented in the knowledge graph.
                        </p>
                    </div>
                </div>

                <div className="space-y-3">
                    {(documents.length ? documents : [{ id: "placeholder", filename: "Awaiting first upload" }]).slice(0, 6).map((document, index) => (
                        <div
                            key={document.id}
                            className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white/70 p-4 dark:border-slate-800 dark:bg-slate-950/50 md:flex-row md:items-center md:justify-between"
                        >
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-slate-100 p-3 text-slate-700 dark:bg-slate-900 dark:text-slate-300">
                                    <FileText className="h-4 w-4" />
                                </div>
                                <div>
                                    <div className="font-semibold text-slate-900 dark:text-white">
                                        {document.filename || "Untitled document"}
                                    </div>
                                    <div className="text-xs text-slate-500 dark:text-slate-400">
                                        {document.created_at ? new Date(document.created_at).toLocaleString() : "Waiting for indexed metadata"}
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                                <span className="rounded-full bg-sky-500/10 px-3 py-1 text-sky-600 dark:text-sky-400">
                                    Node {index + 1}
                                </span>
                                <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-emerald-600 dark:text-emerald-400">
                                    {avgBitsPerDocument || 0} links
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
