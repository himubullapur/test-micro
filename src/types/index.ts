export type UserRole =
  | 'admin'
  | 'lab_technician'
  | 'microbiologist'
  | 'pathologist'
  | 'receptionist'
  | 'student'
  | 'researcher'
  | 'inventory_manager'
  | 'quality_officer';

export type SampleType =
  | 'blood'
  | 'urine'
  | 'sputum'
  | 'stool'
  | 'swab'
  | 'csf'
  | 'pus'
  | 'tissue'
  | 'body_fluid'
  | 'other';

export type SampleStatus =
  | 'requested'
  | 'collected'
  | 'received'
  | 'in_process'
  | 'reported'
  | 'archived'
  | 'rejected';

export type SensitivityInterpretation = 'S' | 'I' | 'R';
export type AstMethod = 'kirby_bauer' | 'mic' | 'e_test';
export type CultureType = 'bacteriology' | 'mycology' | 'parasitology' | 'virology';
export type ReportStatus = 'provisional' | 'final' | 'amended' | 'cancelled';
export type PatientType = 'OPD' | 'IPD' | 'EMERGENCY' | 'RESEARCH';
export type GenderType = 'male' | 'female' | 'other';

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  employee_id?: string;
  department?: string;
  is_active: boolean;
}

export interface Patient {
  id: string;
  uhid: string;
  external_uhid?: string;
  name: string;
  age?: number;
  age_unit?: string;
  gender?: GenderType;
  patient_type: PatientType;
  ward?: string;
  bed_number?: string;
  contact_phone?: string;
  referring_doctor?: string;
  department?: string;
  diagnosis?: string;
  created_at: string;
}

export interface Sample {
  id: string;
  barcode: string;
  patient_id: string;
  sample_type: SampleType;
  status: SampleStatus;
  collection_site?: string;
  requisition_department?: string;
  tests_requested?: string[];
  priority?: string;
  rejection_reason?: string;
  collected_at?: string;
  received_at?: string;
  notes?: string;
  created_at: string;
  patient?: Patient;
}

export interface Organism {
  id: string;
  name: string;
  scientific_name?: string;
  gram_stain?: string;
  category?: string;
}

export interface Antibiotic {
  id: string;
  name: string;
  class?: string;
  disk_content_ug?: number;
  mic_breakpoint_s?: number;
  mic_breakpoint_r?: number;
  zone_breakpoint_s?: number;
  zone_breakpoint_r?: number;
  organism_group?: string;
}

export interface SensitivityResult {
  id?: string;
  culture_id: string;
  antibiotic_id: string;
  antibiotic?: Antibiotic;
  method: AstMethod;
  zone_diameter_mm?: number;
  mic_value?: number;
  mic_unit?: string;
  interpretation?: SensitivityInterpretation;
}

export interface CultureResult {
  id: string;
  sample_id: string;
  culture_type: CultureType;
  media_used?: string;
  growth_observed: boolean;
  colony_count?: string;
  organism_id?: string;
  organism_identified?: string;
  organism?: Organism;
  biochemical_tests?: Record<string, string>;
  notes?: string;
  processed_at: string;
  sensitivity_results?: SensitivityResult[];
}

export interface Report {
  id: string;
  sample_id: string;
  report_number: string;
  status: ReportStatus;
  culture_summary?: string;
  interpretation?: string;
  antibiogram?: Record<string, string>;
  mdr_classification?: string;
  is_critical: boolean;
  signed_at?: string;
  created_at: string;
  sample?: Sample;
}

export interface StockItem {
  id: string;
  item_name: string;
  category: string;
  batch_number?: string;
  quantity: number;
  unit: string;
  reorder_level: number;
  expiry_date?: string;
  storage_location?: string;
}

export interface Equipment {
  id: string;
  name: string;
  equipment_type?: string;
  serial_number?: string;
  location?: string;
  status: string;
  next_calibration?: string;
  next_maintenance?: string;
  amc_expiry?: string;
}

export interface QcRecord {
  id: string;
  qc_type: 'internal' | 'external_eqas';
  test_name: string;
  analyte?: string;
  target_value?: number;
  observed_value: number;
  sd?: number;
  z_score?: number;
  westgard_violations?: string[];
  result_status: 'pass' | 'fail' | 'warning';
  run_date: string;
}

export interface ResearchProject {
  id: string;
  title: string;
  description?: string;
  status: string;
  start_date?: string;
  end_date?: string;
  funding_source?: string;
}

export interface Student {
  id: string;
  roll_number: string;
  batch_year: number;
  semester?: number;
  program: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export type ModuleName =
  | 'dashboard'
  | 'patients'
  | 'samples'
  | 'processing'
  | 'reports'
  | 'quality'
  | 'inventory'
  | 'equipment'
  | 'academic'
  | 'research';

export type ActionName = 'create' | 'read' | 'update' | 'delete' | 'sign' | '*';
