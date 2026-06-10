import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Users, TestTube, Microscope, FileText,
  ShieldCheck, Package, Wrench, GraduationCap, FlaskConical, LogOut, X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { ROLE_LABELS } from '../../lib/rbac';
import type { ModuleName } from '../../types';

const NAV_ITEMS: { module: ModuleName; label: string; path: string; icon: typeof LayoutDashboard }[] = [
  { module: 'dashboard', label: 'Dashboard', path: '/', icon: LayoutDashboard },
  { module: 'patients', label: 'Patients', path: '/patients', icon: Users },
  { module: 'samples', label: 'Samples', path: '/samples', icon: TestTube },
  { module: 'processing', label: 'Processing', path: '/processing', icon: Microscope },
  { module: 'reports', label: 'Reports', path: '/reports', icon: FileText },
  { module: 'quality', label: 'Quality Control', path: '/quality', icon: ShieldCheck },
  { module: 'inventory', label: 'Inventory', path: '/inventory', icon: Package },
  { module: 'equipment', label: 'Equipment', path: '/equipment', icon: Wrench },
  { module: 'academic', label: 'Academic', path: '/academic', icon: GraduationCap },
  { module: 'research', label: 'Research', path: '/research', icon: FlaskConical },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { user, logout, accessibleModules } = useAuth();
  const visibleItems = NAV_ITEMS.filter((item) => accessibleModules.includes(item.module));

  const handleLogout = () => {
    onClose();
    logout();
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-50 flex h-full w-72 max-w-[85vw] flex-col bg-lab-navy text-white transition-transform duration-300 ease-in-out lg:z-40 lg:w-64 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 p-4 sm:p-6">
          <div>
            <h1 className="text-lg font-bold sm:text-xl">MicroLIMS</h1>
            <p className="mt-0.5 text-xs text-white/60">Medical College Laboratory</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 hover:bg-white/10 lg:hidden"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3 sm:p-4">
          {visibleItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition-colors sm:py-2.5 ${
                  isActive ? 'bg-white/15 font-medium text-white' : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-white/10 p-3 sm:p-4">
          <div className="mb-2 px-3 py-2">
            <p className="truncate text-sm font-medium">{user?.full_name}</p>
            <p className="text-xs text-white/50">{user?.role && ROLE_LABELS[user.role]}</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-white/70 transition-colors hover:bg-white/10 hover:text-white sm:py-2.5"
          >
            <LogOut className="h-5 w-5" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
