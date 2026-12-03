// src/layouts/PackageManagerLayout.jsx
import { useState, useLayoutEffect } from "react";
import { Outlet, useLocation, Link, NavLink, useNavigate } from "react-router-dom";
import {
  Package,
  Tag,
  LogOut,
  Menu,
  X,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";

const PackageManagerLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const handleLogout = async () => {
    await logout();
    navigate("/package-manager/login");
  };

  return (
    <div className="min-h-screen bg-background text-fg font-sans antialiased">
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-navy-900 text-white transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex h-16 items-center justify-between px-6 border-b border-white/10">
          <Link to="/package-manager/packages" className="flex items-center gap-3">
            {/* <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white shadow-md">
              <Package className="h-5 w-5" />
            </div> */}
            <div>
              <span className="text-base font-bold text-white tracking-tight">Sumit DevTech</span>
              <span className="block text-[10px] font-semibold text-accent-yellow">
                Package Manager Admin
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-gray-400 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Role Badge */}
        <div className="mx-4 mt-4 rounded-xl bg-white/5 p-3 border border-white/10">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-accent-yellow" />
            <span className="text-xs font-semibold text-gray-200">Package Admin Portal</span>
          </div>
          <p className="mt-1 text-[11px] text-gray-400 truncate">
            {user?.email || "package.manager@vefogix.com"}
          </p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1.5 p-4">
          <NavLink
            to="/package-manager/packages"
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all ${
                isActive
                  ? "border-l-[3px] border-accent-yellow bg-white/10 text-white font-semibold"
                  : "text-gray-400 hover:bg-white/10/80 hover:text-white"
              }`
            }
          >
            <div className="flex items-center gap-3">
              <Package className="h-4 w-4" />
              <span>Packages</span>
            </div>
            <ChevronRight className="h-3.5 w-3.5 opacity-60" />
          </NavLink>

          <NavLink
            to="/package-manager/categories"
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all ${
                isActive
                  ? "border-l-[3px] border-accent-yellow bg-white/10 text-white font-semibold"
                  : "text-gray-400 hover:bg-white/10/80 hover:text-white"
              }`
            }
          >
            <div className="flex items-center gap-3">
              <Tag className="h-4 w-4" />
              <span>Categories</span>
            </div>
            <ChevronRight className="h-3.5 w-3.5 opacity-60" />
          </NavLink>
        </nav>

        {/* Footer / Logout */}
        <div className="p-4 border-t border-white/10">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-rose-400 hover:bg-rose-950/30 hover:text-rose-300 transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-col lg:pl-64">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-white px-4 md:px-6 shadow-xs">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-gray-500 hover:bg-cream lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h2 className="text-sm font-bold text-fg">Package Manager Admin Panel</h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 border border-indigo-200">
              Role: PACKAGE_MANAGER
            </span>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 md:p-6 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default PackageManagerLayout;


