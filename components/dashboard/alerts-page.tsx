"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import {
  AlertTriangle,
  AlertCircle,
  Info,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  ArrowUpCircle,
  Clock,
  Camera,
  MapPin,
  Brain,
  Trash2,
  Eye,
  RefreshCw,
  Download,
  Bell,
  BellOff,
} from "lucide-react";
import { 
  Alert, 
  AlertSeverity, 
  AlertStatus, 
  alertTypeLabels,
  type AlertType,
} from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";

interface AlertsPageProps {
  onViewIncident?: (alertId: string) => void;
}

function parseConfidence(description: string): number {
  const match = description.match(/(\d+(?:\.\d+)?)%\s*confidence/i);
  return match ? Number.parseFloat(match[1]) : 0;
}

function mapIncidentType(type: string): AlertType {
  const normalized = type.toUpperCase();
  if (normalized === "ENVIRONMENTAL") return "fire";
  return "unauthorized_access";
}

export function AlertsPage({ onViewIncident }: AlertsPageProps) {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [selectedAlerts, setSelectedAlerts] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [activeTab, setActiveTab] = useState("active");

  // Fetch real incidents from database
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
        setAlerts(mapped);
      } catch { /* ignore */ }
    };
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 5000);
    return () => clearInterval(interval);
  }, []);

  const filteredAlerts = alerts.filter((alert) => {
    const matchesSearch = 
      alert.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      alert.cameraName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      alert.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSeverity = severityFilter === "all" || alert.severity === severityFilter;
    const matchesStatus = statusFilter === "all" || alert.status === statusFilter;
    const matchesType = typeFilter === "all" || alert.type === typeFilter;
    const matchesTab = activeTab === "all" || 
      (activeTab === "active" && alert.status === "active") ||
      (activeTab === "confirmed" && alert.status === "confirmed") ||
      (activeTab === "dismissed" && alert.status === "dismissed") ||
      (activeTab === "escalated" && alert.status === "escalated");
    return matchesSearch && matchesSeverity && matchesStatus && matchesType && matchesTab;
  });

  const getSeverityIcon = (severity: AlertSeverity) => {
    switch (severity) {
      case "critical":
        return <AlertTriangle className="w-4 h-4" />;
      case "warning":
        return <AlertCircle className="w-4 h-4" />;
      case "info":
        return <Info className="w-4 h-4" />;
    }
  };

  const getSeverityColor = (severity: AlertSeverity) => {
    switch (severity) {
      case "critical":
        return "bg-destructive text-destructive-foreground";
      case "warning":
        return "bg-warning text-warning-foreground";
      case "info":
        return "bg-info text-info-foreground";
    }
  };

  const getStatusColor = (status: AlertStatus) => {
    switch (status) {
      case "active":
        return "bg-destructive/20 text-destructive border-destructive/50";
      case "confirmed":
        return "bg-primary/20 text-primary border-primary/50";
      case "dismissed":
        return "bg-muted text-muted-foreground border-muted";
      case "escalated":
        return "bg-warning/20 text-warning border-warning/50";
    }
  };

  const handleStatusChange = (alertId: string, newStatus: AlertStatus) => {
    setAlerts(alerts.map(alert => 
      alert.id === alertId ? { ...alert, status: newStatus } : alert
    ));
  };

  const handleBulkAction = (action: "confirm" | "dismiss" | "escalate" | "delete") => {
    if (action === "delete") {
      setAlerts(alerts.filter(alert => !selectedAlerts.includes(alert.id)));
    } else {
      const statusMap = { confirm: "confirmed", dismiss: "dismissed", escalate: "escalated" } as const;
      setAlerts(alerts.map(alert => 
        selectedAlerts.includes(alert.id) ? { ...alert, status: statusMap[action] } : alert
      ));
    }
    setSelectedAlerts([]);
  };

  const toggleSelectAll = () => {
    if (selectedAlerts.length === filteredAlerts.length) {
      setSelectedAlerts([]);
    } else {
      setSelectedAlerts(filteredAlerts.map(a => a.id));
    }
  };

  const alertTypes = [...new Set(alerts.map(a => a.type))];

  const stats = {
    total: alerts.length,
    active: alerts.filter(a => a.status === "active").length,
    critical: alerts.filter(a => a.severity === "critical" && a.status === "active").length,
    avgConfidence: Math.round(alerts.reduce((acc, a) => acc + a.confidence, 0) / alerts.length),
  };

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Stats Row */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Alerts</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
              <Bell className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Alerts</p>
                <p className="text-2xl font-bold text-destructive">{stats.active}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-destructive" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Critical</p>
                <p className="text-2xl font-bold text-destructive">{stats.critical}</p>
              </div>
              <AlertCircle className="w-8 h-8 text-destructive" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg AI Confidence</p>
                <p className="text-2xl font-bold text-primary">{stats.avgConfidence}%</p>
              </div>
              <Brain className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search alerts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        <Select value={severityFilter} onValueChange={setSeverityFilter}>
          <SelectTrigger className="w-[140px]">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Severity" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Severity</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
            <SelectItem value="warning">Warning</SelectItem>
            <SelectItem value="info">Info</SelectItem>
          </SelectContent>
        </Select>

        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Alert Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            {alertTypes.map((type) => (
              <SelectItem key={type} value={type}>{alertTypeLabels[type]}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button variant="outline" size="icon">
          <RefreshCw className="w-4 h-4" />
        </Button>
        <Button variant="outline" size="icon">
          <Download className="w-4 h-4" />
        </Button>
      </div>

      {/* Bulk Actions */}
      {selectedAlerts.length > 0 && (
        <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
          <span className="text-sm font-medium">{selectedAlerts.length} selected</span>
          <div className="flex-1" />
          <Button size="sm" variant="outline" onClick={() => handleBulkAction("confirm")}>
            <CheckCircle2 className="w-4 h-4 mr-2" />
            Confirm All
          </Button>
          <Button size="sm" variant="outline" onClick={() => handleBulkAction("dismiss")}>
            <XCircle className="w-4 h-4 mr-2" />
            Dismiss All
          </Button>
          <Button size="sm" variant="outline" onClick={() => handleBulkAction("escalate")}>
            <ArrowUpCircle className="w-4 h-4 mr-2" />
            Escalate All
          </Button>
          <Button size="sm" variant="destructive" onClick={() => handleBulkAction("delete")}>
            <Trash2 className="w-4 h-4 mr-2" />
            Delete
          </Button>
        </div>
      )}

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <TabsList className="w-fit">
          <TabsTrigger value="active" className="gap-2">
            Active
            <Badge variant="destructive" className="h-5 px-1.5">{alerts.filter(a => a.status === "active").length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="confirmed">Confirmed</TabsTrigger>
          <TabsTrigger value="escalated">Escalated</TabsTrigger>
          <TabsTrigger value="dismissed">Dismissed</TabsTrigger>
          <TabsTrigger value="all">All</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="flex-1 mt-4">
          <Card className="h-full">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Alert List</CardTitle>
                <div className="flex items-center gap-2">
                  <Checkbox 
                    checked={selectedAlerts.length === filteredAlerts.length && filteredAlerts.length > 0}
                    onCheckedChange={toggleSelectAll}
                  />
                  <span className="text-sm text-muted-foreground">Select All</span>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[calc(100vh-480px)]">
                <div className="space-y-3">
                  {filteredAlerts.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                      <BellOff className="w-12 h-12 mb-4" />
                      <p>No alerts found</p>
                    </div>
                  ) : (
                    filteredAlerts.map((alert) => (
                      <div
                        key={alert.id}
                        className={cn(
                          "flex items-start gap-4 p-4 rounded-lg border transition-colors",
                          "hover:bg-muted/50",
                          selectedAlerts.includes(alert.id) && "bg-muted/50 border-primary"
                        )}
                      >
                        <Checkbox
                          checked={selectedAlerts.includes(alert.id)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedAlerts([...selectedAlerts, alert.id]);
                            } else {
                              setSelectedAlerts(selectedAlerts.filter(id => id !== alert.id));
                            }
                          }}
                        />

                        <div className={cn("p-2 rounded-lg", getSeverityColor(alert.severity))}>
                          {getSeverityIcon(alert.severity)}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-medium">{alertTypeLabels[alert.type]}</h4>
                                <Badge variant="outline" className={getStatusColor(alert.status)}>
                                  {alert.status}
                                </Badge>
                              </div>
                              {(() => {
                                // Extract video URL from description if present
                                const videoMatch = alert.description.match(/Video:\s*(http\S+)/);
                                const cleanDesc = alert.description.replace(/\s*Video:\s*http\S+/, "");
                                return (
                                  <>
                                    <p className="text-sm text-muted-foreground line-clamp-2">
                                      {cleanDesc}
                                    </p>
                                    {videoMatch && (
                                      <video
                                        src={videoMatch[1]}
                                        controls
                                        className="mt-2 rounded-lg w-full max-w-[320px] border border-border"
                                        style={{ maxHeight: "180px" }}
                                      />
                                    )}
                                  </>
                                );
                              })()}
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <Badge variant="secondary" className="gap-1">
                                <Brain className="w-3 h-3" />
                                {alert.confidence}%
                              </Badge>
                            </div>
                          </div>

                          <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Camera className="w-3 h-3" />
                              {alert.cameraName}
                            </div>
                            <div className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {alert.location}
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {formatDistanceToNow(alert.timestamp, { addSuffix: true })}
                            </div>
                          </div>

                          {/* AI Suggested Actions */}
                          {alert.status === "active" && (
                            <div className="mt-3 p-2 bg-primary/5 rounded-lg border border-primary/20">
                              <p className="text-xs font-medium text-primary mb-1 flex items-center gap-1">
                                <Brain className="w-3 h-3" />
                                AI Recommended Actions:
                              </p>
                              <ul className="text-xs text-muted-foreground space-y-1">
                                {alert.severity === "critical" && (
                                  <>
                                    <li>- Dispatch security personnel immediately</li>
                                    <li>- Check adjacent cameras for context</li>
                                    <li>- Prepare incident report</li>
                                  </>
                                )}
                                {alert.severity === "warning" && (
                                  <>
                                    <li>- Monitor situation closely</li>
                                    <li>- Review footage for confirmation</li>
                                  </>
                                )}
                                {alert.severity === "info" && (
                                  <li>- Log for reference, no immediate action required</li>
                                )}
                              </ul>
                            </div>
                          )}

                          {/* Actions */}
                          <div className="flex items-center gap-2 mt-3">
                            {alert.status === "active" && (
                              <>
                                <Button 
                                  size="sm" 
                                  variant="default"
                                  onClick={() => handleStatusChange(alert.id, "confirmed")}
                                >
                                  <CheckCircle2 className="w-3 h-3 mr-1" />
                                  Confirm
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => handleStatusChange(alert.id, "dismissed")}
                                >
                                  <XCircle className="w-3 h-3 mr-1" />
                                  Dismiss
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  className="text-warning"
                                  onClick={() => handleStatusChange(alert.id, "escalated")}
                                >
                                  <ArrowUpCircle className="w-3 h-3 mr-1" />
                                  Escalate
                                </Button>
                              </>
                            )}
                            <Button 
                              size="sm" 
                              variant="ghost"
                              onClick={() => onViewIncident?.(alert.id)}
                            >
                              <Eye className="w-3 h-3 mr-1" />
                              View Details
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
