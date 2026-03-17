"use client";

import { Card, CardContent } from "@/components/ui/card";
import { AlertTriangle, CheckCircle, Clock, Activity, Camera, Shield } from "lucide-react";
import type { IncidentStats } from "@/lib/mock-data";

interface StatsCardsProps {
  stats: IncidentStats;
  cameraCount: { online: number; offline: number };
}

export function StatsCards({ stats, cameraCount }: StatsCardsProps) {
  const statItems = [
    {
      label: "Active Incidents",
      value: stats.total24h - stats.resolved,
      subtext: "Requiring attention",
      icon: AlertTriangle,
      iconColor: "text-destructive",
      bgColor: "bg-destructive/10",
    },
    {
      label: "Critical Alerts",
      value: stats.critical,
      subtext: "Last 24 hours",
      icon: Shield,
      iconColor: "text-red-500",
      bgColor: "bg-red-500/10",
    },
    {
      label: "Warnings",
      value: stats.warning,
      subtext: "Last 24 hours",
      icon: Activity,
      iconColor: "text-yellow-500",
      bgColor: "bg-yellow-500/10",
    },
    {
      label: "Actioned",
      value: stats.resolved,
      subtext: "Confirmed or dismissed",
      icon: CheckCircle,
      iconColor: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      label: "Avg Response",
      value: stats.avgResponseTime,
      subtext: "Time to action",
      icon: Clock,
      iconColor: "text-blue-500",
      bgColor: "bg-blue-500/10",
      isTime: true,
    },
    {
      label: "Cameras Online",
      value: `${cameraCount.online}/${cameraCount.online + cameraCount.offline}`,
      subtext: cameraCount.offline > 0 ? `${cameraCount.offline} offline` : "All systems operational",
      icon: Camera,
      iconColor: cameraCount.offline > 0 ? "text-yellow-500" : "text-primary",
      bgColor: cameraCount.offline > 0 ? "bg-yellow-500/10" : "bg-primary/10",
      isRatio: true,
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      {statItems.map((item) => {
        const Icon = item.icon;
        return (
          <Card key={item.label} className="bg-card border-border">
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">
                    {item.label}
                  </p>
                  <p className={`text-2xl font-bold ${item.isTime || item.isRatio ? "font-mono" : ""}`}>
                    {item.value}
                  </p>
                  <p className="text-xs text-muted-foreground">{item.subtext}</p>
                </div>
                <div className={`p-2 rounded-lg ${item.bgColor}`}>
                  <Icon className={`w-5 h-5 ${item.iconColor}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
