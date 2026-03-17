"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Leaf,
  TreePine,
  Droplets,
  Flame,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Clock,
  MapPin,
  Download,
  Camera,
  Eye,
  Shield,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";

type RawIncident = {
  id: string;
  camera_id: string;
  camera_label: string;
  type: string;
  severity: string;
  description: string;
  confidence: number;
  status: string;
  created_at: string;
  image_url: string | null;
};

type EnvType = "waste_dumping" | "fire" | "flooding" | "green_zone";

function classifyEnv(type: string): EnvType | null {
  const t = type.toLowerCase().replace(/_/g, " ");
  if (t.includes("waste") || t.includes("dump") || t.includes("litter")) return "waste_dumping";
  if (t.includes("fire") || t.includes("smoke")) return "fire";
  if (t.includes("flood") || t.includes("water leak")) return "flooding";
  if (t.includes("unauthorized") || t.includes("green zone") || t.includes("trespassing"))
    return "green_zone";
  return null;
}

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function buildMonthlyData(incidents: RawIncident[]) {
  const now = new Date();
  // Build last 6 months map
  const months: { label: string; year: number; month: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({ label: MONTH_NAMES[d.getMonth()], year: d.getFullYear(), month: d.getMonth() });
  }

  return months.map(({ label, year, month }) => {
    const slice = incidents.filter((inc) => {
      const d = new Date(inc.created_at);
      return d.getFullYear() === year && d.getMonth() === month;
    });
    return {
      month: label,
      wasteDumping: slice.filter((i) => classifyEnv(i.type) === "waste_dumping").length,
      fireAlerts: slice.filter((i) => classifyEnv(i.type) === "fire").length,
      flooding: slice.filter((i) => classifyEnv(i.type) === "flooding").length,
      greenZone: slice.filter((i) => classifyEnv(i.type) === "green_zone").length,
    };
  });
}

const getTypeIcon = (type: EnvType) => {
  switch (type) {
    case "waste_dumping": return <Trash2 className="w-4 h-4" />;
    case "fire": return <Flame className="w-4 h-4" />;
    case "flooding": return <Droplets className="w-4 h-4" />;
    case "green_zone": return <TreePine className="w-4 h-4" />;
  }
};

const getTypeColor = (type: EnvType) => {
  switch (type) {
    case "waste_dumping": return "text-warning";
    case "fire": return "text-destructive";
    case "flooding": return "text-info";
    case "green_zone": return "text-primary";
  }
};

const getTypeBg = (type: EnvType) => {
  switch (type) {
    case "waste_dumping": return "bg-warning/20";
    case "fire": return "bg-destructive/20";
    case "flooding": return "bg-info/20";
    case "green_zone": return "bg-primary/10";
  }
};

const getStatusBadge = (status: string) => {
  const s = status.toUpperCase();
  if (s === "CONFIRMED")
    return <Badge variant="destructive" className="text-xs">Confirmed</Badge>;
  if (s === "DISMISSED")
    return <Badge variant="secondary" className="text-xs">False Alarm</Badge>;
  if (s === "RESOLVED")
    return <Badge className="text-xs bg-primary/20 text-primary">Resolved</Badge>;
  return <Badge variant="outline" className="text-xs">Pending</Badge>;
};

