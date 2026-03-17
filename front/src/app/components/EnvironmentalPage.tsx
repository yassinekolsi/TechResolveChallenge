import {
  Thermometer,
  Droplets,
  Wind,
  Sun,
  CloudRain,
  Eye,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const temperatureData = [
  { time: "00:00", indoor: 22, outdoor: 18 },
  { time: "04:00", indoor: 21.5, outdoor: 15 },
  { time: "08:00", indoor: 22, outdoor: 20 },
  { time: "12:00", indoor: 23, outdoor: 26 },
  { time: "16:00", indoor: 23.5, outdoor: 28 },
  { time: "20:00", indoor: 22.5, outdoor: 22 },
];

const humidityData = [
  { time: "00:00", value: 55 },
  { time: "04:00", value: 60 },
  { time: "08:00", value: 50 },
  { time: "12:00", value: 45 },
  { time: "16:00", value: 42 },
  { time: "20:00", value: 52 },
];

const sensors = [
  { name: "Temperature", value: "23°C", icon: Thermometer, color: "#E53E3E", bg: "#FED7D7", status: "Normal", trend: "+1.2°" },
  { name: "Humidity", value: "48%", icon: Droplets, color: "#3182CE", bg: "#BEE3F8", status: "Normal", trend: "-3%" },
  { name: "Wind Speed", value: "12 km/h", icon: Wind, color: "#38A169", bg: "#C6F6D5", status: "Normal", trend: "+2 km/h" },
  { name: "Light Level", value: "850 lux", icon: Sun, color: "#D69E2E", bg: "#FEFCBF", status: "High", trend: "+120 lux" },
  { name: "Rain Detected", value: "No", icon: CloudRain, color: "#805AD5", bg: "#E9D8FD", status: "Clear", trend: "" },
  { name: "Visibility", value: "Good", icon: Eye, color: "#4FD1C5", bg: "#E6FFFA", status: "Optimal", trend: "" },
];

const environmentalAlerts = [
  { text: "Temperature spike detected in Server Room", time: "15m ago", type: "warning" },
  { text: "Humidity levels normalized in Building A", time: "1h ago", type: "info" },
  { text: "Wind speed exceeding threshold", time: "2h ago", type: "warning" },
  { text: "Lighting conditions optimal", time: "3h ago", type: "success" },
];

export function EnvironmentalPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-[20px] text-[#2D3748]" style={{ fontWeight: 700 }}>Environmental Monitoring</h2>
        <p className="text-[12px] text-[#A0AEC0]">Real-time environmental conditions affecting camera performance</p>
      </div>

      {/* Sensor Cards */}
      <div className="grid grid-cols-6 gap-4">
        {sensors.map((sensor) => (
          <div key={sensor.name} className="bg-white rounded-2xl p-4 shadow-sm border border-border/50">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-[10px] text-[#A0AEC0] uppercase tracking-wider">{sensor.name}</p>
                <p className="text-[22px] text-[#2D3748] mt-1" style={{ fontWeight: 700 }}>{sensor.value}</p>
              </div>
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: sensor.bg }}>
                <sensor.icon size={16} style={{ color: sensor.color }} />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className={`text-[9px] px-1.5 py-0.5 rounded-full ${
                sensor.status === "Normal" ? "bg-[#C6F6D5] text-[#38A169]" :
                sensor.status === "High" ? "bg-[#FEFCBF] text-[#D69E2E]" :
                "bg-[#E6FFFA] text-[#4FD1C5]"
              }`} style={{ fontWeight: 600 }}>
                {sensor.status}
              </span>
              {sensor.trend && (
                <span className="text-[9px] text-[#A0AEC0]">{sensor.trend}</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-2 gap-6">
        {/* Temperature */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-border/50">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Thermometer size={16} className="text-[#E53E3E]" />
              <h3 className="text-[16px] text-[#2D3748]" style={{ fontWeight: 700 }}>Temperature</h3>
            </div>
            <div className="flex gap-4 text-[10px]">
              <span className="flex items-center gap-1"><span className="w-2 h-0.5 bg-[#E53E3E]" /> Indoor</span>
              <span className="flex items-center gap-1"><span className="w-2 h-0.5 bg-[#4FD1C5]" /> Outdoor</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={temperatureData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="time" tick={{ fontSize: 10, fill: "#A0AEC0" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#A0AEC0" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: "white", border: "1px solid #E2E8F0", borderRadius: "12px", fontSize: "11px" }} />
              <Line type="monotone" dataKey="indoor" stroke="#E53E3E" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="outdoor" stroke="#4FD1C5" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Humidity */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-border/50">
          <div className="flex items-center gap-2 mb-4">
            <Droplets size={16} className="text-[#3182CE]" />
            <h3 className="text-[16px] text-[#2D3748]" style={{ fontWeight: 700 }}>Humidity Levels</h3>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={humidityData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="time" tick={{ fontSize: 10, fill: "#A0AEC0" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#A0AEC0" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: "white", border: "1px solid #E2E8F0", borderRadius: "12px", fontSize: "11px" }} />
              <Line type="monotone" dataKey="value" stroke="#3182CE" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Camera Impact & Alerts */}
      <div className="grid grid-cols-2 gap-6">
        {/* Camera Impact Assessment */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-border/50">
          <h3 className="text-[16px] text-[#2D3748] mb-4" style={{ fontWeight: 700 }}>Camera Impact Assessment</h3>
          <div className="space-y-3">
            {[
              { camera: "CAM-001 Main Entrance", impact: "None", detail: "Optimal conditions", status: "good" },
              { camera: "CAM-002 Garden Area", impact: "Minor", detail: "High light causing glare", status: "warning" },
              { camera: "CAM-003 Parking Lot A", impact: "None", detail: "Clear visibility", status: "good" },
              { camera: "CAM-004 Cafeteria", impact: "None", detail: "Indoor — stable", status: "good" },
            ].map((cam) => (
              <div key={cam.camera} className="flex items-center justify-between p-3 bg-[#F7FAFC] rounded-xl">
                <div>
                  <p className="text-[12px] text-[#2D3748]" style={{ fontWeight: 600 }}>{cam.camera}</p>
                  <p className="text-[10px] text-[#A0AEC0]">{cam.detail}</p>
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                  cam.status === "good" ? "bg-[#C6F6D5] text-[#38A169]" : "bg-[#FEFCBF] text-[#D69E2E]"
                }`} style={{ fontWeight: 600 }}>
                  {cam.impact}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Environmental Alerts */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-border/50">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle size={16} className="text-[#D69E2E]" />
            <h3 className="text-[16px] text-[#2D3748]" style={{ fontWeight: 700 }}>Environmental Alerts</h3>
          </div>
          <div className="space-y-3">
            {environmentalAlerts.map((alert, i) => (
              <div key={i} className="flex items-start gap-3 p-3 bg-[#F7FAFC] rounded-xl">
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${
                  alert.type === "warning" ? "bg-[#FEFCBF]" :
                  alert.type === "success" ? "bg-[#C6F6D5]" : "bg-[#BEE3F8]"
                }`}>
                  {alert.type === "warning" ? <AlertTriangle size={12} className="text-[#D69E2E]" /> :
                   alert.type === "success" ? <CheckCircle2 size={12} className="text-[#38A169]" /> :
                   <Eye size={12} className="text-[#3182CE]" />}
                </div>
                <div>
                  <p className="text-[12px] text-[#2D3748]" style={{ fontWeight: 500 }}>{alert.text}</p>
                  <p className="text-[10px] text-[#A0AEC0]">{alert.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
