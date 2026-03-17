import { useState } from "react";
import {
  AlertTriangle,
  Search,
  Download,
  Printer,
  ChevronRight,
  MapPin,
  Clock,
  Target,
  CheckCircle2,
  XCircle,
  Zap,
} from "lucide-react";

type TabType = "active" | "confirmed" | "dismissed";

const incidents = [
  { id: "dcd15628", type: "Suspicious Behavior", location: "Main Entrance", time: "21 minutes ago", confidence: 91, status: "active" as const, severity: "warning" },
  { id: "3fcb7727", type: "Suspicious Behavior", location: "Main Entrance", time: "22 minutes ago", confidence: 90, status: "active" as const, severity: "warning" },
  { id: "9ced62fd", type: "Suspicious Behavior", location: "Parking Lot A", time: "25 minutes ago", confidence: 92, status: "active" as const, severity: "warning" },
  { id: "a1b2c3d4", type: "Loitering Detected", location: "Garden Area", time: "30 minutes ago", confidence: 85, status: "active" as const, severity: "info" },
  { id: "e5f6g7h8", type: "Perimeter Breach", location: "North Gate", time: "45 minutes ago", confidence: 94, status: "active" as const, severity: "critical" },
  { id: "i9j0k1l2", type: "Unauthorized Access", location: "Server Room", time: "1 hour ago", confidence: 88, status: "confirmed" as const, severity: "critical" },
  { id: "m3n4o5p6", type: "Vehicle Anomaly", location: "Parking Lot B", time: "2 hours ago", confidence: 72, status: "confirmed" as const, severity: "info" },
  { id: "q7r8s9t0", type: "Motion After Hours", location: "Cafeteria", time: "3 hours ago", confidence: 65, status: "dismissed" as const, severity: "info" },
];

export function IncidentsPage() {
  const [activeTab, setActiveTab] = useState<TabType>("active");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredIncidents = incidents.filter(
    (inc) =>
      inc.status === activeTab &&
      (inc.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inc.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inc.location.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const totalActive = incidents.filter((i) => i.status === "active").length;
  const totalConfirmed = incidents.filter((i) => i.status === "confirmed").length;
  const totalDismissed = incidents.filter((i) => i.status === "dismissed").length;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-border/50">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-xl bg-[#FED7D7] flex items-center justify-center">
            <Zap size={18} className="text-[#E53E3E]" />
          </div>
          <div>
            <h2 className="text-[18px] text-[#2D3748]" style={{ fontWeight: 700 }}>Incident Management</h2>
            <p className="text-[12px] text-[#A0AEC0]">Live incidents from the AI detection system. Confirm, escalate, or resolve.</p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Total", value: incidents.length, icon: Zap, iconColor: "#805AD5", iconBg: "#E9D8FD" },
          { label: "Active", value: totalActive, icon: AlertTriangle, iconColor: "#D69E2E", iconBg: "#FEFCBF" },
          { label: "Confirmed", value: totalConfirmed, icon: CheckCircle2, iconColor: "#38A169", iconBg: "#C6F6D5" },
          { label: "AI Accuracy", value: "67%", icon: Target, iconColor: "#4FD1C5", iconBg: "#E6FFFA", sub: "3 reviewed" },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-2xl p-5 shadow-sm border border-border/50">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[11px] text-[#A0AEC0] uppercase tracking-wider">{stat.label}</p>
                <p className="text-[28px] text-[#2D3748] mt-1" style={{ fontWeight: 700 }}>{stat.value}</p>
                {stat.sub && <p className="text-[10px] text-[#A0AEC0]">{stat.sub}</p>}
              </div>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: stat.iconBg }}>
                <stat.icon size={18} style={{ color: stat.iconColor }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Incidents Table */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-border/50">
        {/* Search & Actions */}
        <div className="flex items-center justify-between mb-5">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A0AEC0]" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search incidents..."
              className="pl-9 pr-4 py-2 bg-[#F7FAFC] border border-border rounded-xl text-[12px] w-[300px] focus:outline-none focus:ring-2 focus:ring-[#4FD1C5]/30"
            />
          </div>
          <div className="flex gap-3">
            <button className="flex items-center gap-1.5 px-3 py-2 border border-border rounded-xl text-[12px] text-[#2D3748] hover:bg-gray-50" style={{ fontWeight: 500 }}>
              <Download size={13} /> Export
            </button>
            <button className="flex items-center gap-1.5 px-3 py-2 border border-border rounded-xl text-[12px] text-[#2D3748] hover:bg-gray-50" style={{ fontWeight: 500 }}>
              <Printer size={13} /> Print Report
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-5">
          {(["active", "confirmed", "dismissed"] as TabType[]).map((tab) => {
            const count = tab === "active" ? totalActive : tab === "confirmed" ? totalConfirmed : totalDismissed;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-xl text-[12px] capitalize transition-colors ${
                  activeTab === tab
                    ? "bg-[#4FD1C5] text-white"
                    : "text-[#A0AEC0] hover:bg-gray-100"
                }`}
                style={{ fontWeight: activeTab === tab ? 700 : 500 }}
              >
                {tab}
                {count > 0 && (
                  <span className={`ml-1.5 text-[10px] px-1.5 py-0.5 rounded-full ${
                    activeTab === tab ? "bg-white/20" : "bg-[#EDF2F7]"
                  }`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Incident List */}
        <div className="space-y-3">
          {filteredIncidents.map((inc) => (
            <div
              key={inc.id}
              className="flex items-center justify-between p-4 bg-[#F7FAFC] rounded-xl border border-border/30 hover:shadow-sm transition-shadow cursor-pointer group"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#FEFCBF] flex items-center justify-center">
                  <AlertTriangle size={14} className="text-[#D69E2E]" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[13px] text-[#2D3748] font-mono" style={{ fontWeight: 700 }}>{inc.id}</span>
                    <span className={`text-[9px] px-1.5 py-0.5 rounded uppercase ${
                      inc.status === "active"
                        ? "bg-[#C6F6D5] text-[#38A169]"
                        : inc.status === "confirmed"
                        ? "bg-[#BEE3F8] text-[#3182CE]"
                        : "bg-[#EDF2F7] text-[#A0AEC0]"
                    }`} style={{ fontWeight: 700 }}>
                      {inc.status}
                    </span>
                    <span className="text-[12px] text-[#718096] bg-[#EDF2F7] px-2 py-0.5 rounded" style={{ fontWeight: 500 }}>
                      {inc.type}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-[10px] text-[#A0AEC0]">
                    <span className="flex items-center gap-1"><MapPin size={9} /> {inc.location}</span>
                    <span className="flex items-center gap-1"><Clock size={9} /> {inc.time}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 text-[12px] text-[#4FD1C5]" style={{ fontWeight: 700 }}>
                  <Target size={12} />
                  {inc.confidence}%
                </div>
                <ChevronRight size={16} className="text-[#A0AEC0] group-hover:text-[#4FD1C5] transition-colors" />
              </div>
            </div>
          ))}

          {filteredIncidents.length === 0 && (
            <div className="text-center py-12 text-[#A0AEC0]">
              <XCircle size={32} className="mx-auto mb-2 opacity-50" />
              <p className="text-[13px]">No {activeTab} incidents found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
