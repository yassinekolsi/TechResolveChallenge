"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertTriangle,
  CheckCircle,
  XCircle,
  ArrowUp,
  Clock,
  MapPin,
  Camera,
  Flame,
  Users,
  UserX,
  Trash2,
  Eye,
  ShieldAlert,
  Droplets,
} from "lucide-react";
import type { Alert, AlertType, AlertStatus } from "@/lib/mock-data";
import { alertTypeLabels } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

interface AlertPanelProps {
  alerts: Alert[];
  onAlertAction: (alertId: string, action: "confirm" | "dismiss" | "escalate") => void;
}

const alertTypeIcons: Record<AlertType, React.ComponentType<{ className?: string }>> = {
  fall_detected: UserX,
  altercation: Users,
  fire: Flame,
  flooding: Droplets,
  waste_dumping: Trash2,
  suspicious_behavior: Eye,
  unauthorized_access: ShieldAlert,
  crowd_gathering: Users,
};

function formatTime(date: Date) {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return date.toLocaleDateString();
}

function getSeverityStyles(severity: Alert["severity"]) {
  switch (severity) {
    case "critical":
      return {
        bg: "bg-destructive/10",
        border: "border-l-destructive",
        badge: "bg-destructive text-destructive-foreground",
        icon: "text-destructive",
      };
    case "warning":
      return {
        bg: "bg-yellow-500/10",
        border: "border-l-yellow-500",
        badge: "bg-yellow-500 text-yellow-950",
        icon: "text-yellow-500",
      };
    case "info":
      return {
        bg: "bg-blue-500/10",
        border: "border-l-blue-500",
        badge: "bg-blue-500 text-white",
        icon: "text-blue-500",
      };
  }
}

function getStatusBadge(status: AlertStatus) {
  switch (status) {
    case "confirmed":
      return <Badge className="bg-primary/20 text-primary">Confirmed</Badge>;
    case "dismissed":
      return <Badge variant="outline" className="text-muted-foreground">Dismissed</Badge>;
    case "escalated":
      return <Badge className="bg-destructive/20 text-destructive">Escalated</Badge>;
    default:
      return null;
  }
}

interface AlertItemProps {
  alert: Alert;
  showActions?: boolean;
  onAlertAction: (alertId: string, action: "confirm" | "dismiss" | "escalate") => void;
}

function AlertItem({ alert, showActions = true, onAlertAction }: AlertItemProps) {
  const styles = getSeverityStyles(alert.severity);
  const Icon = alertTypeIcons[alert.type];

  return (
    <div
      className={cn(
        "p-4 rounded-lg border-l-4 transition-all",
        styles.bg,
        styles.border,
        alert.status === "active" && alert.severity === "critical" && "animate-pulse-alert"
      )}
    >
      <div className="flex items-start gap-3">
        <div className={cn("p-2 rounded-lg bg-background/50", styles.icon)}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={cn("text-xs font-medium px-2 py-0.5 rounded", styles.badge)}>
              {alert.severity.toUpperCase()}
            </span>
            <span className="text-sm font-semibold text-foreground">
              {alertTypeLabels[alert.type]}
            </span>
            {alert.status !== "active" && getStatusBadge(alert.status)}
          </div>
          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
            {alert.description}
          </p>
          {alert.videoUrl && (
            <video
              key={alert.videoUrl}
              src={alert.videoUrl}
              controls
              preload="none"
              poster={alert.imageUrl}
              className="mt-2 rounded-lg w-full border border-border"
              style={{ maxHeight: "180px" }}
            />
          )}
          <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Camera className="w-3 h-3" />
              {alert.cameraName}
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {alert.location}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {formatTime(alert.timestamp)}
            </span>
          </div>
          <div className="mt-2">
            <span className="text-xs text-muted-foreground">
              AI Confidence: <span className="font-mono text-foreground">{alert.confidence.toFixed(1)}%</span>
            </span>
          </div>

          {showActions && alert.status === "active" && (
            <div className="flex items-center gap-2 mt-3">
              <Button
                size="sm"
                variant="secondary"
                className="h-8"
                onClick={() => onAlertAction(alert.id, "confirm")}
              >
                <CheckCircle className="w-3.5 h-3.5 mr-1" />
                Confirm
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="h-8"
                onClick={() => onAlertAction(alert.id, "dismiss")}
              >
                <XCircle className="w-3.5 h-3.5 mr-1" />
                Dismiss
              </Button>
              {alert.severity === "critical" && (
                <Button
                  size="sm"
                  variant="destructive"
                  className="h-8"
                  onClick={() => onAlertAction(alert.id, "escalate")}
                >
                  <ArrowUp className="w-3.5 h-3.5 mr-1" />
                  Escalate
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function AlertPanel({ alerts, onAlertAction }: AlertPanelProps) {
  const [activeTab, setActiveTab] = useState<"active" | "history">("active");

  const activeAlerts = alerts.filter((a) => a.status === "active");
  const historyAlerts = alerts.filter((a) => a.status !== "active");

  return (
    <Card className="bg-card border-border h-full flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-medium flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-destructive" />
            Alert Center
            {activeAlerts.length > 0 && (
              <Badge variant="destructive" className="ml-2">
                {activeAlerts.length} Active
              </Badge>
            )}
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="flex-1 pt-0 flex flex-col min-h-0">
        <Tabs
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as "active" | "history")}
          className="flex flex-col flex-1"
        >
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="active" className="relative">
              Active
              {activeAlerts.length > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full animate-pulse" />
              )}
            </TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
          </TabsList>
          <div className="flex-1 min-h-0">
            <TabsContent value="active" className="h-full m-0">
              <ScrollArea className="h-[400px]">
                <div className="space-y-3 pr-4">
                  {activeAlerts.length > 0 ? (
                    activeAlerts.map((alert) => (
                      <AlertItem key={alert.id} alert={alert} onAlertAction={onAlertAction} />
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <CheckCircle className="w-12 h-12 text-primary mb-3" />
                      <p className="text-lg font-medium text-foreground">All Clear</p>
                      <p className="text-sm text-muted-foreground">
                        No active alerts at this time
                      </p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </TabsContent>
            <TabsContent value="history" className="h-full m-0">
              <ScrollArea className="h-[400px]">
                <div className="space-y-3 pr-4">
                  {historyAlerts.length > 0 ? (
                    historyAlerts.map((alert) => (
                      <AlertItem key={alert.id} alert={alert} showActions={false} onAlertAction={onAlertAction} />
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <Clock className="w-12 h-12 text-muted-foreground mb-3" />
                      <p className="text-lg font-medium text-foreground">No History</p>
                      <p className="text-sm text-muted-foreground">
                        Resolved alerts will appear here
                      </p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </TabsContent>
          </div>
        </Tabs>
      </CardContent>
    </Card>
  );
}
