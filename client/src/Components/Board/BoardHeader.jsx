
import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../Context/useAuth";

const BoardHeader = ({ onMenuClick, isMenuOpen }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const boardMemberName =
    user?.fullName ||
    user?.profile?.fullName ||
    "Board Member";

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-gray-200 shadow-sm">
      <div className="flex items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 py-3">

        {/* Branding and Mobile Menu */}
        <div className="flex items-center gap-3 min-w-0">

          <button
            type="button"
            onClick={onMenuClick}
            aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isMenuOpen}
            className="md:hidden flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-lg text-green-900 hover:bg-green-50 border border-gray-200"
          >
            <span className="text-2xl">
              {isMenuOpen ? "✕" : "☰"}
            </span>
          </button>

          <div className="flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-green-800 text-white font-bold text-lg sm:text-xl flex-shrink-0">
            EP
          </div>

          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold text-green-900">
              ElimuPlus
            </h1>

            <p className="hidden sm:block text-sm text-gray-500 truncate">
              Ganze NG-CDF Bursary Programme
            </p>
          </div>
        </div>

        {/* Board Member Information */}
        <div className="flex items-center gap-2 sm:gap-5">

          <div className="text-right min-w-0">
            <p className="hidden sm:block text-xs uppercase tracking-wide text-gray-500">
              Board Dashboard
            </p>

            <p className="text-sm sm:text-base font-semibold text-gray-800 truncate max-w-[120px] sm:max-w-none">
              {boardMemberName}
            </p>

            <span className="hidden sm:inline-block mt-1 text-xs font-medium text-green-700 bg-green-100 px-2 py-1 rounded-full">
              Board Member
            </span>
          </div>

          {/* Logout */}
          <button
            type="button"
            onClick={handleLogout}
            className="flex-shrink-0 px-3 sm:px-4 py-2 rounded-lg border border-red-200 text-red-600 text-sm font-medium hover:bg-red-50 transition-colors duration-200"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
};

export default BoardHeader;
