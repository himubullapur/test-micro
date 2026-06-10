-- Microbiology LIMS - Initial Schema
-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- ENUMS
-- ============================================================
CREATE TYPE user_role AS ENUM (
  'admin', 'lab_technician', 'microbiologist', 'pathologist',
  'receptionist', 'student', 'researcher', 'inventory_manager', 'quality_officer'
);

CREATE TYPE patient_type AS ENUM ('OPD', 'IPD', 'EMERGENCY', 'RESEARCH');
CREATE TYPE gender_type AS ENUM ('male', 'female', 'other');

CREATE TYPE sample_type AS ENUM (
  'blood', 'urine', 'sputum', 'stool', 'swab', 'csf',
  'pus', 'tissue', 'body_fluid', 'other'
);

CREATE TYPE sample_status AS ENUM (
  'requested', 'collected', 'received', 'in_process',
  'reported', 'archived', 'rejected'
);

CREATE TYPE culture_type AS ENUM ('bacteriology', 'mycology', 'parasitology', 'virology');
CREATE TYPE sensitivity_interpretation AS ENUM ('S', 'I', 'R');
CREATE TYPE ast_method AS ENUM ('kirby_bauer', 'mic', 'e_test');
CREATE TYPE report_status AS ENUM ('provisional', 'final', 'amended', 'cancelled');
CREATE TYPE qc_type AS ENUM ('internal', 'external_eqas');
CREATE TYPE qc_result_status AS ENUM ('pass', 'fail', 'warning');
CREATE TYPE stock_transaction_type AS ENUM ('in', 'out', 'adjustment', 'expired', 'damaged');
CREATE TYPE equipment_status AS ENUM ('operational', 'maintenance', 'calibration_due', 'out_of_service');
CREATE TYPE capa_status AS ENUM ('open', 'in_progress', 'closed', 'verified');
CREATE TYPE research_status AS ENUM ('proposed', 'ethics_pending', 'active', 'completed', 'published');

-- ============================================================
-- USERS & RBAC
-- ============================================================
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT,
  full_name TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'lab_technician',
  employee_id TEXT UNIQUE,
  department TEXT,
  is_active BOOLEAN DEFAULT true,
  last_login TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE role_permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role user_role NOT NULL,
  module TEXT NOT NULL,
  action TEXT NOT NULL,
  allowed BOOLEAN DEFAULT true,
  UNIQUE(role, module, action)
);

