import { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { PageHeader } from '../components/ui/PageHeader';
import { Table } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { demoPatients } from '../lib/demo-data';
import { generateUhid } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { Patient, PatientType, GenderType } from '../types';
import { format } from 'date-fns';

export function Patients() {
  const { can } = useAuth();
  const [patients, setPatients] = useState(demoPatients);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    name: '', age: '', gender: 'male' as GenderType, patient_type: 'OPD' as PatientType,
    ward: '', referring_doctor: '', department: '', external_uhid: '', contact_phone: '',
  });

  const filtered = patients.filter(
    (p) => p.name.toLowerCase().includes(search.toLowerCase()) || p.uhid.toLowerCase().includes(search.toLowerCase())
  );

  const handleRegister = () => {
    const newPatient: Patient = {
      id: `p${Date.now()}`,
      uhid: form.external_uhid || generateUhid(),
      external_uhid: form.external_uhid || undefined,
      name: form.name,
      age: parseInt(form.age) || undefined,
      gender: form.gender,
      patient_type: form.patient_type,
      ward: form.ward || undefined,
      referring_doctor: form.referring_doctor || undefined,
      department: form.department || undefined,
      contact_phone: form.contact_phone || undefined,
      created_at: new Date().toISOString(),
    };
    setPatients([newPatient, ...patients]);
    setShowModal(false);
    setForm({ name: '', age: '', gender: 'male', patient_type: 'OPD', ward: '', referring_doctor: '', department: '', external_uhid: '', contact_phone: '' });
  };

  const typeVariant: Record<string, 'info' | 'warning' | 'danger' | 'default'> = {
    OPD: 'info', IPD: 'warning', EMERGENCY: 'danger', RESEARCH: 'default',
  };

  return (
    <div>
      <PageHeader
        title="Patient Registration"
        subtitle="OPD/IPD registration with UHID management"
        action={can('patients', 'create') && (
          <button onClick={() => setShowModal(true)} className="btn-primary w-full sm:w-auto">
            <Plus className="h-5 w-5" /> Register Patient
          </button>
        )}
      />

      <Card>
        <div className="mb-4 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search by UHID or name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
          />
        </div>
        <Table
          data={filtered}
          keyField="id"
          columns={[
            { key: 'uhid', header: 'UHID', render: (p) => <span className="font-mono text-sm">{p.uhid}</span> },
            { key: 'name', header: 'Name', render: (p) => <span className="font-medium">{p.name}</span> },
            { key: 'age', header: 'Age/Gender', render: (p) => `${p.age || '-'} / ${p.gender || '-'}` },
            { key: 'patient_type', header: 'Type', render: (p) => <Badge variant={typeVariant[p.patient_type]}>{p.patient_type}</Badge> },
            { key: 'ward', header: 'Ward', render: (p) => p.ward || '-', hideOnMobile: true },
            { key: 'referring_doctor', header: 'Referring Doctor', render: (p) => p.referring_doctor || '-', hideOnMobile: true },
            { key: 'department', header: 'Department', render: (p) => p.department || '-', hideOnMobile: true },
            { key: 'created_at', header: 'Registered', render: (p) => format(new Date(p.created_at), 'dd MMM yyyy') },
          ]}
        />
      </Card>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Register New Patient" size="lg">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="col-span-2">
            <label className="block text-sm font-medium mb-1">Patient Name *</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border rounded-lg" required />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Age</label>
            <input type="number" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Gender</label>
            <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value as GenderType })} className="w-full px-3 py-2 border rounded-lg">
              <option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Patient Type</label>
            <select value={form.patient_type} onChange={(e) => setForm({ ...form, patient_type: e.target.value as PatientType })} className="w-full px-3 py-2 border rounded-lg">
              <option value="OPD">OPD</option><option value="IPD">IPD</option><option value="EMERGENCY">Emergency</option><option value="RESEARCH">Research</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">External UHID (optional)</label>
            <input value={form.external_uhid} onChange={(e) => setForm({ ...form, external_uhid: e.target.value })} className="w-full px-3 py-2 border rounded-lg" placeholder="Auto-generated if blank" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Ward</label>
            <input value={form.ward} onChange={(e) => setForm({ ...form, ward: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Referring Doctor</label>
            <input value={form.referring_doctor} onChange={(e) => setForm({ ...form, referring_doctor: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Department</label>
            <input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Contact Phone</label>
            <input value={form.contact_phone} onChange={(e) => setForm({ ...form, contact_phone: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
          <button onClick={handleRegister} disabled={!form.name} className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50">Register</button>
        </div>
      </Modal>
    </div>
  );
}
