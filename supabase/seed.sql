-- Seed Data for Microbiology LIMS

-- Role Permissions
INSERT INTO role_permissions (role, module, action, allowed) VALUES
-- Admin: full access
('admin', '*', '*', true),
-- Receptionist
('receptionist', 'patients', 'create', true),
('receptionist', 'patients', 'read', true),
('receptionist', 'patients', 'update', true),
('receptionist', 'samples', 'create', true),
('receptionist', 'samples', 'read', true),
-- Lab Technician
('lab_technician', 'samples', 'read', true),
('lab_technician', 'samples', 'update', true),
('lab_technician', 'processing', 'create', true),
('lab_technician', 'processing', 'read', true),
('lab_technician', 'processing', 'update', true),
('lab_technician', 'inventory', 'read', true),
('lab_technician', 'inventory', 'update', true),
-- Microbiologist
('microbiologist', 'processing', 'create', true),
('microbiologist', 'processing', 'read', true),
('microbiologist', 'processing', 'update', true),
('microbiologist', 'reports', 'create', true),
('microbiologist', 'reports', 'read', true),
('microbiologist', 'reports', 'update', true),
('microbiologist', 'academic', 'read', true),
('microbiologist', 'academic', 'update', true),
-- Pathologist
('pathologist', 'reports', 'read', true),
('pathologist', 'reports', 'sign', true),
('pathologist', 'reports', 'update', true),
('pathologist', 'processing', 'read', true),
-- Student
('student', 'academic', 'read', true),
('student', 'academic', 'create', true),
('student', 'samples', 'read', true),
-- Researcher
('researcher', 'research', 'create', true),
('researcher', 'research', 'read', true),
('researcher', 'research', 'update', true),
('researcher', 'samples', 'read', true),
-- Inventory Manager
('inventory_manager', 'inventory', 'create', true),
('inventory_manager', 'inventory', 'read', true),
('inventory_manager', 'inventory', 'update', true),
('inventory_manager', 'inventory', 'delete', true),
-- Quality Officer
('quality_officer', 'quality', 'create', true),
('quality_officer', 'quality', 'read', true),
('quality_officer', 'quality', 'update', true),
('quality_officer', 'equipment', 'read', true),
('quality_officer', 'equipment', 'update', true);

-- Demo Users (password: demo123 - hashed via PBKDF2 in app)
INSERT INTO users (email, full_name, role, employee_id, department) VALUES
('admin@medcollege.edu', 'Dr. Admin User', 'admin', 'EMP001', 'Microbiology'),
('tech@medcollege.edu', 'Rajesh Kumar', 'lab_technician', 'EMP002', 'Microbiology'),
('micro@medcollege.edu', 'Dr. Priya Sharma', 'microbiologist', 'EMP003', 'Microbiology'),
('path@medcollege.edu', 'Dr. Anand Mehta', 'pathologist', 'EMP004', 'Pathology'),
('reception@medcollege.edu', 'Sunita Devi', 'receptionist', 'EMP005', 'Registration'),
('student@medcollege.edu', 'Amit Patel', 'student', 'STU2024001', 'MBBS'),
('research@medcollege.edu', 'Dr. Kavita Rao', 'researcher', 'EMP006', 'Research'),
('inventory@medcollege.edu', 'Mohammed Ali', 'inventory_manager', 'EMP007', 'Stores'),
('quality@medcollege.edu', 'Dr. Neha Gupta', 'quality_officer', 'EMP008', 'Quality');

-- Organisms
INSERT INTO organism_master (name, scientific_name, gram_stain, category) VALUES
('E. coli', 'Escherichia coli', 'Gram-negative bacilli', 'Enterobacteriaceae'),
('K. pneumoniae', 'Klebsiella pneumoniae', 'Gram-negative bacilli', 'Enterobacteriaceae'),
('S. aureus', 'Staphylococcus aureus', 'Gram-positive cocci', 'Staphylococcus'),
('P. aeruginosa', 'Pseudomonas aeruginosa', 'Gram-negative bacilli', 'Non-fermenter'),
('S. typhi', 'Salmonella typhi', 'Gram-negative bacilli', 'Enterobacteriaceae'),
('C. albicans', 'Candida albicans', NULL, 'Fungus'),
('A. fumigatus', 'Aspergillus fumigatus', NULL, 'Fungus'),
('Enterococcus', 'Enterococcus faecalis', 'Gram-positive cocci', 'Enterococcus'),
('Acinetobacter', 'Acinetobacter baumannii', 'Gram-negative bacilli', 'Non-fermenter'),
('S. pneumoniae', 'Streptococcus pneumoniae', 'Gram-positive cocci', 'Streptococcus');

