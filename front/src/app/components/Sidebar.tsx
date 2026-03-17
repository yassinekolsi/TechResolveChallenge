import { NavLink, useLocation } from "react-router";
import {
  LayoutDashboard,
  Video,
  AlertTriangle,
  Map,
  BarChart3,
  Leaf,
  HelpCircle,
  FileText,
} from "lucide-react";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/cameras", label: "Live Cameras", icon: Video },
  { to: "/incidents", label: "Incidents", icon: AlertTriangle, badge: 25 },
  { to: "/risk-map", label: "Risk Map", icon: Map },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/environmental", label: "Environmental", icon: Leaf },
];

export function Sidebar() {
  const location = useLocation();

  return (
    <aside className="fixed left-0 top-0 h-screen w-[220px] bg-white flex flex-col border-r border-border z-30">
      {/* Logo */}
      <div className="px-5 py-6 flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-[#4FD1C5] flex items-center justify-center">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <circle cx="10" cy="10" r="8" stroke="white" strokeWidth="2" fill="none" />
            <circle cx="10" cy="10" r="4" fill="white" />
          </svg>
        </div>
        <div>
          <span className="text-[14px] tracking-wide" style={{ fontWeight: 700, color: "#2D3748" }}>
            EyeQ
          </span>
          <p className="text-[9px] tracking-widest text-[#A0AEC0] uppercase">
            Shaping Conscience
          </p>
        </div>
      </div>

      <hr className="border-border mx-4" />

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const isActive =
            item.to === "/"
              ? location.pathname === "/"
              : location.pathname.startsWith(item.to);
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-[13px] ${
                isActive
                  ? "bg-white text-[#2D3748] shadow-md"
                  : "text-[#A0AEC0] hover:text-[#2D3748] hover:bg-gray-50"
              }`}
              style={{ fontWeight: isActive ? 700 : 500 }}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                  isActive
                    ? "bg-[#4FD1C5] text-white"
                    : "bg-white text-[#4FD1C5]"
                }`}
              >
                <item.icon size={16} />
              </div>
              <span>{item.label}</span>
              {item.badge && (
                <span className="ml-auto bg-[#E53E3E] text-white text-[10px] px-1.5 py-0.5 rounded-full" style={{ fontWeight: 700 }}>
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Help Card */}
      <div className="mx-4 mb-4">
        <div className="bg-[#4FD1C5] rounded-2xl p-4 text-white text-center">
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center mx-auto mb-2">
            <HelpCircle size={20} className="text-[#4FD1C5]" />
          </div>
          <p className="text-[12px] mb-1" style={{ fontWeight: 700 }}>Need help?</p>
          <p className="text-[10px] opacity-80 mb-3">Check our documentation</p>
          <button className="bg-white text-[#2D3748] px-4 py-1.5 rounded-xl text-[11px] hover:shadow-md transition-shadow" style={{ fontWeight: 700 }}>
            DOCUMENTATION
          </button>
        </div>
      </div>
    </aside>
  );
}
