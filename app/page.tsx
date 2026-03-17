"use client";

import { useState, useEffect, useRef } from "react";
import { Sidebar } from "@/components/dashboard/sidebar";
import { Header } from "@/components/dashboard/header";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { CameraGrid } from "@/components/dashboard/camera-grid";
import { AlertPanel } from "@/components/dashboard/alert-panel";
import { RiskMap } from "@/components/dashboard/risk-map";
import { ActivityChart } from "@/components/dashboard/activity-chart";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import { IncidentModal } from "@/components/dashboard/incident-modal";
import { CamerasPage } from "@/components/dashboard/cameras-page";
import { IncidentsPage } from "@/components/dashboard/incidents-page";
import { AnalyticsPage } from "@/components/dashboard/analytics-page";
import { SettingsPage } from "@/components/dashboard/settings-page";
import { EnvironmentalPage } from "@/components/dashboard/environmental-page";
import { useToast } from "@/hooks/use-toast";
import { Toaster } from "@/components/ui/toaster";
import { CAMERAS } from "@/lib/cameras";
import { type Alert, type AlertType, type Camera, type IncidentStats } from "@/lib/mock-data";

type LiveIncident = {
  id: string;
  camera_id: string;
  camera_label: string;
  type: string;
  severity: string;
  description: string;
  confidence: number;
  status: string;
  created_at: string | Date;
  image_url?: string | null;
  video_url?: string | null;
};

function mapIncidentType(type: string): AlertType {
  const t = type.toLowerCase();
  if (t.includes("fall")) return "fall_detected";
  if (t.includes("fight") || t.includes("altercation") || t.includes("violence")) return "altercation";
  if (t.includes("fire") || t.includes("smoke")) return "fire";
  if (t.includes("flood")) return "flooding";
  if (t.includes("litter") || t.includes("trash") || t.includes("waste") || t.includes("dump")) return "waste_dumping";
  if (t.includes("crowd")) return "crowd_gathering";
  if (t.includes("unauthorized")) return "unauthorized_access";
  return "suspicious_behavior";
}


