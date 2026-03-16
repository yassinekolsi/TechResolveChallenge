"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3 } from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const activityData = [
  { time: "00:00", incidents: 2, alerts: 3 },
  { time: "02:00", incidents: 1, alerts: 2 },
  { time: "04:00", incidents: 0, alerts: 1 },
  { time: "06:00", incidents: 1, alerts: 2 },
  { time: "08:00", incidents: 4, alerts: 6 },
  { time: "10:00", incidents: 6, alerts: 8 },
  { time: "12:00", incidents: 8, alerts: 12 },
  { time: "14:00", incidents: 5, alerts: 7 },
  { time: "16:00", incidents: 7, alerts: 10 },
  { time: "18:00", incidents: 9, alerts: 14 },
  { time: "20:00", incidents: 4, alerts: 6 },
  { time: "22:00", incidents: 3, alerts: 4 },
];

export function ActivityChart() {
  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-medium flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-primary" />
            24h Activity Overview
          </CardTitle>
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1">
              <span className="w-3 h-1 rounded-full bg-primary" />
              Incidents
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-1 rounded-full bg-blue-500" />
              Alerts
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="h-[200px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={activityData}>
              <defs>
                <linearGradient id="incidentsGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(165, 100%, 40%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(165, 100%, 40%)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="alertsGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(230, 80%, 60%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(230, 80%, 60%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(250, 10%, 20%)" />
              <XAxis
                dataKey="time"
                stroke="hsl(0, 0%, 45%)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="hsl(0, 0%, 45%)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(250, 10%, 16%)",
                  border: "1px solid hsl(250, 10%, 28%)",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
                labelStyle={{ color: "hsl(0, 0%, 95%)" }}
              />
              <Area
                type="monotone"
                dataKey="alerts"
                stroke="hsl(230, 80%, 60%)"
                fill="url(#alertsGradient)"
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="incidents"
                stroke="hsl(165, 100%, 40%)"
                fill="url(#incidentsGradient)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
