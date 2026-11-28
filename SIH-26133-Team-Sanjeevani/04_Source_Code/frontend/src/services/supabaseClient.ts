import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  Patient,
  Encounter,
  Referral,
  FollowUp,
  Appointment,
  MedicineItem,
  EmergencyDispatch,
  AuditLog
} from '../types';

// Read from Environment Variables or Local Storage
const getCredentials = () => {
  const envUrl = (import.meta as any).env?.VITE_SUPABASE_URL || '';
  const envKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '';

  const storedUrl = typeof window !== 'undefined' ? localStorage.getItem('sanjeevani_supabase_url') || '' : '';
  const storedKey = typeof window !== 'undefined' ? localStorage.getItem('sanjeevani_supabase_anon_key') || '' : '';

  let url = (envUrl || storedUrl).trim();
  const key = (envKey || storedKey).trim();

  // Auto-normalize if only project ref ID was provided (e.g. "gfnbuyuklhhhkkezlfgi")
  if (url && !url.startsWith('http')) {
    url = `https://${url}.supabase.co`;
  }

  return {
    url,
    key
  };
};

let supabaseInstance: SupabaseClient | null = null;

export const getSupabaseClient = (): SupabaseClient | null => {
  const { url, key } = getCredentials();
  if (!url || !key) {
    return null;
  }
  if (!supabaseInstance) {
    supabaseInstance = createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true
      }
    });
  }
  return supabaseInstance;
};

export const isSupabaseConfigured = (): boolean => {
  const { url, key } = getCredentials();
  return Boolean(url && key && url.startsWith('http'));
};

export const saveSupabaseCredentials = (url: string, key: string) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('sanjeevani_supabase_url', url.trim());
    localStorage.setItem('sanjeevani_supabase_anon_key', key.trim());
    supabaseInstance = null; // Reset instance to recreate with new credentials
  }
};

// =========================================================================
// Data Mapping Helpers (TypeScript camelCase <-> PostgreSQL snake_case)
// =========================================================================

export const mapPatientFromDb = (row: any): Patient => ({
  id: row.id,
  name: row.name,
  age: row.age,
  gender: row.gender,
  abhaId: row.abha_id,
  phone: row.phone,
  village: row.village,
  language: row.language || 'en',
  linkedAshaName: row.linked_asha_name || 'Sunita Bai',
  linkedAshaPhone: row.linked_asha_phone || '9876543210',
  registeredDate: row.registered_date || new Date().toISOString().slice(0, 10),
  medicalHistory: row.medical_history || '',
  hasGivenDigitalConsent: Boolean(row.has_given_digital_consent),
  avatarColor: row.avatar_color || 'bg-teal-600',
  lastVitals: row.last_vitals || { bpSystolic: 120, bpDiastolic: 80, pulse: 72, temperature: 98.6, spO2: 98 }
});

export const mapPatientToDb = (p: Patient) => ({
  id: p.id,
  name: p.name,
  age: p.age,
  gender: p.gender,
  abha_id: p.abhaId,
  phone: p.phone,
  village: p.village,
  linked_asha_name: p.linkedAshaName,
  registered_date: p.registeredDate,
  has_given_digital_consent: p.hasGivenDigitalConsent,
  medical_history: p.medicalHistory,
  last_vitals: p.lastVitals,
  avatar_color: p.avatarColor
});

export const mapEncounterFromDb = (row: any): Encounter => ({
  id: row.id,
  patientId: row.patient_id,
  patientName: row.patient_name,
  recordedByRole: row.recorded_by_role,
  recordedByName: row.recorded_by_name,
  facilityName: row.facility_name,
  facilityType: row.facility_type,
  date: row.date,
  symptoms: Array.isArray(row.symptoms) ? row.symptoms : [],
  symptomNotes: row.symptom_notes || '',
  vitals: row.vitals || {},
  triagePriority: row.triage_priority || 'low',
  riskReason: row.risk_reason || '',
  diagnosisNotes: row.diagnosis_notes || '',
  medications: Array.isArray(row.medications) ? row.medications : [],
  actionTaken: row.action_taken || ''
});

export const mapEncounterToDb = (e: Encounter) => ({
  id: e.id,
  patient_id: e.patientId,
  patient_name: e.patientName,
  recorded_by_role: e.recordedByRole,
  recorded_by_name: e.recordedByName,
  facility_name: e.facilityName,
  facility_type: e.facilityType,
  date: e.date,
  symptoms: e.symptoms,
  symptom_notes: e.symptomNotes,
  vitals: e.vitals,
  triage_priority: e.triagePriority,
  risk_reason: e.riskReason,
  diagnosis_notes: e.diagnosisNotes,
  medications: e.medications,
  action_taken: e.actionTaken
});

