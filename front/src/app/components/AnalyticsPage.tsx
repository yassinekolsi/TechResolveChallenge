import { useState } from "react";
import {
  Target,
  CheckCircle2,
  XCircle,
  Zap,
  Clock,
  TrendingUp,
  TrendingDown,
  Download,
  Calendar,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  Legend,
} from "recharts";

const hourlyData = [
  { hour: "00", count: 2 }, { hour: "02", count: 3 }, { hour: "04", count: 5 },
  { hour: "06", count: 8 }, { hour: "08", count: 12 }, { hour: "10", count: 15 },
  { hour: "12", count: 18 }, { hour: "14", count: 20 }, { hour: "16", count: 16 },
  { hour: "18", count: 14 }, { hour: "20", count: 10 }, { hour: "22", count: 6 },
];

const weeklyData = [
  { day: "Mon", warning: 12, critical: 3, info: 8 },
  { day: "Tue", warning: 15, critical: 5, info: 10 },
  { day: "Wed", warning: 8, critical: 2, info: 6 },
  { day: "Thu", warning: 20, critical: 7, info: 12 },
  { day: "Fri", warning: 18, critical: 4, info: 9 },
  { day: "Sat", warning: 6, critical: 1, info: 4 },
  { day: "Sun", warning: 4, critical: 0, info: 3 },
];

const timeRange = ["Last 24 Hours", "Last 7 Days", "Last 30 Days"];

export function AnalyticsPage() {
  const [selectedRange, setSelectedRange] = useState("Last 24 Hours");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-[20px] text-[#2D3748]" style={{ fontWeight: 700 }}>Analytics Dashboard</h2>
          <p className="text-[12px] text-[#A0AEC0]">AI performance metrics and incident analytics</p>
        </div>
        <div className="flex gap-3">
          <div className="flex items-center gap-2 px-3 py-2 bg-white border border-border rounded-xl text-[12px] text-[#2D3748] cursor-pointer">
            <Calendar size={13} />
            <select
              value={selectedRange}
              onChange={(e) => setSelectedRange(e.target.value)}
              className="bg-transparent border-none outline-none text-[12px] cursor-pointer"
            >
              {timeRange.map((r) => <option key={r}>{r}</option>)}
            </select>
          </div>
          <button className="flex items-center gap-1.5 px-4 py-2 bg-[#4FD1C5] text-white rounded-xl text-[12px] hover:bg-[#38B2AC] transition-colors" style={{ fontWeight: 600 }}>
            <Download size={13} /> Export Report
          </button>
        </div>
      </div>

      {/* AI Model Performance Header */}
      <div className="flex items-center gap-2">
        <Target size={16} className="text-[#4FD1C5]" />
        <h3 className="text-[16px] text-[#2D3748]" style={{ fontWeight: 700 }}>AI Model Performance</h3>
      </div>

      {/* Performance Cards Row 1 */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Accuracy", value: "67%", sub: "from 3 reviewed", icon: Target, iconColor: "#4FD1C5", iconBg: "#E6FFFA", progress: 67, progressColor: "#4FD1C5" },
          { label: "Confirmed Alerts", value: "2", sub: "true positives", icon: CheckCircle2, iconColor: "#38A169", iconBg: "#C6F6D5" },
          { label: "Dismissed Alerts", value: "1", sub: "false positives", icon: XCircle, iconColor: "#E53E3E", iconBg: "#FED7D7" },
          { label: "Total Incidents", value: "28", sub: "in period", icon: Zap, iconColor: "#805AD5", iconBg: "#E9D8FD" },
        ].map((card) => (
          <div key={card.label} className="bg-white rounded-2xl p-5 shadow-sm border border-border/50">
            <div className="flex items-start justify-between mb-2">
              <div>
                <p className="text-[11px] text-[#A0AEC0] uppercase tracking-wider">{card.label}</p>
                <p className="text-[28px] mt-1" style={{ fontWeight: 700, color: card.iconColor }}>{card.value}</p>
                <p className="text-[10px] text-[#A0AEC0]">{card.sub}</p>
              </div>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: card.iconBg }}>
                <card.icon size={18} style={{ color: card.iconColor }} />
              </div>
            </div>
            {card.progress !== undefined && (
              <div className="mt-3 h-1.5 bg-[#EDF2F7] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${card.progress}%`, backgroundColor: card.progressColor }}
                />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Performance Cards Row 2 */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Avg Processing Time", value: "127ms", icon: Clock, iconColor: "#718096", iconBg: "#EDF2F7" },
          { label: "True Positive Rate", value: "67%", icon: TrendingUp, iconColor: "#38A169", iconBg: "#C6F6D5" },
          { label: "False Positive Rate", value: "33%", icon: TrendingDown, iconColor: "#E53E3E", iconBg: "#FED7D7" },
        ].map((card) => (
          <div key={card.label} className="bg-white rounded-2xl p-5 shadow-sm border border-border/50">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[11px] text-[#A0AEC0] uppercase tracking-wider">{card.label}</p>
                <p className="text-[28px] mt-1" style={{ fontWeight: 700, color: card.iconColor }}>{card.value}</p>
              </div>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: card.iconBg }}>
                <card.icon size={18} style={{ color: card.iconColor }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-2 gap-6">
        {/* Incident Activity */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-border/50">
          <h3 className="text-[16px] text-[#2D3748] mb-1" style={{ fontWeight: 700 }}>Incident Activity</h3>
          <p className="text-[11px] text-[#A0AEC0] mb-4">Incidents per hour from database</p>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={hourlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="hour" tick={{ fontSize: 10, fill: "#A0AEC0" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#A0AEC0" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: "white", border: "1px solid #E2E8F0", borderRadius: "12px", fontSize: "11px" }} />
              <Area type="monotone" dataKey="count" stroke="#4FD1C5" fill="rgba(79,209,197,0.15)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Weekly Incident Trends */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-border/50">
          <h3 className="text-[16px] text-[#2D3748] mb-1" style={{ fontWeight: 700 }}>Weekly Incident Trends</h3>
          <p className="text-[11px] text-[#A0AEC0] mb-4">Breakdown by severity level</p>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#A0AEC0" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#A0AEC0" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: "white", border: "1px solid #E2E8F0", borderRadius: "12px", fontSize: "11px" }} />
              <Legend wrapperStyle={{ fontSize: "10px" }} />
              <Bar dataKey="warning" fill="#D69E2E" radius={[4, 4, 0, 0]} />
              <Bar dataKey="critical" fill="#E53E3E" radius={[4, 4, 0, 0]} />
              <Bar dataKey="info" fill="#4FD1C5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