-- Antibiotics with CLSI breakpoints (Enterobacteriaceae group)
INSERT INTO antibiotic_master (name, class, disk_content_ug, mic_breakpoint_s, mic_breakpoint_r, zone_breakpoint_s, zone_breakpoint_r, organism_group) VALUES
('Ampicillin', 'Penicillin', 10, 8, 16, 17, 13, 'Enterobacteriaceae'),
('Amoxicillin-Clavulanate', 'Penicillin', 20, 8, 16, 18, 13, 'Enterobacteriaceae'),
('Ceftriaxone', 'Cephalosporin', 30, 1, 4, 23, 14, 'Enterobacteriaceae'),
('Ceftazidime', 'Cephalosporin', 30, 4, 16, 22, 17, 'Enterobacteriaceae'),
('Ciprofloxacin', 'Fluoroquinolone', 5, 0.25, 1, 22, 15, 'Enterobacteriaceae'),
('Gentamicin', 'Aminoglycoside', 10, 4, 16, 15, 12, 'Enterobacteriaceae'),
('Amikacin', 'Aminoglycoside', 30, 16, 64, 17, 14, 'Enterobacteriaceae'),
('Imipenem', 'Carbapenem', 10, 1, 4, 22, 16, 'Enterobacteriaceae'),
('Meropenem', 'Carbapenem', 10, 1, 4, 23, 19, 'Enterobacteriaceae'),
('Trimethoprim-Sulfamethoxazole', 'Folate inhibitor', 1.25, 2, 4, 16, 10, 'Enterobacteriaceae'),
('Piperacillin-Tazobactam', 'Penicillin', 100, 16, 128, 21, 17, 'Enterobacteriaceae'),
('Colistin', 'Polymyxin', 10, 2, 4, 14, 11, 'Enterobacteriaceae'),
('Tigecycline', 'Glycylcycline', 15, 0.5, 2, 19, 14, 'Enterobacteriaceae'),
('Azithromycin', 'Macrolide', 15, 4, 16, 18, 14, 'Enterobacteriaceae'),
('Doxycycline', 'Tetracycline', 30, 4, 16, 15, 11, 'Enterobacteriaceae');

-- Demo Patients
INSERT INTO patient_master (uhid, name, age, gender, patient_type, ward, referring_doctor, department) VALUES
('UHID20260001', 'Ramesh Singh', 45, 'male', 'IPD', 'Medicine Ward A', 'Dr. Verma', 'Medicine'),
('UHID20260002', 'Lakshmi Devi', 32, 'female', 'OPD', NULL, 'Dr. Reddy', 'Gynecology'),
('UHID20260003', 'Suresh Kumar', 67, 'male', 'IPD', 'ICU', 'Dr. Nair', 'Critical Care'),
('UHID20260004', 'Anita Joshi', 28, 'female', 'OPD', NULL, 'Dr. Patel', 'General Surgery'),
('UHID20260005', 'Vikram Shah', 55, 'male', 'EMERGENCY', 'ER', 'Dr. Khan', 'Emergency');

-- Demo Samples
INSERT INTO sample_master (barcode, patient_id, sample_type, status, tests_requested, collection_site, requisition_department, collected_at)
SELECT 'BC' || LPAD(generate_series::text, 10, '0'), p.id, 
  CASE (generate_series % 5) WHEN 0 THEN 'blood'::sample_type WHEN 1 THEN 'urine' WHEN 2 THEN 'sputum' WHEN 3 THEN 'stool' ELSE 'swab' END,
  CASE (generate_series % 6) WHEN 0 THEN 'requested' WHEN 1 THEN 'collected' WHEN 2 THEN 'received' WHEN 3 THEN 'in_process' WHEN 4 THEN 'reported' ELSE 'archived' END,
  ARRAY['Culture & Sensitivity', 'Gram Stain'],
  'Primary site', 'Microbiology', now() - (generate_series || ' hours')::interval
FROM generate_series(1, 10), patient_master p
WHERE p.uhid = 'UHID2026000' || ((generate_series - 1) % 5 + 1)::text;

