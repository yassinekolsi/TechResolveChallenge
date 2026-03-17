"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Camera, 
  Maximize2, 
  Volume2, 
  VolumeX,
  Grid3X3,
  Grid2X2,
  Square,
  Search,
  Filter,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Wrench,
  Eye,
  Play,
  Pause,
  RotateCcw,
  ZoomIn,
  Settings,
  Download,
} from "lucide-react";
import { CAMERAS, type CameraConfig } from "@/lib/cameras";
import { type Alert } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";

interface CamerasPageProps {
  onAlertClick?: (alert: Alert) => void;
  alerts?: Alert[];
}

type GridLayout = "1x1" | "2x2" | "3x3";


export function CamerasPage({ onAlertClick, alerts = [] }: CamerasPageProps) {
  const [gridLayout, setGridLayout] = useState<GridLayout>("2x2");
  const [selectedCamera, setSelectedCamera] = useState<CameraConfig | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [zoneFilter, setZoneFilter] = useState<string>("all");
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [showAIOverlay, setShowAIOverlay] = useState(true);

  const filteredCameras = CAMERAS.filter((camera) => {
    const matchesSearch = camera.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      camera.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || camera.status === statusFilter;
    const matchesZone = zoneFilter === "all" || camera.zone === zoneFilter;
    return matchesSearch && matchesStatus && matchesZone;
  });

  const zones = [...new Set(CAMERAS.map((c) => c.zone))];

  const gridCols = {
    "1x1": "grid-cols-1",
    "2x2": "grid-cols-2",
    "3x3": "grid-cols-3",
  };

  const getStatusIcon = (status: CameraConfig["status"]) => {
    switch (status) {
      case "online":
        return <CheckCircle2 className="w-3 h-3 text-primary" />;
      case "offline":
        return <XCircle className="w-3 h-3 text-destructive" />;
      case "maintenance":
        return <Wrench className="w-3 h-3 text-warning" />;
    }
  };

  const getCameraAlert = (cameraId: string) => {
    return alerts.find((a) => a.cameraId === cameraId && a.status === "active");
  };

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Header Controls */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search cameras..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[130px]">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="online">Online</SelectItem>
              <SelectItem value="offline">Offline</SelectItem>
              <SelectItem value="maintenance">Maintenance</SelectItem>
            </SelectContent>
          </Select>

          <Select value={zoneFilter} onValueChange={setZoneFilter}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Zone" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Zones</SelectItem>
              {zones.map((zone) => (
                <SelectItem key={zone} value={zone}>{zone}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="flex items-center border rounded-md">
            <Button
              variant={gridLayout === "1x1" ? "secondary" : "ghost"}
              size="icon"
              className="rounded-r-none"
              onClick={() => setGridLayout("1x1")}
            >
              <Square className="w-4 h-4" />
            </Button>
            <Button
              variant={gridLayout === "2x2" ? "secondary" : "ghost"}
              size="icon"
              className="rounded-none border-x"
              onClick={() => setGridLayout("2x2")}
            >
              <Grid2X2 className="w-4 h-4" />
            </Button>
            <Button
              variant={gridLayout === "3x3" ? "secondary" : "ghost"}
              size="icon"
              className="rounded-l-none"
              onClick={() => setGridLayout("3x3")}
            >
              <Grid3X3 className="w-4 h-4" />
            </Button>
          </div>

          <Button
            variant={showAIOverlay ? "default" : "outline"}
            size="sm"
            onClick={() => setShowAIOverlay(!showAIOverlay)}
          >
            <Eye className="w-4 h-4 mr-2" />
            AI Overlay
          </Button>
        </div>
      </div>

      {/* Camera Stats */}
      <div className="flex gap-4">
        <Badge variant="outline" className="gap-2">
          <CheckCircle2 className="w-3 h-3 text-primary" />
          {CAMERAS.filter((c) => c.status === "online").length} Online
        </Badge>
        <Badge variant="outline" className="gap-2">
          <XCircle className="w-3 h-3 text-destructive" />
          {CAMERAS.filter((c) => c.status === "offline").length} Offline
        </Badge>
        <Badge variant="outline" className="gap-2">
          <Wrench className="w-3 h-3 text-warning" />
          {CAMERAS.filter((c) => c.status === "maintenance").length} Maintenance
        </Badge>
        <Badge variant="outline" className="gap-2">
          <AlertTriangle className="w-3 h-3 text-destructive" />
          {alerts.filter((a) => a.status === "active").length} Active Alerts
        </Badge>
      </div>

      {/* Camera Grid */}
      <div className={cn("grid gap-4 flex-1", gridCols[gridLayout])}>
        {filteredCameras.slice(0, gridLayout === "1x1" ? 1 : gridLayout === "2x2" ? 4 : 9).map((camera) => {
          const alert = getCameraAlert(camera.id);
          return (
            <Card
              key={camera.id}
              className={cn(
                "relative overflow-hidden cursor-pointer transition-all hover:ring-2 hover:ring-primary/50",
                alert && "ring-2 ring-destructive"
              )}
              onClick={() => setSelectedCamera(camera)}
            >
              <div className="relative aspect-video bg-black">
                {/* Live MJPEG stream or offline placeholder */}
                {camera.status === "online" && camera.streamUrl ? (
                  <div className="relative w-full h-full">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={camera.streamUrl}
                      alt={`${camera.name} live feed`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.currentTarget;
                        target.style.display = "none";
                        const parent = target.parentElement;
                        if (parent && !parent.querySelector(".stream-error")) {
                          const el = document.createElement("div");
                          el.className = "stream-error absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted-foreground bg-black";
                          el.innerHTML = `<svg class="w-10 h-10 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 10l4.553-2.069A1 1 0 0121 8.87v6.26a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z"/></svg><span class="text-xs opacity-50">Stream unavailable — start Python backend</span>`;
                          parent.appendChild(el);
                        }
                      }}
                    />

                    {/* Info bar */}
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-white text-sm font-medium">{camera.name}</p>
                          <p className="text-white/60 text-xs">{camera.location}</p>
                        </div>
                        {alert && (
                          <Badge variant="destructive">
                            <AlertTriangle className="w-3 h-3 mr-1" />
                            ALERT
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-zinc-950">
                    <Camera className="w-10 h-10 text-zinc-600" />
                    <div className="text-center">
                      <p className="text-zinc-400 text-sm font-medium">{camera.name}</p>
                      <p className="text-zinc-600 text-xs mt-0.5">
                        {camera.status === "maintenance" ? "Under Maintenance" : "Camera Offline"}
                      </p>
                    </div>
                  </div>
                )}

                {/* Status indicator */}
                <div className="absolute top-2 left-2 flex items-center gap-2">
                  <Badge variant="secondary" className="gap-1">
                    {getStatusIcon(camera.status)}
                    {camera.status}
                  </Badge>
                  {camera.status === "online" && (
                    <Badge variant="secondary" className="gap-1">
                      <span className="w-2 h-2 bg-destructive rounded-full" />
                      LIVE
                    </Badge>
                  )}
                </div>

                {/* Camera ID */}
                <div className="absolute top-2 right-2">
                  <Badge variant="outline" className="bg-background/80">{camera.id}</Badge>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Camera Detail Modal */}
      <Dialog open={!!selectedCamera} onOpenChange={() => setSelectedCamera(null)}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Camera className="w-5 h-5" />
              {selectedCamera?.name}
            </DialogTitle>
            <DialogDescription>{selectedCamera?.location}</DialogDescription>
          </DialogHeader>

          {selectedCamera && (
            <div className="space-y-4">
              {/* Large Video Feed */}
              <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
                {selectedCamera.status === "online" && selectedCamera.streamUrl ? (
                  <div className="relative w-full h-full">
                    {/* Real MJPEG stream */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={selectedCamera.streamUrl}
                      alt={`${selectedCamera.name} live feed`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                        const parent = e.currentTarget.parentElement;
                        if (parent && !parent.querySelector(".stream-err")) {
                          const el = document.createElement("div");
                          el.className = "stream-err absolute inset-0 flex flex-col items-center justify-center gap-3 text-zinc-400 bg-black";
                          el.innerHTML = `<svg width="48" height="48" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 10l4.553-2.069A1 1 0 0121 8.87v6.26a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z"/></svg><span class="text-sm">Stream unavailable — start <code>python run_backend.py</code></span>`;
                          parent.appendChild(el);
                        }
                      }}
                    />


                    {/* Bottom info bar */}
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent px-4 py-3 flex items-center justify-between">
                      <span className="text-white/70 text-xs font-mono">
                        {selectedCamera.id} · LIVE
                      </span>
                      <span className="text-white/50 text-xs font-mono">
                        {new Date().toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full gap-3 text-zinc-500">
                    <Camera className="w-14 h-14" />
                    <p className="text-sm">{selectedCamera.name} — {selectedCamera.status}</p>
                  </div>
                )}
              </div>

              {/* Video Controls */}
              <div className="flex items-center justify-between bg-muted rounded-lg p-3">
                <div className="flex items-center gap-2">
                  <Button size="icon" variant="ghost" onClick={() => setIsPlaying(!isPlaying)}>
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </Button>
                  <Button size="icon" variant="ghost">
                    <RotateCcw className="w-4 h-4" />
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => setIsMuted(!isMuted)}>
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </Button>
                  <div className="w-24">
                    <Slider defaultValue={[50]} max={100} step={1} />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button size="icon" variant="ghost">
                    <ZoomIn className="w-4 h-4" />
                  </Button>
                  <Button size="icon" variant="ghost">
                    <Maximize2 className="w-4 h-4" />
                  </Button>
                  <Button size="icon" variant="ghost">
                    <Download className="w-4 h-4" />
                  </Button>
                  <Button size="icon" variant="ghost">
                    <Settings className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Camera Details */}
              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Camera Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Camera ID:</span>
                      <span className="font-mono">{selectedCamera.id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Zone:</span>
                      <span>{selectedCamera.zone}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Status:</span>
                      <Badge variant="outline" className="gap-1">
                        {getStatusIcon(selectedCamera.status)}
                        {selectedCamera.status}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Resolution:</span>
                      <span>1920x1080</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">FPS:</span>
                      <span>30</span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">AI Detection Stats</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    {(() => {
                      const camAlerts = alerts.filter((a) => a.cameraId === selectedCamera.id);
                      const confirmed = camAlerts.filter((a) => a.status === "confirmed").length;
                      const dismissed = camAlerts.filter((a) => a.status === "dismissed").length;
                      const reviewed = confirmed + dismissed;
                      const accuracy = reviewed > 0 ? Math.round((confirmed / reviewed) * 100) : null;
                      return (
                        <>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Total Detections:</span>
                            <span className="font-medium">{camAlerts.length}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Confirmed:</span>
                            <span className="font-medium text-primary">{confirmed}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Dismissed:</span>
                            <span className="font-medium text-destructive">{dismissed}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Accuracy:</span>
                            <span className="font-medium">{accuracy !== null ? `${accuracy}%` : "—"}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Avg Processing:</span>
                            <span className="font-medium">127ms</span>
                          </div>
                        </>
                      );
                    })()}
                  </CardContent>
                </Card>
              </div>

              {/* Actions */}
              {getCameraAlert(selectedCamera.id) && (
                <div className="flex gap-2">
                  <Button 
                    className="flex-1" 
                    variant="destructive"
                    onClick={() => {
                      const alert = getCameraAlert(selectedCamera.id);
                      if (alert && onAlertClick) {
                        onAlertClick(alert);
                        setSelectedCamera(null);
                      }
                    }}
                  >
                    <AlertTriangle className="w-4 h-4 mr-2" />
                    View Active Alert
                  </Button>
                  <Button className="flex-1" variant="outline">
                    <Download className="w-4 h-4 mr-2" />
                    Export Recording
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
