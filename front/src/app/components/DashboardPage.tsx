import {
  AlertTriangle,
  ShieldAlert,
  AlertOctagon,
  CheckCircle2,
  Clock,
  Video,
  Eye,
  Zap,
  TrendingUp,
  Grid2x2,
  Grid3x3,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { ImageWithFallback } from "./figma/ImageWithFallback";

const statsCards = [
  { label: "Active Incidents", value: "25", sub: "Requiring attention", icon: AlertTriangle, iconBg: "#FED7D7", iconColor: "#E53E3E", change: "+5%", changeColor: "#E53E3E" },
  { label: "Critical Alerts", value: "0", sub: "Last 24 hours", icon: ShieldAlert, iconBg: "#FED7D7", iconColor: "#E53E3E", change: "-100%", changeColor: "#48BB78" },
  { label: "Warnings", value: "28", sub: "Last 24 hours", icon: AlertOctagon, iconBg: "#FEFCBF", iconColor: "#D69E2E", change: "+12%", changeColor: "#E53E3E" },
  { label: "Actioned", value: "3", sub: "Confirmed or dismissed", icon: CheckCircle2, iconBg: "#C6F6D5", iconColor: "#38A169", change: "+2", changeColor: "#48BB78" },
  { label: "Avg Response", value: "4m", sub: "Time to action", icon: Clock, iconBg: "#E9D8FD", iconColor: "#805AD5", change: "-15%", changeColor: "#48BB78" },
  { label: "Cameras Online", value: "1/4", sub: "3 offline", icon: Video, iconBg: "#BEE3F8", iconColor: "#3182CE", change: "", changeColor: "" },
];

const salesData = [
  { name: "Jan", incidents: 12, alerts: 5 },
  { name: "Feb", incidents: 19, alerts: 8 },
  { name: "Mar", incidents: 15, alerts: 12 },
  { name: "Apr", incidents: 22, alerts: 9 },
  { name: "May", incidents: 28, alerts: 15 },
  { name: "Jun", incidents: 18, alerts: 7 },
  { name: "Jul", incidents: 25, alerts: 11 },
  { name: "Aug", incidents: 30, alerts: 18 },
  { name: "Sep", incidents: 20, alerts: 10 },
  { name: "Oct", incidents: 35, alerts: 14 },
  { name: "Nov", incidents: 28, alerts: 20 },
  { name: "Dec", incidents: 22, alerts: 9 },
];

const cameras = [
  { name: "Main Entrance", status: "online", location: "Building A - Ground Floor", id: "CAM-001", img: "https://images.unsplash.com/photo-1761479140530-35cafe7a1d7c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzZWN1cml0eSUyMGNhbWVyYSUyMHN1cnZlaWxsYW5jZSUyMGVudHJhbmNlfGVufDF8fHx8MTc3MzcxOTAyMHww&ixlib=rb-4.1.0&q=80&w=1080" },
  { name: "Parking Lot A", status: "offline", location: "North Campus", id: "CAM-003", img: "https://images.unsplash.com/photo-1656644177899-a83d045640e9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwYXJraW5nJTIwbG90JTIwYWVyaWFsJTIwdmlld3xlbnwxfHx8fDE3NzM3MTIwNzR8MA&ixlib=rb-4.1.0&q=80&w=1080" },
  { name: "Lobby", status: "online", location: "Building A - Floor 1", id: "CAM-005", img: "https://images.unsplash.com/photo-1622929484785-487f9ec70153?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvZmZpY2UlMjBidWlsZGluZyUyMGxvYmJ5JTIwY29ycmlkb3J8ZW58MXx8fHwxNzczNzE5MDIxfDA&ixlib=rb-4.1.0&q=80&w=1080" },
  { name: "Garden Area", status: "offline", location: "Central Campus", id: "CAM-002", img: "https://images.unsplash.com/photo-1769095360968-86be0c752247?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnYXJkZW4lMjBjb3VydHlhcmQlMjBjYW1wdXN8ZW58MXx8fHwxNzczNzE5MDIxfDA&ixlib=rb-4.1.0&q=80&w=1080" },
];

const alerts = [
  { type: "WARNING", title: "Suspicious Behavior", desc: "Unauthorized Access detected with 91.1% confidence.", location: "Main Entrance", time: "20m ago", confidence: 91.1 },
  { type: "WARNING", title: "Loitering Detected", desc: "Person loitering near restricted zone for 8+ minutes.", location: "Parking Lot A", time: "35m ago", confidence: 87.5 },
  { type: "INFO", title: "Motion Detected", desc: "Movement in restricted area after hours.", location: "Lobby", time: "1h ago", confidence: 76.3 },
  { type: "WARNING", title: "Perimeter Breach", desc: "Fence line activity detected by AI model.", location: "North Gate", time: "2h ago", confidence: 94.2 },
];

export function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-6 gap-4">
        {statsCards.map((card) => (
          <div key={card.label} className="bg-white rounded-2xl p-4 shadow-sm border border-border/50">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-[10px] text-[#A0AEC0] uppercase tracking-wider">{card.label}</p>
                <p className="text-[24px] text-[#2D3748] mt-1" style={{ fontWeight: 700 }}>{card.value}</p>
              </div>
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: card.iconBg }}
              >
                <card.icon size={18} style={{ color: card.iconColor }} />
              </div>
            </div>
            <p className="text-[10px] text-[#A0AEC0]">
              {card.change && (
                <span style={{ color: card.changeColor, fontWeight: 700 }}>{card.change} </span>
              )}
              {card.sub}
            </p>
          </div>
        ))}
      </div>

      {/* Banner Cards */}
      <div className="grid grid-cols-2 gap-6">
        <div className="bg-gradient-to-r from-[#4FD1C5] to-[#38B2AC] rounded-2xl p-6 text-white relative overflow-hidden min-h-[160px]">
          <div className="absolute top-0 right-0 w-40 h-40 opacity-10">
            <svg viewBox="0 0 100 100" fill="white">
              <circle cx="50" cy="50" r="40" />
            </svg>
          </div>
          <p className="text-[11px] opacity-80 uppercase tracking-wider">AI Surveillance Platform</p>
          <h3 className="text-[20px] mt-2 mb-2" style={{ fontWeight: 700 }}>EyeQ Dashboard</h3>
          <p className="text-[13px] opacity-90 max-w-md">
            Real-time AI-powered video analytics and surveillance monitoring. Detect threats, manage incidents, and ensure safety.
          </p>
          <p className="text-[12px] mt-4 opacity-80 cursor-pointer hover:opacity-100 transition-opacity">
            Learn more →
          </p>
        </div>
        <div className="bg-[#2D3748] rounded-2xl p-6 text-white relative overflow-hidden min-h-[160px]">
          <div className="absolute top-0 right-0 w-40 h-40 opacity-5">
            <Eye size={160} />
          </div>
          <p className="text-[11px] opacity-60 uppercase tracking-wider">AI Model v2.4</p>
          <h3 className="text-[20px] mt-2 mb-2" style={{ fontWeight: 700 }}>Smart Detection Engine</h3>
          <p className="text-[13px] opacity-70 max-w-md">
            Powered by deep learning with 94.2% accuracy. Real-time object detection, behavior analysis, and anomaly recognition.
          </p>
          <p className="text-[12px] mt-4 opacity-60 cursor-pointer hover:opacity-100 transition-opacity">
            View performance →
          </p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-5 gap-6">
        {/* Active Users / Camera Stats */}
        <div className="col-span-2 bg-white rounded-2xl shadow-sm border border-border/50 overflow-hidden">
          <div className="bg-gradient-to-br from-[#4FD1C5] to-[#319795] p-6 rounded-t-2xl">
            <ResponsiveContainer width="100%" height={160}>
              <AreaChart data={salesData.slice(0, 7)}>
                <Area type="monotone" dataKey="incidents" stroke="white" fill="rgba(255,255,255,0.2)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="p-5">
            <h3 className="text-[16px] text-[#2D3748]" style={{ fontWeight: 700 }}>Camera Activity</h3>
            <p className="text-[12px] text-[#48BB78]">(+23) <span className="text-[#A0AEC0]">from last week</span></p>
            <div className="grid grid-cols-4 gap-3 mt-4">
              {[
                { icon: Video, label: "Cameras", value: "4" },
                { icon: Eye, label: "Detections", value: "2.4k" },
                { icon: AlertTriangle, label: "Alerts", value: "28" },
                { icon: Zap, label: "Actions", value: "3" },
              ].map((item) => (
                <div key={item.label} className="text-center">
                  <div className="w-8 h-8 rounded-lg bg-[#4FD1C5] flex items-center justify-center mx-auto mb-1">
                    <item.icon size={14} className="text-white" />
                  </div>
                  <p className="text-[14px] text-[#2D3748]" style={{ fontWeight: 700 }}>{item.value}</p>
                  <p className="text-[10px] text-[#A0AEC0]">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Incident Trends Chart */}
        <div className="col-span-3 bg-white rounded-2xl p-6 shadow-sm border border-border/50">
          <h3 className="text-[16px] text-[#2D3748] mb-1" style={{ fontWeight: 700 }}>Incident Trends</h3>
          <p className="text-[12px] text-[#48BB78] mb-4">
            <span className="text-[#48BB78]">(+5) more</span>{" "}
            <span className="text-[#A0AEC0]">in 2026</span>
          </p>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#A0AEC0" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#A0AEC0" }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "white",
                  border: "1px solid #E2E8F0",
                  borderRadius: "12px",
                  fontSize: "12px",
                }}
              />
              <Area type="monotone" dataKey="incidents" stroke="#4FD1C5" fill="rgba(79,209,197,0.15)" strokeWidth={2} />
              <Area type="monotone" dataKey="alerts" stroke="#2D3748" fill="rgba(45,55,72,0.05)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Camera Feeds & Alerts */}
      <div className="grid grid-cols-3 gap-6">
        {/* Live Camera Feeds */}
        <div className="col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-border/50">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[16px] text-[#2D3748]" style={{ fontWeight: 700 }}>Live Camera Feeds</h3>
            <div className="flex gap-2">
              <button className="p-1.5 rounded-lg bg-[#4FD1C5] text-white">
                <Grid2x2 size={14} />
              </button>
              <button className="p-1.5 rounded-lg text-[#A0AEC0] hover:bg-gray-100">
                <Grid3x3 size={14} />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {cameras.map((cam) => (
              <div key={cam.id} className="relative rounded-xl overflow-hidden group cursor-pointer">
                <ImageWithFallback
                  src={cam.img}
                  alt={cam.name}
                  className="w-full h-[140px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute top-2 left-2 flex items-center gap-1.5">
                  <div className={`w-2 h-2 rounded-full ${cam.status === "online" ? "bg-[#48BB78]" : "bg-[#E53E3E]"}`} />
                  <span className="text-white text-[10px] bg-black/40 px-2 py-0.5 rounded" style={{ fontWeight: 500 }}>
                    {cam.name}
                  </span>
                </div>
                <div className="absolute bottom-2 right-2">
                  <span className="text-white/70 text-[9px] bg-black/40 px-1.5 py-0.5 rounded font-mono">
                    {cam.id}
                  </span>
                </div>
                <div className="absolute bottom-2 left-2">
                  <span className="text-white/70 text-[9px]">{cam.location}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Alert Center */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-border/50">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <AlertTriangle size={16} className="text-[#E53E3E]" />
              <h3 className="text-[16px] text-[#2D3748]" style={{ fontWeight: 700 }}>Alert Center</h3>
            </div>
            <span className="bg-[#FED7D7] text-[#E53E3E] text-[10px] px-2 py-0.5 rounded-full" style={{ fontWeight: 700 }}>
              25 Active
            </span>
          </div>

          <div className="flex gap-2 mb-4">
            <button className="px-3 py-1.5 bg-[#4FD1C5] text-white rounded-lg text-[11px]" style={{ fontWeight: 600 }}>
              Active
            </button>
            <button className="px-3 py-1.5 text-[#A0AEC0] rounded-lg text-[11px] hover:bg-gray-100" style={{ fontWeight: 500 }}>
              History
            </button>
          </div>

          <div className="space-y-3">
            {alerts.map((alert, i) => (
              <div key={i} className="p-3 bg-[#F7FAFC] rounded-xl border border-border/30">
                <div className="flex items-start gap-2">
                  <div className="mt-0.5">
                    <Eye size={14} className="text-[#D69E2E]" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={`text-[8px] px-1.5 py-0.5 rounded uppercase ${
                          alert.type === "WARNING"
                            ? "bg-[#FEFCBF] text-[#D69E2E]"
                            : "bg-[#BEE3F8] text-[#3182CE]"
                        }`}
                        style={{ fontWeight: 700 }}
                      >
                        {alert.type}
                      </span>
                      <span className="text-[12px] text-[#2D3748]" style={{ fontWeight: 600 }}>{alert.title}</span>
                    </div>
                    <p className="text-[10px] text-[#718096] mb-2">{alert.desc}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 text-[9px] text-[#A0AEC0]">
                        <span>📍 {alert.location}</span>
                        <span>🕐 {alert.time}</span>
                      </div>
                      <span className="text-[10px] text-[#4FD1C5]" style={{ fontWeight: 700 }}>
                        {alert.confidence}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
