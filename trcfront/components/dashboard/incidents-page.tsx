"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import {
  Activity,
  Search,
  Filter,
  Clock,
  Camera,
  MapPin,
  User,
  Brain,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowUpCircle,
  FileText,
  Phone,
  MessageSquare,
  Plus,
  Download,
  Printer,
  ChevronRight,
  Timer,
  Play,
  Pause,
  Target,
} from "lucide-react";
import {
  mockIncidents,
  mockStaff,
  Incident,
  alertTypeLabels,
  AlertSeverity,
  StaffMember,
} from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { formatDistanceToNow, format } from "date-fns";

export function IncidentsPage() {
  const [incidents, setIncidents] = useState<Incident[]>(mockIncidents);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [activeTab, setActiveTab] = useState("all");
  const [newNote, setNewNote] = useState("");
  const [showAssignDialog, setShowAssignDialog] = useState(false);

  const filteredIncidents = incidents.filter((incident) => {
    const matchesSearch =
      incident.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      incident.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      incident.cameraName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || incident.status === statusFilter;
    const matchesTab =
      activeTab === "all" ||
      (activeTab === "open" && incident.status === "open") ||
      (activeTab === "investigating" && incident.status === "investigating") ||
      (activeTab === "resolved" && incident.status === "resolved") ||
      (activeTab === "escalated" && incident.status === "escalated");
    return matchesSearch && matchesStatus && matchesTab;
  });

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

  const getStatusColor = (status: Incident["status"]) => {
    switch (status) {
      case "open":
        return "bg-destructive/20 text-destructive border-destructive/50";
      case "investigating":
        return "bg-primary/20 text-primary border-primary/50";
      case "resolved":
        return "bg-primary/20 text-primary border-primary/50";
      case "escalated":
        return "bg-warning/20 text-warning border-warning/50";
    }
  };

  const getStatusIcon = (status: Incident["status"]) => {
    switch (status) {
      case "open":
        return <AlertTriangle className="w-4 h-4" />;
      case "investigating":
        return <Target className="w-4 h-4" />;
      case "resolved":
        return <CheckCircle2 className="w-4 h-4" />;
      case "escalated":
        return <ArrowUpCircle className="w-4 h-4" />;
    }
  };

  const handleStatusChange = (incidentId: string, newStatus: Incident["status"]) => {
    setIncidents(
      incidents.map((inc) => {
        if (inc.id === incidentId) {
          const updatedActions = [
            ...inc.actions,
            {
              id: `ACT-${Date.now()}`,
              action: `Status changed to ${newStatus}`,
              performedBy: "Current User",
              timestamp: new Date(),
            },
          ];
          return {
            ...inc,
            status: newStatus,
            actions: updatedActions,
            ...(newStatus === "resolved" && { resolvedAt: new Date() }),
          };
        }
        return inc;
      })
    );
    if (selectedIncident?.id === incidentId) {
      setSelectedIncident({
        ...selectedIncident,
        status: newStatus,
        ...(newStatus === "resolved" && { resolvedAt: new Date() }),
      });
    }
  };

  const handleAssign = (incidentId: string, staff: StaffMember) => {
    setIncidents(
      incidents.map((inc) => {
        if (inc.id === incidentId) {
          const updatedActions = [
            ...inc.actions,
            {
              id: `ACT-${Date.now()}`,
              action: `Assigned to ${staff.name}`,
              performedBy: "Dispatcher",
              timestamp: new Date(),
            },
          ];
          return {
            ...inc,
            assignedTo: staff.name,
            status: "investigating" as const,
            actions: updatedActions,
          };
        }
        return inc;
      })
    );
    setShowAssignDialog(false);
    if (selectedIncident?.id === incidentId) {
      setSelectedIncident({
        ...selectedIncident,
        assignedTo: staff.name,
        status: "investigating",
      });
    }
  };

  const handleAddNote = (incidentId: string) => {
    if (!newNote.trim()) return;
    setIncidents(
      incidents.map((inc) => {
        if (inc.id === incidentId) {
          const updatedActions = [
            ...inc.actions,
            {
              id: `ACT-${Date.now()}`,
              action: "Note added",
              performedBy: "Current User",
              timestamp: new Date(),
              notes: newNote,
            },
          ];
          return {
            ...inc,
            notes: [...inc.notes, newNote],
            actions: updatedActions,
          };
        }
        return inc;
      })
    );
    if (selectedIncident?.id === incidentId) {
      setSelectedIncident({
        ...selectedIncident,
        notes: [...selectedIncident.notes, newNote],
      });
    }
    setNewNote("");
  };

  const stats = {
    total: incidents.length,
    open: incidents.filter((i) => i.status === "open").length,
    investigating: incidents.filter((i) => i.status === "investigating").length,
    resolved: incidents.filter((i) => i.status === "resolved").length,
    avgResponseTime: "2m 34s",
  };

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Explanation Banner */}
      <Card className="bg-muted/50 border-dashed">
        <CardContent className="pt-4 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
              <Activity className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="font-medium">Incident Management</p>
              <p className="text-sm text-muted-foreground">
                Incidents are <strong>confirmed alerts</strong> that require active response and tracking. 
                When you confirm an AI alert, it becomes an incident here.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-5 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Incidents</p>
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
                <p className="text-sm text-muted-foreground">Open</p>
                <p className="text-2xl font-bold text-destructive">{stats.open}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-destructive" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Investigating</p>
                <p className="text-2xl font-bold text-primary">{stats.investigating}</p>
              </div>
              <Target className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Resolved</p>
                <p className="text-2xl font-bold text-primary">{stats.resolved}</p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Response</p>
                <p className="text-2xl font-bold">{stats.avgResponseTime}</p>
              </div>
              <Timer className="w-8 h-8 text-muted-foreground" />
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

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[150px]">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="open">Open</SelectItem>
            <SelectItem value="investigating">Investigating</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
            <SelectItem value="escalated">Escalated</SelectItem>
          </SelectContent>
        </Select>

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
        {/* Incidents List */}
        <Card className="flex-1">
          <CardHeader className="pb-2">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="open" className="gap-2">
                  Open
                  <Badge variant="destructive" className="h-5 px-1.5">
                    {stats.open}
                  </Badge>
                </TabsTrigger>
                <TabsTrigger value="investigating">Investigating</TabsTrigger>
                <TabsTrigger value="resolved">Resolved</TabsTrigger>
                <TabsTrigger value="escalated">Escalated</TabsTrigger>
              </TabsList>
            </Tabs>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[calc(100vh-400px)]">
              <div className="space-y-2">
                {filteredIncidents.map((incident) => (
                  <div
                    key={incident.id}
                    onClick={() => setSelectedIncident(incident)}
                    className={cn(
                      "flex items-center gap-4 p-4 rounded-lg border cursor-pointer transition-colors",
                      "hover:bg-muted/50",
                      selectedIncident?.id === incident.id && "bg-muted/50 border-primary"
                    )}
                  >
                    <div className={cn("p-2 rounded-lg", getSeverityColor(incident.severity))}>
                      {getStatusIcon(incident.status)}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-sm">{incident.id}</span>
                        <Badge variant="outline" className={getStatusColor(incident.status)}>
                          {incident.status}
                        </Badge>
                        <Badge variant="secondary">{alertTypeLabels[incident.type]}</Badge>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Camera className="w-3 h-3" />
                          {incident.cameraName}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {incident.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatDistanceToNow(incident.reportedAt, { addSuffix: true })}
                        </span>
                      </div>
                    </div>

                    {incident.assignedTo && (
                      <div className="flex items-center gap-2 text-sm">
                        <User className="w-4 h-4 text-muted-foreground" />
                        <span>{incident.assignedTo.split(" ")[1]}</span>
                      </div>
                    )}

                    <Badge variant="secondary" className="gap-1">
                      <Brain className="w-3 h-3" />
                      {incident.aiConfidence}%
                    </Badge>

                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Incident Detail Panel */}
        {selectedIncident && (
          <Card className="w-[450px] shrink-0">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    {selectedIncident.id}
                    <Badge variant="outline" className={getStatusColor(selectedIncident.status)}>
                      {selectedIncident.status}
                    </Badge>
                  </CardTitle>
                  <CardDescription>{alertTypeLabels[selectedIncident.type]}</CardDescription>
                </div>
                <Badge className={getSeverityColor(selectedIncident.severity)}>
                  {selectedIncident.severity}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[calc(100vh-500px)]">
                <div className="space-y-6">
                  {/* Quick Actions */}
                  {selectedIncident.status !== "resolved" && (
                    <div className="flex gap-2">
                      {selectedIncident.status === "open" && (
                        <Button
                          className="flex-1"
                          onClick={() => setShowAssignDialog(true)}
                        >
                          <User className="w-4 h-4 mr-2" />
                          Assign
                        </Button>
                      )}
                      {selectedIncident.status === "investigating" && (
                        <Button
                          className="flex-1"
                          onClick={() =>
                            handleStatusChange(selectedIncident.id, "resolved")
                          }
                        >
                          <CheckCircle2 className="w-4 h-4 mr-2" />
                          Resolve
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() =>
                          handleStatusChange(selectedIncident.id, "escalated")
                        }
                      >
                        <ArrowUpCircle className="w-4 h-4 mr-2" />
                        Escalate
                      </Button>
                    </div>
                  )}

                  {/* Details */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-medium">Incident Details</h4>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="flex items-center gap-2">
                        <Camera className="w-4 h-4 text-muted-foreground" />
                        <span className="text-muted-foreground">Camera:</span>
                      </div>
                      <span>{selectedIncident.cameraName}</span>

                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <span className="text-muted-foreground">Location:</span>
                      </div>
                      <span>{selectedIncident.location}</span>

                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-muted-foreground" />
                        <span className="text-muted-foreground">Reported:</span>
                      </div>
                      <span>{format(selectedIncident.reportedAt, "PPp")}</span>

                      {selectedIncident.assignedTo && (
                        <>
                          <div className="flex items-center gap-2">
                            <User className="w-4 h-4 text-muted-foreground" />
                            <span className="text-muted-foreground">Assigned:</span>
                          </div>
                          <span>{selectedIncident.assignedTo}</span>
                        </>
                      )}

                      {selectedIncident.resolvedAt && (
                        <>
                          <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-muted-foreground" />
                            <span className="text-muted-foreground">Resolved:</span>
                          </div>
                          <span>{format(selectedIncident.resolvedAt, "PPp")}</span>
                        </>
                      )}

                      <div className="flex items-center gap-2">
                        <Brain className="w-4 h-4 text-muted-foreground" />
                        <span className="text-muted-foreground">AI Confidence:</span>
                      </div>
                      <span className="text-primary font-medium">
                        {selectedIncident.aiConfidence}%
                      </span>
                    </div>
                  </div>

                  <Separator />

                  {/* AI Suggestions */}
                  {selectedIncident.aiSuggestedActions.length > 0 && (
                    <>
                      <div className="space-y-3">
                        <h4 className="text-sm font-medium flex items-center gap-2">
                          <Brain className="w-4 h-4 text-primary" />
                          AI Recommended Actions
                        </h4>
                        <ul className="space-y-2">
                          {selectedIncident.aiSuggestedActions.map((action, i) => (
                            <li
                              key={i}
                              className="flex items-start gap-2 text-sm p-2 bg-primary/5 rounded-lg"
                            >
                              <Target className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                              {action}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <Separator />
                    </>
                  )}

                  {/* Activity Timeline */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-medium">Activity Timeline</h4>
                    <div className="space-y-3">
                      {selectedIncident.actions.map((action, i) => (
                        <div key={action.id} className="flex gap-3">
                          <div className="flex flex-col items-center">
                            <div className="w-2 h-2 bg-primary rounded-full" />
                            {i < selectedIncident.actions.length - 1 && (
                              <div className="w-px h-full bg-border" />
                            )}
                          </div>
                          <div className="flex-1 pb-3">
                            <p className="text-sm font-medium">{action.action}</p>
                            <p className="text-xs text-muted-foreground">
                              {action.performedBy} -{" "}
                              {formatDistanceToNow(action.timestamp, { addSuffix: true })}
                            </p>
                            {action.notes && (
                              <p className="text-sm mt-1 p-2 bg-muted rounded">
                                {action.notes}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  {/* Notes */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-medium">Notes</h4>
                    {selectedIncident.notes.length > 0 ? (
                      <ul className="space-y-2">
                        {selectedIncident.notes.map((note, i) => (
                          <li key={i} className="text-sm p-2 bg-muted rounded-lg">
                            {note}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-muted-foreground">No notes yet</p>
                    )}

                    <div className="flex gap-2">
                      <Textarea
                        placeholder="Add a note..."
                        value={newNote}
                        onChange={(e) => setNewNote(e.target.value)}
                        className="min-h-[80px]"
                      />
                    </div>
                    <Button
                      className="w-full"
                      onClick={() => handleAddNote(selectedIncident.id)}
                      disabled={!newNote.trim()}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Note
                    </Button>
                  </div>

                  {/* Emergency Contacts */}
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
        )}
      </div>

      {/* Assign Dialog */}
      <Dialog open={showAssignDialog} onOpenChange={setShowAssignDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Incident</DialogTitle>
            <DialogDescription>
              Select a staff member to assign this incident to.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            {mockStaff
              .filter((s) => s.status === "on-duty")
              .map((staff) => (
                <div
                  key={staff.id}
                  onClick={() =>
                    selectedIncident && handleAssign(selectedIncident.id, staff)
                  }
                  className="flex items-center gap-4 p-3 rounded-lg border cursor-pointer hover:bg-muted/50"
                >
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{staff.name}</p>
                    <p className="text-sm text-muted-foreground">{staff.role}</p>
                  </div>
                  {staff.assignedZone && (
                    <Badge variant="outline">{staff.assignedZone}</Badge>
                  )}
                  <Badge
                    variant="secondary"
                    className={cn(
                      staff.status === "on-duty" && "bg-primary/20 text-primary"
                    )}
                  >
                    {staff.status}
                  </Badge>
                </div>
              ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
