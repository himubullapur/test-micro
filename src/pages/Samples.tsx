import { useState } from 'react';
import { Plus, Search, QrCode } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { PageHeader } from '../components/ui/PageHeader';
import { Table } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { demoSamples, demoPatients } from '../lib/demo-data';
import { generateBarcode } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { Sample, SampleType, SampleStatus } from '../types';
import { format } from 'date-fns';

const STATUS_FLOW: SampleStatus[] = ['requested', 'collected', 'received', 'in_process', 'reported', 'archived'];

const STATUS_VARIANT: Record<string, 'default' | 'success' | 'warning' | 'danger' | 'info'> = {
  requested: 'default', collected: 'info', received: 'info',
  in_process: 'warning', reported: 'success', archived: 'default', rejected: 'danger',
};

export function Samples() {
  const { can } = useAuth();
  const [samples, setSamples] = useState(demoSamples);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showModal, setShowModal] = useState(false);
  const [selectedSample, setSelectedSample] = useState<Sample | null>(null);
  const [form, setForm] = useState({ patient_id: '', sample_type: 'blood' as SampleType, tests_requested: 'Culture & Sensitivity', collection_site: '' });

  const filtered = samples.filter((s) => {
    const matchSearch = s.barcode.toLowerCase().includes(search.toLowerCase()) ||
      s.patient?.name?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || s.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleCreate = () => {
    const patient = demoPatients.find((p) => p.id === form.patient_id);
    const barcode = generateBarcode();
    const newSample: Sample = {
      id: `s${Date.now()}`, barcode, patient_id: form.patient_id,
      sample_type: form.sample_type, status: 'requested',
      tests_requested: [form.tests_requested], collection_site: form.collection_site || undefined,
      requisition_department: 'Microbiology', created_at: new Date().toISOString(), patient,
    };
    setSamples([newSample, ...samples]);
    setShowModal(false);
  };

  const advanceStatus = (sample: Sample) => {
    const idx = STATUS_FLOW.indexOf(sample.status);
    if (idx < STATUS_FLOW.length - 1) {
      const newStatus = STATUS_FLOW[idx + 1];
      setSamples(samples.map((s) => s.id === sample.id ? { ...s, status: newStatus } : s));
      if (selectedSample?.id === sample.id) setSelectedSample({ ...sample, status: newStatus });
    }
  };

  const rejectSample = (sample: Sample, reason: string) => {
    setSamples(samples.map((s) => s.id === sample.id ? { ...s, status: 'rejected' as SampleStatus, rejection_reason: reason } : s));
    setSelectedSample(null);
  };

  return (
    <div>
      <PageHeader
        title="Sample Collection & Tracking"
        subtitle="Barcode-based sample lifecycle management"
        action={can('samples', 'create') && (
          <button onClick={() => setShowModal(true)} className="btn-primary w-full sm:w-auto">
            <Plus className="h-5 w-5" /> New Sample
          </button>
        )}
      />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input type="text" placeholder="Search barcode or patient..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none" />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-full rounded-lg border px-4 py-2.5 sm:w-auto">
          <option value="all">All Statuses</option>
          {STATUS_FLOW.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
          <option value="rejected">rejected</option>
        </select>
      </div>

      <Card>
        <Table
          data={filtered}
          keyField="id"
          onRowClick={setSelectedSample}
          columns={[
            { key: 'barcode', header: 'Barcode', render: (s) => <span className="font-mono font-medium text-primary-700">{s.barcode}</span> },
            { key: 'patient', header: 'Patient', render: (s) => s.patient?.name || '-' },
            { key: 'sample_type', header: 'Type', render: (s) => <span className="capitalize">{s.sample_type}</span> },
            { key: 'status', header: 'Status', render: (s) => <Badge variant={STATUS_VARIANT[s.status]}>{s.status.replace('_', ' ')}</Badge> },
            { key: 'tests_requested', header: 'Tests', render: (s) => s.tests_requested?.join(', ') || '-', hideOnMobile: true },
            { key: 'collected_at', header: 'Collected', render: (s) => s.collected_at ? format(new Date(s.collected_at), 'dd MMM HH:mm') : '-', hideOnMobile: true },
          ]}
        />
      </Card>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="New Sample Request" size="lg">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="col-span-2">
            <label className="block text-sm font-medium mb-1">Patient *</label>
            <select value={form.patient_id} onChange={(e) => setForm({ ...form, patient_id: e.target.value })} className="w-full px-3 py-2 border rounded-lg">
              <option value="">Select patient</option>
              {demoPatients.map((p) => <option key={p.id} value={p.id}>{p.uhid} - {p.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Sample Type</label>
            <select value={form.sample_type} onChange={(e) => setForm({ ...form, sample_type: e.target.value as SampleType })} className="w-full px-3 py-2 border rounded-lg">
              {['blood', 'urine', 'sputum', 'stool', 'swab', 'csf', 'pus', 'tissue', 'body_fluid', 'other'].map((t) =>
                <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Collection Site</label>
            <input value={form.collection_site} onChange={(e) => setForm({ ...form, collection_site: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium mb-1">Tests Requested</label>
            <input value={form.tests_requested} onChange={(e) => setForm({ ...form, tests_requested: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-lg">Cancel</button>
          <button onClick={handleCreate} disabled={!form.patient_id} className="px-4 py-2 bg-primary-600 text-white rounded-lg disabled:opacity-50">Create & Generate Barcode</button>
        </div>
      </Modal>

      <Modal isOpen={!!selectedSample} onClose={() => setSelectedSample(null)} title="Sample Details" size="lg">
        {selectedSample && (
          <div>
            <div className="mb-6 flex items-center gap-4 rounded-lg bg-gray-50 p-4">
              <QrCode className="h-12 w-12 shrink-0 text-primary-600 sm:h-16 sm:w-16" />
              <div className="min-w-0">
                <p className="break-all font-mono text-lg font-bold sm:text-2xl">{selectedSample.barcode}</p>
                <p className="text-gray-500">{selectedSample.patient?.name} &middot; {selectedSample.sample_type}</p>
                <Badge variant={STATUS_VARIANT[selectedSample.status]} className="mt-1">{selectedSample.status.replace('_', ' ')}</Badge>
              </div>
            </div>

            <div className="mb-6">
              <h4 className="font-medium mb-3">Status Lifecycle</h4>
              <div className="tab-scroll">
                {STATUS_FLOW.map((status, i) => (
                  <div key={status} className="flex items-center">
                    <div className={`whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-medium sm:px-3 ${
                      STATUS_FLOW.indexOf(selectedSample.status) >= i ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-400'
                    }`}>{status.replace('_', ' ')}</div>
                    {i < STATUS_FLOW.length - 1 && <div className="mx-0.5 h-0.5 w-3 shrink-0 bg-gray-200 sm:w-4" />}
                  </div>
                ))}
              </div>
            </div>

            {can('samples', 'update') && selectedSample.status !== 'rejected' && selectedSample.status !== 'archived' && (
              <div className="flex flex-col gap-2 sm:flex-row sm:gap-3">
                <button onClick={() => advanceStatus(selectedSample)} className="btn-primary flex-1 text-sm">
                  Advance to Next Status
                </button>
                <button onClick={() => rejectSample(selectedSample, 'Hemolyzed sample')} className="flex-1 rounded-lg bg-red-600 px-4 py-2.5 text-sm text-white hover:bg-red-700">
                  Reject Sample
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
