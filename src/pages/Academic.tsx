import { useState } from 'react';
import { Plus, BookOpen, Users, Image } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { PageHeader } from '../components/ui/PageHeader';
import { Table } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { demoStudents } from '../lib/demo-data';
import { useAuth } from '../contexts/AuthContext';

const LOGBOOK_ENTRIES = [
  { id: '1', student: 'MBBS2024001', date: '2026-06-08', activity: 'Gram staining of S. aureus', specimen: 'smear', reviewed: true },
  { id: '2', student: 'MBBS2024002', date: '2026-06-08', activity: 'Culture inoculation on Blood Agar', specimen: 'blood', reviewed: false },
  { id: '3', student: 'MBBS2024001', date: '2026-06-07', activity: 'Kirby-Bauer disc diffusion setup', specimen: 'culture', reviewed: true },
];

const TEACHING_SPECIMENS = [
  { id: '1', title: 'Gram-positive cocci in clusters', organism: 'S. aureus', type: 'smear' },
  { id: '2', title: 'Blood agar with beta-hemolysis', organism: 'S. pyogenes', type: 'culture' },
  { id: '3', title: 'KOH mount - septate hyphae', organism: 'A. fumigatus', type: 'wet mount' },
];

const ATTENDANCE = [
  { id: '1', date: '2026-06-10', practical: 'Bacteriology Practical', batch: '2024', present: 28, total: 30 },
  { id: '2', date: '2026-06-03', practical: 'Mycology Practical', batch: '2024', present: 26, total: 30 },
  { id: '3', date: '2026-05-27', practical: 'Parasitology Practical', batch: '2023', present: 24, total: 25 },
];

export function Academic() {
  const { can } = useAuth();
  const [activeTab, setActiveTab] = useState<'logbook' | 'attendance' | 'specimens' | 'students'>('logbook');
  const [showModal, setShowModal] = useState(false);

  const tabs = [
    { key: 'logbook' as const, label: 'Student Logbook', icon: BookOpen },
    { key: 'attendance' as const, label: 'Attendance', icon: Users },
    { key: 'specimens' as const, label: 'Teaching Specimens', icon: Image },
    { key: 'students' as const, label: 'Batch Management', icon: Users },
  ];

  return (
    <div>
      <PageHeader
        title="Academic Module"
        subtitle="MBBS logbook, attendance, teaching specimens & case discussions"
        action={can('academic', 'create') && (
          <button onClick={() => setShowModal(true)} className="btn-primary w-full sm:w-auto">
            <Plus className="h-5 w-5" /> New Entry
          </button>
        )}
      />

      <div className="tab-scroll mb-6">
        {tabs.map((tab) => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium ${
              activeTab === tab.key ? 'bg-primary-600 text-white' : 'bg-white border text-gray-600'
            }`}>
            <tab.icon className="w-4 h-4" /> {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'logbook' && (
        <Card title="Student Logbook Entries">
          <Table
            data={LOGBOOK_ENTRIES}
            keyField="id"
            columns={[
              { key: 'date', header: 'Date' },
              { key: 'student', header: 'Roll No.', render: (e) => <span className="font-mono">{e.student}</span> },
              { key: 'activity', header: 'Activity' },
              { key: 'specimen', header: 'Specimen Type' },
              { key: 'reviewed', header: 'Reviewed', render: (e) => <Badge variant={e.reviewed ? 'success' : 'warning'}>{e.reviewed ? 'Reviewed' : 'Pending'}</Badge> },
            ]}
          />
        </Card>
      )}

      {activeTab === 'attendance' && (
        <Card title="Practical Attendance">
          <Table
            data={ATTENDANCE}
            keyField="id"
            columns={[
              { key: 'date', header: 'Date' },
              { key: 'practical', header: 'Practical Session' },
              { key: 'batch', header: 'Batch', render: (a) => `MBBS ${a.batch}` },
              { key: 'present', header: 'Attendance', render: (a) => (
                <span className={a.present / a.total < 0.8 ? 'text-red-600 font-medium' : ''}>{a.present}/{a.total}</span>
              )},
            ]}
          />
        </Card>
      )}

      {activeTab === 'specimens' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TEACHING_SPECIMENS.map((spec) => (
            <Card key={spec.id}>
              <div className="h-32 bg-gray-100 rounded-lg mb-3 flex items-center justify-center">
                <Image className="w-12 h-12 text-gray-300" />
              </div>
              <h4 className="font-medium mb-1">{spec.title}</h4>
              <p className="text-sm text-gray-500">{spec.organism} &middot; {spec.type}</p>
            </Card>
          ))}
        </div>
      )}

      {activeTab === 'students' && (
        <Card title="Student Batches">
          <Table
            data={demoStudents}
            keyField="id"
            columns={[
              { key: 'roll_number', header: 'Roll Number', render: (s) => <span className="font-mono">{s.roll_number}</span> },
              { key: 'batch_year', header: 'Batch', render: (s) => `MBBS ${s.batch_year}` },
              { key: 'semester', header: 'Semester', render: (s) => `Sem ${s.semester}` },
              { key: 'program', header: 'Program' },
            ]}
          />
        </Card>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="New Logbook Entry">
        <div className="space-y-4">
          <div><label className="block text-sm font-medium mb-1">Activity</label><input className="w-full px-3 py-2 border rounded-lg" placeholder="Describe the practical activity" /></div>
          <div><label className="block text-sm font-medium mb-1">Observations</label><textarea className="w-full px-3 py-2 border rounded-lg" rows={3} /></div>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-lg">Cancel</button>
          <button onClick={() => setShowModal(false)} className="px-4 py-2 bg-primary-600 text-white rounded-lg">Submit Entry</button>
        </div>
      </Modal>
    </div>
  );
}
