
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../Context/useAuth';

const AdminHeader = ({ onMenuClick, isMenuOpen }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const adminName =
    user?.fullName ||
    user?.profile?.fullName ||
    'Administrator';

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Admin logout failed:', error);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-200 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">

        {/* Branding and Mobile Menu */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label={
              isMenuOpen
                ? 'Close navigation menu'
                : 'Open navigation menu'
            }
            aria-expanded={isMenuOpen}
            className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg border border-gray-200 text-green-900 hover:bg-green-50 md:hidden"
          >
            <span className="text-2xl">
              {isMenuOpen ? '✕' : '☰'}
            </span>
          </button>

          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-green-800 text-lg font-bold text-white sm:h-12 sm:w-12 sm:text-xl">
            EP
          </div>

          <div className="min-w-0">
            <h1 className="text-lg font-bold text-green-900 sm:text-xl">
              ElimuPlus
            </h1>

            <p className="hidden truncate text-sm text-gray-500 sm:block">
              Ganze NG-CDF Bursary Programme
            </p>
          </div>
        </div>

        {/* Administrator Information */}
        <div className="flex items-center gap-2 sm:gap-5">
          <div className="min-w-0 text-right">
            <p className="hidden text-xs uppercase tracking-wide text-gray-500 sm:block">
              Administration Portal
            </p>

            <p className="max-w-[120px] truncate text-sm font-semibold text-gray-800 sm:max-w-none sm:text-base">
              {adminName}
            </p>

            <span className="mt-1 hidden rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700 sm:inline-block">
              System Administrator
            </span>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex-shrink-0 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 sm:px-4"
          >
            Logout
          </button>
        </div>

      </div>
    </header>
  );
};

export default AdminHeader;
