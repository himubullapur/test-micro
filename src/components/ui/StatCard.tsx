import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  color?: string;
}

export function StatCard({ title, value, icon: Icon, trend, color = 'bg-primary-600' }: StatCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-gray-500 sm:text-sm">{title}</p>
          <p className="mt-0.5 text-2xl font-bold text-gray-900 sm:mt-1 sm:text-3xl">{value}</p>
          {trend && <p className="mt-0.5 hidden text-xs text-gray-400 sm:mt-1 sm:block">{trend}</p>}
        </div>
        <div className={`${color} shrink-0 rounded-lg p-2 sm:p-3`}>
          <Icon className="h-5 w-5 text-white sm:h-6 sm:w-6" />
        </div>
      </div>
    </div>
  );
}
