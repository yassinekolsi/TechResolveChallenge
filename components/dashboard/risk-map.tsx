"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, AlertTriangle, Camera } from "lucide-react";
import type { Zone } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

interface RiskMapProps {
  zones: Zone[];
}

export function RiskMap({ zones }: RiskMapProps) {
  const getRiskStyles = (level: Zone["riskLevel"]) => {
    switch (level) {
      case "high":
        return {
          bg: "bg-destructive/20",
          border: "border-destructive/50",
          badge: "bg-destructive text-destructive-foreground",
          dot: "bg-destructive",
        };
      case "medium":
        return {
          bg: "bg-yellow-500/20",
          border: "border-yellow-500/50",
          badge: "bg-yellow-500 text-yellow-950",
          dot: "bg-yellow-500",
        };
      case "low":
        return {
          bg: "bg-primary/20",
          border: "border-primary/50",
          badge: "bg-primary/20 text-primary",
          dot: "bg-primary",
        };
    }
  };

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-medium flex items-center gap-2">
            <MapPin className="w-5 h-5 text-primary" />
            Campus Risk Map
          </CardTitle>
          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-destructive" />
              High
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-yellow-500" />
              Medium
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-primary" />
              Low
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {/* Simplified campus map visualization */}
        <div className="relative bg-secondary rounded-lg p-4 min-h-[200px]">
          {/* Grid layout representing campus */}
          <div className="grid grid-cols-3 gap-2">
            {zones.map((zone) => {
              const styles = getRiskStyles(zone.riskLevel);
              return (
                <div
                  key={zone.id}
                  className={cn(
                    "p-3 rounded-lg border transition-all hover:scale-105 cursor-pointer",
                    styles.bg,
                    styles.border
                  )}
                >
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="text-xs font-medium text-foreground truncate">
                      {zone.name}
                    </h4>
                    <span className={cn("w-2 h-2 rounded-full", styles.dot)} />
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Camera className="w-3 h-3" />
                      {zone.cameraCount}
                    </span>
                    {zone.incidentCount24h > 0 && (
                      <span className="flex items-center gap-1 text-destructive">
                        <AlertTriangle className="w-3 h-3" />
                        {zone.incidentCount24h}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="mt-4 pt-3 border-t border-border">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Risk assessment based on 24h incident history</span>
              <span className="text-primary font-mono">
                {zones.reduce((acc, z) => acc + z.cameraCount, 0)} total cameras
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