export const mapReferralFromDb = (row: any): Referral => ({
  id: row.id,
  patientId: row.patient_id,
  patientName: row.patient_name,
  patientAge: row.patient_age,
  patientGender: row.patient_gender,
  patientVillage: row.patient_village,
  fromFacility: row.from_facility,
  fromFacilityType: row.from_facility_type,
  toFacility: row.to_facility,
  toFacilityType: row.to_facility_type,
  urgency: row.urgency,
  reason: row.reason,
  clinicalSummary: row.clinical_summary || '',
  status: row.status,
  referredByName: row.referred_by_name,
  referredByRole: row.referred_by_role,
  createdAt: row.created_at || row.created_date || new Date().toISOString(),
  acceptedAt: row.accepted_date,
  acceptedByName: row.accepted_by,
  consultationOutcome: row.consultation_outcome
});

export const mapReferralToDb = (r: Referral) => ({
  id: r.id,
  patient_id: r.patientId,
  patient_name: r.patientName,
  patient_age: r.patientAge,
  patient_gender: r.patientGender,
  patient_village: r.patientVillage,
  from_facility: r.fromFacility,
  from_facility_type: r.fromFacilityType,
  to_facility: r.toFacility,
  to_facility_type: r.toFacilityType,
  urgency: r.urgency,
  reason: r.reason,
  clinical_summary: r.clinicalSummary,
  status: r.status,
  referred_by_name: r.referredByName,
  referred_by_role: r.referredByRole,
  created_date: r.createdAt ? r.createdAt.slice(0, 10) : new Date().toISOString().slice(0, 10),
  accepted_by: r.acceptedByName,
  accepted_date: r.acceptedAt,
  consultation_outcome: r.consultationOutcome
});

// =========================================================================
// Asynchronous PostgreSQL CRUD Operations
// =========================================================================

export const dbService = {
  // --- Patients ---
  async fetchPatients(): Promise<Patient[] | null> {
    const supabase = getSupabaseClient();
    if (!supabase) return null;
    const { data, error } = await supabase.from('patients').select('*').order('created_at', { ascending: false });
    if (error) {
      console.warn('[PostgreSQL] fetchPatients error:', error.message);
      return null;
    }
    return data.map(mapPatientFromDb);
  },

  async upsertPatient(patient: Patient): Promise<boolean> {
    const supabase = getSupabaseClient();
    if (!supabase) return false;
    const { error } = await supabase.from('patients').upsert(mapPatientToDb(patient));
    if (error) console.warn('[PostgreSQL] upsertPatient error:', error.message);
    return !error;
  },

  // --- Encounters ---
  async fetchEncounters(): Promise<Encounter[] | null> {
    const supabase = getSupabaseClient();
    if (!supabase) return null;
    const { data, error } = await supabase.from('encounters').select('*').order('created_at', { ascending: false });
    if (error) return null;
    return data.map(mapEncounterFromDb);
  },

  async insertEncounter(encounter: Encounter): Promise<boolean> {
    const supabase = getSupabaseClient();
    if (!supabase) return false;
    const { error } = await supabase.from('encounters').insert(mapEncounterToDb(encounter));
    return !error;
  },

  // --- Referrals ---
  async fetchReferrals(): Promise<Referral[] | null> {
    const supabase = getSupabaseClient();
    if (!supabase) return null;
    const { data, error } = await supabase.from('referrals').select('*').order('created_at', { ascending: false });
    if (error) return null;
    return data.map(mapReferralFromDb);
  },

  async upsertReferral(referral: Referral): Promise<boolean> {
    const supabase = getSupabaseClient();
    if (!supabase) return false;
    const { error } = await supabase.from('referrals').upsert(mapReferralToDb(referral));
    return !error;
  },

  // --- Appointments ---
  async fetchAppointments(): Promise<Appointment[] | null> {
    const supabase = getSupabaseClient();
    if (!supabase) return null;
    const { data, error } = await supabase.from('appointments').select('*').order('created_at', { ascending: false });
    if (error) return null;
    return data.map((row: any) => ({
      id: row.id,
      patientId: row.patient_id,
      patientName: row.patient_name,
      providerName: row.provider_name,
      providerRole: row.provider_role,
      facilityName: row.facility_name,
      date: row.date,
      time: row.time,
      type: row.type,
      status: row.status,
      purpose: row.purpose
    }));
  },

  async insertAppointment(appt: Appointment): Promise<boolean> {
    const supabase = getSupabaseClient();
    if (!supabase) return false;
    const { error } = await supabase.from('appointments').insert({
      id: appt.id,
      patient_id: appt.patientId,
      patient_name: appt.patientName,
      provider_name: appt.providerName,
      provider_role: appt.providerRole,
      facility_name: appt.facilityName,
      date: appt.date,
      time: appt.time,
      type: appt.type,
      status: appt.status,
      purpose: appt.purpose
    });
    return !error;
  }
};