export function EnvironmentalPage() {
  const [allIncidents, setAllIncidents] = useState<RawIncident[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const res = await fetch("/api/incidents?all=true", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json() as RawIncident[];
          setAllIncidents(data);
        }
      } catch { /* silent */ } finally {
        setLoading(false);
      }
    };
    fetchAll();
    const iv = setInterval(fetchAll, 30000);
    return () => clearInterval(iv);
  }, []);

  // Classify all incidents
  const envIncidents = allIncidents.filter((i) => classifyEnv(i.type) !== null);

  const wasteIncidents = envIncidents.filter((i) => classifyEnv(i.type) === "waste_dumping");
  const fireIncidents = envIncidents.filter((i) => classifyEnv(i.type) === "fire");
  const floodIncidents = envIncidents.filter((i) => classifyEnv(i.type) === "flooding");
  const greenZoneIncidents = envIncidents.filter((i) => classifyEnv(i.type) === "green_zone");

  const stats = {
    wasteDumpingDetected: wasteIncidents.length,
    wasteDumpingReported: wasteIncidents.filter((i) => i.status.toUpperCase() === "CONFIRMED").length,
    fireAlertsDetected: fireIncidents.length,
    fireFalseAlarms: fireIncidents.filter((i) => i.status.toUpperCase() === "DISMISSED").length,
    floodingAlerts: floodIncidents.length,
    greenZoneViolations: greenZoneIncidents.length,
  };

  const monthlyData = buildMonthlyData(allIncidents);

  const detectionBreakdown = [
    { name: "Unauthorized Access / Green Zone", value: greenZoneIncidents.length, color: "hsl(var(--primary))" },
    { name: "Illegal Waste Dumping", value: wasteIncidents.length, color: "hsl(var(--warning))" },
    { name: "Fire / Smoke Detection", value: fireIncidents.length, color: "hsl(var(--destructive))" },
    { name: "Flooding / Water Leak", value: floodIncidents.length, color: "hsl(var(--info))" },
  ].filter((d) => d.value > 0);

  // Per-camera violation counts from real incidents
  const cameraViolations = envIncidents.reduce<Record<string, number>>((acc, inc) => {
    const key = inc.camera_label || inc.camera_id;
    acc[key] = (acc[key] ?? 0) + 1;
    return acc;
  }, {});

  const topCameras = Object.entries(cameraViolations)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const recentEnvIncidents = envIncidents.slice(0, 5);

  const totalEnv = envIncidents.length;

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Leaf className="w-6 h-6 text-primary" />
            Environmental Monitoring
          </h2>
          <p className="text-muted-foreground">
            AI-powered detection for campus environmental protection
            {!loading && totalEnv > 0 && (
              <span className="ml-2 text-xs text-primary">· {totalEnv} environmental incidents on record</span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="gap-1">
            <Flame className="w-3 h-3 text-destructive" />
            SDG 13 - Climate Action
          </Badge>
          <Badge variant="secondary" className="gap-1">
            <TreePine className="w-3 h-3 text-primary" />
            SDG 15 - Life on Land
          </Badge>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* SDG Explanation Banner */}
      <Card className="bg-gradient-to-r from-primary/10 via-transparent to-destructive/10 border-primary/20">
        <CardContent className="pt-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center shrink-0">
                <TreePine className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">SDG 15: Life on Land</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Our AI detects <strong>illegal waste dumping</strong> in campus green areas, protecting
                  biodiversity and keeping natural spaces clean for students and wildlife.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-destructive/20 flex items-center justify-center shrink-0">
                <Flame className="w-6 h-6 text-destructive" />
              </div>
              <div>
                <h3 className="font-semibold">SDG 13: Climate Action</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Early <strong>fire and smoke detection</strong> prevents environmental damage.{" "}
                  <strong>Flooding alerts</strong> help respond to climate-related events quickly.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Stats */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <Trash2 className="w-5 h-5 text-warning" />
              <Badge variant="outline" className="text-xs">SDG 15</Badge>
            </div>
            <p className="text-3xl font-bold">{loading ? "—" : stats.wasteDumpingDetected}</p>
            <p className="text-sm text-muted-foreground">Waste Dumping Detected</p>
            <p className="text-xs text-primary mt-2 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              {stats.wasteDumpingReported} confirmed & reported
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <Flame className="w-5 h-5 text-destructive" />
              <Badge variant="outline" className="text-xs">SDG 13</Badge>
            </div>
            <p className="text-3xl font-bold">{loading ? "—" : stats.fireAlertsDetected}</p>
            <p className="text-sm text-muted-foreground">Fire / Smoke Alerts</p>
            <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
              <Eye className="w-3 h-3" />
              {stats.fireAlertsDetected - stats.fireFalseAlarms} real threats identified
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <Droplets className="w-5 h-5 text-info" />
              <Badge variant="outline" className="text-xs">SDG 13</Badge>
            </div>
            <p className="text-3xl font-bold">{loading ? "—" : stats.floodingAlerts}</p>
            <p className="text-sm text-muted-foreground">Flooding / Water Leak Alerts</p>
            <p className="text-xs text-info mt-2 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {stats.floodingAlerts > 0 ? "Active monitoring" : "No incidents recorded"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <Shield className="w-5 h-5 text-primary" />
              <Badge variant="outline" className="text-xs">SDG 15</Badge>
            </div>
            <p className="text-3xl font-bold">{loading ? "—" : stats.greenZoneViolations}</p>
            <p className="text-sm text-muted-foreground">Green Zone Violations</p>
            <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
              <Camera className="w-3 h-3" />
              {topCameras.length} camera{topCameras.length !== 1 ? "s" : ""} detecting violations
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-3 gap-6">
        {/* Monthly Trend */}
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Environmental Incidents Over Time</CardTitle>
            <CardDescription>Monthly breakdown of environment-related AI detections</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[280px]">
              {loading ? (
                <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                  Loading data...
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="month" className="text-xs" />
                    <YAxis className="text-xs" allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="wasteDumping"
                      stackId="1"
                      stroke="hsl(var(--warning))"
                      fill="hsl(var(--warning))"
                      fillOpacity={0.4}
                      name="Waste Dumping"
                    />
                    <Area
                      type="monotone"
                      dataKey="greenZone"
                      stackId="1"
                      stroke="hsl(var(--primary))"
                      fill="hsl(var(--primary))"
                      fillOpacity={0.4}
                      name="Green Zone Violations"
                    />
                    <Area
                      type="monotone"
                      dataKey="fireAlerts"
                      stackId="1"
                      stroke="hsl(var(--destructive))"
                      fill="hsl(var(--destructive))"
                      fillOpacity={0.4}
                      name="Fire Alerts"
                    />
                    <Area
                      type="monotone"
                      dataKey="flooding"
                      stackId="1"
                      stroke="hsl(var(--info))"
                      fill="hsl(var(--info))"
                      fillOpacity={0.4}
                      name="Flooding"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Detection Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Detection Breakdown</CardTitle>
            <CardDescription>Types of environmental issues detected</CardDescription>
          </CardHeader>
          <CardContent>
            {detectionBreakdown.length === 0 ? (
              <div className="h-[180px] flex items-center justify-center text-muted-foreground text-sm">
                No environmental incidents yet
              </div>
            ) : (
              <>
                <div className="h-[180px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={detectionBreakdown}
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={65}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {detectionBreakdown.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-2 mt-2">
                  {detectionBreakdown.map((item) => (
                    <div key={item.name} className="flex items-center gap-2 text-xs">
                      <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                      <span className="flex-1 truncate">{item.name}</span>
                      <span className="font-medium">{item.value}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Cameras & Recent Incidents */}
      <div className="grid grid-cols-2 gap-6">
        {/* Top Cameras with Violations */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TreePine className="w-4 h-4 text-primary" />
              Environmental Detection by Camera
            </CardTitle>
            <CardDescription>Cameras that detected the most environmental incidents</CardDescription>
          </CardHeader>
          <CardContent>
            {topCameras.length === 0 ? (
              <div className="py-8 text-center text-muted-foreground text-sm">
                No environmental incidents detected yet
              </div>
            ) : (
              <div className="space-y-3">
                {topCameras.map(([cameraLabel, count]) => {
                  const isHighRisk = count >= 5;
                  return (
                    <div
                      key={cameraLabel}
                      className={cn(
                        "flex items-center gap-4 p-3 rounded-lg border",
                        isHighRisk ? "border-warning/50 bg-warning/5" : "border-border"
                      )}
                    >
                      <div
                        className={cn(
                          "w-10 h-10 rounded-full flex items-center justify-center shrink-0",
                          isHighRisk ? "bg-warning/20" : "bg-primary/10"
                        )}
                      >
                        <Camera className={cn("w-5 h-5", isHighRisk ? "text-warning" : "text-primary")} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium text-sm truncate">{cameraLabel}</span>
                          <Badge
                            variant={isHighRisk ? "secondary" : "outline"}
                            className={cn("text-xs ml-2 shrink-0", isHighRisk && "bg-warning/20 text-warning")}
                          >
                            {isHighRisk ? "High Activity" : "Monitored"}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" />
                            {count} environmental incident{count !== 1 ? "s" : ""}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Environmental Incidents */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-warning" />
              Recent Environmental Incidents
            </CardTitle>
            <CardDescription>Latest AI-detected environmental issues</CardDescription>
          </CardHeader>
          <CardContent>
            {recentEnvIncidents.length === 0 ? (
              <div className="py-8 text-center text-muted-foreground text-sm">
                {loading ? "Loading..." : "No environmental incidents on record"}
              </div>
            ) : (
              <div className="space-y-3">
                {recentEnvIncidents.map((incident) => {
                  const envType = classifyEnv(incident.type)!;
                  return (
                    <div key={incident.id} className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                      <div
                        className={cn(
                          "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                          getTypeBg(envType)
                        )}
                      >
                        <span className={getTypeColor(envType)}>{getTypeIcon(envType)}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium text-sm capitalize">
                            {incident.type.replace(/_/g, " ")}
                          </span>
                          {getStatusBadge(incident.status)}
                        </div>
                        <p className="text-xs text-muted-foreground mb-1 line-clamp-1">
                          {incident.description}
                        </p>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {incident.camera_label || incident.camera_id}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatDistanceToNow(new Date(incident.created_at), { addSuffix: true })}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* How It Works Section */}
      <Card className="bg-muted/30">
        <CardHeader>
          <CardTitle className="text-base">How AI Environmental Monitoring Works</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-warning/20 flex items-center justify-center mx-auto mb-3">
                <Trash2 className="w-6 h-6 text-warning" />
              </div>
              <h4 className="font-medium text-sm mb-1">Waste Dumping Detection</h4>
              <p className="text-xs text-muted-foreground">
                AI identifies people disposing of waste in unauthorized areas like gardens, forests, and water bodies
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-destructive/20 flex items-center justify-center mx-auto mb-3">
                <Flame className="w-6 h-6 text-destructive" />
              </div>
              <h4 className="font-medium text-sm mb-1">Fire & Smoke Detection</h4>
              <p className="text-xs text-muted-foreground">
                Early detection of smoke or fire to prevent environmental damage and protect campus facilities
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-info/20 flex items-center justify-center mx-auto mb-3">
                <Droplets className="w-6 h-6 text-info" />
              </div>
              <h4 className="font-medium text-sm mb-1">Flooding Detection</h4>
              <p className="text-xs text-muted-foreground">
                Identifies water accumulation or leaks to enable rapid response and prevent damage
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-3">
                <TreePine className="w-6 h-6 text-primary" />
              </div>
              <h4 className="font-medium text-sm mb-1">Green Zone Protection</h4>
              <p className="text-xs text-muted-foreground">
                Monitors protected natural areas for unauthorized activities that could harm campus ecosystems
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
