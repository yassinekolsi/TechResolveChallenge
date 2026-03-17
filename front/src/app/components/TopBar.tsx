import { Search, Bell, Settings, User } from "lucide-react";
import { useLocation } from "react-router";

const pageTitles: Record<string, { breadcrumb: string; title: string }> = {
  "/": { breadcrumb: "Pages / Dashboard", title: "Dashboard" },
  "/cameras": { breadcrumb: "Pages / Live Cameras", title: "Live Cameras" },
  "/incidents": { breadcrumb: "Pages / Incidents", title: "Incidents" },
  "/risk-map": { breadcrumb: "Pages / Risk Map", title: "Risk Map" },
  "/analytics": { breadcrumb: "Pages / Analytics", title: "Analytics" },
  "/environmental": { breadcrumb: "Pages / Environmental", title: "Environmental" },
};

export function TopBar() {
  const location = useLocation();
  const page = pageTitles[location.pathname] || pageTitles["/"];

  return (
    <header className="flex items-center justify-between py-4 px-0 mb-4">
      <div>
        <p className="text-[11px] text-[#A0AEC0]">{page.breadcrumb}</p>
        <h2 className="text-[14px] text-[#2D3748]" style={{ fontWeight: 700 }}>{page.title}</h2>
      </div>
      <div className="flex items-center gap-4">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A0AEC0]" />
          <input
            placeholder="Search cameras, alerts, locations..."
            className="pl-9 pr-4 py-2 bg-white border border-border rounded-xl text-[12px] w-[240px] focus:outline-none focus:ring-2 focus:ring-[#4FD1C5]/30"
          />
        </div>
        <div className="flex items-center gap-1 text-[13px] text-[#2D3748]" style={{ fontWeight: 500 }}>
          <User size={14} className="text-[#A0AEC0]" />
          <span>Sign In</span>
        </div>
        <button className="text-[#A0AEC0] hover:text-[#2D3748] transition-colors">
          <Settings size={16} />
        </button>
        <div className="relative">
          <Bell size={16} className="text-[#A0AEC0]" />
          <span className="absolute -top-1 -right-1 bg-[#E53E3E] text-white text-[8px] w-3.5 h-3.5 rounded-full flex items-center justify-center" style={{ fontWeight: 700 }}>
            25
          </span>
        </div>
      </div>
    </header>
  );
}
