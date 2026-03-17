"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Maximize2,
  Grid3X3,
  LayoutGrid,
  AlertTriangle,
  Wifi,
  WifiOff,
  Wrench,
  MoreVertical,
  Volume2,
  VolumeX,
  ZoomIn,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Alert, Camera } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

interface CameraGridProps {
  cameras: Camera[];
  alerts?: Alert[];
  onCameraSelect?: (camera: Camera) => void;
}

export function CameraGrid({ cameras, alerts = [], onCameraSelect }: CameraGridProps) {
  const [layout, setLayout] = useState<"2x2" | "3x3">("2x2");
  const [selectedCamera, setSelectedCamera] = useState<string | null>(null);

  const displayCameras = layout === "2x2" ? cameras.slice(0, 4) : cameras.slice(0, 9);

  const getCameraActiveAlert = (cameraId: string) => {
    return alerts.find((alert) => alert.status === "active" && alert.cameraId === cameraId);
  };

  // Poll the processed feed server for real-time detection confidence
  const [liveConfidence, setLiveConfidence] = useState<Record<string, { name: string; confidence: number }>>({}); 
  useEffect(() => {
    const poll = async () => {
      try {
        const res = await fetch("http://localhost:5001/latest_detection");
        if (res.ok) {
          const data = await res.json();
          const mapped: Record<string, { name: string; confidence: number }> = {};
          for (const [camId, det] of Object.entries(data)) {
            const d = det as { name?: string; confidence?: number };
            if (d.name && d.confidence) {
              mapped[camId] = { name: d.name, confidence: d.confidence };
            }
          }
          setLiveConfidence(mapped); // exact snapshot — missing cameras = no badge
        } else {
          setLiveConfidence({}); // backend error — clear everything
        }
      } catch {
        setLiveConfidence({}); // backend down — clear all badges
      }
    };
    poll();
    const interval = setInterval(poll, 200);
    return () => clearInterval(interval);
  }, []);

  const formatAlertType = (type: Alert["type"]) => {
    return type.replace(/_/g, " ").toUpperCase();
  };

  const getStatusIcon = (status: Camera["status"]) => {
    switch (status) {
      case "online":
        return <Wifi className="w-3 h-3 text-primary" />;
      case "offline":
        return <WifiOff className="w-3 h-3 text-destructive" />;
      case "maintenance":
        return <Wrench className="w-3 h-3 text-yellow-500" />;
    }
  };

  const getStatusColor = (status: Camera["status"]) => {
    switch (status) {
      case "online":
        return "bg-primary";
      case "offline":
        return "bg-destructive";
      case "maintenance":
        return "bg-yellow-500";
    }
  };

  return (
    <Card className="bg-card border-border h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-medium">Live Camera Feeds</CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant={layout === "2x2" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setLayout("2x2")}
            >
              <LayoutGrid className="w-4 h-4" />
            </Button>
            <Button
              variant={layout === "3x3" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setLayout("3x3")}
            >
              <Grid3X3 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div
          className={cn(
            "grid gap-2",
            layout === "2x2" ? "grid-cols-2" : "grid-cols-3"
          )}
        >
          {displayCameras.map((camera) => {
            const activeAlert = getCameraActiveAlert(camera.id);
            const hasActiveAlert = Boolean(activeAlert);
            return (
            <div
              key={camera.id}
              className={cn(
                "relative group rounded-lg overflow-hidden bg-secondary aspect-video cursor-pointer transition-all",
                selectedCamera === camera.id && "ring-2 ring-primary",
                hasActiveAlert && "ring-2 ring-destructive animate-pulse-alert"
              )}
              onClick={() => {
                setSelectedCamera(camera.id);
                onCameraSelect?.(camera);
              }}
            >
              {/* Simulated camera feed */}
              <div className="absolute inset-0 bg-gradient-to-br from-secondary to-muted">
                {camera.streamUrl && camera.status === "online" ? (
                  <>
                    <img src={camera.streamUrl} alt={camera.name} className="absolute inset-0 w-full h-full object-cover" />
                  </>
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-muted-foreground/50 text-xs font-mono">
                      {camera.status === "online" ? (
                        <div className="text-center">
                          <div className="w-8 h-8 mx-auto mb-1 rounded-full bg-muted-foreground/10 flex items-center justify-center">
                            <div className="w-3 h-3 rounded-full bg-primary animate-pulse" />
                          </div>
                          LIVE
                        </div>
                      ) : (
                        <div className="text-center">
                          <WifiOff className="w-8 h-8 mx-auto mb-1 text-muted-foreground/30" />
                          {camera.status.toUpperCase()}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Camera overlay */}
              <div className="absolute inset-0 camera-overlay opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="absolute bottom-0 left-0 right-0 p-2">
                  <div className="flex items-center gap-2">
                    <Button variant="secondary" size="icon" className="h-7 w-7">
                      <Maximize2 className="w-3 h-3" />
                    </Button>
                    <Button variant="secondary" size="icon" className="h-7 w-7">
                      <ZoomIn className="w-3 h-3" />
                    </Button>
                    <Button variant="secondary" size="icon" className="h-7 w-7">
                      <Volume2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Status bar */}
              <div className="absolute top-0 left-0 right-0 p-2 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${getStatusColor(camera.status)}`} />
                  <span className="text-xs font-medium text-foreground bg-background/80 px-1.5 py-0.5 rounded">
                    {camera.name}
                  </span>
                </div>
                {(() => {
                  // Live confidence directly from backend — same value OpenCV draws
                  const liveDet = liveConfidence["camera-1-desk"];
                  const liveConf = camera.id === "CAM-001" && liveDet ? liveDet.confidence : null;
                  if (liveConf === null && !hasActiveAlert) return null;
                  return (
                    <div className="flex items-center gap-1">
                      <Badge variant="destructive" className="h-5 text-xs animate-pulse">
                        <AlertTriangle className="w-3 h-3 mr-1" />
                        ALERT
                      </Badge>
                      <Badge variant="secondary" className="h-5 text-xs font-mono">
                        {liveConf !== null ? `${liveConf.toFixed(1)}%` : `${activeAlert?.confidence.toFixed(1)}%`}
                      </Badge>
                    </div>
                  );
                })()}
              </div>

              {/* Camera ID */}
              <div className="absolute bottom-2 right-2">
                <span className="text-xs font-mono text-muted-foreground bg-background/80 px-1.5 py-0.5 rounded">
                  {camera.id}
                </span>
              </div>
            </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
