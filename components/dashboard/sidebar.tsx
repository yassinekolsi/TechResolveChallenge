"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Camera,
  Map,
  BarChart3,
  Leaf,
  ChevronLeft,
  ChevronRight,
  Activity,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface SidebarProps {
  activeView: string;
  onViewChange: (view: string) => void;
  alertCount: number;
}

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "cameras", label: "Live Cameras", icon: Camera },
  { id: "incidents", label: "Incidents", icon: Activity, showBadge: true },
  { id: "risk-map", label: "Risk Map", icon: Map },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "notifications", label: "Environmental", icon: Leaf },
];

export function Sidebar({ activeView, onViewChange, alertCount }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <TooltipProvider delayDuration={0}>
      <aside
        className={cn(
          "flex flex-col h-full bg-sidebar border-r border-sidebar-border transition-all duration-300",
          collapsed ? "w-[72px]" : "w-64"
        )}
      >
        {/* Header */}
        <div className="flex items-center gap-3 p-4 border-b border-sidebar-border min-h-[64px]">
          {/* EyeQ Logo Mark */}
          <div className="shrink-0">
            <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Camera-eye circle */}
              <circle cx="18" cy="18" r="16" stroke="currentColor" strokeWidth="2.5" className="text-primary" fill="none"/>
              {/* Horizontal scan lines */}
              <path d="M4 14 Q18 10 32 14" stroke="currentColor" strokeWidth="1.5" className="text-primary" fill="none" strokeLinecap="round"/>
              <path d="M4 22 Q18 26 32 22" stroke="currentColor" strokeWidth="1.5" className="text-primary" fill="none" strokeLinecap="round"/>
              {/* Pupil */}
              <circle cx="18" cy="18" r="4" fill="currentColor" className="text-primary"/>
              {/* Q tail */}
              <line x1="29" y1="27" x2="34" y2="33" stroke="currentColor" strokeWidth="2.5" className="text-primary" strokeLinecap="round"/>
            </svg>
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <h1 className="text-base font-bold text-sidebar-foreground tracking-tight">
                EyeQ
              </h1>
              <p className="text-[10px] text-muted-foreground tracking-widest uppercase">Shaping Conscience</p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-2 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            const showBadge = item.showBadge && alertCount > 0;

            const button = (
              <Button
                key={item.id}
                variant={isActive ? "secondary" : "ghost"}
                className={cn(
                  "w-full justify-start gap-3 h-10",
                  collapsed && "justify-center px-2",
                  isActive && "bg-sidebar-accent text-sidebar-accent-foreground"
                )}
                onClick={() => onViewChange(item.id)}
              >
                <div className="relative">
                  <Icon className="w-5 h-5" />
                  {showBadge && !collapsed && (
                    <span className="absolute -top-1 -right-1 w-2 h-2 bg-destructive rounded-full animate-pulse" />
                  )}
                </div>
                {!collapsed && (
                  <>
                    <span className="flex-1 text-left">{item.label}</span>
                    {showBadge && (
                      <Badge variant="destructive" className="h-5 px-1.5 text-xs">
                        {alertCount}
                      </Badge>
                    )}
                  </>
                )}
              </Button>
            );

            if (collapsed) {
              return (
                <Tooltip key={item.id}>
                  <TooltipTrigger asChild>{button}</TooltipTrigger>
                  <TooltipContent side="right" className="flex items-center gap-2">
                    {item.label}
                    {showBadge && (
                      <Badge variant="destructive" className="h-5 px-1.5 text-xs">
                        {alertCount}
                      </Badge>
                    )}
                  </TooltipContent>
                </Tooltip>
              );
            }

            return button;
          })}
        </nav>

        {/* Collapse Toggle */}
        <div className="p-2 border-t border-sidebar-border">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-center"
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <>
                <ChevronLeft className="w-4 h-4 mr-2" />
                <span>Collapse</span>
              </>
            )}
          </Button>
        </div>

        {/* System Status */}
        <div className={cn("p-4 border-t border-sidebar-border", collapsed && "p-2")}>
          {!collapsed ? (
            <div className="flex items-center gap-2 text-xs">
              <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
              <span className="text-muted-foreground">System Active</span>
              <span className="ml-auto text-primary font-mono">1 live</span>
            </div>
          ) : (
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex justify-center">
                  <span className="w-3 h-3 bg-primary rounded-full animate-pulse" />
                </div>
              </TooltipTrigger>
              <TooltipContent side="right">System Active — 1 live camera</TooltipContent>
            </Tooltip>
          )}
        </div>
      </aside>
    </TooltipProvider>
  );
}
