import type {
  Patient, Sample, CultureResult, Report, StockItem, Equipment,
  QcRecord, ResearchProject, Student, Organism, Antibiotic,
} from '../types';

export const demoPatients: Patient[] = [
  { id: 'p1', uhid: 'UHID20260001', name: 'Ramesh Singh', age: 45, gender: 'male', patient_type: 'IPD', ward: 'Medicine Ward A', referring_doctor: 'Dr. Verma', department: 'Medicine', created_at: '2026-06-01T08:00:00Z' },
  { id: 'p2', uhid: 'UHID20260002', name: 'Lakshmi Devi', age: 32, gender: 'female', patient_type: 'OPD', referring_doctor: 'Dr. Reddy', department: 'Gynecology', created_at: '2026-06-02T09:30:00Z' },
  { id: 'p3', uhid: 'UHID20260003', name: 'Suresh Kumar', age: 67, gender: 'male', patient_type: 'IPD', ward: 'ICU', referring_doctor: 'Dr. Nair', department: 'Critical Care', created_at: '2026-06-03T10:15:00Z' },
  { id: 'p4', uhid: 'UHID20260004', name: 'Anita Joshi', age: 28, gender: 'female', patient_type: 'OPD', referring_doctor: 'Dr. Patel', department: 'General Surgery', created_at: '2026-06-04T11:00:00Z' },
  { id: 'p5', uhid: 'UHID20260005', name: 'Vikram Shah', age: 55, gender: 'male', patient_type: 'EMERGENCY', ward: 'ER', referring_doctor: 'Dr. Khan', department: 'Emergency', created_at: '2026-06-05T14:20:00Z' },
];

export const demoSamples: Sample[] = [
  { id: 's1', barcode: 'BC0000000001', patient_id: 'p1', sample_type: 'blood', status: 'in_process', tests_requested: ['Culture & Sensitivity', 'Gram Stain'], collection_site: 'Peripheral vein', requisition_department: 'Microbiology', collected_at: '2026-06-08T07:00:00Z', created_at: '2026-06-08T06:30:00Z', patient: demoPatients[0] },
  { id: 's2', barcode: 'BC0000000002', patient_id: 'p2', sample_type: 'urine', status: 'reported', tests_requested: ['Urine Culture'], collection_site: 'Mid-stream', requisition_department: 'Microbiology', collected_at: '2026-06-08T08:00:00Z', created_at: '2026-06-08T07:45:00Z', patient: demoPatients[1] },
  { id: 's3', barcode: 'BC0000000003', patient_id: 'p3', sample_type: 'sputum', status: 'received', tests_requested: ['AFB Smear', 'Culture'], collection_site: 'Expectorated', requisition_department: 'Microbiology', collected_at: '2026-06-09T06:00:00Z', created_at: '2026-06-09T05:30:00Z', patient: demoPatients[2] },
  { id: 's4', barcode: 'BC0000000004', patient_id: 'p4', sample_type: 'swab', status: 'collected', tests_requested: ['Wound Culture'], collection_site: 'Surgical site', requisition_department: 'Microbiology', collected_at: '2026-06-09T09:00:00Z', created_at: '2026-06-09T08:30:00Z', patient: demoPatients[3] },
  { id: 's5', barcode: 'BC0000000005', patient_id: 'p5', sample_type: 'blood', status: 'requested', tests_requested: ['Blood Culture', 'Sensitivity'], requisition_department: 'Microbiology', created_at: '2026-06-10T10:00:00Z', patient: demoPatients[4] },
  { id: 's6', barcode: 'BC0000000006', patient_id: 'p1', sample_type: 'stool', status: 'reported', tests_requested: ['Stool Culture', 'Parasitology'], collection_site: 'Fresh sample', requisition_department: 'Microbiology', collected_at: '2026-06-07T07:00:00Z', created_at: '2026-06-07T06:30:00Z', patient: demoPatients[0] },
  { id: 's7', barcode: 'BC0000000007', patient_id: 'p3', sample_type: 'csf', status: 'in_process', tests_requested: ['CSF Culture', 'Gram Stain'], collection_site: 'Lumbar puncture', requisition_department: 'Microbiology', collected_at: '2026-06-10T08:00:00Z', created_at: '2026-06-10T07:30:00Z', patient: demoPatients[2] },
];

