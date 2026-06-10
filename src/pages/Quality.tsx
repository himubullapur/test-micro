import { useState } from 'react';
import { Plus, AlertTriangle } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer } from 'recharts';
import { Card } from '../components/ui/Card';
import { PageHeader } from '../components/ui/PageHeader';
import { Table } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { demoQcRecords } from '../lib/demo-data';
import { getQcStatusColor, getWestgardDescription } from '../lib/qc';
import { useAuth } from '../contexts/AuthContext';
import type { QcRecord } from '../types';

const LJ_DATA = [
  { date: 'Jun 1', value: 25.2, target: 25 },
  { date: 'Jun 2', value: 24.8, target: 25 },
  { date: 'Jun 3', value: 26.1, target: 25 },
  { date: 'Jun 4', value: 25.5, target: 25 },
  { date: 'Jun 5', value: 24.3, target: 25 },
  { date: 'Jun 6', value: 25.8, target: 25 },
  { date: 'Jun 7', value: 25.1, target: 25 },
  { date: 'Jun 8', value: 20.0, target: 25 },
  { date: 'Jun 9', value: 19.5, target: 25 },
  { date: 'Jun 10', value: 24.0, target: 25 },
];

export function Quality() {
  const { can } = useAuth();
  const [records] = useState(demoQcRecords);
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'qc' | 'capa' | 'nabl'>('qc');

  return (
    <div>
      <PageHeader
        title="Quality Control"
        subtitle="Internal QC, EQAS, Levey-Jennings & CAPA tracking"
        action={can('quality', 'create') && (
          <button onClick={() => setShowModal(true)} className="btn-primary w-full sm:w-auto">
            <Plus className="h-5 w-5" /> New QC Entry
          </button>
        )}
      />

      <div className="tab-scroll mb-6">
        {(['qc', 'capa', 'nabl'] as const).map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              activeTab === tab ? 'bg-primary-600 text-white' : 'bg-white border text-gray-600'
            }`}>{tab === 'qc' ? 'QC Records' : tab === 'capa' ? 'CAPA' : 'NABL Documents'}</button>
        ))}
      </div>

      {activeTab === 'qc' && (
        <>
          <Card title="Levey-Jennings Chart - E. coli ATCC 25922 / Ceftriaxone" className="mb-6">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={LJ_DATA}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" fontSize={12} />
                <YAxis domain={[15, 30]} fontSize={12} />
                <Tooltip />
                <ReferenceLine y={25} stroke="#22c55e" strokeDasharray="5 5" label="Mean" />
                <ReferenceLine y={28} stroke="#f59e0b" strokeDasharray="3 3" label="+2SD" />
                <ReferenceLine y={22} stroke="#f59e0b" strokeDasharray="3 3" label="-2SD" />
                <ReferenceLine y={30} stroke="#ef4444" strokeDasharray="3 3" label="+3SD" />
                <ReferenceLine y={20} stroke="#ef4444" strokeDasharray="3 3" label="-3SD" />
                <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          <Card title="QC Records">
            <Table
              data={records}
              keyField="id"
              columns={[
                { key: 'run_date', header: 'Date' },
                { key: 'qc_type', header: 'Type', render: (r) => <Badge variant="info">{r.qc_type === 'internal' ? 'Internal' : 'EQAS'}</Badge> },
                { key: 'test_name', header: 'Test' },
                { key: 'observed_value', header: 'Observed', render: (r) => <span className="font-mono">{r.observed_value}</span> },
                { key: 'target_value', header: 'Target', render: (r) => <span className="font-mono">{r.target_value}</span> },
                { key: 'z_score', header: 'Z-Score', render: (r) => <span className="font-mono">{r.z_score?.toFixed(2)}</span> },
                { key: 'westgard_violations', header: 'Westgard', render: (r: QcRecord) => r.westgard_violations && r.westgard_violations.length > 0 ? (
                  <div className="flex gap-1">{r.westgard_violations.map((v) => (
                    <span key={v} className="text-xs bg-red-100 text-red-700 px-1.5 py-0.5 rounded" title={getWestgardDescription(v as '1-3s')}>{v}</span>
                  ))}</div>
                ) : '-' },
                { key: 'result_status', header: 'Status', render: (r) => (
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getQcStatusColor(r.result_status)}`}>{r.result_status}</span>
                )},
              ]}
            />
          </Card>
        </>
      )}

      {activeTab === 'capa' && (
        <Card title="Corrective & Preventive Actions">
          <div className="space-y-4">
            <div className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium">Ciprofloxacin QC Failure - Batch Recheck</h4>
                <Badge variant="warning">In Progress</Badge>
              </div>
              <p className="text-sm text-gray-500 mb-2">Root cause: Expired antibiotic disc cartridge AK2025B</p>
              <p className="text-sm"><strong>Corrective:</strong> Discarded expired cartridges, ordered new batch</p>
              <p className="text-sm"><strong>Preventive:</strong> Added weekly disc expiry check to SOP</p>
              <p className="text-xs text-gray-400 mt-2">Assigned to: Dr. Neha Gupta &middot; Due: 2026-06-15</p>
            </div>
          </div>
        </Card>
      )}

      {activeTab === 'nabl' && (
        <Card title="NABL Documentation Repository">
          <Table
            data={[
              { id: '1', title: 'Quality Manual', doc_number: 'QM-001', version: '3.0', effective_date: '2025-01-01' },
              { id: '2', title: 'SOP: Culture & Sensitivity Testing', doc_number: 'SOP-MB-012', version: '2.1', effective_date: '2025-06-01' },
              { id: '3', title: 'SOP: Sample Collection & Transport', doc_number: 'SOP-MB-003', version: '1.5', effective_date: '2024-12-01' },
              { id: '4', title: 'EQAS Participation Records 2025', doc_number: 'EQAS-2025', version: '1.0', effective_date: '2025-01-01' },
            ]}
            keyField="id"
            columns={[
              { key: 'doc_number', header: 'Doc #' },
              { key: 'title', header: 'Title' },
              { key: 'version', header: 'Version' },
              { key: 'effective_date', header: 'Effective Date' },
            ]}
          />
        </Card>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="New QC Entry" size="lg">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium mb-1">QC Type</label>
            <select className="w-full px-3 py-2 border rounded-lg"><option value="internal">Internal</option><option value="external_eqas">External EQAS</option></select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Run Date</label>
            <input type="date" className="w-full px-3 py-2 border rounded-lg" defaultValue={new Date().toISOString().split('T')[0]} />
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium mb-1">Test Name</label>
            <input className="w-full px-3 py-2 border rounded-lg" placeholder="E. coli ATCC 25922 - Ceftriaxone" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Target Value</label>
            <input type="number" className="w-full px-3 py-2 border rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Observed Value</label>
            <input type="number" className="w-full px-3 py-2 border rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">SD</label>
            <input type="number" step="0.1" className="w-full px-3 py-2 border rounded-lg" />
          </div>
        </div>
        <p className="text-sm text-gray-500 mt-4 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          Westgard rules will be auto-evaluated on save
        </p>
        <div className="flex justify-end gap-3 mt-6">
          <button onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-lg">Cancel</button>
          <button onClick={() => setShowModal(false)} className="px-4 py-2 bg-primary-600 text-white rounded-lg">Save QC Record</button>
        </div>
      </Modal>
    </div>
  );
}
