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
import { AlertsPage } from "@/components/dashboard/alerts-page";
import { IncidentsPage } from "@/components/dashboard/incidents-page";
import { AnalyticsPage } from "@/components/dashboard/analytics-page";
import { SettingsPage } from "@/components/dashboard/settings-page";
import { EnvironmentalPage } from "@/components/dashboard/environmental-page";
import { useToast } from "@/hooks/use-toast";
import { Toaster } from "@/components/ui/toaster";
import {
  mockCameras,
  mockAlerts,
  mockZones,
  mockStats,
  type Alert,
  type Camera,
} from "@/lib/mock-data";

export default function DashboardPage() {
  const [activeView, setActiveView] = useState("dashboard");
  const [alerts, setAlerts] = useState<Alert[]>(mockAlerts);
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const { toast } = useToast();

  const activeAlerts = alerts.filter((a) => a.status === "active");
  const cameraStatus = {
    online: mockCameras.filter((c) => c.status === "online").length,
    offline: mockCameras.filter((c) => c.status !== "online").length,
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

  const handleAlertAction = (
    alertId: string,
    action: "confirm" | "dismiss" | "escalate",
    notes?: string
  ) => {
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
      case "alerts":
        return <AlertsPage onViewIncident={(alertId) => {
          const alert = alerts.find(a => a.id === alertId);
          if (alert) openAlertModal(alert);
        }} />;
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
                  cameras={mockCameras}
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
