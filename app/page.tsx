"use client";

import { useState, useEffect } from "react";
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
import {
  mockCameras,
  mockZones,
  mockStats,
  type Alert,
  type AlertType,
  type Camera,
} from "@/lib/mock-data";

type LiveIncident = {
  id: string;
  device_id: string;
  device_label?: string | null;
  type: string;
  severity: string;
  description: string;
  status: string;
  created_at: string | Date;
  image_url?: string | null;
};

function parseConfidence(description: string): number {
  const match = description.match(/(\d+(?:\.\d+)?)%\s*confidence/i);
  if (!match) return 0;
  return Number.parseFloat(match[1]);
}

function mapIncidentType(type: string): AlertType {
  const normalized = type.toUpperCase();
  if (normalized === "ENVIRONMENTAL") return "fire";
  return "unauthorized_access";
}

// Maps backend device IDs / labels to frontend camera IDs.
// Add new entries here when new cameras are connected.
const DEVICE_TO_CAMERA: Record<string, string> = {
  "camera-1-desk": "CAM-001",       // Main Entrance
  "camera-2-door": "CAM-002",       // Library Hall
  "camera-3-hall": "CAM-003",       // Cafeteria
};

// Maps location names (from DB) to camera IDs.
const LOCATION_TO_CAMERA: Record<string, string> = {
  "main entrance":          "CAM-001",
  "building a - ground floor": "CAM-001",
  "library hall":           "CAM-002",
  "cafeteria":              "CAM-003",
  "student center":         "CAM-003",
};

function looksLikeUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value
  );
}

function resolveCameraByDeviceId(deviceId: string, deviceLabel?: string | null) {
  // 1) Direct mapping table lookup (most reliable)
  const mappedId = DEVICE_TO_CAMERA[deviceId.toLowerCase()];
  if (mappedId) {
    const cam = mockCameras.find((c) => c.id === mappedId);
    if (cam) return cam;
  }

  // 2) Location-name lookup (from device_label which now carries location.name)
  if (deviceLabel) {
    const locMapped = LOCATION_TO_CAMERA[deviceLabel.toLowerCase()];
    if (locMapped) {
      const cam = mockCameras.find((c) => c.id === locMapped);
      if (cam) return cam;
    }
    // Also try matching by camera name directly
    const byName = mockCameras.find(
      (c) => c.name.toLowerCase() === deviceLabel.toLowerCase()
    );
    if (byName) return byName;
  }

  const candidates = [deviceId, deviceLabel ?? ""].filter(Boolean);

  // 3) Exact camera-id match
  for (const candidate of candidates) {
    const exact = mockCameras.find(
      (camera) => camera.id.toLowerCase() === String(candidate).toLowerCase()
    );
    if (exact) return exact;
  }

  // 4) Pattern match: "camera-1", "cam-2", etc.
  const cameraPattern = /(camera|cam)[-_ ]*0*(\d{1,2})/i;
  for (const candidate of candidates) {
    const text = String(candidate).toLowerCase();
    const match = text.match(cameraPattern);
    if (!match) continue;
    const index = Number.parseInt(match[2], 10) - 1;
    if (index >= 0 && index < mockCameras.length) {
      return mockCameras[index];
    }
  }

  // 5) Numeric extraction (skip UUIDs)
  if (!looksLikeUuid(deviceId)) {
    const numericMatch = deviceId.match(/(\d+)/);
    if (numericMatch) {
      const index = Number.parseInt(numericMatch[1], 10) - 1;
      if (index >= 0 && index < mockCameras.length) {
        return mockCameras[index];
      }
    }
  }

  return undefined;
}