-- Stock Items
INSERT INTO stock_master (item_name, category, batch_number, quantity, unit, reorder_level, expiry_date, storage_location) VALUES
('Blood Agar', 'Media', 'BA2026A', 50, 'plates', 20, '2026-12-31', 'Cold Room A'),
('MacConkey Agar', 'Media', 'MA2026A', 40, 'plates', 15, '2026-11-30', 'Cold Room A'),
('Mueller Hinton Agar', 'Media', 'MH2026A', 60, 'plates', 25, '2027-01-15', 'Cold Room A'),
('Sabouraud Dextrose Agar', 'Media', 'SDA2026A', 30, 'plates', 10, '2026-10-31', 'Cold Room B'),
('Gram Stain Kit', 'Reagent', 'GS2026A', 5, 'kits', 2, '2027-06-30', 'Reagent Shelf'),
('KOH 10%', 'Reagent', 'KOH2026A', 10, 'bottles', 3, '2027-03-31', 'Reagent Shelf'),
('Amikacin 30mcg discs', 'Antibiotic Disc', 'AK2026A', 100, 'cartridges', 20, '2026-09-30', 'Disc Refrigerator'),
('Meropenem 10mcg discs', 'Antibiotic Disc', 'MEM2026A', 80, 'cartridges', 20, '2026-08-31', 'Disc Refrigerator'),
('Thioglycollate Broth', 'Media', 'TG2026A', 25, 'bottles', 10, '2026-07-31', 'Cold Room A'),
('PCR Master Mix', 'Reagent', 'PCR2026A', 3, 'kits', 1, '2026-05-31', 'Freezer -20C');

-- Equipment
INSERT INTO equipment_master (name, equipment_type, serial_number, manufacturer, location, status, next_calibration, next_maintenance, amc_expiry) VALUES
('Incubator 37C #1', 'Incubator', 'INC-2024-001', 'Thermo Fisher', 'Culture Room', 'operational', '2026-07-01', '2026-08-01', '2027-01-01'),
('Biosafety Cabinet Class II', 'Biosafety Cabinet', 'BSC-2023-002', 'Esco', 'Processing Lab', 'operational', '2026-06-15', '2026-09-01', '2026-12-31'),
('Autoclave 50L', 'Autoclave', 'AC-2022-003', 'Tuttnauer', 'Sterilization Room', 'operational', '2026-05-01', '2026-06-01', '2027-03-01'),
('Real-Time PCR System', 'PCR Machine', 'PCR-2024-004', 'Bio-Rad', 'Molecular Lab', 'calibration_due', '2026-04-01', '2026-10-01', '2027-06-01'),
('CO2 Incubator', 'Incubator', 'CO2-2023-005', 'Binder', 'Mycology Lab', 'operational', '2026-08-01', '2026-11-01', '2027-02-01');

-- Faculty & Students
INSERT INTO faculty_master (designation, specialization, employee_id) VALUES
('Professor & HOD', 'Medical Microbiology', 'FAC001'),
('Associate Professor', 'Bacteriology', 'FAC002'),
('Assistant Professor', 'Mycology & Parasitology', 'FAC003');

INSERT INTO student_master (roll_number, batch_year, semester, program) VALUES
('MBBS2024001', 2024, 4, 'MBBS'),
('MBBS2024002', 2024, 4, 'MBBS'),
('MBBS2024003', 2024, 4, 'MBBS'),
('MBBS2023001', 2023, 6, 'MBBS'),
('MBBS2023002', 2023, 6, 'MBBS');

-- Research Project
INSERT INTO research_projects (title, description, status, start_date, funding_source) VALUES
('Antimicrobial Resistance Patterns in ICU Isolates', 'Prospective study of MDR organisms in critical care settings', 'active', '2025-06-01', 'ICMR Grant'),
('Fungal Infections in Immunocompromised Patients', 'Retrospective analysis of candidemia cases', 'ethics_pending', '2026-01-01', 'Institutional');

INSERT INTO ethics_approvals (project_id, approval_number, approved_date, expiry_date)
SELECT id, 'IEC/2025/042', '2025-05-15', '2027-05-15' FROM research_projects WHERE title LIKE 'Antimicrobial Resistance%';

-- Teaching Specimens
INSERT INTO specimen_repository (title, specimen_type, description, organism, teaching_notes) VALUES
('Gram-positive cocci in clusters', 'smear', 'Staphylococcus aureus Gram stain showing typical grape-like clusters', 'S. aureus', 'Classic morphology for MBBS practical'),
('Blood agar with beta-hemolysis', 'culture', 'Streptococcus pyogenes showing clear zone of hemolysis', 'S. pyogenes', 'Demonstrate hemolysis patterns'),
('KOH mount - hyphae', 'wet mount', 'Aspergillus fumigatus septate hyphae with acute angle branching', 'A. fumigatus', 'Mycology practical identification');
