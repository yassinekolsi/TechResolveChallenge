"use client";

import { Bell, Search, User, Settings, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Alert } from "@/lib/mock-data";
import { formatDistanceToNow } from "date-fns";
import { useState, useEffect } from "react";

interface HeaderProps {
  notificationCount: number;
  alerts: Alert[];
  onNotificationClick?: (alert: Alert) => void;
  onViewAllNotifications?: () => void;
}

export function Header({ notificationCount, alerts = [], onNotificationClick, onViewAllNotifications }: HeaderProps) {
  const recentAlerts = (alerts ?? []).slice(0, 5);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const currentTime = now?.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }) ?? "";
  const currentDate = now?.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }) ?? "";

  return (
    <header className="flex items-center justify-between h-16 px-6 bg-card border-b border-border">
      {/* Search */}
      <div className="relative w-96">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search cameras, alerts, locations..."
          className="pl-10 bg-secondary border-border"
        />
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-4">
        {/* Date/Time */}
        <div className="text-right hidden lg:block">
          <p className="text-sm font-medium text-foreground font-mono">{currentTime}</p>
          <p className="text-xs text-muted-foreground">{currentDate}</p>
        </div>

        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="w-5 h-5" />
              {notificationCount > 0 && (
                <Badge
                  variant="destructive"
                  className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
                >
                  {notificationCount}
                </Badge>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel>Recent Notifications</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {recentAlerts.length === 0 ? (
              <DropdownMenuItem className="justify-center text-muted-foreground py-4">
                No recent alerts
              </DropdownMenuItem>
            ) : (
              recentAlerts.map((alert) => (
                <DropdownMenuItem
                  key={alert.id}
                  className="flex flex-col items-start gap-1 py-3 cursor-pointer"
                  onClick={() => onNotificationClick?.(alert)}
                >
                  <div className="flex items-center gap-2 w-full">
                    <span
                      className={`w-2 h-2 rounded-full flex-shrink-0 ${
                        alert.severity === "critical" ? "bg-destructive" : "bg-yellow-500"
                      }`}
                    />
                    <span className="font-medium text-sm truncate">{alert.description}</span>
                  </div>
                  <span className="text-xs text-muted-foreground pl-4">
                    {alert.location} &mdash;{" "}
                    {formatDistanceToNow(new Date(alert.timestamp), { addSuffix: true })}
                  </span>
                </DropdownMenuItem>
              ))
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem className="justify-center text-primary cursor-pointer" onClick={() => onViewAllNotifications?.()}>
              View all notifications
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex items-center gap-2 px-2">
              <Avatar className="h-8 w-8">
                <AvatarImage src="/avatars/security-officer.jpg" />
                <AvatarFallback className="bg-primary/10 text-primary">AH</AvatarFallback>
              </Avatar>
              <div className="hidden md:flex flex-col items-start">
                <span className="text-sm font-medium">Ahmed Hassan</span>
                <span className="text-xs text-muted-foreground">Security Officer</span>
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <User className="mr-2 h-4 w-4" />
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive">
              <LogOut className="mr-2 h-4 w-4" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
