"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Activity, CheckCircle, XCircle, ArrowUp, AlertTriangle, Camera, User } from "lucide-react";
import { cn } from "@/lib/utils";

interface ActivityItem {
  id: string;
  type: "alert_created" | "alert_confirmed" | "alert_dismissed" | "alert_escalated" | "camera_offline" | "camera_online" | "user_login";
  description: string;
  user?: string;
  timestamp: Date;
}

const mockActivity: ActivityItem[] = [
  { id: "1", type: "alert_created", description: "Fall detected at Main Entrance", timestamp: new Date() },
  { id: "2", type: "alert_confirmed", description: "Altercation at Cafeteria confirmed", user: "Ahmed H.", timestamp: new Date(Date.now() - 300000) },
  { id: "3", type: "alert_dismissed", description: "Crowd gathering dismissed - scheduled event", user: "Ahmed H.", timestamp: new Date(Date.now() - 600000) },
  { id: "4", type: "camera_offline", description: "CAM-011 went offline", timestamp: new Date(Date.now() - 1800000) },
  { id: "5", type: "alert_escalated", description: "Fire alert escalated to emergency services", user: "Sarah M.", timestamp: new Date(Date.now() - 3600000) },
  { id: "6", type: "user_login", description: "Ahmed Hassan logged in", timestamp: new Date(Date.now() - 7200000) },
  { id: "7", type: "camera_online", description: "CAM-007 maintenance complete", timestamp: new Date(Date.now() - 10800000) },
];

export function RecentActivity() {
  const getActivityIcon = (type: ActivityItem["type"]) => {
    switch (type) {
      case "alert_created":
        return <AlertTriangle className="w-4 h-4 text-destructive" />;
      case "alert_confirmed":
        return <CheckCircle className="w-4 h-4 text-primary" />;
      case "alert_dismissed":
        return <XCircle className="w-4 h-4 text-muted-foreground" />;
      case "alert_escalated":
        return <ArrowUp className="w-4 h-4 text-destructive" />;
      case "camera_offline":
        return <Camera className="w-4 h-4 text-yellow-500" />;
      case "camera_online":
        return <Camera className="w-4 h-4 text-primary" />;
      case "user_login":
        return <User className="w-4 h-4 text-blue-500" />;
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
          <div className="space-y-3 pr-4">
            {mockActivity.map((item) => (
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
                    {item.user && (
                      <>
                        <span>•</span>
                        <span>{item.user}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
