"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Brain,
  TrendingDown,
  Target,
  Zap,
  Clock,
  CheckCircle2,
  XCircle,
  Activity,
  BarChart3,
  PieChart,
  LineChart,
  Download,
  Calendar,
  Camera,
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
  BarChart,
  Bar,
  PieChart as RechartPieChart,
  Pie,
  Cell,
  Legend,
  LineChart as RechartsLineChart,
  Line,
} from "recharts";
import { CAMERAS } from "@/lib/cameras";

const COLORS = [
  "hsl(var(--primary))",
  "hsl(var(--destructive))",
  "hsl(var(--warning))",
  "hsl(var(--info))",
  "#64748b",
  "#a855f7",
];

type AIMetrics = {
  accuracy: number | null;
  falsePositiveRate: number | null;
  truePositiveRate: number | null;
  confirmed: number;
  dismissed: number;
  reviewed: number;
  total: number;
};

type AnalyticsData = {
  hourlyIncidents: { hour: string; incidents: number; alerts: number }[];
  weeklyTrends: { day: string; critical: number; warning: number; info: number }[];
  incidentsByType: { type: string; count: number; percentage: number }[];
  cameraEfficiency: { camera: string; detections: number; falsePositives: number }[];
  aiMetrics: AIMetrics;
};

const EMPTY: AnalyticsData = {
  hourlyIncidents: [],
  weeklyTrends: [],
  incidentsByType: [],
  cameraEfficiency: [],
  aiMetrics: { accuracy: null, falsePositiveRate: null, truePositiveRate: null, confirmed: 0, dismissed: 0, reviewed: 0, total: 0 },
};

