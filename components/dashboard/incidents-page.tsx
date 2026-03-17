"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Activity,
  Search,
  Clock,
  Camera,
  Brain,
  CheckCircle2,
  AlertTriangle,
  ArrowUpCircle,
  Plus,
  Download,
  Printer,
  ChevronRight,
  Target,
  Phone,
  MessageSquare,
  Percent,
} from "lucide-react";
import { alertTypeLabels } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { formatDistanceToNow, format } from "date-fns";

type IncidentRow = {
  id: string;
  camera_id: string;
  camera_label: string;
  type: string;
  severity: string;
  description: string;
  confidence: number;
  image_url: string | null;
  video_url: string | null;
  status: string;
  created_at: string;
  resolved_at: string | null;
};

// Map DB status (uppercase) to UI status
function toUiStatus(s: string): "active" | "confirmed" | "dismissed" {
  const u = s.toUpperCase();
  if (u === "CONFIRMED" || u === "INVESTIGATING") return "confirmed";
  if (u === "RESOLVED" || u === "DISMISSED" || u === "ESCALATED") return "dismissed";
  return "active";
}

function toDbStatus(s: string): string {
  if (s === "confirmed") return "CONFIRMED";
  if (s === "dismissed") return "DISMISSED";
  return "UNACKNOWLEDGED";
}

function getSeverityColor(severity: string) {
  if (severity === "critical" || severity === "CRITICAL")
    return "bg-destructive text-destructive-foreground";
  return "bg-warning text-warning-foreground";
}

function getStatusColor(status: string) {
  switch (status) {
    case "active":
      return "bg-destructive/20 text-destructive border-destructive/50";
    case "confirmed":
      return "bg-primary/20 text-primary border-primary/50";
    case "dismissed":
      return "bg-muted text-muted-foreground border-muted-foreground/30";
    default:
      return "";
  }
}

function getStatusIcon(status: string) {
  switch (status) {
    case "active":
      return <AlertTriangle className="w-4 h-4" />;
    case "confirmed":
      return <CheckCircle2 className="w-4 h-4" />;
    case "dismissed":
      return <ArrowUpCircle className="w-4 h-4" />;
    default:
      return <AlertTriangle className="w-4 h-4" />;
  }
}

function guessAlertType(type: string): keyof typeof alertTypeLabels {
  const t = type.toLowerCase();
  if (t.includes("fall")) return "fall_detected";
  if (t.includes("fight") || t.includes("altercation") || t.includes("violence")) return "altercation";
  if (t.includes("fire") || t.includes("smoke")) return "fire";
  if (t.includes("flood")) return "flooding";
  if (t.includes("waste") || t.includes("dump")) return "waste_dumping";
  if (t.includes("crowd")) return "crowd_gathering";
  if (t.includes("unauthorized")) return "unauthorized_access";
  return "suspicious_behavior";
}

interface IncidentsPageProps {
  initialIncidentId?: string;
}

