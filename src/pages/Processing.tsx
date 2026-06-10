import { useState } from 'react';
import { Microscope, Plus } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { PageHeader } from '../components/ui/PageHeader';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { demoCultures, demoSamples, demoOrganisms, demoAntibiotics } from '../lib/demo-data';
import { interpretAst, getInterpretationColor } from '../lib/ast';
import { classifyMdr, getMdrColor, getMdrDescription } from '../lib/mdr';
import { useAuth } from '../contexts/AuthContext';
import type { CultureResult, CultureType } from '../types';

export function Processing() {
  const { can } = useAuth();
  const [cultures] = useState(demoCultures);
  const [selectedCulture, setSelectedCulture] = useState<CultureResult | null>(null);
  const [activeTab, setActiveTab] = useState<CultureType>('bacteriology');
  const [showModal, setShowModal] = useState(false);

  const tabs: { key: CultureType; label: string }[] = [
    { key: 'bacteriology', label: 'Bacteriology' },
    { key: 'mycology', label: 'Mycology' },
    { key: 'parasitology', label: 'Parasitology' },
    { key: 'virology', label: 'Virology' },
  ];

  const filtered = cultures.filter((c) => c.culture_type === activeTab || activeTab === 'bacteriology');

  const getMdrForCulture = (culture: CultureResult) => {
    if (!culture.sensitivity_results) return 'None';
    const entries = culture.sensitivity_results
      .filter((s) => s.interpretation && s.antibiotic)
      .map((s) => ({ antibioticName: s.antibiotic!.name, interpretation: s.interpretation! }));
    return classifyMdr(entries);
  };

  return (
    <div>
      <PageHeader
        title="Microbiology Processing"
        subtitle="Culture, identification, AST & specialized testing"
        action={can('processing', 'create') && (
          <button onClick={() => setShowModal(true)} className="btn-primary w-full sm:w-auto">
            <Plus className="h-5 w-5" /> New Culture
          </button>
        )}
      />

      <div className="tab-scroll mb-6">
        {tabs.map((tab) => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab.key ? 'bg-primary-600 text-white' : 'bg-white border text-gray-600 hover:bg-gray-50'
            }`}>{tab.label}</button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filtered.map((culture) => {
          const sample = demoSamples.find((s) => s.id === culture.sample_id);
          const mdr = getMdrForCulture(culture);
          return (
            <Card key={culture.id} className="cursor-pointer hover:shadow-md transition-shadow" title={sample?.barcode || culture.sample_id}>
              <div onClick={() => setSelectedCulture(culture)}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Microscope className="w-5 h-5 text-primary-600" />
                    <span className="font-medium">{culture.organism_identified || 'No growth'}</span>
                  </div>
                  <Badge variant={culture.growth_observed ? 'success' : 'default'}>
                    {culture.growth_observed ? 'Growth' : 'No Growth'}
                  </Badge>
                </div>
                <p className="text-sm text-gray-500 mb-2">{sample?.patient?.name} &middot; {culture.media_used}</p>
                {culture.colony_count && <p className="text-sm">Colony count: {culture.colony_count}</p>}
                {mdr !== 'None' && (
                  <span className={`inline-block mt-2 px-2 py-0.5 rounded-full text-xs font-medium ${getMdrColor(mdr)}`}>{mdr}</span>
                )}
              </div>
            </Card>
          );
        })}
        {filtered.length === 0 && (
          <div className="col-span-2 text-center py-12 text-gray-500">No cultures in this category</div>
        )}
      </div>

      <Modal isOpen={!!selectedCulture} onClose={() => setSelectedCulture(null)} title="Culture & Sensitivity Details" size="xl">
        {selectedCulture && (
          <div>
            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div><p className="text-sm text-gray-500">Organism</p><p className="font-medium">{selectedCulture.organism_identified}</p></div>
              <div><p className="text-sm text-gray-500">Gram Stain</p><p className="font-medium">{selectedCulture.organism?.gram_stain || '-'}</p></div>
              <div><p className="text-sm text-gray-500">Colony Count</p><p className="font-medium">{selectedCulture.colony_count || '-'}</p></div>
            </div>

            {selectedCulture.sensitivity_results && selectedCulture.sensitivity_results.length > 0 && (
              <>
                <div className="mb-4 flex items-center gap-3">
                  <h4 className="font-semibold">Antibiogram (Kirby-Bauer)</h4>
                  {(() => {
                    const mdr = getMdrForCulture(selectedCulture);
                    return mdr !== 'None' ? (
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getMdrColor(mdr)}`}>
                        {mdr} - {getMdrDescription(mdr)}
                      </span>
                    ) : null;
                  })()}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="px-4 py-2 text-left">Antibiotic</th>
                        <th className="px-4 py-2 text-left">Class</th>
                        <th className="px-4 py-2 text-center">Zone (mm)</th>
                        <th className="px-4 py-2 text-center">Interpretation</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedCulture.sensitivity_results.map((s, i) => {
                        const computed = s.antibiotic ? interpretAst({
                          method: 'kirby_bauer', zoneDiameterMm: s.zone_diameter_mm, antibiotic: s.antibiotic,
                        }) : s.interpretation;
                        return (
                          <tr key={i} className="border-t">
                            <td className="px-4 py-2 font-medium">{s.antibiotic?.name}</td>
                            <td className="px-4 py-2 text-gray-500">{s.antibiotic?.class}</td>
                            <td className="px-4 py-2 text-center font-mono">{s.zone_diameter_mm}</td>
                            <td className="px-4 py-2 text-center">
                              {computed && (
                                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${getInterpretationColor(computed)}`}>{computed}</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}
      </Modal>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="New Culture Entry" size="lg">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="col-span-2">
            <label className="block text-sm font-medium mb-1">Sample</label>
            <select className="w-full px-3 py-2 border rounded-lg">
              {demoSamples.filter((s) => ['received', 'in_process'].includes(s.status)).map((s) =>
                <option key={s.id} value={s.id}>{s.barcode} - {s.patient?.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Culture Type</label>
            <select className="w-full px-3 py-2 border rounded-lg">
              {tabs.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Media Used</label>
            <input className="w-full px-3 py-2 border rounded-lg" placeholder="Blood Agar, MacConkey" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Organism</label>
            <select className="w-full px-3 py-2 border rounded-lg">
              {demoOrganisms.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Colony Count</label>
            <input className="w-full px-3 py-2 border rounded-lg" placeholder="10^5 CFU/mL" />
          </div>
        </div>
        <p className="text-sm text-gray-500 mt-4">AST panel will include {demoAntibiotics.length} antibiotics with CLSI breakpoint interpretation.</p>
        <div className="flex justify-end gap-3 mt-6">
          <button onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-lg">Cancel</button>
          <button onClick={() => setShowModal(false)} className="px-4 py-2 bg-primary-600 text-white rounded-lg">Save Culture</button>
        </div>
      </Modal>
    </div>
  );
}
