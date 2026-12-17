
import React from "react";
import { NavLink } from "react-router-dom";

const BoardSidebar = ({ isOpen, onClose }) => {
  const navigationItems = [
    {
      name: "Dashboard",
      path: "/board-dashboard",
      icon: "🏠",
    },
    {
      name: "Application Reviews",
      path: "/board-dashboard/applications",
      icon: "📋",
    },
    {
      name: "Approved Applications",
      path: "/board-dashboard/approved",
      icon: "✅",
    },
    {
      name: "Rejected Applications",
      path: "/board-dashboard/rejected",
      icon: "❌",
    },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-[64px] bottom-0 left-0 z-50
          w-72 max-w-[85vw]
          bg-green-950 text-white
          flex flex-col
          transform transition-transform duration-300 ease-in-out
          md:sticky md:top-0 md:z-30 md:w-64 md:max-w-none
          md:min-h-[calc(100vh-80px)]
          md:translate-x-0
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* Sidebar Branding */}
        <div className="px-6 py-6 border-b border-green-800">
          <h2 className="text-xl font-bold tracking-wide">
            Ganze's Future
          </h2>

          <p className="mt-1 text-sm text-green-300">
            Board Management
          </p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-2">
          <p className="px-3 mb-4 text-xs font-semibold uppercase tracking-wider text-green-400">
            Main Menu
          </p>

          {navigationItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/board-dashboard"}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-200 ${
                  isActive
                    ? "bg-green-700 text-white shadow-md"
                    : "text-green-100 hover:bg-green-900 hover:text-white"
                }`
              }
            >
              <span className="text-lg" aria-hidden="true">
                {item.icon}
              </span>

              <span className="text-sm font-medium">
                {item.name}
              </span>
            </NavLink>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div className="px-6 py-5 border-t border-green-800">
          <p className="text-xs text-green-300">
            ElimuPlus
          </p>

          <p className="mt-1 text-xs text-green-400">
            Ganze NG-CDF Bursary Programme
          </p>
        </div>
      </aside>
    </>
  );
};

export default BoardSidebar;
