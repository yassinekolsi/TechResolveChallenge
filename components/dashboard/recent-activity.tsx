"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Activity, CheckCircle, XCircle, ArrowUp, AlertTriangle } from "lucide-react";


type ActivityType =
  | "alert_created"
  | "alert_confirmed"
  | "alert_dismissed"
  | "alert_escalated";

interface ActivityItem {
  id: string;
  type: ActivityType;
  description: string;
  timestamp: Date;
}

type IncidentRow = {
  id: string;
  camera_label: string;
  type: string;
  status: string;
  created_at: string;
};

function deriveActivityType(status: string): ActivityType {
  const s = status.toUpperCase();
  if (s === "CONFIRMED") return "alert_confirmed";
  if (s === "DISMISSED") return "alert_dismissed";
  if (s === "ESCALATED") return "alert_escalated";
  return "alert_created";
}

export function RecentActivity() {
  const [activity, setActivity] = useState<ActivityItem[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/incidents", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as IncidentRow[];

        const items: ActivityItem[] = data.slice(0, 10).map((inc) => ({
          id: inc.id,
          type: deriveActivityType(inc.status),
          description: `${inc.type} detected at ${inc.camera_label}`,
          timestamp: new Date(inc.created_at),
        }));

        setActivity(items);
      } catch { /* silent */ }
    };

    load();
    const interval = setInterval(load, 15000);
    return () => clearInterval(interval);
  }, []);

  const getActivityIcon = (type: ActivityType) => {
    switch (type) {
      case "alert_created":
        return <AlertTriangle className="w-4 h-4 text-destructive" />;
      case "alert_confirmed":
        return <CheckCircle className="w-4 h-4 text-primary" />;
      case "alert_dismissed":
        return <XCircle className="w-4 h-4 text-muted-foreground" />;
      case "alert_escalated":
        return <ArrowUp className="w-4 h-4 text-destructive" />;
    }
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-medium flex items-center gap-2">
          <Activity className="w-5 h-5 text-primary" />
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <ScrollArea className="h-[250px]">
          {activity.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full py-8 text-muted-foreground gap-2">
              <Activity className="w-8 h-8" />
              <p className="text-sm">No recent activity</p>
            </div>
          ) : (
            <div className="space-y-3 pr-4">
              {activity.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start gap-3 p-2 rounded-lg hover:bg-secondary/50 transition-colors"
                >
                  <div className="p-1.5 rounded-lg bg-secondary">
                    {getActivityIcon(item.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground">{item.description}</p>
                    <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                      <span>{formatTime(item.timestamp)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
