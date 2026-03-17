import { MapPin, AlertTriangle, Video } from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

const activityData = [
  { time: "00:00", incidents: 2, alerts: 1 },
  { time: "02:00", incidents: 3, alerts: 2 },
  { time: "04:00", incidents: 4, alerts: 3 },
  { time: "06:00", incidents: 5, alerts: 4 },
  { time: "08:00", incidents: 7, alerts: 5 },
  { time: "10:00", incidents: 8, alerts: 6 },
  { time: "12:00", incidents: 9, alerts: 7 },
  { time: "14:00", incidents: 12, alerts: 8 },
  { time: "16:00", incidents: 14, alerts: 9 },
  { time: "18:00", incidents: 11, alerts: 10 },
  { time: "20:00", incidents: 13, alerts: 8 },
  { time: "22:00", incidents: 8, alerts: 5 },
];

const zones = [
  { name: "Main Entrance", risk: "high", cameras: 2, incidents: 8 },
  { name: "Parking Lot A", risk: "medium", cameras: 1, incidents: 3 },
  { name: "North Gate", risk: "high", cameras: 1, incidents: 5 },
  { name: "Cafeteria", risk: "low", cameras: 1, incidents: 1 },
  { name: "Garden Area", risk: "low", cameras: 1, incidents: 0 },
  { name: "Server Room", risk: "medium", cameras: 1, incidents: 2 },
];

const recentActivity = [
  { text: "SAFETY detected at Main Entrance", time: "21m ago" },
  { text: "SAFETY detected at Main Entrance", time: "22m ago" },
  { text: "Motion detected at Parking Lot", time: "23m ago" },
  { text: "Perimeter alert at North Gate", time: "35m ago" },
  { text: "Vehicle anomaly at Parking Lot B", time: "45m ago" },
];

const riskColor = (risk: string) => {
  switch (risk) {
    case "high": return { bg: "#FED7D7", text: "#E53E3E", dot: "#E53E3E" };
    case "medium": return { bg: "#FEFCBF", text: "#D69E2E", dot: "#D69E2E" };
    case "low": return { bg: "#C6F6D5", text: "#38A169", dot: "#38A169" };
    default: return { bg: "#EDF2F7", text: "#A0AEC0", dot: "#A0AEC0" };
  }
};

export function RiskMapPage() {
  return (
    <div className="space-y-6">
      <h2 className="text-[20px] text-[#2D3748]" style={{ fontWeight: 700 }}>Campus Risk Map</h2>

      {/* Risk Map Visualization */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-border/50">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <MapPin size={16} className="text-[#4FD1C5]" />
            <h3 className="text-[16px] text-[#2D3748]" style={{ fontWeight: 700 }}>Campus Risk Map</h3>
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#E53E3E]" /> High</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#D69E2E]" /> Medium</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#38A169]" /> Low</span>
          </div>
        </div>

        {/* Zone Grid */}
        <div className="bg-[#F7FAFC] rounded-xl p-6 mb-4">
          <p className="text-[11px] text-[#A0AEC0] mb-4">Risk based on 24h incident history</p>
          <div className="grid grid-cols-3 gap-3">
            {zones.map((zone) => {
              const colors = riskColor(zone.risk);
              return (
                <div key={zone.name} className="bg-white rounded-xl p-4 border border-border/30 hover:shadow-sm transition-shadow cursor-pointer">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: colors.dot }} />
                      <span className="text-[13px] text-[#2D3748]" style={{ fontWeight: 600 }}>{zone.name}</span>
                    </div>
                    <span className="text-[9px] px-2 py-0.5 rounded-full uppercase" style={{ backgroundColor: colors.bg, color: colors.text, fontWeight: 700 }}>
                      {zone.risk}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-[10px] text-[#A0AEC0]">
                    <span className="flex items-center gap-1"><Video size={10} /> {zone.cameras} cameras</span>
                    <span className="flex items-center gap-1"><AlertTriangle size={10} /> {zone.incidents} incidents</span>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-4 text-right">
            <span className="text-[11px] text-[#4FD1C5]" style={{ fontWeight: 600 }}>{zones.reduce((s, z) => s + z.cameras, 0)} total cameras</span>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-5 gap-6">
        {/* 24h Activity Chart */}
        <div className="col-span-3 bg-white rounded-2xl p-6 shadow-sm border border-border/50">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[16px] text-[#2D3748]" style={{ fontWeight: 700 }}>24h Activity Overview</h3>
            <div className="flex items-center gap-4 text-[11px]">
              <span className="flex items-center gap-1"><span className="w-2 h-0.5 bg-[#4FD1C5]" /> Incidents</span>
              <span className="flex items-center gap-1"><span className="w-2 h-0.5 bg-[#2D3748]" /> Alerts</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={activityData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="time" tick={{ fontSize: 10, fill: "#A0AEC0" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#A0AEC0" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: "white", border: "1px solid #E2E8F0", borderRadius: "12px", fontSize: "11px" }} />
              <Area type="monotone" dataKey="incidents" stroke="#4FD1C5" fill="rgba(79,209,197,0.15)" strokeWidth={2} />
              <Area type="monotone" dataKey="alerts" stroke="#2D3748" fill="rgba(45,55,72,0.05)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Activity */}
        <div className="col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-border/50">
          <div className="flex items-center gap-2 mb-5">
            <AlertTriangle size={16} className="text-[#D69E2E]" />
            <h3 className="text-[16px] text-[#2D3748]" style={{ fontWeight: 700 }}>Recent Activity</h3>
          </div>
          <div className="space-y-4">
            {recentActivity.map((item, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#FEFCBF] flex items-center justify-center flex-shrink-0 mt-0.5">
                  <AlertTriangle size={13} className="text-[#D69E2E]" />
                </div>
                <div>
                  <p className="text-[12px] text-[#2D3748]" style={{ fontWeight: 500 }}>{item.text}</p>
                  <p className="text-[10px] text-[#A0AEC0]">{item.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
