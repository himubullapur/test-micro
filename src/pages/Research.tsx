import { useState } from 'react';
import { Plus, Download, FlaskConical } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { PageHeader } from '../components/ui/PageHeader';
import { Table } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { demoResearch } from '../lib/demo-data';
import { useAuth } from '../contexts/AuthContext';
import { format } from 'date-fns';
import * as XLSX from 'xlsx';

const STATUS_VARIANT: Record<string, 'success' | 'warning' | 'info' | 'default'> = {
  active: 'success', ethics_pending: 'warning', proposed: 'info', completed: 'default', published: 'success',
};

const PUBLICATIONS = [
  { id: '1', title: 'Carbapenem Resistance in K. pneumoniae: A 2-Year Study', journal: 'Indian J Med Microbiol', date: '2025-11-15', doi: '10.4103/ijmm.2025.042' },
];

export function Research() {
  const { can } = useAuth();
  const [projects] = useState(demoResearch);
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'projects' | 'samples' | 'publications' | 'ethics'>('projects');

  const exportData = () => {
    const ws = XLSX.utils.json_to_sheet(projects.map((p) => ({
      Title: p.title, Status: p.status, Start: p.start_date, Funding: p.funding_source,
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Research');
    XLSX.writeFile(wb, `research_export_${format(new Date(), 'yyyy-MM-dd')}.xlsx`);
  };

  return (
    <div>
      <PageHeader
        title="Research Module"
        subtitle="Study management, sample tracking & publication repository"
        action={
          <>
            <button onClick={exportData} className="btn-secondary w-full sm:w-auto">
              <Download className="h-5 w-5" /> Export
            </button>
            {can('research', 'create') && (
              <button onClick={() => setShowModal(true)} className="btn-primary w-full sm:w-auto">
                <Plus className="h-5 w-5" /> New Project
              </button>
            )}
          </>
        }
      />

      <div className="tab-scroll mb-6">
        {(['projects', 'samples', 'publications', 'ethics'] as const).map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize ${
              activeTab === tab ? 'bg-primary-600 text-white' : 'bg-white border text-gray-600'
            }`}>{tab}</button>
        ))}
      </div>

      {activeTab === 'projects' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {projects.map((project) => (
            <Card key={project.id}>
              <div className="flex items-start gap-3">
                <FlaskConical className="w-8 h-8 text-primary-600 mt-1" />
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold">{project.title}</h3>
                    <Badge variant={STATUS_VARIANT[project.status] || 'default'}>{project.status.replace('_', ' ')}</Badge>
                  </div>
                  <p className="text-sm text-gray-500 mb-3">{project.description}</p>
                  <div className="flex gap-4 text-xs text-gray-400">
                    <span>Start: {project.start_date}</span>
                    <span>Funding: {project.funding_source}</span>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {activeTab === 'ethics' && (
        <Card title="Ethics Approvals (IEC)">
          <Table
            data={[{ id: '1', project: 'Antimicrobial Resistance Patterns in ICU Isolates', approval_number: 'IEC/2025/042', approved_date: '2025-05-15', expiry_date: '2027-05-15', committee: 'Institutional Ethics Committee' }]}
            keyField="id"
            columns={[
              { key: 'project', header: 'Project' },
              { key: 'approval_number', header: 'Approval #', render: (e) => <span className="font-mono">{e.approval_number}</span> },
              { key: 'approved_date', header: 'Approved' },
              { key: 'expiry_date', header: 'Expires' },
              { key: 'committee', header: 'Committee' },
            ]}
          />
        </Card>
      )}

      {activeTab === 'publications' && (
        <Card title="Publication Repository">
          <Table
            data={PUBLICATIONS}
            keyField="id"
            columns={[
              { key: 'title', header: 'Title', render: (p) => <span className="font-medium">{p.title}</span> },
              { key: 'journal', header: 'Journal' },
              { key: 'date', header: 'Published' },
              { key: 'doi', header: 'DOI', render: (p) => <span className="font-mono text-sm text-primary-600">{p.doi}</span> },
            ]}
          />
        </Card>
      )}

      {activeTab === 'samples' && (
        <Card title="Research Sample Tracking">
          <Table
            data={[
              { id: '1', anonymized_id: 'RS-001', project: 'AMR ICU Study', study_arm: 'ICU', sample_barcode: 'BC0000000003' },
              { id: '2', anonymized_id: 'RS-002', project: 'AMR ICU Study', study_arm: 'Ward', sample_barcode: 'BC0000000001' },
            ]}
            keyField="id"
            columns={[
              { key: 'anonymized_id', header: 'Anonymized ID', render: (s) => <span className="font-mono">{s.anonymized_id}</span> },
              { key: 'project', header: 'Project' },
              { key: 'study_arm', header: 'Study Arm' },
              { key: 'sample_barcode', header: 'Sample', render: (s) => <span className="font-mono text-primary-600">{s.sample_barcode}</span> },
            ]}
          />
        </Card>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="New Research Project" size="lg">
        <div className="space-y-4">
          <div><label className="block text-sm font-medium mb-1">Title</label><input className="w-full px-3 py-2 border rounded-lg" /></div>
          <div><label className="block text-sm font-medium mb-1">Description</label><textarea className="w-full px-3 py-2 border rounded-lg" rows={3} /></div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div><label className="block text-sm font-medium mb-1">Start Date</label><input type="date" className="w-full px-3 py-2 border rounded-lg" /></div>
            <div><label className="block text-sm font-medium mb-1">Funding Source</label><input className="w-full px-3 py-2 border rounded-lg" /></div>
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-lg">Cancel</button>
          <button onClick={() => setShowModal(false)} className="px-4 py-2 bg-primary-600 text-white rounded-lg">Create Project</button>
        </div>
      </Modal>
    </div>
  );
}
