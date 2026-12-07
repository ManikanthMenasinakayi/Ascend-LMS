import { Link } from 'react-router-dom';
import { BookOpen, LogOut, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = ({
  badge,
  backTo,
  backLabel = 'Back',
  titleOverride,
  children,
}) => {
  const { user, logout } = useAuth();

  return (
    <header className="border-b border-gray-800 bg-[#262626] px-4 sm:px-6 py-3.5 sticky top-0 z-30">
      <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left: Brand or Back Navigation */}
        <div className="flex items-center gap-3 min-w-0">
          {backTo ? (
            <>
              <Link
                to={backTo}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1F1F1F] border border-gray-700 hover:border-emerald-400 text-xs sm:text-sm text-gray-200 transition shrink-0"
              >
                <ArrowLeft className="w-4 h-4 text-emerald-400" />
                <span>{backLabel}</span>
              </Link>
              {titleOverride && (
                <h1 className="text-base sm:text-lg font-bold text-emerald-400 truncate">
                  {titleOverride}
                </h1>
              )}
            </>
          ) : (
            <Link to="/" className="flex items-center gap-2 shrink-0">
              <BookOpen className="w-6 h-6 text-emerald-400" />
              <span className="text-lg sm:text-xl font-bold text-emerald-400">
                Ascend - LMS
              </span>
              {badge && (
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  {badge}
                </span>
              )}
            </Link>
          )}
        </div>

        {/* Right: User Name & Logout */}
        <div className="flex items-center gap-3 ml-auto sm:ml-0">
          {user?.name && (
            <span className="hidden md:inline text-sm text-gray-300 truncate max-w-[180px]">
              Welcome, {user.name}
            </span>
          )}
          <button
            onClick={logout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/15 text-red-400 border border-red-500/30 hover:bg-red-500/25 text-xs sm:text-sm transition shrink-0"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>

        {/* Optional Secondary Row (e.g., Admin Tabs on Mobile/Desktop) */}
        {children && <div className="w-full pt-1 border-t border-gray-800/80">{children}</div>}
      </div>
    </header>
  );
};

export default Navbar;