export const demoOrganisms: Organism[] = [
  { id: 'o1', name: 'E. coli', scientific_name: 'Escherichia coli', gram_stain: 'Gram-negative bacilli', category: 'Enterobacteriaceae' },
  { id: 'o2', name: 'K. pneumoniae', scientific_name: 'Klebsiella pneumoniae', gram_stain: 'Gram-negative bacilli', category: 'Enterobacteriaceae' },
  { id: 'o3', name: 'S. aureus', scientific_name: 'Staphylococcus aureus', gram_stain: 'Gram-positive cocci', category: 'Staphylococcus' },
  { id: 'o4', name: 'P. aeruginosa', scientific_name: 'Pseudomonas aeruginosa', gram_stain: 'Gram-negative bacilli', category: 'Non-fermenter' },
  { id: 'o5', name: 'C. albicans', scientific_name: 'Candida albicans', category: 'Fungus' },
];

export const demoAntibiotics: Antibiotic[] = [
  { id: 'a1', name: 'Ampicillin', class: 'Penicillin', disk_content_ug: 10, mic_breakpoint_s: 8, mic_breakpoint_r: 16, zone_breakpoint_s: 17, zone_breakpoint_r: 13 },
  { id: 'a2', name: 'Ceftriaxone', class: 'Cephalosporin', disk_content_ug: 30, mic_breakpoint_s: 1, mic_breakpoint_r: 4, zone_breakpoint_s: 23, zone_breakpoint_r: 14 },
  { id: 'a3', name: 'Ciprofloxacin', class: 'Fluoroquinolone', disk_content_ug: 5, mic_breakpoint_s: 0.25, mic_breakpoint_r: 1, zone_breakpoint_s: 22, zone_breakpoint_r: 15 },
  { id: 'a4', name: 'Gentamicin', class: 'Aminoglycoside', disk_content_ug: 10, mic_breakpoint_s: 4, mic_breakpoint_r: 16, zone_breakpoint_s: 15, zone_breakpoint_r: 12 },
  { id: 'a5', name: 'Imipenem', class: 'Carbapenem', disk_content_ug: 10, mic_breakpoint_s: 1, mic_breakpoint_r: 4, zone_breakpoint_s: 22, zone_breakpoint_r: 16 },
  { id: 'a6', name: 'Meropenem', class: 'Carbapenem', disk_content_ug: 10, mic_breakpoint_s: 1, mic_breakpoint_r: 4, zone_breakpoint_s: 23, zone_breakpoint_r: 19 },
  { id: 'a7', name: 'Amikacin', class: 'Aminoglycoside', disk_content_ug: 30, mic_breakpoint_s: 16, mic_breakpoint_r: 64, zone_breakpoint_s: 17, zone_breakpoint_r: 14 },
  { id: 'a8', name: 'Trimethoprim-Sulfamethoxazole', class: 'Folate inhibitor', disk_content_ug: 1.25, mic_breakpoint_s: 2, mic_breakpoint_r: 4, zone_breakpoint_s: 16, zone_breakpoint_r: 10 },
];

