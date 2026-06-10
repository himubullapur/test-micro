import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { isDemoMode } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-h-screen flex-col lg:ml-64">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-gray-200 bg-white px-4 py-3 lg:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg p-2 hover:bg-gray-100 active:bg-gray-200"
            aria-label="Open menu"
          >
            <Menu className="h-6 w-6 text-gray-700" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-gray-900">MicroLIMS</p>
            <p className="truncate text-xs text-gray-500">{user?.full_name}</p>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {isDemoMode && (
            <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 sm:px-4 sm:text-sm">
              Demo mode — local sample data. Add Supabase credentials in{' '}
              <code className="rounded bg-amber-100 px-1 font-mono text-[10px] sm:text-xs">.env.local</code> when ready.
            </div>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
}
