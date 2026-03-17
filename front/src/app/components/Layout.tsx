import { Outlet } from "react-router";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

export function Layout() {
  return (
    <div className="flex min-h-screen bg-[#f8f9fa]" style={{ fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif" }}>
      <Sidebar />
      <main className="ml-[220px] flex-1 px-8 py-4">
        <TopBar />
        <Outlet />
        {/* Footer */}
        <footer className="mt-8 py-6 flex items-center justify-between text-[11px] text-[#A0AEC0]">
          <span>© 2026, EyeQ — AI Video Surveillance Platform</span>
          <div className="flex gap-6">
            <a href="#" className="hover:text-[#4FD1C5]">Support</a>
            <a href="#" className="hover:text-[#4FD1C5]">Documentation</a>
            <a href="#" className="hover:text-[#4FD1C5]">Blog</a>
            <a href="#" className="hover:text-[#4FD1C5]">License</a>
          </div>
        </footer>
      </main>
    </div>
  );
}
