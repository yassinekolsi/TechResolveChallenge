"use client";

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
  TrendingUp,
  Shield,
  Eye,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { cn } from "@/lib/utils";

// This page focuses on AI detections that ACTUALLY relate to environment
// SDG 13 = Climate Action (Fire detection, flooding prevention)
// SDG 15 = Life on Land (Waste dumping, protecting green zones)

const COLORS = ["hsl(var(--destructive))", "hsl(var(--warning))", "hsl(var(--primary))", "hsl(var(--info))"];

// Environmental Detection Stats
const environmentalStats = {
  wasteDumpingDetected: 47,
  wasteDumpingPrevented: 23,
  fireAlertsDetected: 8,
  firesFalseAlarms: 5,
  floodingAlerts: 3,
  greenZoneViolations: 31,
};

// Monthly environmental incidents
const monthlyData = [
  { month: "Oct", wasteDumping: 5, fireAlerts: 1, flooding: 0, greenZone: 4 },
  { month: "Nov", wasteDumping: 7, fireAlerts: 2, flooding: 1, greenZone: 6 },
  { month: "Dec", wasteDumping: 4, fireAlerts: 1, flooding: 0, greenZone: 3 },
  { month: "Jan", wasteDumping: 8, fireAlerts: 1, flooding: 1, greenZone: 5 },
  { month: "Feb", wasteDumping: 11, fireAlerts: 2, flooding: 0, greenZone: 7 },
  { month: "Mar", wasteDumping: 12, fireAlerts: 1, flooding: 1, greenZone: 6 },
];

// Detection type breakdown
const detectionBreakdown = [
  { name: "Illegal Waste Dumping", value: 47, color: "hsl(var(--warning))" },
  { name: "Fire/Smoke Detection", value: 8, color: "hsl(var(--destructive))" },
  { name: "Green Zone Violations", value: 31, color: "hsl(var(--primary))" },
  { name: "Flooding Detection", value: 3, color: "hsl(var(--info))" },
];

// Campus green zones being monitored
const greenZones = [
  { 
    id: 1, 
    name: "Central Garden", 
    cameras: 2, 
    violations: 8, 
    status: "protected",
    lastIncident: "Waste dumping - 2 days ago"
  },
  { 
    id: 2, 
    name: "North Forest Area", 
    cameras: 3, 
    violations: 5, 
    status: "protected",
    lastIncident: "Unauthorized access - 1 week ago"
  },
  { 
    id: 3, 
    name: "Lake & Pond Area", 
    cameras: 2, 
    violations: 12, 
    status: "high-risk",
    lastIncident: "Waste dumping - Today"
  },
  { 
    id: 4, 
    name: "Botanical Garden", 
    cameras: 2, 
    violations: 3, 
    status: "protected",
    lastIncident: "None in 30 days"
  },
  { 
    id: 5, 
    name: "Sports Field Perimeter", 
    cameras: 1, 
    violations: 3, 
    status: "protected",
    lastIncident: "Litter detected - 5 days ago"
  },
];

// Recent environmental incidents
const recentIncidents = [
  {
    id: 1,
    type: "waste_dumping",
    location: "Lake & Pond Area",
    camera: "CAM-015",
    time: "Today, 14:32",
    status: "confirmed",
    description: "Individual disposing of construction debris near lake",
  },
  {
    id: 2,
    type: "fire",
    location: "Science Building - Back Area",
    camera: "CAM-007",
    time: "Yesterday, 18:45",
    status: "false_alarm",
    description: "Smoke from BBQ event - authorized activity",
  },
  {
    id: 3,
    type: "waste_dumping",
    location: "Central Garden",
    camera: "CAM-012",
    time: "2 days ago",
    status: "confirmed",
    description: "Plastic bags dumped near flower beds",
  },
  {
    id: 4,
    type: "flooding",
    location: "Basement - Building A",
    camera: "CAM-003",
    time: "1 week ago",
    status: "resolved",
    description: "Water leak detected - maintenance dispatched",
  },
];

const getTypeIcon = (type: string) => {
  switch (type) {
    case "waste_dumping": return <Trash2 className="w-4 h-4" />;
    case "fire": return <Flame className="w-4 h-4" />;
    case "flooding": return <Droplets className="w-4 h-4" />;
    default: return <AlertTriangle className="w-4 h-4" />;
  }
};

const getTypeColor = (type: string) => {
  switch (type) {
    case "waste_dumping": return "text-warning";
    case "fire": return "text-destructive";
    case "flooding": return "text-info";
    default: return "text-muted-foreground";
  }
};

