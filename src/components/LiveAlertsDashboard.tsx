"use client";

import { useEffect, useState, useCallback, useTransition } from "react";
import {
  getLiveAlerts,
  getIncidentHistory,
  resolveIncident,
} from "@/app/actions/incidents";

/* ------------------------------------------------------------------ */
/*  Types matching the updated Prisma schema (with nested relations)  */
/* ------------------------------------------------------------------ */
type Location = {
  id: string;
  name: string;
  zone_type: string;
};

type Device = {
  id: string;
  ip_address: string;
  is_active: boolean;
  location: Location;
};

type Incident = {
  id: string;
  type: string;
  severity: string;
  description: string;
  estimated_impact: string | null;
  image_url: string | null;
  status: string;
  created_at: Date | string;
  resolved_at: Date | string | null;
  device: Device;
};

/* ------------------------------------------------------------------ */
/*  Severity helpers                                                  */
/* ------------------------------------------------------------------ */
const SEVERITY_CONFIG: Record<
  string,
  { color: string; bg: string; border: string; pulse: boolean; icon: string }
> = {
  CRITICAL: {
    color: "text-red-400",
    bg: "bg-red-500/10",
    border: "border-red-500/40",
    pulse: true,
    icon: "🚨",
  },
  WARNING: {
    color: "text-orange-400",
    bg: "bg-orange-500/10",
    border: "border-orange-500/30",
    pulse: true,
    icon: "⚠️",
  },
};

function getSeverity(severity: string) {
  return (
    SEVERITY_CONFIG[severity.toUpperCase()] ?? {
      color: "text-zinc-400",
      bg: "bg-zinc-500/10",
      border: "border-zinc-500/20",
      pulse: false,
      icon: "📋",
    }
  );
}

