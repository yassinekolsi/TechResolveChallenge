"use client";

import { useState, useEffect } from "react";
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
import { mockCameras, Camera as CameraType, Alert, type AlertType } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";

interface CamerasPageProps {
  onAlertClick?: (alert: Alert) => void;
}

type GridLayout = "1x1" | "2x2" | "3x3";

function parseConfidence(description: string): number {
  const match = description.match(/(\d+(?:\.\d+)?)%\s*confidence/i);
  return match ? Number.parseFloat(match[1]) : 0;
}

function mapIncidentType(type: string): AlertType {
  const normalized = type.toUpperCase();
  if (normalized === "ENVIRONMENTAL") return "fire";
  return "unauthorized_access";
}

export function CamerasPage({ onAlertClick }: CamerasPageProps) {
  const [gridLayout, setGridLayout] = useState<GridLayout>("2x2");
  const [selectedCamera, setSelectedCamera] = useState<CameraType | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [zoneFilter, setZoneFilter] = useState<string>("all");
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [showAIOverlay, setShowAIOverlay] = useState(true);
  const [liveAlerts, setLiveAlerts] = useState<Alert[]>([]);

  // Fetch real alerts from database
  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const res = await fetch("/api/incidents", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        const mapped: Alert[] = (data as Array<Record<string, unknown>>).map((inc: Record<string, unknown>) => ({
          id: inc.id as string,
          type: mapIncidentType(inc.type as string),
          severity: (inc.severity as string)?.toLowerCase() === "warning" ? "warning" as const : "critical" as const,
          status: inc.status === "UNACKNOWLEDGED" ? "active" as const : "resolved" as const,
          timestamp: new Date(inc.created_at as string),
          location: (inc.device_label as string) ?? (inc.device_id as string),
          cameraId: inc.device_id as string,
          cameraName: (inc.device_label as string) ?? (inc.device_id as string),
          description: inc.description as string,
          confidence: parseConfidence(inc.description as string),
          imageUrl: (inc.image_url as string) || "/incidents/fallback.jpg",
        }));
        setLiveAlerts(mapped);
      } catch { /* ignore */ }
    };
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 5000);
    return () => clearInterval(interval);
  }, []);

  const filteredCameras = mockCameras.filter((camera) => {
    const matchesSearch = camera.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      camera.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || camera.status === statusFilter;
    const matchesZone = zoneFilter === "all" || camera.zone === zoneFilter;
    return matchesSearch && matchesStatus && matchesZone;
  });

  const zones = [...new Set(mockCameras.map((c) => c.zone))];

  const gridCols = {
    "1x1": "grid-cols-1",
    "2x2": "grid-cols-2",
    "3x3": "grid-cols-3",
  };

  const getStatusIcon = (status: CameraType["status"]) => {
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
    return liveAlerts.find((a) => a.cameraId === cameraId && a.status === "active");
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
          {mockCameras.filter((c) => c.status === "online").length} Online
        </Badge>
        <Badge variant="outline" className="gap-2">
          <XCircle className="w-3 h-3 text-destructive" />
          {mockCameras.filter((c) => c.status === "offline").length} Offline
        </Badge>
        <Badge variant="outline" className="gap-2">
          <Wrench className="w-3 h-3 text-warning" />
          {mockCameras.filter((c) => c.status === "maintenance").length} Maintenance
        </Badge>
        <Badge variant="outline" className="gap-2">
          <AlertTriangle className="w-3 h-3 text-destructive" />
          {mockCameras.filter((c) => c.hasActiveAlert).length} Active Alerts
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
              <div className="relative aspect-video bg-muted">
                {/* Simulated Camera Feed */}
                <div className="absolute inset-0 bg-gradient-to-br from-muted to-muted-foreground/10 flex items-center justify-center">
                  {camera.status === "online" ? (
                    <div className="relative w-full h-full">
                      {/* Simulated video noise/static effect */}
                      <div className="absolute inset-0 opacity-20 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIj48ZmlsdGVyIGlkPSJub2lzZSI+PGZlVHVyYnVsZW5jZSB0eXBlPSJ0dXJidWxlbmNlIiBiYXNlRnJlcXVlbmN5PSIwLjY1IiBudW1PY3RhdmVzPSIzIiBzdGl0Y2hUaWxlcz0ic3RpdGNoIi8+PC9maWx0ZXI+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsdGVyPSJ1cmwoI25vaXNlKSIgb3BhY2l0eT0iMC41Ii8+PC9zdmc+')]" />
                      
                      {/* AI Detection Overlay */}
                      {showAIOverlay && alert && (
                        <div className="absolute inset-0 pointer-events-none">
                          {/* Detection bounding box */}
                          <div className="absolute top-1/3 left-1/4 w-1/3 h-1/3 border-2 border-destructive animate-pulse">
                            <div className="absolute -top-6 left-0 bg-destructive text-destructive-foreground text-xs px-2 py-0.5 rounded">
                              {alert.type.replace("_", " ").toUpperCase()} - {alert.confidence}%
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {/* Camera info overlay */}
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-white text-sm font-medium">{camera.name}</p>
                            <p className="text-white/70 text-xs">{camera.location}</p>
                          </div>
                          {alert && (
                            <Badge variant="destructive" className="animate-pulse">
                              <AlertTriangle className="w-3 h-3 mr-1" />
                              ALERT
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                      <Camera className="w-12 h-12" />
                      <span className="text-sm">{camera.status === "offline" ? "Camera Offline" : "Under Maintenance"}</span>
                    </div>
                  )}
                </div>

                {/* Status indicator */}
                <div className="absolute top-2 left-2 flex items-center gap-2">
                  <Badge variant="secondary" className="gap-1">
                    {getStatusIcon(camera.status)}
                    {camera.status}
                  </Badge>
                  {camera.status === "online" && (
                    <Badge variant="secondary" className="gap-1">
                      <span className="w-2 h-2 bg-destructive rounded-full animate-pulse" />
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
              <div className="relative aspect-video bg-muted rounded-lg overflow-hidden">
                {selectedCamera.status === "online" ? (
                  <div className="relative w-full h-full">
                    <div className="absolute inset-0 bg-gradient-to-br from-muted to-muted-foreground/20" />
                    
                    {/* AI Overlay for selected camera */}
                    {showAIOverlay && getCameraAlert(selectedCamera.id) && (
                      <div className="absolute inset-0 pointer-events-none">
                        <div className="absolute top-1/4 left-1/3 w-1/4 h-1/3 border-2 border-destructive animate-pulse">
                          <div className="absolute -top-6 left-0 bg-destructive text-destructive-foreground text-xs px-2 py-0.5 rounded">
                            {getCameraAlert(selectedCamera.id)?.type.replace("_", " ").toUpperCase()} - {getCameraAlert(selectedCamera.id)?.confidence}%
                          </div>
                        </div>
                        
                        {/* AI Analysis Panel */}
                        <div className="absolute right-4 top-4 w-64 bg-background/90 backdrop-blur rounded-lg p-3 border">
                          <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
                            <Eye className="w-4 h-4 text-primary" />
                            AI Analysis
                          </h4>
                          <div className="space-y-2 text-xs">
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Detection Type:</span>
                              <span className="font-medium">{getCameraAlert(selectedCamera.id)?.type.replace("_", " ")}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Confidence:</span>
                              <span className="font-medium text-primary">{getCameraAlert(selectedCamera.id)?.confidence}%</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Processing:</span>
                              <span className="font-medium">127ms</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Model:</span>
                              <span className="font-medium">YOLOv8-Custom</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Timestamp overlay */}
                    <div className="absolute bottom-4 left-4 bg-black/70 text-white px-3 py-1 rounded text-sm font-mono">
                      {new Date().toLocaleString()} | {selectedCamera.id}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full gap-2 text-muted-foreground">
                    <Camera className="w-16 h-16" />
                    <span>Camera {selectedCamera.status}</span>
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
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Detections (24h):</span>
                      <span className="font-medium">47</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Confirmed Alerts:</span>
                      <span className="font-medium text-primary">12</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">False Positives:</span>
                      <span className="font-medium text-warning">3</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Accuracy:</span>
                      <span className="font-medium">93.6%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Avg Processing:</span>
                      <span className="font-medium">127ms</span>
                    </div>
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
