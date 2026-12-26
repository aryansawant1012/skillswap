import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Bell,
  Menu,
  X,
  ChevronDown,
  LayoutDashboard,
  User as UserIcon,
  Coins,
  ShieldCheck,
  LogOut,
  Calendar,
  Search,
} from 'lucide-react';
import { ThemeToggle } from '../common/ThemeToggle';
import { GlobalSearchModal } from '../search/GlobalSearchModal';

export interface NavbarProps {
  user?: {
    _id: string;
    name: string;
    email: string;
    role: string;
    avatar?: string;
    walletBalance?: number;
  } | null;
  onLogout?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Global Ctrl+K / Cmd+K shortcut listener (active when authenticated)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setUserMenuOpen(false);
        setSearchModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Helper for user avatar initials
  const getInitials = (name: string) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  // Authenticated navigation items
  const navItems = [
    { label: 'EXPLORE', path: '/explore' },
    { label: 'SESSIONS', path: '/sessions' },
    { label: 'WORKSHOPS', path: '/workshops' },
    { label: 'CHALLENGES', path: '/assessments' },
    { label: 'AI COACH', path: '/mock-interview' },
    { label: 'COMMUNITY', path: '/community' },
  ];

  // Curated, focused public navigation items before sign in
  const publicNavItems = [
    { label: 'WORKSHOPS', path: '/workshops' },
    { label: 'CIRCLES', path: '/circles' },
    { label: 'VERIFY', path: '/verify' },
    { label: 'EXPLORE', path: '/explore' },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b-2 border-black dark:border-slate-800 bg-[#FAF8F5]/95 dark:bg-slate-950/95 backdrop-blur-md transition-colors">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Left Zone: Brand Logo (+ Navigation Links when not on Auth pages) */}
          <div className="flex items-center gap-3 xl:gap-6 min-w-0">
            {/* Brand Logo - Neo-Brutalist [ SKILLSWAP IN ] */}
            <Link to={user ? '/dashboard' : '/'} className="shrink-0 flex items-center group">
              <div className="px-3 py-1.5 bg-[#FFDE59] border-2 border-black dark:border-slate-700 font-black tracking-wider text-black text-sm md:text-base uppercase rounded-xl shadow-[3px_3px_0px_0px_#000] dark:shadow-[3px_3px_0px_0px_#334155] group-hover:translate-x-[-1px] group-hover:translate-y-[-1px] group-hover:shadow-[4px_4px_0px_0px_#000] transition-all flex items-center gap-1.5 shrink-0">
                <span>SKILLSWAP</span>
                <span className="px-1.5 py-0.5 rounded bg-black text-[#FFDE59] text-[10px] font-mono font-black tracking-wider">
                  IN
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links (Hidden on Login/Register pages for clean distraction-free auth) */}
            {!isAuthPage && (
              <nav className="hidden lg:flex items-center gap-1 xl:gap-1.5 shrink-0">
                {(user ? navItems : publicNavItems).map((item) => {
                  const isActive = location.pathname.startsWith(item.path);
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`px-3 py-1.5 rounded-xl text-[11px] xl:text-xs font-black uppercase tracking-wider whitespace-nowrap shrink-0 transition-all ${
                        isActive
                          ? 'bg-[#FFDE59] text-black border-2 border-black shadow-[2px_2px_0px_0px_#000]'
                          : 'text-slate-700 dark:text-slate-300 hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 border-2 border-transparent'
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}

                {user?.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="px-2 py-1 bg-[#FF5722] text-white border-2 border-black rounded-lg text-[10px] font-mono font-black uppercase shadow-[2px_2px_0px_#000] shrink-0"
                  >
                    Admin
                  </Link>
                )}
              </nav>
            )}
          </div>

          {/* Right Zone: Actions */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* If on Login or Register Page: keep it ultra-clean and distraction-free */}
            {isAuthPage ? (
              <div className="flex items-center gap-3">
                <ThemeToggle />
                {location.pathname === '/login' ? (
                  <Link
                    to="/register"
                    className="px-3.5 py-1.5 rounded-xl border-2 border-black bg-[#FFDE59] text-black font-black text-xs uppercase tracking-wider shadow-[2px_2px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all"
                  >
                    Create Account
                  </Link>
                ) : (
                  <Link
                    to="/login"
                    className="px-3.5 py-1.5 rounded-xl border-2 border-black bg-white dark:bg-slate-800 text-black dark:text-white font-black text-xs uppercase tracking-wider shadow-[2px_2px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all"
                  >
                    Sign In
                  </Link>
                )}
              </div>
            ) : user ? (
              /* Authenticated User Controls */
              <>
                {/* Quick Search Button */}
                <button
                  type="button"
                  onClick={() => setSearchModalOpen(true)}
                  className="flex items-center gap-2 px-2.5 xl:px-3 py-1.5 rounded-xl border-2 border-black dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#334155] hover:bg-[#FFDE59] hover:text-black hover:border-black transition-all cursor-pointer shrink-0"
                  title="Search SkillSwap (Ctrl + K)"
                  aria-label="Search SkillSwap (Ctrl + K)"
                >
                  <Search className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span className="hidden xl:inline text-xs font-bold text-slate-700 dark:text-slate-300">Search</span>
                  <kbd className="hidden xl:inline-flex items-center px-1.5 py-0.5 rounded border border-black/30 dark:border-slate-600 bg-slate-100 dark:bg-slate-900 text-[10px] font-mono font-bold text-slate-600 dark:text-slate-300">
                    Ctrl K
                  </kbd>
                </button>

                {/* Dark Mode Toggler */}
                <ThemeToggle />

                {/* Wallet Credits Pill */}
                <Link
                  to="/wallet"
                  className="hidden sm:flex items-center gap-1.5 px-2.5 xl:px-3 py-1.5 rounded-xl border-2 border-black dark:border-slate-700 bg-white dark:bg-slate-800 shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#334155] hover:bg-[#FFDE59] hover:text-black dark:hover:bg-slate-700 transition-all shrink-0 whitespace-nowrap"
                  title="SkillSwap Wallet Balance"
                  aria-label="SkillSwap Wallet Balance"
                >
                  <Coins className="w-4 h-4 text-emerald-600 dark:text-emerald-400 stroke-[2.5]" />
                  <span className="font-mono font-black text-xs text-black dark:text-white">
                    {user.walletBalance ?? 50}
                  </span>
                  <span className="hidden xl:inline font-mono text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    Credits
                  </span>
                </Link>

                {/* Notification Bell */}
                <Link
                  to="/notifications"
                  className="relative w-9 h-9 flex items-center justify-center rounded-xl border-2 border-black dark:border-slate-700 bg-white dark:bg-slate-800 text-black dark:text-white shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#334155] hover:bg-[#FFDE59] hover:text-black dark:hover:bg-slate-700 transition-all shrink-0"
                  aria-label="Notifications"
                  title="Notifications"
                >
                  <Bell className="w-4 h-4 stroke-[2.5]" />
                  <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-[#FF5722] border-2 border-black" />
                </Link>

                {/* User Profile Pill & Dropdown Menu */}
                <div className="relative shrink-0" ref={menuRef}>
                  <button
                    type="button"
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 p-1 sm:pl-1 sm:pr-2.5 rounded-xl border-2 border-black dark:border-slate-700 bg-white dark:bg-slate-800 shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#334155] hover:bg-[#FFDE59] hover:text-black dark:hover:bg-slate-700 transition-all cursor-pointer shrink-0"
                    aria-expanded={userMenuOpen}
                    aria-label="User account menu"
                  >
                    <div className="w-7 h-7 rounded-lg border-2 border-black bg-[#FFDE59] text-black font-black text-xs flex items-center justify-center shrink-0 uppercase overflow-hidden shadow-[1px_1px_0px_0px_#000]">
                      {user.avatar ? (
                        <img
                          src={user.avatar}
                          alt={`Avatar of ${user.name}`}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        getInitials(user.name)
                      )}
                    </div>
                    <span className="hidden sm:inline-block text-xs font-black uppercase tracking-wider text-black dark:text-white truncate max-w-[85px]">
                      {user.name.split(' ')[0]}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 stroke-[2.5] text-slate-700 dark:text-slate-300" />
                  </button>

                  {/* Dropdown Menu */}
                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 rounded-2xl border-2 border-black dark:border-slate-700 bg-white dark:bg-slate-900 p-2 text-xs font-bold text-slate-800 dark:text-slate-200 shadow-[6px_6px_0px_0px_#000] dark:shadow-[6px_6px_0px_0px_#1e293b] z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                      <div className="p-2 border-b-2 border-black dark:border-slate-800 mb-1">
                        <p className="font-black text-sm text-black dark:text-white truncate">
                          {user.name}
                        </p>
                        <p className="text-[10px] font-mono text-slate-500 truncate">{user.email}</p>
                      </div>

                      <div className="space-y-1">
                        <Link
                          to="/dashboard"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-[#FFDE59] dark:hover:bg-slate-800 dark:hover:text-white border border-transparent hover:border-black transition-all"
                        >
                          <LayoutDashboard className="w-4 h-4 stroke-[2.5]" />
                          <span>Dashboard</span>
                        </Link>
                        <Link
                          to="/sessions"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-[#FFDE59] dark:hover:bg-slate-800 dark:hover:text-white border border-transparent hover:border-black transition-all"
                        >
                          <Calendar className="w-4 h-4 stroke-[2.5]" />
                          <span>Manage Sessions</span>
                        </Link>
                        <Link
                          to="/profile"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-[#FFDE59] dark:hover:bg-slate-800 dark:hover:text-white border border-transparent hover:border-black transition-all"
                        >
                          <UserIcon className="w-4 h-4 stroke-[2.5]" />
                          <span>Profile & Skills</span>
                        </Link>
                        <Link
                          to="/wallet"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-[#FFDE59] dark:hover:bg-slate-800 dark:hover:text-white border border-transparent hover:border-black transition-all"
                        >
                          <Coins className="w-4 h-4 stroke-[2.5]" />
                          <span>Wallet & Escrow</span>
                        </Link>
                        <Link
                          to="/verify"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-[#FFDE59] dark:hover:bg-slate-800 dark:hover:text-white border border-transparent hover:border-black transition-all"
                        >
                          <ShieldCheck className="w-4 h-4 stroke-[2.5]" />
                          <span>Verify Credentials</span>
                        </Link>
                      </div>

                      {onLogout && (
                        <div className="pt-2 mt-2 border-t-2 border-black dark:border-slate-800">
                          <button
                            type="button"
                            onClick={() => {
                              setUserMenuOpen(false);
                              onLogout();
                            }}
                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-rose-700 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950/40 border border-transparent hover:border-black text-xs font-black transition-all"
                          >
                            <LogOut className="w-4 h-4 stroke-[2.5]" />
                            <span>Sign Out</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </>
            ) : (
              /* Visitor / Before Sign-In Controls (Clean & minimal) */
              <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
                <ThemeToggle />
                <Link
                  to="/login"
                  className="text-xs font-black uppercase tracking-wider text-black dark:text-slate-200 hover:underline px-2.5 py-1 whitespace-nowrap"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-3.5 py-2 bg-[#FFDE59] border-2 border-black font-black text-xs uppercase tracking-wider text-black shadow-[3px_3px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[4px_4px_0px_0px_#000] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none rounded-xl transition-all whitespace-nowrap"
                >
                  Get Started Free
                </Link>
              </div>
            )}

            {/* Mobile Hamburger Toggle for < lg screens (Hidden on Login/Register) */}
            {!isAuthPage && (
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-1.5 rounded-xl border-2 border-black dark:border-slate-700 bg-white dark:bg-slate-800 text-black dark:text-white shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#334155] hover:bg-[#FFDE59]"
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            )}
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {!isAuthPage && mobileMenuOpen && (
          <div className="lg:hidden border-t-2 border-black dark:border-slate-800 bg-[#FAF8F5] dark:bg-slate-900 px-4 pt-3 pb-6 space-y-2 animate-in slide-in-from-top-3 duration-200">
            {user && (
              <div className="flex items-center justify-between p-3 rounded-xl border-2 border-black dark:border-slate-700 bg-[#FFDE59] text-black shadow-[2px_2px_0px_0px_#000] mb-3">
                <span className="font-mono text-xs font-black uppercase">Wallet Balance</span>
                <span className="font-mono text-xs font-black">{user.walletBalance ?? 50} Credits</span>
              </div>
            )}

            <div className="space-y-1">
              {(user ? navItems : publicNavItems).map((item) => {
                const isActive = location.pathname.startsWith(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block px-3 py-2 rounded-xl border-2 border-black dark:border-slate-700 text-xs font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_#000] ${
                      isActive
                        ? 'bg-[#FFDE59] text-black'
                        : 'bg-white dark:bg-slate-800 text-black dark:text-white hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}

              {user?.role === 'admin' && (
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-xl border-2 border-black bg-[#FF5722] text-white text-xs font-mono font-bold uppercase shadow-[2px_2px_0px_0px_#000]"
                >
                  Admin Dashboard
                </Link>
              )}
            </div>

            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Theme</span>
              <ThemeToggle />
            </div>

            {user && onLogout && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLogout();
                }}
                className="w-full mt-3 block px-3 py-2 rounded-xl border-2 border-black dark:border-slate-700 bg-white dark:bg-slate-800 text-rose-700 dark:text-rose-400 text-xs font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_#000] hover:bg-rose-100 text-center"
              >
                Sign Out
              </button>
            )}
          </div>
        )}
      </header>

      {/* Global Search Modal */}
      <GlobalSearchModal isOpen={searchModalOpen} onClose={() => setSearchModalOpen(false)} />
    </>
  );
};