const getStatusBadge = (status: string) => {
  switch (status) {
    case "confirmed":
      return <Badge variant="destructive" className="text-xs">Confirmed</Badge>;
    case "false_alarm":
      return <Badge variant="secondary" className="text-xs">False Alarm</Badge>;
    case "resolved":
      return <Badge className="text-xs bg-primary/20 text-primary">Resolved</Badge>;
    default:
      return <Badge variant="outline" className="text-xs">Pending</Badge>;
  }
};

export function EnvironmentalPage() {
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
                  Early <strong>fire and smoke detection</strong> prevents environmental damage. 
                  <strong> Flooding alerts</strong> help respond to climate-related events quickly.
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
            <p className="text-3xl font-bold">{environmentalStats.wasteDumpingDetected}</p>
            <p className="text-sm text-muted-foreground">Waste Dumping Detected</p>
            <p className="text-xs text-primary mt-2 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              {environmentalStats.wasteDumpingPrevented} incidents reported to facilities
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <Flame className="w-5 h-5 text-destructive" />
              <Badge variant="outline" className="text-xs">SDG 13</Badge>
            </div>
            <p className="text-3xl font-bold">{environmentalStats.fireAlertsDetected}</p>
            <p className="text-sm text-muted-foreground">Fire/Smoke Alerts</p>
            <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
              <Eye className="w-3 h-3" />
              {environmentalStats.fireAlertsDetected - environmentalStats.firesFalseAlarms} real threats identified
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <Droplets className="w-5 h-5 text-info" />
              <Badge variant="outline" className="text-xs">SDG 13</Badge>
            </div>
            <p className="text-3xl font-bold">{environmentalStats.floodingAlerts}</p>
            <p className="text-sm text-muted-foreground">Flooding/Water Leak Alerts</p>
            <p className="text-xs text-info mt-2 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              Avg. response: 4 minutes
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <Shield className="w-5 h-5 text-primary" />
              <Badge variant="outline" className="text-xs">SDG 15</Badge>
            </div>
            <p className="text-3xl font-bold">{environmentalStats.greenZoneViolations}</p>
            <p className="text-sm text-muted-foreground">Green Zone Violations</p>
            <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
              <Camera className="w-3 h-3" />
              5 protected areas monitored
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
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" className="text-xs" />
                  <YAxis className="text-xs" />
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
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="flex-1 truncate">{item.name}</span>
                  <span className="font-medium">{item.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Green Zones & Recent Incidents */}
      <div className="grid grid-cols-2 gap-6">
        {/* Protected Green Zones */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TreePine className="w-4 h-4 text-primary" />
              Protected Green Zones
            </CardTitle>
            <CardDescription>Campus natural areas under AI surveillance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {greenZones.map((zone) => (
                <div 
                  key={zone.id} 
                  className={cn(
                    "flex items-center gap-4 p-3 rounded-lg border",
                    zone.status === "high-risk" ? "border-warning/50 bg-warning/5" : "border-border"
                  )}
                >
                  <div className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center",
                    zone.status === "high-risk" ? "bg-warning/20" : "bg-primary/10"
                  )}>
                    <TreePine className={cn(
                      "w-5 h-5",
                      zone.status === "high-risk" ? "text-warning" : "text-primary"
                    )} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-sm">{zone.name}</span>
                      <Badge 
                        variant={zone.status === "high-risk" ? "secondary" : "outline"}
                        className={cn(
                          "text-xs",
                          zone.status === "high-risk" && "bg-warning/20 text-warning"
                        )}
                      >
                        {zone.status === "high-risk" ? "High Risk" : "Protected"}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Camera className="w-3 h-3" />
                        {zone.cameras} cameras
                      </span>
                      <span className="flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        {zone.violations} violations
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 truncate">
                      {zone.lastIncident}
                    </p>
                  </div>
                </div>
              ))}
            </div>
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
            <div className="space-y-3">
              {recentIncidents.map((incident) => (
                <div key={incident.id} className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                    incident.type === "waste_dumping" && "bg-warning/20",
                    incident.type === "fire" && "bg-destructive/20",
                    incident.type === "flooding" && "bg-info/20"
                  )}>
                    <span className={getTypeColor(incident.type)}>
                      {getTypeIcon(incident.type)}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-sm capitalize">
                        {incident.type.replace("_", " ")}
                      </span>
                      {getStatusBadge(incident.status)}
                    </div>
                    <p className="text-xs text-muted-foreground mb-1">{incident.description}</p>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {incident.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {incident.time}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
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