export default function DashboardPage() {
  const [activeView, setActiveView] = useState("dashboard");
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const alertsSignatureRef = useRef<string>("");
  const [stats, setStats] = useState<IncidentStats>({
    total24h: 0,
    critical: 0,
    warning: 0,
    resolved: 0,
    avgResponseTime: "—",
  });
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [pendingIncidentId, setPendingIncidentId] = useState<string | undefined>(undefined);
  const { toast } = useToast();

  // Fetch real incidents from SQLite DB
  useEffect(() => {
    const fetchIncidents = async () => {
      try {
        const response = await fetch("/api/incidents", { cache: "no-store" });
        if (!response.ok) return;

        const liveData = (await response.json()) as LiveIncident[];

        const mappedAlerts: Alert[] = liveData.map((incident) => {
          const camera = CAMERAS.find((c) => c.id === incident.camera_id);
          const ts = new Date(incident.created_at);

          return {
            id: incident.id,
            type: mapIncidentType(incident.type),
            severity: incident.severity?.toLowerCase() === "warning" ? "warning" : "critical",
            status: (() => {
              const s = incident.status.toUpperCase();
              if (s === "UNACKNOWLEDGED") return "active";
              if (s === "CONFIRMED") return "confirmed";
              if (s === "DISMISSED") return "dismissed";
              if (s === "ESCALATED") return "escalated";
              return "resolved";
            })() as Alert["status"],
            timestamp: ts,
            location: camera?.location ?? incident.camera_label,
            cameraId: incident.camera_id,
            cameraName: camera?.name ?? incident.camera_label,
            description: incident.description,
            confidence: incident.confidence ?? 0,
            imageUrl: incident.image_url ?? undefined,
            videoUrl: incident.video_url ?? undefined,
          };
        });

        // Only update state if something actually changed (prevents video elements from resetting)
        const signature = mappedAlerts.map((a) => `${a.id}:${a.status}`).join(",");
        if (signature !== alertsSignatureRef.current) {
          alertsSignatureRef.current = signature;
          setAlerts(mappedAlerts);
        }
      } catch (e) {
        console.error("[DASHBOARD] Failed to fetch incidents:", e);
      }
    };

    fetchIncidents();
    const interval = setInterval(fetchIncidents, 5000);
    return () => clearInterval(interval);
  }, []);

  // Fetch real stats from SQLite DB
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch("/api/stats", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        setStats({ ...data, avgResponseTime: "—" });
      } catch { /* silent */ }
    };

    fetchStats();
    const interval = setInterval(fetchStats, 15000);
    return () => clearInterval(interval);
  }, []);

  const activeAlerts = alerts.filter((a) => a.status === "active");

  const camerasWithLiveAlerts: Camera[] = CAMERAS.map((cam) => ({
    ...cam,
    hasActiveAlert: activeAlerts.some((alert) => alert.cameraId === cam.id),
    lastAlert: activeAlerts.find((a) => a.cameraId === cam.id)?.timestamp,
  }));

  const cameraStatus = {
    online: CAMERAS.filter((c) => c.status === "online").length,
    offline: CAMERAS.filter((c) => c.status !== "online").length,
  };

  // Toast on new critical alerts
  useEffect(() => {
    const criticalAlerts = activeAlerts.filter((a) => a.severity === "critical");
    if (criticalAlerts.length > 0) {
      const latest = criticalAlerts[0];
      toast({
        variant: "destructive",
        title: "Critical Alert Detected",
        description: `${latest.description} at ${latest.location}`,
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAlertAction = async (
    alertId: string,
    action: "confirm" | "dismiss" | "escalate",
    notes?: string
  ) => {
    const newStatus =
      action === "confirm" ? "CONFIRMED" : action === "dismiss" ? "DISMISSED" : "ESCALATED";

    setAlerts((prev) =>
      prev.map((alert) =>
        alert.id === alertId
          ? {
              ...alert,
              status: (action === "confirm"
                ? "confirmed"
                : action === "dismiss"
                ? "dismissed"
                : "escalated") as Alert["status"],
            }
          : alert
      )
    );

    try {
      await fetch("/api/incidents", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: alertId, status: newStatus }),
      });
    } catch (e) {
      console.error("[DASHBOARD] Failed to persist alert status:", e);
    }

    toast({
      title: `Alert ${action === "escalate" ? "Escalated" : action === "confirm" ? "Confirmed" : "Dismissed"}`,
      description: `Incident has been ${action === "escalate" ? "escalated to emergency services" : action + "ed"}.${notes ? ` Notes: ${notes}` : ""}`,
    });
  };

  const handleCameraSelect = (camera: Camera) => {
    if (camera.hasActiveAlert) {
      const cameraAlert = alerts.find(
        (a) => a.cameraId === camera.id && a.status === "active"
      );
      if (cameraAlert) {
        setSelectedAlert(cameraAlert);
        setModalOpen(true);
      }
    }
  };

  const openAlertModal = (alert: Alert) => {
    setSelectedAlert(alert);
    setModalOpen(true);
  };

  const renderContent = () => {
    switch (activeView) {
      case "cameras":
        return <CamerasPage onAlertClick={openAlertModal} alerts={alerts} />;
      case "incidents":
        return <IncidentsPage initialIncidentId={pendingIncidentId} />;
      case "analytics":
        return <AnalyticsPage />;
      case "settings":
        return <SettingsPage />;
      case "notifications":
        return <EnvironmentalPage />;
      case "risk-map":
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Campus Risk Map</h2>
            <RiskMap />
            <div className="grid grid-cols-2 gap-6">
              <ActivityChart />
              <RecentActivity />
            </div>
          </div>
        );
      case "dashboard":
      default:
        return (
          <div className="max-w-[1800px] mx-auto space-y-6">
            <StatsCards stats={stats} cameraCount={cameraStatus} />
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <div className="xl:col-span-2 space-y-6">
                <CameraGrid
                  cameras={camerasWithLiveAlerts}
                  alerts={alerts}
                  onCameraSelect={handleCameraSelect}
                />
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <ActivityChart />
                  <RecentActivity />
                  <RiskMap />
                </div>
              </div>
              <div className="space-y-6">
                <AlertPanel alerts={alerts} onAlertAction={handleAlertAction} />
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar
        activeView={activeView}
        onViewChange={(view) => {
          if (view !== "incidents") setPendingIncidentId(undefined);
          setActiveView(view);
        }}
        alertCount={activeAlerts.length}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          notificationCount={activeAlerts.length}
          alerts={alerts}
          onNotificationClick={(alert) => {
            setPendingIncidentId(alert.id);
            setActiveView("incidents");
          }}
          onViewAllNotifications={() => {
            setPendingIncidentId(undefined);
            setActiveView("incidents");
          }}
        />
        <main className="flex-1 overflow-auto p-6">{renderContent()}</main>
      </div>
      <IncidentModal
        alert={selectedAlert}
        open={modalOpen}
        onOpenChange={setModalOpen}
        onAction={handleAlertAction}
      />
      <Toaster />
    </div>
  );
}
