import { useState } from 'react';
import { Download, Pen, AlertTriangle } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { PageHeader } from '../components/ui/PageHeader';
import { Table } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { demoReports } from '../lib/demo-data';
import { getMdrColor } from '../lib/mdr';
import { useAuth } from '../contexts/AuthContext';
import type { Report } from '../types';
import { format } from 'date-fns';

export function Reports() {
  const { can } = useAuth();
  const [reports, setReports] = useState(demoReports);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = reports.filter((r) => statusFilter === 'all' || r.status === statusFilter);

  const signReport = (report: Report) => {
    setReports(reports.map((r) => r.id === report.id ? {
      ...r, status: 'final' as const, signed_at: new Date().toISOString(),
    } : r));
    setSelectedReport(null);
  };

  const statusVariant: Record<string, 'warning' | 'success' | 'info' | 'danger'> = {
    provisional: 'warning', final: 'success', amended: 'info', cancelled: 'danger',
  };

  return (
    <div>
      <PageHeader
        title="Laboratory Reports"
        subtitle="Provisional & final reports with digital signatures"
        action={
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-full rounded-lg border px-4 py-2.5 sm:w-auto">
            <option value="all">All Reports</option>
            <option value="provisional">Provisional</option>
            <option value="final">Final</option>
          </select>
        }
      />

      <Card>
        <Table
          data={filtered}
          keyField="id"
          onRowClick={setSelectedReport}
          columns={[
            { key: 'report_number', header: 'Report #', render: (r) => <span className="font-mono font-medium">{r.report_number}</span> },
            { key: 'sample', header: 'Patient', render: (r) => r.sample?.patient?.name || '-' },
            { key: 'culture_summary', header: 'Summary', render: (r) => <span className="truncate max-w-xs block">{r.culture_summary}</span>, hideOnMobile: true },
            { key: 'status', header: 'Status', render: (r) => <Badge variant={statusVariant[r.status]}>{r.status}</Badge> },
            { key: 'mdr_classification', header: 'MDR', render: (r) => r.mdr_classification ? (
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getMdrColor(r.mdr_classification as 'MDR')}`}>{r.mdr_classification}</span>
            ) : '-' },
            { key: 'is_critical', header: 'Critical', render: (r) => r.is_critical ? <AlertTriangle className="w-4 h-4 text-red-500" /> : '-' },
            { key: 'created_at', header: 'Date', render: (r) => format(new Date(r.created_at), 'dd MMM yyyy') },
          ]}
        />
      </Card>

      <Modal isOpen={!!selectedReport} onClose={() => setSelectedReport(null)} title="Report View" size="xl">
        {selectedReport && (
          <div className="print-friendly">
            <div className="border-b pb-4 mb-6">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-xl font-bold">Microbiology Laboratory Report</h2>
                  <p className="text-gray-500">Medical College Hospital</p>
                </div>
                <div className="text-right">
                  <p className="font-mono font-bold">{selectedReport.report_number}</p>
                  <Badge variant={statusVariant[selectedReport.status]}>{selectedReport.status}</Badge>
                </div>
              </div>
            </div>

            <div className="mb-6 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2 sm:gap-4">
              <div><span className="text-gray-500">Patient:</span> <strong>{selectedReport.sample?.patient?.name}</strong></div>
              <div><span className="text-gray-500">UHID:</span> <strong>{selectedReport.sample?.patient?.uhid}</strong></div>
              <div><span className="text-gray-500">Sample:</span> <strong className="font-mono">{selectedReport.sample?.barcode}</strong></div>
              <div><span className="text-gray-500">Type:</span> <strong className="capitalize">{selectedReport.sample?.sample_type}</strong></div>
            </div>

            <div className="mb-6">
              <h4 className="font-semibold mb-2">Culture Summary</h4>
              <p className="text-sm bg-gray-50 p-4 rounded-lg">{selectedReport.culture_summary}</p>
            </div>

            <div className="mb-6">
              <h4 className="font-semibold mb-2">Interpretation</h4>
              <p className="text-sm bg-gray-50 p-4 rounded-lg">{selectedReport.interpretation}</p>
            </div>

            {selectedReport.is_critical && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-red-600" />
                <p className="text-red-700 font-medium">Critical Value Alert - Immediate clinician notification required</p>
              </div>
            )}

            {selectedReport.signed_at && (
              <div className="border-t pt-4 text-sm text-gray-500">
                Digitally signed on {format(new Date(selectedReport.signed_at), 'dd MMM yyyy HH:mm')}
              </div>
            )}

            <div className="mt-6 flex flex-col gap-2 print:hidden sm:flex-row sm:gap-3">
              <button className="btn-secondary flex-1">
                <Download className="h-4 w-4" /> Export PDF
              </button>
              {can('reports', 'sign') && selectedReport.status === 'provisional' && (
                <button onClick={() => signReport(selectedReport)} className="btn-primary flex-1">
                  <Pen className="h-4 w-4" /> Sign & Finalize
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
