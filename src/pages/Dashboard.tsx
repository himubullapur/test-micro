import {
  TestTube, AlertTriangle, Bug, FileClock, Package, Wrench, ShieldAlert,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { StatCard } from '../components/ui/StatCard';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { getDashboardStats, demoSamples, demoReports, demoQcRecords } from '../lib/demo-data';
import { useAuth } from '../contexts/AuthContext';
import { format } from 'date-fns';

const RESISTANCE_DATA = [
  { name: 'E. coli', resistant: 42, sensitive: 58 },
  { name: 'K. pneumoniae', resistant: 65, sensitive: 35 },
  { name: 'S. aureus', resistant: 28, sensitive: 72 },
  { name: 'P. aeruginosa', resistant: 38, sensitive: 62 },
  { name: 'Acinetobacter', resistant: 71, sensitive: 29 },
];

const SAMPLE_STATUS_DATA = [
  { name: 'Requested', value: 1, color: '#94a3b8' },
  { name: 'Collected', value: 1, color: '#60a5fa' },
  { name: 'Received', value: 1, color: '#818cf8' },
  { name: 'In Process', value: 2, color: '#f59e0b' },
  { name: 'Reported', value: 2, color: '#22c55e' },
];

const STATUS_VARIANT: Record<string, 'default' | 'success' | 'warning' | 'danger' | 'info'> = {
  requested: 'default', collected: 'info', received: 'info',
  in_process: 'warning', reported: 'success', archived: 'default', rejected: 'danger',
};

export function Dashboard() {
  const { user } = useAuth();
  const stats = getDashboardStats();

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle={`Welcome back, ${user?.full_name} · ${format(new Date(), 'EEEE, MMM d, yyyy')}`}
      />

      <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4 lg:mb-8">
        <StatCard title="Today's Samples" value={stats.todaySamples} icon={TestTube} color="bg-blue-600" trend="3 collected today" />
        <StatCard title="Pending Reports" value={stats.pendingReports} icon={FileClock} color="bg-amber-600" />
        <StatCard title="Positive Cultures" value={stats.positiveCultures} icon={Bug} color="bg-green-600" />
        <StatCard title="MDR Isolates" value={stats.mdrIsolates} icon={AlertTriangle} color="bg-red-600" trend="This month" />
      </div>

      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-6 lg:mb-8">
        <StatCard title="Low Stock Items" value={stats.lowStock} icon={Package} color="bg-orange-600" />
        <StatCard title="Near Expiry" value={stats.nearExpiry} icon={Package} color="bg-yellow-600" />
        <StatCard title="Equipment Alerts" value={stats.equipmentAlerts} icon={Wrench} color="bg-purple-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card title="Antibiotic Resistance Trends">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={RESISTANCE_DATA}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip />
              <Bar dataKey="resistant" fill="#ef4444" name="Resistant %" radius={[4, 4, 0, 0]} />
              <Bar dataKey="sensitive" fill="#22c55e" name="Sensitive %" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Sample Status Distribution">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={SAMPLE_STATUS_DATA} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                {SAMPLE_STATUS_DATA.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Recent Samples">
          <div className="space-y-3">
            {demoSamples.slice(0, 5).map((s) => (
              <div key={s.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div>
                  <p className="font-medium text-sm font-mono">{s.barcode}</p>
                  <p className="text-xs text-gray-500">{s.patient?.name} &middot; {s.sample_type}</p>
                </div>
                <Badge variant={STATUS_VARIANT[s.status] || 'default'}>
                  {s.status.replace('_', ' ')}
                </Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card title="QC Alerts">
          <div className="space-y-3">
            {demoQcRecords.filter((q) => q.result_status !== 'pass').map((q) => (
              <div key={q.id} className="flex items-start gap-3 py-2 border-b border-gray-50 last:border-0">
                <ShieldAlert className={`w-5 h-5 mt-0.5 ${q.result_status === 'fail' ? 'text-red-500' : 'text-yellow-500'}`} />
                <div>
                  <p className="font-medium text-sm">{q.test_name}</p>
                  <p className="text-xs text-gray-500">
                    {q.westgard_violations?.join(', ') || 'Warning'} &middot; {q.run_date}
                  </p>
                </div>
                <Badge variant={q.result_status === 'fail' ? 'danger' : 'warning'}>{q.result_status}</Badge>
              </div>
            ))}
            {demoReports.filter((r) => r.is_critical).map((r) => (
              <div key={r.id} className="flex items-start gap-3 py-2">
                <AlertTriangle className="w-5 h-5 mt-0.5 text-red-500" />
                <div>
                  <p className="font-medium text-sm">Critical: {r.report_number}</p>
                  <p className="text-xs text-gray-500">{r.culture_summary}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