function timeAgo(date: Date | string): string {
  const seconds = Math.floor(
    (Date.now() - new Date(date).getTime()) / 1000
  );
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

/* ------------------------------------------------------------------ */
/*  Main Dashboard Component                                          */
/* ------------------------------------------------------------------ */
export function LiveAlertsDashboard({
  initialAlerts,
  initialHistory,
}: {
  initialAlerts: Incident[];
  initialHistory: Incident[];
}) {
  const [alerts, setAlerts] = useState<Incident[]>(initialAlerts);
  const [history, setHistory] = useState<Incident[]>(initialHistory);
  const [tab, setTab] = useState<"live" | "history">("live");
  const [isPending, startTransition] = useTransition();

  // ── 3-second polling ──────────────────────────────────────────────
  const poll = useCallback(() => {
    startTransition(async () => {
      const [newAlerts, newHistory] = await Promise.all([
        getLiveAlerts(),
        getIncidentHistory(),
      ]);
      setAlerts(newAlerts as Incident[]);
      setHistory(newHistory as Incident[]);
    });
  }, []);

  useEffect(() => {
    const id = setInterval(poll, 3000);
    return () => clearInterval(id);
  }, [poll]);

  // ── Resolve handler ───────────────────────────────────────────────
  const handleResolve = (incidentId: string) => {
    startTransition(async () => {
      await resolveIncident(incidentId);
      const [newAlerts, newHistory] = await Promise.all([
        getLiveAlerts(),
        getIncidentHistory(),
      ]);
      setAlerts(newAlerts as Incident[]);
      setHistory(newHistory as Incident[]);
    });
  };

  const activeList = tab === "live" ? alerts : history;

  return (
    <>
      {/* ── Header ────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 border-b border-zinc-800/60 bg-[#0a0a0f]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-lg font-bold shadow-lg shadow-emerald-500/20">
              🛡️
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight">
                CampusGuard
              </h1>
              <p className="text-xs text-zinc-500">TRC Threat Dashboard</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Live indicator */}
            <div className="flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/60 px-3 py-1.5 text-xs">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              {isPending ? "Syncing…" : "Live"}
            </div>

            {/* Alert counter */}
            <div
              className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                alerts.length > 0
                  ? "bg-red-500/15 text-red-400 border border-red-500/30"
                  : "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
              }`}
            >
              {alerts.length > 0
                ? `${alerts.length} Active Alert${alerts.length > 1 ? "s" : ""}`
                : "All Clear"}
            </div>
          </div>
        </div>
      </header>

      {/* ── Tabs ──────────────────────────────────────────────────── */}
      <div className="mx-auto max-w-7xl px-6 pt-6">
        <div className="flex gap-1 rounded-xl bg-zinc-900/50 p-1 w-fit border border-zinc-800/40">
          <button
            onClick={() => setTab("live")}
            className={`rounded-lg px-5 py-2 text-sm font-medium transition-all ${
              tab === "live"
                ? "bg-zinc-800 text-white shadow-sm"
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            🔴 Live Alerts
            {alerts.length > 0 && (
              <span className="ml-2 rounded-full bg-red-500/20 px-2 py-0.5 text-xs text-red-400">
                {alerts.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setTab("history")}
            className={`rounded-lg px-5 py-2 text-sm font-medium transition-all ${
              tab === "history"
                ? "bg-zinc-800 text-white shadow-sm"
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            📋 History
            {history.length > 0 && (
              <span className="ml-2 rounded-full bg-zinc-700/50 px-2 py-0.5 text-xs text-zinc-400">
                {history.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* ── Content ───────────────────────────────────────────────── */}
      <main className="mx-auto max-w-7xl px-6 py-6">
        {activeList.length === 0 ? (
          /* ── Zero-state ──────────────────────────────────────── */
          <div className="flex flex-col items-center justify-center rounded-2xl border border-zinc-800/40 bg-zinc-900/30 py-24 text-center">
            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 text-4xl">
              {tab === "live" ? "✅" : "📭"}
            </div>
            <h2 className="text-2xl font-semibold tracking-tight">
              {tab === "live" ? "Campus Secure" : "No Resolved Incidents"}
            </h2>
            <p className="mt-2 max-w-md text-sm text-zinc-500">
              {tab === "live"
                ? "No active threats detected. The AI monitoring system is scanning all feeds. Alerts will appear here the moment something is detected."
                : "Resolved incidents will appear here once threats have been acknowledged and cleared by security personnel."}
            </p>
            <div className="mt-6 flex items-center gap-2 text-xs text-zinc-600">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              Awaiting detections — polling every 3s
            </div>
          </div>
        ) : (
          /* ── Alert cards ─────────────────────────────────────── */
          <div className="grid gap-4">
            {activeList.map((incident) => {
              const sev = getSeverity(incident.severity);
              return (
                <div
                  key={incident.id}
                  className={`group relative overflow-hidden rounded-xl border ${sev.border} ${sev.bg} p-5 transition-all hover:scale-[1.005] hover:shadow-lg`}
                >
                  {/* Pulse glow for critical / warning */}
                  {sev.pulse && tab === "live" && (
                    <div className="pointer-events-none absolute inset-0 animate-pulse rounded-xl border-2 border-red-500/20" />
                  )}

                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <span className="text-2xl">{sev.icon}</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-xs font-semibold uppercase tracking-wider ${sev.color}`}
                          >
                            {incident.severity}
                          </span>
                          <span className="text-zinc-600">·</span>
                          <span className="text-sm font-medium text-zinc-300">
                            {incident.type}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-zinc-400">
                          {incident.description}
                        </p>
                        {incident.estimated_impact && (
                          <p className="mt-1 text-xs text-emerald-400/80">
                            ⚡ {incident.estimated_impact}
                          </p>
                        )}
                        <div className="mt-3 flex flex-wrap gap-3 text-xs text-zinc-500">
                          <span>
                            📍 {incident.device.location.name} ({incident.device.location.zone_type})
                          </span>
                          <span>📷 {incident.device.ip_address}</span>
                          <span>⏱ {timeAgo(incident.created_at)}</span>
                          {incident.resolved_at && (
                            <span>
                              ✅ Resolved {timeAgo(incident.resolved_at)}
                            </span>
                          )}
                        </div>
                        {/* Snapshot thumbnail */}
                        {incident.image_url && (
                          <div className="mt-3">
                            <img
                              src={incident.image_url}
                              alt="Incident snapshot"
                              className="h-32 w-auto rounded-lg border border-zinc-700/50 object-cover"
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Resolve button — only on live tab */}
                    {tab === "live" && (
                      <button
                        onClick={() => handleResolve(incident.id)}
                        disabled={isPending}
                        className="shrink-0 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-400 transition-all hover:bg-emerald-500/20 hover:shadow-md hover:shadow-emerald-500/10 disabled:opacity-50"
                      >
                        {isPending ? "…" : "Resolve"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </>
  );
}
