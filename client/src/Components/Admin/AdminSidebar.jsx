
import React from 'react';
import { NavLink } from 'react-router-dom';

const AdminSidebar = ({ isOpen, onClose }) => {
  const navigationItems = [
    {
      name: 'Dashboard',
      path: '/admin-dashboard',
      icon: '🏠',
    },
    {
      name: 'School Management',
      path: '/admin-dashboard/schools',
      icon: '🏫',
    },
    {
      name: 'Applications',
      path: '/admin-dashboard/applications',
      icon: '📋',
    },
    {
      name: 'Bursary Cycles',
      path: '/admin-dashboard/cycles',
      icon: '📅',
    },
    {
      name: 'Leaderboard',
      path: '/admin-dashboard/leaderboard',
      icon: '🏆',
    },
    {
      name: 'Disbursements',
      path: '/admin-dashboard/disbursements',
      icon: '💰',
    },
    {
      name: 'Audit Logs',
      path: '/admin-dashboard/audit-logs',
      icon: '📊',
    },
    {
      name: 'Settings',
      path: '/admin-dashboard/settings',
      icon: '⚙️',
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
          flex w-72 max-w-[85vw] flex-col
          bg-green-950 text-white
          transform transition-transform duration-300 ease-in-out
          md:sticky md:top-0 md:z-30 md:w-64 md:max-w-none
          md:min-h-[calc(100vh-80px)]
          md:translate-x-0
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* Sidebar Branding */}
        <div className="border-b border-green-800 px-6 py-6">
          <h2 className="text-xl font-bold tracking-wide">
            Ganze's Future
          </h2>

          <p className="mt-1 text-sm text-green-300">
            Administration
          </p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-6">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-green-400">
            System Management
          </p>

          {navigationItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/admin-dashboard'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-3 transition-colors duration-200 ${
                  isActive
                    ? 'bg-green-700 text-white shadow-md'
                    : 'text-green-100 hover:bg-green-900 hover:text-white'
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
        <div className="border-t border-green-800 px-6 py-5">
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

export default AdminSidebar;
