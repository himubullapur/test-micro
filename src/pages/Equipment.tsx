import { useState } from 'react';
import { Wrench, AlertTriangle, Calendar } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { PageHeader } from '../components/ui/PageHeader';
import { Badge } from '../components/ui/Badge';
import { demoEquipment } from '../lib/demo-data';
import { format, differenceInDays } from 'date-fns';

const STATUS_CONFIG: Record<string, { variant: 'success' | 'warning' | 'danger' | 'default'; label: string }> = {
  operational: { variant: 'success', label: 'Operational' },
  maintenance: { variant: 'warning', label: 'Under Maintenance' },
  calibration_due: { variant: 'danger', label: 'Calibration Due' },
  out_of_service: { variant: 'danger', label: 'Out of Service' },
};

export function Equipment() {
  const [equipment] = useState(demoEquipment);

  const getDueAlert = (date?: string) => {
    if (!date) return null;
    const days = differenceInDays(new Date(date), new Date());
    if (days < 0) return { text: 'Overdue', color: 'text-red-600' };
    if (days <= 30) return { text: `${days}d remaining`, color: 'text-orange-600' };
    return { text: format(new Date(date), 'dd MMM yyyy'), color: 'text-gray-600' };
  };

  return (
    <div>
      <PageHeader
        title="Equipment Management"
        subtitle="Calibration, AMC & maintenance tracking"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {equipment.map((eq) => {
          const status = STATUS_CONFIG[eq.status] || STATUS_CONFIG.operational;
          const calAlert = getDueAlert(eq.next_calibration);
          const maintAlert = getDueAlert(eq.next_maintenance);
          const amcAlert = getDueAlert(eq.amc_expiry);

          return (
            <Card key={eq.id}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary-50 rounded-lg">
                    <Wrench className="w-6 h-6 text-primary-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold">{eq.name}</h3>
                    <p className="text-sm text-gray-500">{eq.equipment_type} &middot; {eq.location}</p>
                  </div>
                </div>
                <Badge variant={status.variant}>{status.label}</Badge>
              </div>

              <p className="text-xs font-mono text-gray-400 mb-4">S/N: {eq.serial_number}</p>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between items-center py-1.5 border-b border-gray-50">
                  <span className="text-gray-500 flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Next Calibration</span>
                  <span className={`font-medium ${calAlert?.color}`}>
                    {calAlert?.text}
                    {calAlert?.text === 'Overdue' && <AlertTriangle className="w-3.5 h-3.5 inline ml-1" />}
                  </span>
                </div>
                <div className="flex justify-between items-center py-1.5 border-b border-gray-50">
                  <span className="text-gray-500">Next Maintenance</span>
                  <span className={`font-medium ${maintAlert?.color}`}>{maintAlert?.text}</span>
                </div>
                <div className="flex justify-between items-center py-1.5">
                  <span className="text-gray-500">AMC Expiry</span>
                  <span className={`font-medium ${amcAlert?.color}`}>{amcAlert?.text}</span>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
