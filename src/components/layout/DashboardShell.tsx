import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Calendar,
  CalendarCheck,
  Clock,
  ExternalLink,
  Globe,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { BrandMark } from '../common/BrandMark';
import { useApp } from '../../context/AppContext';

interface DashboardShellProps {
  title: string;
  subtitle?: string;
  headerAction?: React.ReactNode;
  onAttemptNavigate?: (targetPath: string) => boolean;
  children: React.ReactNode;
}

export const DashboardShell: React.FC<DashboardShellProps> = ({
  title,
  subtitle,
  headerAction,
  onAttemptNavigate,
  children,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile, bookings, logout } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const pendingCount = bookings.filter((b) => b.status === 'Pending').length;

  const handleNav = (path: string) => {
    setMobileMenuOpen(false);
    if (onAttemptNavigate && !onAttemptNavigate(path)) {
      return;
    }
    navigate(path);
  };

  const navItems = [
    {
      label: 'Bookings',
      path: '/dashboard/bookings',
      icon: CalendarCheck,
      count: pendingCount > 0 ? pendingCount : undefined,
    },
    {
      label: 'Availability',
      path: '/dashboard/availability',
      icon: Clock,
    },
    {
      label: 'Calendar Sync',
      path: '/dashboard/calendar',
      icon: Calendar,
    },
    {
      label: 'Creator Website',
      path: '/onboarding/website',
      icon: Globe,
    },
    {
      label: 'Public Booking Page',
      path: `/book/${profile.username}`,
      icon: ExternalLink,
    },
  ];

  const SidebarContent = (
    <div className="flex flex-col h-full bg-white">
      {/* Brand */}
      <div className="h-16 px-5 border-b border-neutral-200 flex items-center justify-between">
        <button
          type="button"
          onClick={() => handleNav('/')}
          className="flex items-center gap-2.5 font-display text-base font-bold text-[#141518] cursor-pointer"
        >
          <BrandMark size="sm" accentColor={profile.accentColor} />
          <span>Forma</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden text-neutral-500 hover:text-[#141518] cursor-pointer"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3.5 space-y-1 overflow-y-auto" aria-label="Workspace navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = location.pathname === item.path;
          return (
            <button
              key={item.path}
              type="button"
              onClick={() => handleNav(item.path)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-neutral-100 text-[#141518] font-semibold'
                  : 'text-neutral-600 hover:bg-neutral-50 hover:text-[#141518]'
              }`}
            >
              <span className="flex items-center gap-2.5 whitespace-nowrap">
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </span>
              {item.count !== undefined && (
                <span className="text-xs font-mono tabular-nums text-amber-700 font-semibold">
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Creator Profile */}
      <div className="p-3.5 border-t border-neutral-200">
        <div className="flex items-center gap-2.5 px-2 py-2">
          <img
            src={profile.avatarUrl}
            alt={`${profile.firstName} ${profile.lastName}`}
            referrerPolicy="no-referrer"
            className="w-8 h-8 rounded-full object-cover border border-neutral-200 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-[#141518] truncate">
              {profile.firstName} {profile.lastName}
            </p>
            <p className="text-[11px] text-neutral-500 truncate">@{profile.username}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/login');
            }}
            title="Sign out"
            aria-label="Sign out"
            className="p-1.5 text-neutral-400 hover:text-[#141518] rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[240px] shrink-0 border-r border-neutral-200 bg-white sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-[260px] max-w-[80vw] h-full border-r border-neutral-200 bg-white">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-neutral-200 px-4 sm:px-8 h-16 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 -ml-2 text-neutral-600 hover:text-[#141518] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-base sm:text-lg font-bold text-[#141518] truncate">
                {title}
              </h1>
              {subtitle && (
                <p className="hidden sm:block text-xs text-neutral-500 truncate">{subtitle}</p>
              )}
            </div>
          </div>

          {headerAction && <div className="shrink-0">{headerAction}</div>}
        </header>

        <main className="flex-1 px-4 sm:px-8 py-6 pb-20 lg:pb-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 h-14 bg-white border-t border-neutral-200 z-30 grid grid-cols-4"
      >
        {navItems.slice(0, 4).map((item) => {
          const Icon = item.icon;
          const active = location.pathname === item.path;
          return (
            <button
              key={item.path}
              type="button"
              onClick={() => handleNav(item.path)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                active ? 'text-[#141518] font-semibold' : 'text-neutral-500'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="truncate max-w-[76px]">{item.label.split(' ')[0]}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