export function IncidentsPage({ initialIncidentId }: IncidentsPageProps = {}) {
  const [incidents, setIncidents] = useState<IncidentRow[]>([]);
  const [selectedIncident, setSelectedIncident] = useState<IncidentRow | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("active");
  const [newNote, setNewNote] = useState("");
  const [notes, setNotes] = useState<Record<string, string[]>>({});
  const autoSelectedRef = useRef(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/incidents?all=true", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as IncidentRow[];
        setIncidents(data);
      } catch { /* silent */ }
    };
    load();
    const interval = setInterval(load, 10000);
    return () => clearInterval(interval);
  }, []);

  // Auto-select the incident when data loads (only once)
  useEffect(() => {
    if (!initialIncidentId || autoSelectedRef.current || incidents.length === 0) return;
    const target = incidents.find((inc) => inc.id === initialIncidentId);
    if (target) {
      autoSelectedRef.current = true;
      setSelectedIncident(target);
    }
  }, [initialIncidentId, incidents]);

  const filteredIncidents = incidents.filter((inc) => {
    const uiStatus = toUiStatus(inc.status);
    const matchesSearch =
      inc.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inc.camera_label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inc.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTab =
      activeTab === "active" ? uiStatus === "active" :
      activeTab === "confirmed" ? uiStatus === "confirmed" :
      activeTab === "dismissed" ? uiStatus === "dismissed" :
      true;
    return matchesSearch && matchesTab;
  });

  const patchStatus = async (id: string, uiStatus: string) => {
    const dbStatus = toDbStatus(uiStatus);
    setIncidents((prev) =>
      prev.map((inc) => (inc.id === id ? { ...inc, status: dbStatus } : inc))
    );
    if (selectedIncident?.id === id) {
      setSelectedIncident((prev) => prev ? { ...prev, status: dbStatus } : prev);
    }
    try {
      await fetch("/api/incidents", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: dbStatus }),
      });
    } catch { /* silent */ }
  };

  const confirmed = incidents.filter((i) => i.status.toUpperCase() === "CONFIRMED").length;
  const dismissed = incidents.filter((i) => i.status.toUpperCase() === "DISMISSED").length;
  const reviewed = confirmed + dismissed;
  const aiAccuracy = reviewed > 0 ? Math.round((confirmed / reviewed) * 100) : null;

  const stats = {
    total: incidents.length,
    active: incidents.filter((i) => toUiStatus(i.status) === "active").length,
    confirmed: incidents.filter((i) => toUiStatus(i.status) === "confirmed").length,
    dismissed: incidents.filter((i) => toUiStatus(i.status) === "dismissed").length,
  };

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Banner */}
      <Card className="bg-muted/50 border-dashed">
        <CardContent className="pt-4 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
              <Activity className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="font-medium">Incident Management</p>
              <p className="text-sm text-muted-foreground">
                Live incidents from the AI detection system. Confirm, escalate, or resolve.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
              <Activity className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active</p>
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
                <p className="text-sm text-muted-foreground">Confirmed</p>
                <p className="text-2xl font-bold text-primary">{stats.confirmed}</p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">AI Accuracy</p>
                <p className="text-2xl font-bold text-primary">
                  {aiAccuracy !== null ? `${aiAccuracy}%` : "—"}
                </p>
                {reviewed > 0 && (
                  <p className="text-xs text-muted-foreground">{reviewed} reviewed</p>
                )}
              </div>
              <Percent className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search incidents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button variant="outline">
            <Printer className="w-4 h-4 mr-2" />
            Print Report
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex gap-4 flex-1 min-h-0">
        {/* List */}
        <Card className="flex-1">
          <CardHeader className="pb-2">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList>
                <TabsTrigger value="active" className="gap-2">
                  Active
                  {stats.active > 0 && <Badge variant="destructive" className="h-5 px-1.5">{stats.active}</Badge>}
                </TabsTrigger>
                <TabsTrigger value="confirmed">Confirmed</TabsTrigger>
                <TabsTrigger value="dismissed">Dismissed</TabsTrigger>
              </TabsList>
            </Tabs>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[calc(100vh-400px)]">
              {filteredIncidents.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-muted-foreground gap-2">
                  <Activity className="w-10 h-10" />
                  <p>No incidents in the last hour.</p>
                  <p className="text-xs">Incidents appear here when the AI detects events.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredIncidents.map((incident) => {
                    const uiStatus = toUiStatus(incident.status);
                    const alertKey = guessAlertType(incident.type);
                    return (
                      <div
                        key={incident.id}
                        onClick={() => setSelectedIncident(incident)}
                        className={cn(
                          "flex items-center gap-4 p-4 rounded-lg border cursor-pointer transition-colors hover:bg-muted/50",
                          selectedIncident?.id === incident.id && "bg-muted/50 border-primary"
                        )}
                      >
                        <div className={cn("p-2 rounded-lg", getSeverityColor(incident.severity))}>
                          {getStatusIcon(uiStatus)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono text-sm">{incident.id.slice(0, 8)}</span>
                            <Badge variant="outline" className={getStatusColor(uiStatus)}>
                              {uiStatus}
                            </Badge>
                            <Badge variant="secondary">
                              {alertTypeLabels[alertKey] ?? incident.type}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Camera className="w-3 h-3" />
                              {incident.camera_label}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {formatDistanceToNow(new Date(incident.created_at), { addSuffix: true })}
                            </span>
                          </div>
                        </div>
                        <Badge variant="secondary" className="gap-1">
                          <Brain className="w-3 h-3" />
                          {Math.round(incident.confidence)}%
                        </Badge>
                        <ChevronRight className="w-4 h-4 text-muted-foreground" />
                      </div>
                    );
                  })}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Detail Panel */}
        {selectedIncident && (() => {
          const uiStatus = toUiStatus(selectedIncident.status);
          const alertKey = guessAlertType(selectedIncident.type);
          const incidentNotes = notes[selectedIncident.id] ?? [];
          return (
            <Card className="w-[450px] shrink-0">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <span className="font-mono">{selectedIncident.id.slice(0, 12)}</span>
                      <Badge variant="outline" className={getStatusColor(uiStatus)}>
                        {uiStatus}
                      </Badge>
                    </CardTitle>
                    <CardDescription>
                      {alertTypeLabels[alertKey] ?? selectedIncident.type}
                    </CardDescription>
                  </div>
                  <Badge className={getSeverityColor(selectedIncident.severity)}>
                    {selectedIncident.severity.toLowerCase()}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[calc(100vh-480px)]">
                  <div className="space-y-6">
                    {/* Actions */}
                    <div className="flex gap-2">
                      {uiStatus !== "confirmed" && (
                        <Button
                          className="flex-1"
                          onClick={() => patchStatus(selectedIncident.id, "confirmed")}
                        >
                          <CheckCircle2 className="w-4 h-4 mr-2" />
                          Confirm
                        </Button>
                      )}
                      {uiStatus !== "dismissed" && (
                        <Button
                          variant="outline"
                          className="flex-1"
                          onClick={() => patchStatus(selectedIncident.id, "dismissed")}
                        >
                          <ArrowUpCircle className="w-4 h-4 mr-2" />
                          Dismiss
                        </Button>
                      )}
                      {uiStatus !== "active" && (
                        <Button
                          variant="ghost"
                          className="flex-1"
                          onClick={() => patchStatus(selectedIncident.id, "active")}
                        >
                          Reopen
                        </Button>
                      )}
                    </div>

                    {/* Details */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-medium">Incident Details</h4>
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="flex items-center gap-2">
                          <Camera className="w-4 h-4 text-muted-foreground" />
                          <span className="text-muted-foreground">Camera:</span>
                        </div>
                        <span>{selectedIncident.camera_label}</span>

                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-muted-foreground" />
                          <span className="text-muted-foreground">Reported:</span>
                        </div>
                        <span>{format(new Date(selectedIncident.created_at), "PPp")}</span>

                        <div className="flex items-center gap-2">
                          <Brain className="w-4 h-4 text-muted-foreground" />
                          <span className="text-muted-foreground">AI Confidence:</span>
                        </div>
                        <span className="text-primary font-medium">
                          {Math.round(selectedIncident.confidence)}%
                        </span>
                      </div>
                    </div>

                    {selectedIncident.description && (
                      <>
                        <Separator />
                        <div className="space-y-2">
                          <h4 className="text-sm font-medium">Description</h4>
                          <p className="text-sm text-muted-foreground">
                            {selectedIncident.description}
                          </p>
                        </div>
                      </>
                    )}

                    {selectedIncident.video_url && (
                      <>
                        <Separator />
                        <div className="space-y-2">
                          <h4 className="text-sm font-medium">Video Replay</h4>
                          <video
                            src={selectedIncident.video_url}
                            controls
                            className="rounded-lg w-full border border-border"
                            style={{ maxHeight: "200px" }}
                          />
                        </div>
                      </>
                    )}

                    {selectedIncident.image_url && (
                      <>
                        <Separator />
                        <div className="space-y-2">
                          <h4 className="text-sm font-medium">Snapshot</h4>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={selectedIncident.image_url}
                            alt="Incident snapshot"
                            className="rounded-lg w-full object-cover max-h-48"
                          />
                        </div>
                      </>
                    )}

                    <Separator />

                    {/* Notes */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-medium">Notes</h4>
                      {incidentNotes.length > 0 ? (
                        <ul className="space-y-2">
                          {incidentNotes.map((note, i) => (
                            <li key={i} className="text-sm p-2 bg-muted rounded-lg">{note}</li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-sm text-muted-foreground">No notes yet</p>
                      )}
                      <Textarea
                        placeholder="Add a note..."
                        value={newNote}
                        onChange={(e) => setNewNote(e.target.value)}
                        className="min-h-[80px]"
                      />
                      <Button
                        className="w-full"
                        onClick={() => {
                          if (!newNote.trim()) return;
                          setNotes((prev) => ({
                            ...prev,
                            [selectedIncident.id]: [
                              ...(prev[selectedIncident.id] ?? []),
                              newNote.trim(),
                            ],
                          }));
                          setNewNote("");
                        }}
                        disabled={!newNote.trim()}
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Note
                      </Button>
                    </div>

                    <Separator />
                    <div className="space-y-3">
                      <h4 className="text-sm font-medium">Quick Contacts</h4>
                      <div className="grid grid-cols-2 gap-2">
                        <Button variant="outline" size="sm">
                          <Phone className="w-4 h-4 mr-2" />
                          Security Desk
                        </Button>
                        <Button variant="outline" size="sm">
                          <Phone className="w-4 h-4 mr-2" />
                          Emergency 112
                        </Button>
                        <Button variant="outline" size="sm">
                          <MessageSquare className="w-4 h-4 mr-2" />
                          Medical Team
                        </Button>
                        <Button variant="outline" size="sm">
                          <MessageSquare className="w-4 h-4 mr-2" />
                          Admin Office
                        </Button>
                      </div>
                    </div>
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          );
        })()}
      </div>
    </div>
  );
}
