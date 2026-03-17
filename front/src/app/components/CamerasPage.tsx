import { Video, Grid2x2, Grid3x3, Settings, Maximize2, AlertTriangle } from "lucide-react";
import { useState } from "react";
import { ImageWithFallback } from "./figma/ImageWithFallback";

const cameras = [
  { id: "CAM-001", name: "Main Entrance", location: "Building A - Ground Floor", status: "online", alerts: 3, img: "https://images.unsplash.com/photo-1761479140530-35cafe7a1d7c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzZWN1cml0eSUyMGNhbWVyYSUyMHN1cnZlaWxsYW5jZSUyMGVudHJhbmNlfGVufDF8fHx8MTc3MzcxOTAyMHww&ixlib=rb-4.1.0&q=80&w=1080" },
  { id: "CAM-002", name: "Garden Area", location: "Central Campus - Green Zone", status: "offline", alerts: 0, img: "https://images.unsplash.com/photo-1769095360968-86be0c752247?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnYXJkZW4lMjBjb3VydHlhcmQlMjBjYW1wdXN8ZW58MXx8fHwxNzczNzE5MDIxfDA&ixlib=rb-4.1.0&q=80&w=1080" },
  { id: "CAM-003", name: "Parking Lot A", location: "North Campus", status: "offline", alerts: 0, img: "https://images.unsplash.com/photo-1656644177899-a83d045640e9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwYXJraW5nJTIwbG90JTIwYWVyaWFsJTIwdmlld3xlbnwxfHx8fDE3NzM3MTIwNzR8MA&ixlib=rb-4.1.0&q=80&w=1080" },
  { id: "CAM-004", name: "Cafeteria", location: "Student Center", status: "offline", alerts: 0, img: "https://images.unsplash.com/photo-1622929484785-487f9ec70153?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvZmZpY2UlMjBidWlsZGluZyUyMGxvYmJ5JTIwY29ycmlkb3J8ZW58MXx8fHwxNzczNzE5MDIxfDA&ixlib=rb-4.1.0&q=80&w=1080" },
];

export function CamerasPage() {
  const [layout, setLayout] = useState<"2x2" | "3x3">("2x2");

  return (
    <div className="space-y-6">
      {/* Header banner */}
      <div className="bg-gradient-to-r from-[#4FD1C5] to-[#38B2AC] rounded-2xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] opacity-80 uppercase tracking-wider">Monitoring</p>
            <h2 className="text-[20px]" style={{ fontWeight: 700 }}>Live Camera Feeds</h2>
            <p className="text-[12px] opacity-80 mt-1">Real-time AI-powered surveillance monitoring across all zones</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-[10px] opacity-70">ONLINE</p>
              <p className="text-[20px]" style={{ fontWeight: 700 }}>1<span className="text-[14px] opacity-70">/4</span></p>
            </div>
          </div>
        </div>
      </div>

      {/* Camera Grid */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-border/50">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-[16px] text-[#2D3748]" style={{ fontWeight: 700 }}>All Cameras</h3>
          <div className="flex gap-2">
            <button
              onClick={() => setLayout("2x2")}
              className={`p-2 rounded-lg ${layout === "2x2" ? "bg-[#4FD1C5] text-white" : "text-[#A0AEC0] hover:bg-gray-100"}`}
            >
              <Grid2x2 size={16} />
            </button>
            <button
              onClick={() => setLayout("3x3")}
              className={`p-2 rounded-lg ${layout === "3x3" ? "bg-[#4FD1C5] text-white" : "text-[#A0AEC0] hover:bg-gray-100"}`}
            >
              <Grid3x3 size={16} />
            </button>
          </div>
        </div>

        <div className={`grid gap-4 ${layout === "2x2" ? "grid-cols-2" : "grid-cols-3"}`}>
          {cameras.map((cam) => (
            <div key={cam.id} className="rounded-2xl overflow-hidden border border-border/50 group">
              <div className="relative">
                <ImageWithFallback
                  src={cam.img}
                  alt={cam.name}
                  className={`w-full object-cover ${layout === "2x2" ? "h-[220px]" : "h-[160px]"}`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />

                {/* Status indicator */}
                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                  <div className={`w-2.5 h-2.5 rounded-full ${cam.status === "online" ? "bg-[#48BB78] animate-pulse" : "bg-[#E53E3E]"}`} />
                  <span className="text-white text-[11px] bg-black/40 px-2 py-0.5 rounded-lg" style={{ fontWeight: 600 }}>
                    {cam.name}
                  </span>
                </div>

                {/* Alert badge */}
                {cam.alerts > 0 && (
                  <div className="absolute top-3 right-3 flex items-center gap-1 bg-[#E53E3E] text-white text-[9px] px-2 py-0.5 rounded-lg" style={{ fontWeight: 700 }}>
                    <AlertTriangle size={10} />
                    {cam.alerts} alerts
                  </div>
                )}

                {/* Camera ID */}
                <div className="absolute bottom-3 right-3">
                  <span className="text-white/80 text-[10px] bg-black/40 px-2 py-0.5 rounded font-mono">{cam.id}</span>
                </div>

                {/* Hover actions */}
                <div className="absolute bottom-3 left-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button className="bg-white/20 backdrop-blur-sm text-white p-1.5 rounded-lg hover:bg-white/30">
                    <Maximize2 size={12} />
                  </button>
                  <button className="bg-white/20 backdrop-blur-sm text-white p-1.5 rounded-lg hover:bg-white/30">
                    <Settings size={12} />
                  </button>
                </div>
              </div>
              <div className="p-3 bg-white">
                <p className="text-[12px] text-[#A0AEC0]">{cam.location}</p>
                <div className="flex items-center justify-between mt-1">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                    cam.status === "online"
                      ? "bg-[#C6F6D5] text-[#38A169]"
                      : "bg-[#FED7D7] text-[#E53E3E]"
                  }`} style={{ fontWeight: 600 }}>
                    {cam.status === "online" ? "● Online" : "● Offline"}
                  </span>
                  <span className="text-[10px] text-[#A0AEC0]">AI Active</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