export const demoCultures: CultureResult[] = [
  {
    id: 'c1', sample_id: 's1', culture_type: 'bacteriology', media_used: 'Blood Agar, MacConkey',
    growth_observed: true, colony_count: '10^5 CFU/mL', organism_id: 'o1', organism_identified: 'E. coli',
    organism: demoOrganisms[0], processed_at: '2026-06-09T14:00:00Z',
    sensitivity_results: [
      { culture_id: 'c1', antibiotic_id: 'a1', antibiotic: demoAntibiotics[0], method: 'kirby_bauer', zone_diameter_mm: 10, interpretation: 'R' },
      { culture_id: 'c1', antibiotic_id: 'a2', antibiotic: demoAntibiotics[1], method: 'kirby_bauer', zone_diameter_mm: 25, interpretation: 'S' },
      { culture_id: 'c1', antibiotic_id: 'a3', antibiotic: demoAntibiotics[2], method: 'kirby_bauer', zone_diameter_mm: 12, interpretation: 'R' },
      { culture_id: 'c1', antibiotic_id: 'a4', antibiotic: demoAntibiotics[3], method: 'kirby_bauer', zone_diameter_mm: 18, interpretation: 'S' },
      { culture_id: 'c1', antibiotic_id: 'a5', antibiotic: demoAntibiotics[4], method: 'kirby_bauer', zone_diameter_mm: 24, interpretation: 'S' },
      { culture_id: 'c1', antibiotic_id: 'a7', antibiotic: demoAntibiotics[6], method: 'kirby_bauer', zone_diameter_mm: 20, interpretation: 'S' },
      { culture_id: 'c1', antibiotic_id: 'a8', antibiotic: demoAntibiotics[7], method: 'kirby_bauer', zone_diameter_mm: 8, interpretation: 'R' },
    ],
  },
  {
    id: 'c2', sample_id: 's2', culture_type: 'bacteriology', media_used: 'CLED Agar',
    growth_observed: true, colony_count: '10^4 CFU/mL', organism_id: 'o2', organism_identified: 'K. pneumoniae',
    organism: demoOrganisms[1], processed_at: '2026-06-08T16:00:00Z',
    sensitivity_results: [
      { culture_id: 'c2', antibiotic_id: 'a2', antibiotic: demoAntibiotics[1], method: 'kirby_bauer', zone_diameter_mm: 10, interpretation: 'R' },
      { culture_id: 'c2', antibiotic_id: 'a5', antibiotic: demoAntibiotics[4], method: 'kirby_bauer', zone_diameter_mm: 10, interpretation: 'R' },
      { culture_id: 'c2', antibiotic_id: 'a6', antibiotic: demoAntibiotics[5], method: 'kirby_bauer', zone_diameter_mm: 8, interpretation: 'R' },
      { culture_id: 'c2', antibiotic_id: 'a3', antibiotic: demoAntibiotics[2], method: 'kirby_bauer', zone_diameter_mm: 10, interpretation: 'R' },
      { culture_id: 'c2', antibiotic_id: 'a7', antibiotic: demoAntibiotics[6], method: 'kirby_bauer', zone_diameter_mm: 10, interpretation: 'R' },
      { culture_id: 'c2', antibiotic_id: 'a8', antibiotic: demoAntibiotics[7], method: 'kirby_bauer', zone_diameter_mm: 8, interpretation: 'R' },
    ],
  },
];

export const demoReports: Report[] = [
  { id: 'r1', sample_id: 's2', report_number: 'RPT2026000001', status: 'final', culture_summary: 'K. pneumoniae isolated', interpretation: 'MDR Klebsiella pneumoniae. Consider colistin or tigecycline.', mdr_classification: 'MDR', is_critical: true, signed_at: '2026-06-09T10:00:00Z', created_at: '2026-06-09T08:00:00Z', sample: demoSamples[1] },
  { id: 'r2', sample_id: 's6', report_number: 'RPT2026000002', status: 'final', culture_summary: 'No pathogenic bacteria isolated', interpretation: 'Normal stool flora. No parasites seen.', is_critical: false, signed_at: '2026-06-08T12:00:00Z', created_at: '2026-06-08T10:00:00Z', sample: demoSamples[5] },
  { id: 'r3', sample_id: 's1', report_number: 'RPT2026000003', status: 'provisional', culture_summary: 'E. coli isolated - sensitivity pending review', interpretation: 'Provisional report. Awaiting pathologist sign-off.', is_critical: false, created_at: '2026-06-10T09:00:00Z', sample: demoSamples[0] },
];

export const demoStock: StockItem[] = [
  { id: 'st1', item_name: 'Blood Agar', category: 'Media', batch_number: 'BA2026A', quantity: 50, unit: 'plates', reorder_level: 20, expiry_date: '2026-12-31', storage_location: 'Cold Room A' },
  { id: 'st2', item_name: 'MacConkey Agar', category: 'Media', batch_number: 'MA2026A', quantity: 8, unit: 'plates', reorder_level: 15, expiry_date: '2026-11-30', storage_location: 'Cold Room A' },
  { id: 'st3', item_name: 'Mueller Hinton Agar', category: 'Media', batch_number: 'MH2026A', quantity: 60, unit: 'plates', reorder_level: 25, expiry_date: '2027-01-15', storage_location: 'Cold Room A' },
  { id: 'st4', item_name: 'Amikacin 30mcg discs', category: 'Antibiotic Disc', batch_number: 'AK2026A', quantity: 100, unit: 'cartridges', reorder_level: 20, expiry_date: '2026-09-30', storage_location: 'Disc Refrigerator' },
  { id: 'st5', item_name: 'PCR Master Mix', category: 'Reagent', batch_number: 'PCR2026A', quantity: 1, unit: 'kits', reorder_level: 1, expiry_date: '2026-05-31', storage_location: 'Freezer -20C' },
  { id: 'st6', item_name: 'Gram Stain Kit', category: 'Reagent', batch_number: 'GS2026A', quantity: 5, unit: 'kits', reorder_level: 2, expiry_date: '2027-06-30', storage_location: 'Reagent Shelf' },
];