export default function DashboardPage() {
  const [activeView, setActiveView] = useState("dashboard");
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const { toast } = useToast();

  // Fetch real incidents from Neon database
  useEffect(() => {
    const fetchIncidents = async () => {
      const response = await fetch("/api/incidents", {
        method: "GET",
        cache: "no-store",
      });

      if (!response.ok) {
        console.error("Failed to fetch incidents:", response.status, response.statusText);
        return;
      }

      const liveData = (await response.json()) as LiveIncident[];
      console.log("[DASHBOARD] Fetched", liveData.length, "incidents from API");

      const now = Date.now();
      const ACTIVE_WINDOW_MS = 5 * 60 * 1000; // 5 minutes
      
      // Map DB schema to frontend Alert schema
      const mappedAlerts: Alert[] = liveData.map((incident) => {
        const resolvedCamera = resolveCameraByDeviceId(
          incident.device_id,
          incident.device_label
        );
        const ts = new Date(incident.created_at);
        const isRecent = now - ts.getTime() < ACTIVE_WINDOW_MS;
        return {
          id: incident.id,
          type: mapIncidentType(incident.type),
          severity: incident.severity?.toLowerCase() === "warning" ? "warning" : "critical",
          status: (() => {
            if (!isRecent) return "resolved";
            const s = (incident.status as string).toUpperCase();
            if (s === "UNACKNOWLEDGED") return "active";
            if (s === "CONFIRMED") return "confirmed";
            if (s === "DISMISSED") return "dismissed";
            if (s === "ESCALATED") return "escalated";
            return "resolved";
          })() as "active" | "confirmed" | "dismissed" | "escalated" | "resolved",
          timestamp: ts,
          location: resolvedCamera?.location ?? incident.device_label ?? incident.device_id,
          cameraId: resolvedCamera?.id ?? incident.device_id,
          cameraName: resolvedCamera?.name ?? incident.device_label ?? incident.device_id,
          description: incident.description,
          confidence: parseConfidence(incident.description),
          imageUrl: incident.image_url || "/incidents/fallback.jpg",
        };
      });
      setAlerts(mappedAlerts);
    };

    fetchIncidents();
    const interval = setInterval(fetchIncidents, 5000);
    return () => clearInterval(interval);
  }, []);

  const activeAlerts = alerts.filter((a) => a.status === "active");
  const camerasWithLiveAlerts = mockCameras.map((camera) => ({
    ...camera,
    hasActiveAlert: activeAlerts.some((alert) => alert.cameraId === camera.id),
  }));
  const cameraStatus = {
    online: camerasWithLiveAlerts.filter((c) => c.status === "online").length,
    offline: camerasWithLiveAlerts.filter((c) => c.status !== "online").length,
  };

  // Simulate real-time alert notification
  useEffect(() => {
    const criticalAlerts = activeAlerts.filter((a) => a.severity === "critical");
    if (criticalAlerts.length > 0) {
      const latestCritical = criticalAlerts[0];
      toast({
        variant: "destructive",
        title: "Critical Alert Detected",
        description: `${latestCritical.description} at ${latestCritical.location}`,
      });
    }
  }, []);

  const handleAlertAction = async (
    alertId: string,
    action: "confirm" | "dismiss" | "escalate",
    notes?: string
  ) => {
    const newStatus = action === "confirm" ? "CONFIRMED" : action === "dismiss" ? "DISMISSED" : "ESCALATED";

    // 1. Update local state immediately for responsive UI
    setAlerts((prev) =>
      prev.map((alert) =>
        alert.id === alertId
          ? {
              ...alert,
              status: action === "confirm" ? "confirmed" : action === "dismiss" ? "dismissed" : "escalated",
            }
          : alert
      )
    );

    // 2. Persist to database
    try {
      const res = await fetch("/api/incidents", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: alertId, status: newStatus }),
      });
      if (!res.ok) {
        console.error("[DASHBOARD] Failed to persist alert status:", res.status);
      }
    } catch (e) {
      console.error("[DASHBOARD] Failed to persist alert status:", e);
    }

    const actionLabels = {
      confirm: "confirmed",
      dismiss: "dismissed",
      escalate: "escalated to emergency services",
    };

    toast({
      title: `Alert ${action === "escalate" ? "Escalated" : action === "confirm" ? "Confirmed" : "Dismissed"}`,
      description: `Incident has been ${actionLabels[action]}.${notes ? ` Notes: ${notes}` : ""}`,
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
        return <CamerasPage onAlertClick={openAlertModal} />;
      case "incidents":
        return <IncidentsPage />;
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
            <RiskMap zones={mockZones} />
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
            {/* Stats Row */}
            <StatsCards stats={mockStats} cameraCount={cameraStatus} />

            {/* Main Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              {/* Left Column - Camera Feeds */}
              <div className="xl:col-span-2 space-y-6">
                <CameraGrid
                  cameras={camerasWithLiveAlerts}
                  alerts={alerts}
                  onCameraSelect={handleCameraSelect}
                />
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <ActivityChart />
                  <RecentActivity />
                </div>
              </div>

              {/* Right Column - Alerts & Risk Map */}
              <div className="space-y-6">
                <AlertPanel
                  alerts={alerts}
                  onAlertAction={handleAlertAction}
                />
                <RiskMap zones={mockZones} />
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar */}
      <Sidebar
        activeView={activeView}
        onViewChange={setActiveView}
        alertCount={activeAlerts.length}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header notificationCount={activeAlerts.length} />

        <main className="flex-1 overflow-auto p-6">
          {renderContent()}
        </main>
      </div>

      {/* Incident Modal */}
      <IncidentModal
        alert={selectedAlert}
        open={modalOpen}
        onOpenChange={setModalOpen}
        onAction={handleAlertAction}
      />

      {/* Toast Notifications */}
      <Toaster />
    </div>
  );
}