export function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState("24h");
  const [analytics, setAnalytics] = useState<AnalyticsData>(EMPTY);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`/api/analytics?range=${timeRange}`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = await res.json();
        setAnalytics(data);
      } catch { /* silent */ }
    };
    load();
  }, [timeRange]);

  const onlineCameras = CAMERAS.filter((c: { status: string }) => c.status === "online").length;

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Analytics Dashboard</h2>
          <p className="text-muted-foreground">AI performance metrics and incident analytics</p>
        </div>
        <div className="flex items-center gap-4">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[150px]">
              <Calendar className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="24h">Last 24 Hours</SelectItem>
              <SelectItem value="7d">Last 7 Days</SelectItem>
              <SelectItem value="30d">Last 30 Days</SelectItem>
              <SelectItem value="90d">Last 90 Days</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* AI Model Performance — real data from user-reviewed incidents */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Brain className="w-5 h-5 text-primary" />
          AI Model Performance
        </h3>
        <div className="grid grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm text-muted-foreground">Accuracy</p>
                  <p className="text-3xl font-bold text-primary">
                    {analytics.aiMetrics.accuracy !== null ? `${analytics.aiMetrics.accuracy}%` : "—"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">from {analytics.aiMetrics.reviewed} reviewed</p>
                </div>
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                  <Target className="w-7 h-7 text-primary" />
                </div>
              </div>
              <Progress value={analytics.aiMetrics.accuracy ?? 0} className="h-2" />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm text-muted-foreground">Confirmed Alerts</p>
                  <p className="text-3xl font-bold text-primary">{analytics.aiMetrics.confirmed}</p>
                  <p className="text-xs text-muted-foreground mt-1">true positives</p>
                </div>
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                  <CheckCircle2 className="w-7 h-7 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm text-muted-foreground">Dismissed Alerts</p>
                  <p className="text-3xl font-bold text-destructive">{analytics.aiMetrics.dismissed}</p>
                  <p className="text-xs text-muted-foreground mt-1">false positives</p>
                </div>
                <div className="w-14 h-14 rounded-full bg-destructive/10 flex items-center justify-center">
                  <XCircle className="w-7 h-7 text-destructive" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm text-muted-foreground">Total Incidents</p>
                  <p className="text-3xl font-bold">{analytics.aiMetrics.total}</p>
                  <p className="text-xs text-muted-foreground mt-1">in period</p>
                </div>
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                  <Zap className="w-7 h-7 text-warning" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Avg Processing Time</p>
                  <p className="text-2xl font-bold">127ms</p>
                </div>
                <Clock className="w-8 h-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">True Positive Rate</p>
                  <p className="text-2xl font-bold text-primary">
                    {analytics.aiMetrics.truePositiveRate !== null ? `${analytics.aiMetrics.truePositiveRate}%` : "—"}
                  </p>
                </div>
                <CheckCircle2 className="w-8 h-8 text-primary" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">False Positive Rate</p>
                  <p className="text-2xl font-bold text-destructive">
                    {analytics.aiMetrics.falsePositiveRate !== null ? `${analytics.aiMetrics.falsePositiveRate}%` : "—"}
                  </p>
                </div>
                <XCircle className="w-8 h-8 text-destructive" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-2 gap-6">
        {/* Hourly Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <LineChart className="w-4 h-4" />
              Incident Activity
            </CardTitle>
            <CardDescription>Incidents per hour from database</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              {analytics.hourlyIncidents.length === 0 ? (
                <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
                  No data for this period yet.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analytics.hourlyIncidents}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="hour" className="text-xs" />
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
                      dataKey="incidents"
                      stroke="hsl(var(--primary))"
                      fill="hsl(var(--primary))"
                      fillOpacity={0.3}
                      name="Incidents"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Weekly Trends */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Weekly Incident Trends
            </CardTitle>
            <CardDescription>Breakdown by severity level</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              {analytics.weeklyTrends.length === 0 ? (
                <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
                  No data for this period yet.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.weeklyTrends}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="day" className="text-xs" />
                    <YAxis className="text-xs" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                    <Legend />
                    <Bar dataKey="critical" fill="hsl(var(--destructive))" name="Critical" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="warning" fill="hsl(var(--warning))" name="Warning" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-2 gap-6">
        {/* Incidents by Type */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <PieChart className="w-4 h-4" />
              Incidents by Type
            </CardTitle>
            <CardDescription>Distribution of incident categories from DB</CardDescription>
          </CardHeader>
          <CardContent>
            {analytics.incidentsByType.length === 0 ? (
              <div className="flex items-center justify-center h-[200px] text-muted-foreground text-sm">
                No incidents recorded yet.
              </div>
            ) : (
              <>
                <div className="h-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartPieChart>
                      <Pie
                        data={analytics.incidentsByType}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={70}
                        paddingAngle={2}
                        dataKey="count"
                        nameKey="type"
                        label={({ percentage }) => `${percentage}%`}
                      >
                        {analytics.incidentsByType.map((_entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                        }}
                      />
                    </RechartPieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {analytics.incidentsByType.slice(0, 4).map((item, index) => (
                    <div key={item.type} className="flex items-center gap-2 text-xs">
                      <div
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      />
                      <span className="truncate">{item.type}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Camera Efficiency */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Camera className="w-4 h-4" />
              Camera Detection Performance
            </CardTitle>
            <CardDescription>Detections vs dismissed (false positives)</CardDescription>
          </CardHeader>
          <CardContent>
            {analytics.cameraEfficiency.length === 0 ? (
              <div className="flex items-center justify-center h-[200px] text-muted-foreground text-sm">
                No camera data yet.
              </div>
            ) : (
              <div className="space-y-4">
                {analytics.cameraEfficiency.map((cam) => {
                  const accuracy =
                    cam.detections > 0
                      ? (((cam.detections - cam.falsePositives) / cam.detections) * 100).toFixed(1)
                      : "100.0";
                  return (
                    <div key={cam.camera} className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium truncate">{cam.camera}</span>
                        <span className="text-muted-foreground">{accuracy}% accurate</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Progress value={parseFloat(accuracy)} className="h-2 flex-1" />
                        <div className="flex items-center gap-1 text-xs shrink-0">
                          <span className="text-primary">{cam.detections}</span>
                          <span className="text-muted-foreground">/</span>
                          <span className="text-destructive">{cam.falsePositives}</span>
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

      {/* System Health */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Shield className="w-4 h-4" />
            System Health Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-6 gap-4">
            <div className="text-center p-4 bg-muted rounded-lg">
              <p className="text-2xl font-bold text-primary">
                {onlineCameras}/{CAMERAS.length}
              </p>
              <p className="text-sm text-muted-foreground">Cameras Online</p>
            </div>
            <div className="text-center p-4 bg-muted rounded-lg">
              <p className="text-2xl font-bold text-primary">99.7%</p>
              <p className="text-sm text-muted-foreground">Uptime</p>
            </div>
            <div className="text-center p-4 bg-muted rounded-lg">
              <p className="text-2xl font-bold">127ms</p>
              <p className="text-sm text-muted-foreground">Avg Latency</p>
            </div>
            <div className="text-center p-4 bg-muted rounded-lg">
              <p className="text-2xl font-bold">30 FPS</p>
              <p className="text-sm text-muted-foreground">Processing Rate</p>
            </div>
            <div className="text-center p-4 bg-muted rounded-lg">
              <p className="text-2xl font-bold text-primary">v2.4.1</p>
              <p className="text-sm text-muted-foreground">Model Version</p>
            </div>
            <div className="text-center p-4 bg-muted rounded-lg">
              <p className="text-2xl font-bold">YOLOv8</p>
              <p className="text-sm text-muted-foreground">Architecture</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