export const demoEquipment: Equipment[] = [
  { id: 'e1', name: 'Incubator 37C #1', equipment_type: 'Incubator', serial_number: 'INC-2024-001', location: 'Culture Room', status: 'operational', next_calibration: '2026-07-01', next_maintenance: '2026-08-01', amc_expiry: '2027-01-01' },
  { id: 'e2', name: 'Biosafety Cabinet Class II', equipment_type: 'Biosafety Cabinet', serial_number: 'BSC-2023-002', location: 'Processing Lab', status: 'operational', next_calibration: '2026-06-15', next_maintenance: '2026-09-01', amc_expiry: '2026-12-31' },
  { id: 'e3', name: 'Real-Time PCR System', equipment_type: 'PCR Machine', serial_number: 'PCR-2024-004', location: 'Molecular Lab', status: 'calibration_due', next_calibration: '2026-04-01', next_maintenance: '2026-10-01', amc_expiry: '2027-06-01' },
  { id: 'e4', name: 'Autoclave 50L', equipment_type: 'Autoclave', serial_number: 'AC-2022-003', location: 'Sterilization Room', status: 'operational', next_calibration: '2026-05-01', next_maintenance: '2026-06-01', amc_expiry: '2027-03-01' },
];

export const demoQcRecords: QcRecord[] = [
  { id: 'q1', qc_type: 'internal', test_name: 'E. coli ATCC 25922 - Ceftriaxone', analyte: 'Zone diameter', target_value: 25, observed_value: 24, sd: 1.5, z_score: -0.67, westgard_violations: [], result_status: 'pass', run_date: '2026-06-10' },
  { id: 'q2', qc_type: 'internal', test_name: 'E. coli ATCC 25922 - Ciprofloxacin', analyte: 'Zone diameter', target_value: 26, observed_value: 20, sd: 1.2, z_score: -5.0, westgard_violations: ['1-3s', '2-2s'], result_status: 'fail', run_date: '2026-06-09' },
  { id: 'q3', qc_type: 'external_eqas', test_name: 'EQAS Bacteriology Round 12', analyte: 'Organism ID', target_value: 100, observed_value: 95, sd: 5, z_score: -1.0, westgard_violations: [], result_status: 'pass', run_date: '2026-06-01' },
  { id: 'q4', qc_type: 'internal', test_name: 'S. aureus ATCC 25923 - Gentamicin', analyte: 'Zone diameter', target_value: 22, observed_value: 20, sd: 1.0, z_score: -2.0, westgard_violations: ['1-2s'], result_status: 'warning', run_date: '2026-06-08' },
];

export const demoResearch: ResearchProject[] = [
  { id: 'rp1', title: 'Antimicrobial Resistance Patterns in ICU Isolates', description: 'Prospective study of MDR organisms in critical care settings', status: 'active', start_date: '2025-06-01', funding_source: 'ICMR Grant' },
  { id: 'rp2', title: 'Fungal Infections in Immunocompromised Patients', description: 'Retrospective analysis of candidemia cases', status: 'ethics_pending', start_date: '2026-01-01', funding_source: 'Institutional' },
];

export const demoStudents: Student[] = [
  { id: 'stu1', roll_number: 'MBBS2024001', batch_year: 2024, semester: 4, program: 'MBBS' },
  { id: 'stu2', roll_number: 'MBBS2024002', batch_year: 2024, semester: 4, program: 'MBBS' },
  { id: 'stu3', roll_number: 'MBBS2023001', batch_year: 2023, semester: 6, program: 'MBBS' },
];

export function getDashboardStats() {
  const today = new Date().toISOString().split('T')[0];
  return {
    todaySamples: demoSamples.filter((s) => s.created_at.startsWith(today)).length || 3,
    pendingReports: demoReports.filter((r) => r.status === 'provisional').length,
    positiveCultures: demoCultures.filter((c) => c.growth_observed).length,
    mdrIsolates: demoReports.filter((r) => r.mdr_classification && r.mdr_classification !== 'None').length,
    lowStock: demoStock.filter((s) => s.quantity <= s.reorder_level).length,
    nearExpiry: demoStock.filter((s) => s.expiry_date && new Date(s.expiry_date) < new Date(Date.now() + 30 * 86400000)).length,
    equipmentAlerts: demoEquipment.filter((e) => e.status === 'calibration_due' || e.status === 'maintenance').length,
    qcFailures: demoQcRecords.filter((q) => q.result_status === 'fail').length,
  };
}
