-- =========================================================================
-- Sanjeevani Healthcare System - PostgreSQL Database Schema
-- Compatible with Supabase / Standard Cloud PostgreSQL
-- =========================================================================

-- Enable UUID extension if needed
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Patients Table
CREATE TABLE IF NOT EXISTS patients (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  age INTEGER NOT NULL,
  gender TEXT NOT NULL,
  abha_id TEXT,
  phone TEXT,
  village TEXT NOT NULL,
  registered_date DATE DEFAULT CURRENT_DATE,
  has_given_digital_consent BOOLEAN DEFAULT TRUE,
  risk_level TEXT DEFAULT 'Normal',
  medical_history TEXT,
  symptoms JSONB DEFAULT '[]'::jsonb,
  last_vitals JSONB DEFAULT '{}'::jsonb,
  linked_asha_name TEXT,
  avatar_color TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Encounters / Clinical Consultations Table
CREATE TABLE IF NOT EXISTS encounters (
  id TEXT PRIMARY KEY,
  patient_id TEXT REFERENCES patients(id) ON DELETE CASCADE,
  patient_name TEXT NOT NULL,
  recorded_by_role TEXT NOT NULL,
  recorded_by_name TEXT NOT NULL,
  facility_name TEXT NOT NULL,
  facility_type TEXT NOT NULL,
  date DATE DEFAULT CURRENT_DATE,
  symptoms JSONB DEFAULT '[]'::jsonb,
  symptom_notes TEXT,
  vitals JSONB DEFAULT '{}'::jsonb,
  triage_priority TEXT NOT NULL DEFAULT 'low',
  risk_reason TEXT,
  diagnosis_notes TEXT,
  medications JSONB DEFAULT '[]'::jsonb,
  action_taken TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Referrals Table (Continuum of Care Tracking)
CREATE TABLE IF NOT EXISTS referrals (
  id TEXT PRIMARY KEY,
  patient_id TEXT REFERENCES patients(id) ON DELETE CASCADE,
  patient_name TEXT NOT NULL,
  patient_age INTEGER,
  patient_gender TEXT,
  patient_village TEXT,
  from_facility TEXT NOT NULL,
  from_facility_type TEXT NOT NULL,
  to_facility TEXT NOT NULL,
  to_facility_type TEXT NOT NULL,
  urgency TEXT NOT NULL DEFAULT 'medium',
  reason TEXT NOT NULL,
  clinical_summary TEXT,
  vitals JSONB DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'Created',
  referred_by_name TEXT NOT NULL,
  referred_by_role TEXT NOT NULL,
  created_date DATE DEFAULT CURRENT_DATE,
  accepted_by TEXT,
  accepted_date DATE,
  consultation_outcome JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Follow-Up Tasks Table (ASHA Doorstep Visits)
CREATE TABLE IF NOT EXISTS follow_ups (
  id TEXT PRIMARY KEY,
  patient_id TEXT REFERENCES patients(id) ON DELETE CASCADE,
  patient_name TEXT NOT NULL,
  patient_village TEXT,
  type TEXT NOT NULL DEFAULT 'routine',
  due_date DATE NOT NULL,
  assigned_to_asha_name TEXT NOT NULL,
  instructions TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  completion_notes TEXT,
  completed_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Appointments Table (Teleconsultation & OPD Visits)
CREATE TABLE IF NOT EXISTS appointments (
  id TEXT PRIMARY KEY,
  patient_id TEXT REFERENCES patients(id) ON DELETE CASCADE,
  patient_name TEXT NOT NULL,
  provider_name TEXT NOT NULL,
  provider_role TEXT NOT NULL,
  facility_name TEXT NOT NULL,
  date DATE NOT NULL,
  time TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'teleconsult',
  status TEXT NOT NULL DEFAULT 'Scheduled',
  purpose TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. Essential Medicines & Pharmacy Stock Table
CREATE TABLE IF NOT EXISTS medicines (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  current_stock INTEGER NOT NULL DEFAULT 0,
  unit TEXT NOT NULL DEFAULT 'tabs',
  min_threshold INTEGER NOT NULL DEFAULT 100,
  batch_number TEXT,
  expiry_date DATE,
  facility_name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. 108 Emergency Ambulance Dispatches Table
CREATE TABLE IF NOT EXISTS emergency_dispatches (
  id TEXT PRIMARY KEY,
  ambulance_number TEXT NOT NULL,
  driver_name TEXT NOT NULL,
  driver_phone TEXT NOT NULL,
  patient_id TEXT,
  patient_name TEXT NOT NULL,
  pickup_location TEXT NOT NULL,
  destination_facility TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'Yellow (Urgent)',
  status TEXT NOT NULL DEFAULT 'Dispatched',
  eta_minutes INTEGER DEFAULT 15,
  dispatch_time TEXT,
  triage_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. Audit Logs Table (Tamper-evident System Traceability)
CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  action TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  actor_name TEXT NOT NULL,
  facility_name TEXT NOT NULL,
  details TEXT NOT NULL
);

-- Indexes for Fast Query Performance
CREATE INDEX IF NOT EXISTS idx_patients_village ON patients(village);
CREATE INDEX IF NOT EXISTS idx_encounters_patient ON encounters(patient_id);
CREATE INDEX IF NOT EXISTS idx_referrals_patient ON referrals(patient_id);
CREATE INDEX IF NOT EXISTS idx_referrals_status ON referrals(status);
CREATE INDEX IF NOT EXISTS idx_followups_asha ON follow_ups(assigned_to_asha_name);
CREATE INDEX IF NOT EXISTS idx_followups_status ON follow_ups(status);
CREATE INDEX IF NOT EXISTS idx_appointments_patient ON appointments(patient_id);
CREATE INDEX IF NOT EXISTS idx_medicines_stock ON medicines(current_stock);
CREATE INDEX IF NOT EXISTS idx_emergency_status ON emergency_dispatches(status);

-- Enable Row Level Security (RLS) - Set to allow anonymous read/write for prototype demo
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE encounters ENABLE ROW LEVEL SECURITY;
ALTER TABLE referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE follow_ups ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE medicines ENABLE ROW LEVEL SECURITY;
ALTER TABLE emergency_dispatches ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Development Demo Policies (allows prototype to perform CRUD operations)
CREATE POLICY "Public Demo Access Patients" ON patients FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public Demo Access Encounters" ON encounters FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public Demo Access Referrals" ON referrals FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public Demo Access FollowUps" ON follow_ups FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public Demo Access Appointments" ON appointments FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public Demo Access Medicines" ON medicines FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public Demo Access Emergency" ON emergency_dispatches FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public Demo Access Audit" ON audit_logs FOR ALL USING (true) WITH CHECK (true);
