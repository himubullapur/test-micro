import { useState } from 'react';
import { Plus, AlertTriangle, Download } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { PageHeader } from '../components/ui/PageHeader';
import { Table } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { demoStock } from '../lib/demo-data';
import { useAuth } from '../contexts/AuthContext';
import type { StockItem } from '../types';
import { format, differenceInDays } from 'date-fns';
import * as XLSX from 'xlsx';

export function Inventory() {
  const { can } = useAuth();
  const [stock] = useState(demoStock);
  const [showModal, setShowModal] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('all');

  const categories = [...new Set(stock.map((s) => s.category))];
  const filtered = stock.filter((s) => categoryFilter === 'all' || s.category === categoryFilter);

  const isLowStock = (item: StockItem) => item.quantity <= item.reorder_level;
  const isNearExpiry = (item: StockItem) => item.expiry_date && differenceInDays(new Date(item.expiry_date), new Date()) <= 30;

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(stock.map((s) => ({
      Item: s.item_name, Category: s.category, Batch: s.batch_number,
      Quantity: s.quantity, Unit: s.unit, Expiry: s.expiry_date, Location: s.storage_location,
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Inventory');
    XLSX.writeFile(wb, `inventory_${format(new Date(), 'yyyy-MM-dd')}.xlsx`);
  };

  return (
    <div>
      <PageHeader
        title="Inventory Management"
        subtitle="Media, reagents, discs — batch & expiry tracking"
        action={
          <>
            <button onClick={exportExcel} className="btn-secondary w-full sm:w-auto">
              <Download className="h-5 w-5" /> Export
            </button>
            {can('inventory', 'create') && (
              <button onClick={() => setShowModal(true)} className="btn-primary w-full sm:w-auto">
                <Plus className="h-5 w-5" /> Add Item
              </button>
            )}
          </>
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <Card className="!p-4">
          <p className="text-sm text-gray-500">Total Items</p>
          <p className="text-2xl font-bold">{stock.length}</p>
        </Card>
        <Card className="!p-4">
          <p className="text-sm text-gray-500 flex items-center gap-1"><AlertTriangle className="w-4 h-4 text-orange-500" /> Low Stock</p>
          <p className="text-2xl font-bold text-orange-600">{stock.filter(isLowStock).length}</p>
        </Card>
        <Card className="!p-4">
          <p className="text-sm text-gray-500 flex items-center gap-1"><AlertTriangle className="w-4 h-4 text-red-500" /> Near Expiry</p>
          <p className="text-2xl font-bold text-red-600">{stock.filter(isNearExpiry).length}</p>
        </Card>
      </div>

      <div className="tab-scroll mb-4">
        <button onClick={() => setCategoryFilter('all')} className={`px-3 py-1.5 rounded-lg text-sm ${categoryFilter === 'all' ? 'bg-primary-600 text-white' : 'bg-white border'}`}>All</button>
        {categories.map((c) => (
          <button key={c} onClick={() => setCategoryFilter(c)} className={`px-3 py-1.5 rounded-lg text-sm ${categoryFilter === c ? 'bg-primary-600 text-white' : 'bg-white border'}`}>{c}</button>
        ))}
      </div>

      <Card>
        <Table
          data={filtered}
          keyField="id"
          columns={[
            { key: 'item_name', header: 'Item', render: (s) => <span className="font-medium">{s.item_name}</span> },
            { key: 'category', header: 'Category', render: (s) => <Badge variant="info">{s.category}</Badge> },
            { key: 'batch_number', header: 'Batch', render: (s) => <span className="font-mono text-sm">{s.batch_number}</span> },
            { key: 'quantity', header: 'Qty', render: (s) => (
              <span className={isLowStock(s) ? 'text-orange-600 font-bold' : ''}>{s.quantity} {s.unit}</span>
            )},
            { key: 'reorder_level', header: 'Reorder At', render: (s) => `${s.reorder_level} ${s.unit}` },
            { key: 'expiry_date', header: 'Expiry', render: (s) => s.expiry_date ? (
              <span className={isNearExpiry(s) ? 'text-red-600 font-medium' : ''}>{format(new Date(s.expiry_date), 'dd MMM yyyy')}</span>
            ) : '-' },
            { key: 'storage_location', header: 'Location' },
            { key: 'alerts', header: 'Alerts', render: (s) => (
              <div className="flex gap-1">
                {isLowStock(s) && <Badge variant="warning">Low</Badge>}
                {isNearExpiry(s) && <Badge variant="danger">Expiry</Badge>}
              </div>
            )},
          ]}
        />
      </Card>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Stock Item" size="lg">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="col-span-2"><label className="block text-sm font-medium mb-1">Item Name</label><input className="w-full px-3 py-2 border rounded-lg" /></div>
          <div><label className="block text-sm font-medium mb-1">Category</label>
            <select className="w-full px-3 py-2 border rounded-lg"><option>Media</option><option>Reagent</option><option>Antibiotic Disc</option></select>
          </div>
          <div><label className="block text-sm font-medium mb-1">Batch Number</label><input className="w-full px-3 py-2 border rounded-lg" /></div>
          <div><label className="block text-sm font-medium mb-1">Quantity</label><input type="number" className="w-full px-3 py-2 border rounded-lg" /></div>
          <div><label className="block text-sm font-medium mb-1">Expiry Date</label><input type="date" className="w-full px-3 py-2 border rounded-lg" /></div>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-lg">Cancel</button>
          <button onClick={() => setShowModal(false)} className="px-4 py-2 bg-primary-600 text-white rounded-lg">Add Item</button>
        </div>
      </Modal>
    </div>
  );
}
