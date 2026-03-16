"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CheckCircle,
  XCircle,
  ArrowUp,
  Clock,
  MapPin,
  Camera,
  AlertTriangle,
  Phone,
  MessageSquare,
  Users,
} from "lucide-react";
import type { Alert } from "@/lib/mock-data";
import { alertTypeLabels } from "@/lib/mock-data";
import { useState } from "react";

interface IncidentModalProps {
  alert: Alert | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAction: (alertId: string, action: "confirm" | "dismiss" | "escalate", notes?: string) => void;
}

export function IncidentModal({ alert, open, onOpenChange, onAction }: IncidentModalProps) {
  const [notes, setNotes] = useState("");
  const [escalateTo, setEscalateTo] = useState("");

  if (!alert) return null;

  const getSeverityBadge = () => {
    switch (alert.severity) {
      case "critical":
        return <Badge className="bg-destructive text-destructive-foreground">CRITICAL</Badge>;
      case "warning":
        return <Badge className="bg-yellow-500 text-yellow-950">WARNING</Badge>;
      case "info":
        return <Badge className="bg-blue-500 text-white">INFO</Badge>;
    }
  };

  const handleAction = (action: "confirm" | "dismiss" | "escalate") => {
    onAction(alert.id, action, notes);
    setNotes("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <div className="flex items-center gap-3">
            {getSeverityBadge()}
            <DialogTitle className="text-xl">
              {alertTypeLabels[alert.type]}
            </DialogTitle>
          </div>
          <DialogDescription className="text-muted-foreground">
            Incident ID: {alert.id}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Camera Preview */}
          <div className="aspect-video bg-secondary rounded-lg relative overflow-hidden">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="w-12 h-12 mx-auto mb-2 rounded-full bg-muted-foreground/10 flex items-center justify-center">
                  <div className="w-4 h-4 rounded-full bg-primary animate-pulse" />
                </div>
                <p className="text-sm text-muted-foreground font-mono">LIVE FEED</p>
                <p className="text-xs text-muted-foreground">{alert.cameraName}</p>
              </div>
            </div>
            {alert.severity === "critical" && (
              <div className="absolute top-4 right-4">
                <Badge variant="destructive" className="animate-pulse">
                  <AlertTriangle className="w-3 h-3 mr-1" />
                  ACTIVE THREAT
                </Badge>
              </div>
            )}
          </div>

          {/* Incident Details */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-foreground">Location</h4>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="w-4 h-4" />
                {alert.location}
              </div>
            </div>
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-foreground">Camera</h4>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Camera className="w-4 h-4" />
                {alert.cameraName} ({alert.cameraId})
              </div>
            </div>
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-foreground">Detected At</h4>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="w-4 h-4" />
                {alert.timestamp.toLocaleString()}
              </div>
            </div>
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-foreground">AI Confidence</h4>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full"
                    style={{ width: `${alert.confidence}%` }}
                  />
                </div>
                <span className="text-sm font-mono text-foreground">{alert.confidence}%</span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-foreground">AI Analysis</h4>
            <p className="text-sm text-muted-foreground bg-secondary p-3 rounded-lg">
              {alert.description}
            </p>
          </div>

          {/* Response Notes */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-foreground">Response Notes</h4>
            <Textarea
              placeholder="Add notes about your response action..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="min-h-[80px]"
            />
          </div>

          {/* Escalation Options */}
          {alert.severity === "critical" && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-foreground">Escalate To</h4>
              <Select value={escalateTo} onValueChange={setEscalateTo}>
                <SelectTrigger>
                  <SelectValue placeholder="Select escalation target" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="supervisor">
                    <span className="flex items-center gap-2">
                      <Users className="w-4 h-4" />
                      Security Supervisor
                    </span>
                  </SelectItem>
                  <SelectItem value="emergency">
                    <span className="flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      Emergency Services (112)
                    </span>
                  </SelectItem>
                  <SelectItem value="admin">
                    <span className="flex items-center gap-2">
                      <MessageSquare className="w-4 h-4" />
                      Campus Administration
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="ghost"
            onClick={() => handleAction("dismiss")}
          >
            <XCircle className="w-4 h-4 mr-2" />
            Dismiss
          </Button>
          <Button
            variant="secondary"
            onClick={() => handleAction("confirm")}
          >
            <CheckCircle className="w-4 h-4 mr-2" />
            Confirm & Log
          </Button>
          {alert.severity === "critical" && (
            <Button
              variant="destructive"
              onClick={() => handleAction("escalate")}
            >
              <ArrowUp className="w-4 h-4 mr-2" />
              Escalate
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