-- ============================================================
-- PATIENT MASTER
-- ============================================================
CREATE TABLE patient_master (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  uhid TEXT UNIQUE NOT NULL,
  external_uhid TEXT,
  name TEXT NOT NULL,
  age INTEGER,
  age_unit TEXT DEFAULT 'years',
  gender gender_type,
  patient_type patient_type DEFAULT 'OPD',
  ward TEXT,
  bed_number TEXT,
  contact_phone TEXT,
  contact_email TEXT,
  address TEXT,
  referring_doctor TEXT,
  department TEXT,
  diagnosis TEXT,
  registered_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_patient_uhid ON patient_master(uhid);
CREATE INDEX idx_patient_external_uhid ON patient_master(external_uhid);

-- ============================================================
-- SAMPLE MASTER & TRACKING
-- ============================================================
CREATE TABLE sample_master (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  barcode TEXT UNIQUE NOT NULL,
  patient_id UUID NOT NULL REFERENCES patient_master(id),
  sample_type sample_type NOT NULL,
  status sample_status DEFAULT 'requested',
  collection_site TEXT,
  requisition_department TEXT,
  tests_requested TEXT[],
  priority TEXT DEFAULT 'routine',
  rejection_reason TEXT,
  rejection_code TEXT,
  collected_at TIMESTAMPTZ,
  collected_by UUID REFERENCES users(id),
  received_at TIMESTAMPTZ,
  received_by UUID REFERENCES users(id),
  notes TEXT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_sample_barcode ON sample_master(barcode);
CREATE INDEX idx_sample_status ON sample_master(status);
CREATE INDEX idx_sample_patient ON sample_master(patient_id);
CREATE INDEX idx_sample_created ON sample_master(created_at);

CREATE TABLE sample_tracking (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sample_id UUID NOT NULL REFERENCES sample_master(id) ON DELETE CASCADE,
  status sample_status NOT NULL,
  handled_by UUID REFERENCES users(id),
  location TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_tracking_sample ON sample_tracking(sample_id);

-- ============================================================
-- ORGANISM & ANTIBIOTIC MASTERS
-- ============================================================
CREATE TABLE organism_master (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  scientific_name TEXT,
  gram_stain TEXT,
  category TEXT,
  is_pathogenic BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE antibiotic_master (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  class TEXT,
  disk_content_ug NUMERIC,
  mic_breakpoint_s NUMERIC,
  mic_breakpoint_r NUMERIC,
  zone_breakpoint_s NUMERIC,
  zone_breakpoint_r NUMERIC,
  organism_group TEXT DEFAULT 'Enterobacteriaceae',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- CULTURE & SENSITIVITY RESULTS
-- ============================================================
CREATE TABLE culture_result (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sample_id UUID NOT NULL REFERENCES sample_master(id),
  culture_type culture_type NOT NULL,
  media_used TEXT,
  incubation_temp NUMERIC,
  incubation_hours INTEGER,
  growth_observed BOOLEAN DEFAULT false,
  colony_count TEXT,
  organism_id UUID REFERENCES organism_master(id),
  organism_identified TEXT,
  biochemical_tests JSONB,
  kohl_result TEXT,
  pcr_result TEXT,
  viral_load NUMERIC,
  serology_result TEXT,
  wet_mount_findings TEXT,
  notes TEXT,
  processed_by UUID REFERENCES users(id),
  processed_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_culture_sample ON culture_result(sample_id);

CREATE TABLE sensitivity_result (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  culture_id UUID NOT NULL REFERENCES culture_result(id) ON DELETE CASCADE,
  antibiotic_id UUID NOT NULL REFERENCES antibiotic_master(id),
  method ast_method DEFAULT 'kirby_bauer',
  zone_diameter_mm NUMERIC,
  mic_value NUMERIC,
  mic_unit TEXT DEFAULT 'µg/mL',
  interpretation sensitivity_interpretation,
  is_mdr_component BOOLEAN DEFAULT false,
  tested_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_sensitivity_culture ON sensitivity_result(culture_id);

-- ============================================================
-- REPORTS
-- ============================================================
CREATE TABLE report_master (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sample_id UUID NOT NULL REFERENCES sample_master(id),
  report_number TEXT UNIQUE NOT NULL,
  status report_status DEFAULT 'provisional',
  culture_summary TEXT,
  interpretation TEXT,
  antibiogram JSONB,
  mdr_classification TEXT,
  is_critical BOOLEAN DEFAULT false,
  critical_values TEXT[],
  signed_by UUID REFERENCES users(id),
  signed_at TIMESTAMPTZ,
  provisional_at TIMESTAMPTZ,
  final_at TIMESTAMPTZ,
  pdf_url TEXT,
  email_sent BOOLEAN DEFAULT false,
  sms_sent BOOLEAN DEFAULT false,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_report_sample ON report_master(sample_id);
CREATE INDEX idx_report_number ON report_master(report_number);

-- ============================================================
-- QUALITY CONTROL
-- ============================================================
CREATE TABLE qc_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  qc_type qc_type NOT NULL,
  test_name TEXT NOT NULL,
  analyte TEXT,
  lot_number TEXT,
  target_value NUMERIC,
  observed_value NUMERIC NOT NULL,
  sd NUMERIC,
  cv_percent NUMERIC,
  z_score NUMERIC,
  westgard_violations TEXT[],
  result_status qc_result_status,
  run_date DATE NOT NULL,
  performed_by UUID REFERENCES users(id),
  equipment_id UUID,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_qc_run_date ON qc_records(run_date);
CREATE INDEX idx_qc_test ON qc_records(test_name);

CREATE TABLE capa_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  qc_record_id UUID REFERENCES qc_records(id),
  title TEXT NOT NULL,
  description TEXT,
  root_cause TEXT,
  corrective_action TEXT,
  preventive_action TEXT,
  status capa_status DEFAULT 'open',
  assigned_to UUID REFERENCES users(id),
  due_date DATE,
  closed_at TIMESTAMPTZ,
  verified_by UUID REFERENCES users(id),
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE nabl_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT,
  document_number TEXT,
  version TEXT,
  file_url TEXT,
  effective_date DATE,
  review_date DATE,
  uploaded_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- INVENTORY
-- ============================================================
CREATE TABLE stock_master (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  item_name TEXT NOT NULL,
  category TEXT NOT NULL,
  batch_number TEXT,
  quantity NUMERIC NOT NULL DEFAULT 0,
  unit TEXT DEFAULT 'units',
  reorder_level NUMERIC DEFAULT 10,
  expiry_date DATE,
  supplier TEXT,
  storage_location TEXT,
  cost_per_unit NUMERIC,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_stock_category ON stock_master(category);
CREATE INDEX idx_stock_expiry ON stock_master(expiry_date);

CREATE TABLE stock_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stock_id UUID NOT NULL REFERENCES stock_master(id),
  transaction_type stock_transaction_type NOT NULL,
  quantity NUMERIC NOT NULL,
  reference TEXT,
  performed_by UUID REFERENCES users(id),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE purchase_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  item_name TEXT NOT NULL,
  quantity_requested NUMERIC NOT NULL,
  urgency TEXT DEFAULT 'normal',
  justification TEXT,
  status TEXT DEFAULT 'pending',
  requested_by UUID REFERENCES users(id),
  approved_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- EQUIPMENT
-- ============================================================
CREATE TABLE equipment_master (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  equipment_type TEXT,
  serial_number TEXT UNIQUE,
  manufacturer TEXT,
  model TEXT,
  location TEXT,
  status equipment_status DEFAULT 'operational',
  purchase_date DATE,
  warranty_expiry DATE,
  amc_provider TEXT,
  amc_expiry DATE,
  next_calibration DATE,
  next_maintenance DATE,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE calibration_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  equipment_id UUID NOT NULL REFERENCES equipment_master(id),
  calibration_date DATE NOT NULL,
  next_due DATE,
  performed_by TEXT,
  certificate_number TEXT,
  result TEXT DEFAULT 'pass',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- ACADEMIC
-- ============================================================
CREATE TABLE faculty_master (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  designation TEXT,
  specialization TEXT,
  employee_id TEXT UNIQUE,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE student_master (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  roll_number TEXT UNIQUE NOT NULL,
  batch_year INTEGER NOT NULL,
  semester INTEGER,
  program TEXT DEFAULT 'MBBS',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE student_logbook (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES student_master(id),
  entry_date DATE NOT NULL,
  activity TEXT NOT NULL,
  specimen_type TEXT,
  observations TEXT,
  faculty_reviewer UUID REFERENCES faculty_master(id),
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES student_master(id),
  session_date DATE NOT NULL,
  practical_name TEXT NOT NULL,
  present BOOLEAN DEFAULT false,
  marked_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE specimen_repository (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  specimen_type TEXT,
  description TEXT,
  organism TEXT,
  image_url TEXT,
  teaching_notes TEXT,
  uploaded_by UUID REFERENCES users(id),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- RESEARCH
-- ============================================================
CREATE TABLE research_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  principal_investigator UUID REFERENCES users(id),
  description TEXT,
  status research_status DEFAULT 'proposed',
  start_date DATE,
  end_date DATE,
  funding_source TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE ethics_approvals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES research_projects(id),
  approval_number TEXT NOT NULL,
  approved_date DATE,
  expiry_date DATE,
  committee_name TEXT DEFAULT 'IEC',
  document_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE research_samples (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES research_projects(id),
  sample_id UUID REFERENCES sample_master(id),
  anonymized_id TEXT,
  study_arm TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE publications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES research_projects(id),
  title TEXT NOT NULL,
  journal TEXT,
  publication_date DATE,
  doi TEXT,
  authors TEXT[],
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- AUDIT TRAIL
-- ============================================================
CREATE TABLE audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  action TEXT NOT NULL,
  module TEXT NOT NULL,
  entity_type TEXT,
  entity_id UUID,
  old_values JSONB,
  new_values JSONB,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_audit_user ON audit_log(user_id);
CREATE INDEX idx_audit_module ON audit_log(module);
CREATE INDEX idx_audit_created ON audit_log(created_at);
CREATE INDEX idx_audit_entity ON audit_log(entity_type, entity_id);

-- ============================================================
-- UPDATED_AT TRIGGER
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_patient_updated BEFORE UPDATE ON patient_master FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_sample_updated BEFORE UPDATE ON sample_master FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_culture_updated BEFORE UPDATE ON culture_result FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_report_updated BEFORE UPDATE ON report_master FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_stock_updated BEFORE UPDATE ON stock_master FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_equipment_updated BEFORE UPDATE ON equipment_master FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_research_updated BEFORE UPDATE ON research_projects FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_users_updated BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_capa_updated BEFORE UPDATE ON capa_records FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY (enable, policies set per deployment)
-- ============================================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE patient_master ENABLE ROW LEVEL SECURITY;
ALTER TABLE sample_master ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;
