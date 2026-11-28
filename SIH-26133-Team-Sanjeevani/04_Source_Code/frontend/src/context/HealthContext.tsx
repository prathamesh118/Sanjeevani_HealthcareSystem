import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  UserRole,
  Language,
  Patient,
  Encounter,
  Referral,
  FollowUp,
  Appointment,
  Facility,
  AuditLog,
  TriagePriority,
  Vitals,
  FollowUpType,
  UserProfile,
  MedicineItem,
  MedicineDispenseRecord,
  EmergencyDispatch,
  HospitalBedCapacity
} from '../types';
import {
  initialPatients,
  initialEncounters,
  initialReferrals,
  initialFollowUps,
  initialAppointments,
  initialFacilities,
  initialAuditLogs,
  demoUsers,
  initialMedicines,
  initialDispenseRecords,
  initialDispatches,
  initialBedCapacities
} from '../data/seedData';
import { translations, TranslationStrings } from '../translations';
import { calculateTriage } from '../utils/triage';
import { dbService, isSupabaseConfigured, saveSupabaseCredentials } from '../services/supabaseClient';

interface HealthContextType {
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  currentUser: UserProfile | null;
  isAuthenticated: boolean;
  login: (user: UserProfile) => void;
  logout: () => void;
  switchUserRole: (role: UserRole) => void;
  availableUsers: UserProfile[];
  language: Language;
  setLanguage: (lang: Language) => void;
  isPostgresConnected: boolean;
  configurePostgres: (url: string, anonKey: string) => void;
  t: TranslationStrings;

  
  // Data
  patients: Patient[];
  encounters: Encounter[];
  referrals: Referral[];
  followUps: FollowUp[];
  appointments: Appointment[];
  facilities: Facility[];
  auditLogs: AuditLog[];
  medicines: MedicineItem[];
  dispenseRecords: MedicineDispenseRecord[];
  emergencyDispatches: EmergencyDispatch[];
  bedCapacities: HospitalBedCapacity[];
  
  // Offline Simulation
  isOffline: boolean;
  setIsOffline: (val: boolean) => void;
  pendingOfflineSyncCount: number;
  syncOfflineQueue: () => void;

  // Selected state for active views
  selectedPatientId: string;
  setSelectedPatientId: (id: string) => void;
  activeTeleconsultPatient: Patient | null;
  setActiveTeleconsultPatient: (pat: Patient | null) => void;
  selectedCasePatient: Patient | null;
  setSelectedCasePatient: (pat: Patient | null) => void;

  // Core Actions for Flow
  addPatient: (data: Omit<Patient, 'id' | 'registeredDate' | 'avatarColor'>) => Patient;
  addAppointment: (appointment: Appointment) => void;
  addEncounter: (encounter: Encounter) => void;
  addFollowUp: (followUp: FollowUp) => void;
  recordEncounter: (data: {
    patientId: string;
    symptoms: string[];
    symptomNotes: string;
    vitals: Vitals;
    facilityName: string;
    facilityType: 'Sub-centre' | 'PHC' | 'Rural Hospital' | 'District Hospital';
    recordedByName: string;
    actionTaken: string;
  }) => { encounter: Encounter; triagePriority: TriagePriority };
  createReferral: (data: {
    patientId: string;
    fromFacility: string;
    fromFacilityType: string;
    toFacility: string;
    toFacilityType: string;
    reason: string;
    urgency: TriagePriority;
    clinicalSummary: string;
  }) => Referral;
  acceptReferral: (referralId: string, doctorName: string) => void;
  recordConsultationOutcome: (
    referralId: string,
    outcome: {
      doctorName: string;
      diagnosis: string;
      treatmentPlan: string;
      prescribedMedicines: string[];
      advice: string;
    },
    followUp?: {
      type: FollowUpType;
      dueDate: string;
      instructions: string;
      assignedToAshaName: string;
    }
  ) => void;
  assignFollowUp: (data: {
    patientId: string;
    type: FollowUpType;
    dueDate: string;
    assignedToAshaName: string;
    instructions: string;
    referralId?: string;
  }) => FollowUp;
  completeFollowUp: (followUpId: string, completionNotes: string) => void;
  dispenseMedicine: (data: {
    medicineId: string;
    patientId: string;
    quantity: number;
    instructions: string;
    encounterId?: string;
  }) => boolean;
  updateMedicineStock: (medicineId: string, newStock: number) => void;
  addMedicine: (medicine: Omit<MedicineItem, 'id'>) => MedicineItem;
  dispatchEmergencyAmbulance: (data: {
    ambulanceNumber: string;
    driverName: string;
    driverPhone: string;
    patientId: string;
    patientName: string;
    patientAge: number;
    patientGender?: string;
    pickupLocation: string;
    destinationFacility: string;
    priority: 'Red (Critical)' | 'Yellow (Urgent)';
    triageReason: string;
    etaMinutes: number;
    assignedBedType?: 'ICU' | 'Oxygen Bed' | 'Ventilator' | 'Trauma Ward';
    assignedBedNumber?: string;
    vitalsSummary: string;
  }) => EmergencyDispatch;
  updateDispatchStatus: (
    dispatchId: string,
    status: EmergencyDispatch['status'],
    etaMinutes?: number
  ) => void;
  updateBedCapacity: (
    facilityId: string,
    updates: Partial<HospitalBedCapacity>
  ) => void;
  togglePatientConsent: (patientId: string) => void;
  resetDemoData: () => void;

  // Demo helper
  demoStep: number;
  setDemoStep: (step: number) => void;
  notification: { message: string; type: 'success' | 'info' | 'alert' } | null;
  setNotification: (notif: { message: string; type: 'success' | 'info' | 'alert' } | null) => void;
}

const HealthContext = createContext<HealthContextType | undefined>(undefined);

const STORAGE_KEY = 'sanjeevani_app_state_v1';

export const HealthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    try {
      const sessionSaved = sessionStorage.getItem(STORAGE_KEY + '_currentUser');
      if (sessionSaved) return JSON.parse(sessionSaved);
      const saved = localStorage.getItem(STORAGE_KEY + '_currentUser');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      const sessionAuth = sessionStorage.getItem(STORAGE_KEY + '_isAuth');
      if (sessionAuth) return JSON.parse(sessionAuth);
      const saved = localStorage.getItem(STORAGE_KEY + '_isAuth');
      return saved ? JSON.parse(saved) : false;
    } catch {
      return false;
    }
  });

  const [currentRole, setCurrentRole] = useState<UserRole>(() => {
    if (currentUser) return currentUser.role;
    return 'doctor';
  });

  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY + '_language');
      return (saved === 'hi' || saved === 'mr' || saved === 'en') ? (saved as Language) : 'en';
    } catch {
      return 'en';
    }
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(STORAGE_KEY + '_language', lang);
    } catch {
      // ignore
    }
    const label =
      lang === 'hi'
        ? 'भाषा: हिन्दी चुनी गई (UI अपडेट किया गया)'
        : lang === 'mr'
        ? 'भाषा: मराठी निवडली (UI अपडेट केले)'
        : 'Language: English selected';
    setNotification({
      type: 'info',
      message: label
    });
  };
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const [isPostgresConnected, setIsPostgresConnected] = useState<boolean>(() => isSupabaseConfigured());

  // Cloud PostgreSQL Initial Load & Live Sync
  useEffect(() => {
    if (isSupabaseConfigured()) {
      setIsPostgresConnected(true);
      dbService.fetchPatients().then(data => {
        if (data && data.length > 0) setPatients(data);
      });
      dbService.fetchReferrals().then(data => {
        if (data && data.length > 0) setReferrals(data);
      });
      dbService.fetchEncounters().then(data => {
        if (data && data.length > 0) setEncounters(data);
      });
      dbService.fetchAppointments().then(data => {
        if (data && data.length > 0) setAppointments(data);
      });
    }
  }, []);

  const configurePostgres = (url: string, anonKey: string) => {
    saveSupabaseCredentials(url, anonKey);
    const connected = isSupabaseConfigured();
    setIsPostgresConnected(connected);
    if (connected) {
      setNotification({
        type: 'success',
        message: 'PostgreSQL Database Connected Successfully!'
      });
      dbService.fetchPatients().then(data => {
        if (data && data.length > 0) setPatients(data);
      });
    }
  };
  const [pendingOfflineSyncCount, setPendingOfflineSyncCount] = useState<number>(3);
  const [demoStep, setDemoStep] = useState<number>(1);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' | 'alert' } | null>(null);


  const [patients, setPatients] = useState<Patient[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY + '_patients');
      return saved ? JSON.parse(saved) : initialPatients;
    } catch {
      return initialPatients;
    }
  });

  const [encounters, setEncounters] = useState<Encounter[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY + '_encounters');
      return saved ? JSON.parse(saved) : initialEncounters;
    } catch {
      return initialEncounters;
    }
  });

  const [referrals, setReferrals] = useState<Referral[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY + '_referrals');
      return saved ? JSON.parse(saved) : initialReferrals;
    } catch {
      return initialReferrals;
    }
  });

  const [followUps, setFollowUps] = useState<FollowUp[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY + '_followups');
      return saved ? JSON.parse(saved) : initialFollowUps;
    } catch {
      return initialFollowUps;
    }
  });

  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY + '_appointments');
      return saved ? JSON.parse(saved) : initialAppointments;
    } catch {
      return initialAppointments;
    }
  });

  const [facilities, setFacilities] = useState<Facility[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY + '_facilities');
      return saved ? JSON.parse(saved) : initialFacilities;
    } catch {
      return initialFacilities;
    }
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY + '_auditlogs');
      return saved ? JSON.parse(saved) : initialAuditLogs;
    } catch {
      return initialAuditLogs;
    }
  });

  const [medicines, setMedicines] = useState<MedicineItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY + '_medicines');
      return saved ? JSON.parse(saved) : initialMedicines;
    } catch {
      return initialMedicines;
    }
  });

  const [dispenseRecords, setDispenseRecords] = useState<MedicineDispenseRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY + '_dispenseRecords');
      return saved ? JSON.parse(saved) : initialDispenseRecords;
    } catch {
      return initialDispenseRecords;
    }
  });

  const [emergencyDispatches, setEmergencyDispatches] = useState<EmergencyDispatch[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY + '_emergencyDispatches');
      return saved ? JSON.parse(saved) : initialDispatches;
    } catch {
      return initialDispatches;
    }
  });

  const [bedCapacities, setBedCapacities] = useState<HospitalBedCapacity[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY + '_bedCapacities');
      return saved ? JSON.parse(saved) : initialBedCapacities;
    } catch {
      return initialBedCapacities;
    }
  });

  const [selectedPatientId, setSelectedPatientId] = useState<string>('pat-101');
  const [activeTeleconsultPatient, setActiveTeleconsultPatient] = useState<Patient | null>(null);
  const [selectedCasePatient, setSelectedCasePatient] = useState<Patient | null>(null);

  // Sync to local storage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY + '_patients', JSON.stringify(patients));
      localStorage.setItem(STORAGE_KEY + '_encounters', JSON.stringify(encounters));
      localStorage.setItem(STORAGE_KEY + '_referrals', JSON.stringify(referrals));
      localStorage.setItem(STORAGE_KEY + '_followups', JSON.stringify(followUps));
      localStorage.setItem(STORAGE_KEY + '_appointments', JSON.stringify(appointments));
      localStorage.setItem(STORAGE_KEY + '_facilities', JSON.stringify(facilities));
      localStorage.setItem(STORAGE_KEY + '_auditlogs', JSON.stringify(auditLogs));
      localStorage.setItem(STORAGE_KEY + '_medicines', JSON.stringify(medicines));
      localStorage.setItem(STORAGE_KEY + '_dispenseRecords', JSON.stringify(dispenseRecords));
      localStorage.setItem(STORAGE_KEY + '_emergencyDispatches', JSON.stringify(emergencyDispatches));
      localStorage.setItem(STORAGE_KEY + '_bedCapacities', JSON.stringify(bedCapacities));
      localStorage.setItem(STORAGE_KEY + '_currentUser', JSON.stringify(currentUser));
      localStorage.setItem(STORAGE_KEY + '_isAuth', JSON.stringify(isAuthenticated));
    } catch (e) {
      console.error('Failed to sync to local storage', e);
    }
  }, [patients, encounters, referrals, followUps, appointments, facilities, auditLogs, medicines, dispenseRecords, emergencyDispatches, bedCapacities, currentUser, isAuthenticated]);

  const login = (user: UserProfile) => {
    setCurrentUser(user);
    setIsAuthenticated(true);
    setCurrentRole(user.role);

    try {
      sessionStorage.setItem(STORAGE_KEY + '_currentUser', JSON.stringify(user));
      sessionStorage.setItem(STORAGE_KEY + '_isAuth', JSON.stringify(true));
      localStorage.setItem(STORAGE_KEY + '_currentUser', JSON.stringify(user));
      localStorage.setItem(STORAGE_KEY + '_isAuth', JSON.stringify(true));
    } catch {
      // ignore
    }

    if (user.role === 'patient' && user.linkedPatientId) {
      setSelectedPatientId(user.linkedPatientId);
    }

    addAudit(
      'User Authentication Success',
      user.role,
      user.name,
      user.facility,
      `Logged in as ${user.designation} (${user.identifier})`
    );

    setNotification({
      message: `Welcome back, ${user.name}! Switched to ${user.designation}`,
      type: 'success'
    });
  };

  const logout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    try {
      sessionStorage.removeItem(STORAGE_KEY + '_currentUser');
      sessionStorage.removeItem(STORAGE_KEY + '_isAuth');
      localStorage.removeItem(STORAGE_KEY + '_currentUser');
      localStorage.removeItem(STORAGE_KEY + '_isAuth');
    } catch {
      // ignore
    }
    setNotification({
      message: 'Logged out. Please select a role or profile to sign in.',
      type: 'info'
    });
  };

  const switchUserRole = (role: UserRole) => {
    // Find the first demo user matching this role
    const matchedUser = demoUsers.find(u => u.role === role);
    if (matchedUser) {
      login(matchedUser);
    } else {
      setCurrentRole(role);
    }
  };


  // Flash notification timer
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 4500);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const addAudit = (action: string, actorRole: UserRole, actorName: string, facility: string, details: string, patientId?: string, patientName?: string) => {
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }) + ', ' + new Date().toISOString().split('T')[0],
      actorRole,
      actorName,
      action,
      facility,
      details,
      patientId,
      patientName
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  const addPatient = (data: Omit<Patient, 'id' | 'registeredDate' | 'avatarColor'>): Patient => {
    const colors = ['bg-teal-600', 'bg-blue-600', 'bg-indigo-600', 'bg-emerald-600', 'bg-amber-600', 'bg-purple-600'];
    const newPatient: Patient = {
      ...data,
      id: `pat-${Date.now().toString().slice(-4)}`,
      registeredDate: new Date().toISOString().split('T')[0],
      avatarColor: colors[Math.floor(Math.random() * colors.length)],
      abhaId: data.abhaId || `91-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`
    };

    setPatients(prev => [newPatient, ...prev]);
    setSelectedPatientId(newPatient.id);
    if (isSupabaseConfigured()) {
      dbService.upsertPatient(newPatient).catch(console.warn);
    }

    addAudit(
      'New Patient Registered',
      currentRole,
      currentRole === 'asha' ? 'Sunita Bai (ASHA)' : 'Field Staff',
      'Rampur Health Sub-centre',
      `Registered ${newPatient.name}, ${newPatient.age}y ${newPatient.gender} from ${newPatient.village}. ABHA ID: ${newPatient.abhaId}`,
      newPatient.id,
      newPatient.name
    );

    if (isOffline) {
      setPendingOfflineSyncCount(c => c + 1);
    }

    setNotification({
      message: `Patient ${newPatient.name} registered successfully!`,
      type: 'success'
    });

    return newPatient;
  };

  const recordEncounter = (data: {
    patientId: string;
    symptoms: string[];
    symptomNotes: string;
    vitals: Vitals;
    facilityName: string;
    facilityType: 'Sub-centre' | 'PHC' | 'Rural Hospital' | 'District Hospital';
    recordedByName: string;
    actionTaken: string;
  }) => {
    const pat = patients.find(p => p.id === data.patientId);
    const patName = pat ? pat.name : 'Unknown Patient';
    const isPregnant = pat?.chronicConditions?.some(c => c.toLowerCase().includes('anc') || c.toLowerCase().includes('pregnant')) || false;
    
    const triage = calculateTriage(data.vitals, data.symptoms, isPregnant);

    const newEncounter: Encounter = {
      id: `enc-${Date.now().toString().slice(-4)}`,
      patientId: data.patientId,
      patientName: patName,
      recordedByRole: currentRole,
      recordedByName: data.recordedByName || (currentRole === 'asha' ? 'Sunita Bai (ASHA)' : 'Staff'),
      facilityName: data.facilityName,
      facilityType: data.facilityType,
      date: new Date().toISOString().split('T')[0],
      symptoms: data.symptoms,
      symptomNotes: data.symptomNotes,
      vitals: data.vitals,
      triagePriority: triage.priority,
      riskReason: triage.reasons.join('; '),
      actionTaken: data.actionTaken
    };

    setEncounters(prev => [newEncounter, ...prev]);
    if (isSupabaseConfigured()) {
      dbService.insertEncounter(newEncounter).catch(console.warn);
    }

    // Update patient last vitals
    setPatients(prev =>
      prev.map(p => {
        if (p.id === data.patientId) {
          return {
            ...p,
            lastVitals: data.vitals
          };
        }
        return p;
      })
    );

    addAudit(
      `Vitals & Triage Recorded (${triage.priority.toUpperCase()})`,
      currentRole,
      newEncounter.recordedByName,
      data.facilityName,
      `Recorded vitals for ${patName}. Auto-Triage: ${triage.priority.toUpperCase()} - ${triage.reasons.join(', ')}`,
      data.patientId,
      patName
    );

    if (isOffline) {
      setPendingOfflineSyncCount(c => c + 1);
    }

    setNotification({
      message: `Encounter recorded. Priority flagged as ${triage.priority.toUpperCase()}`,
      type: triage.priority === 'emergency' || triage.priority === 'high' ? 'alert' : 'success'
    });

    return { encounter: newEncounter, triagePriority: triage.priority };
  };

  const addAppointment = (appointment: Appointment) => {
    setAppointments(prev => [appointment, ...prev]);
    addAudit(
      'Teleconsultation Appointment Scheduled',
      currentRole,
      currentUser?.name || 'Doctor',
      currentUser?.facility || 'Primary Health Centre',
      `Scheduled for ${appointment.patientName} on ${appointment.date} at ${appointment.time}`
    );
  };

  const addEncounter = (encounter: Encounter) => {
    setEncounters(prev => [encounter, ...prev]);
    if (encounter.vitals) {
      setPatients(prev =>
        prev.map(p => {
          if (p.id === encounter.patientId) {
            return {
              ...p,
              lastVitals: encounter.vitals
            };
          }
          return p;
        })
      );
    }
    addAudit(
      'Consultation Encounter Recorded',
      encounter.recordedByRole,
      encounter.recordedByName,
      encounter.facilityName,
      `Clinical diagnosis: ${encounter.diagnosisNotes || 'Teleconsultation Completed'}`
    );
  };

  const addFollowUp = (followUp: FollowUp) => {
    setFollowUps(prev => [followUp, ...prev]);
    addAudit(
      'Home Follow-up Assigned',
      currentRole,
      currentUser?.name || 'Doctor',
      currentUser?.facility || 'Primary Health Centre',
      `Assigned to ASHA ${followUp.assignedToAshaName} for ${followUp.patientName}`
    );
  };

  const createReferral = (data: {
    patientId: string;
    fromFacility: string;
    fromFacilityType: string;
    toFacility: string;
    toFacilityType: string;
    reason: string;
    urgency: TriagePriority;
    clinicalSummary: string;
  }): Referral => {
    const pat = patients.find(p => p.id === data.patientId);
    const newReferral: Referral = {
      id: `ref-${Math.floor(500 + Math.random() * 500)}`,
      patientId: data.patientId,
      patientName: pat?.name || 'Patient',
      patientAge: pat?.age || 30,
      patientGender: pat?.gender || 'Female',
      patientVillage: pat?.village || 'Rampur',
      fromFacility: data.fromFacility,
      fromFacilityType: data.fromFacilityType,
      toFacility: data.toFacility,
      toFacilityType: data.toFacilityType,
      referredByRole: currentRole,
      referredByName: currentRole === 'asha' ? 'Sunita Bai (ASHA)' : currentRole === 'anm' ? 'Priya Sharma (CHO)' : 'Doctor',
      reason: data.reason,
      urgency: data.urgency,
      status: 'Created',
      createdAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }) + ', Today',
      clinicalSummary: data.clinicalSummary
    };

    setReferrals(prev => [newReferral, ...prev]);

    // Also automatically create an appointment record for this referral
    const newApt: Appointment = {
      id: `apt-${Date.now().toString().slice(-4)}`,
      patientId: data.patientId,
      patientName: pat?.name || 'Patient',
      providerName: 'Medical Officer on Duty',
      providerRole: data.toFacilityType === 'District Hospital' ? 'Civil Surgeon / Specialist' : 'Medical Officer (PHC)',
      facilityName: data.toFacility,
      date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      time: '10:30 AM',
      type: 'in-person',
      status: 'Scheduled',
      purpose: `Referral Visit: ${data.reason.slice(0, 50)}...`
    };
    setAppointments(prev => [newApt, ...prev]);

    addAudit(
      `Referral Created (${data.urgency.toUpperCase()})`,
      currentRole,
      newReferral.referredByName,
      data.fromFacility,
      `Referred ${newReferral.patientName} to ${data.toFacility}. Reason: ${data.reason}`,
      data.patientId,
      newReferral.patientName
    );

    if (isOffline) {
      setPendingOfflineSyncCount(c => c + 1);
    }

    setNotification({
      message: `Referral #${newReferral.id} created! Sent to ${data.toFacility}`,
      type: 'success'
    });

    return newReferral;
  };

  const acceptReferral = (referralId: string, doctorName: string) => {
    let updatedPatName = '';
    let updatedPatId = '';
    let toFac = '';

    setReferrals(prev =>
      prev.map(ref => {
        if (ref.id === referralId) {
          updatedPatName = ref.patientName;
          updatedPatId = ref.patientId;
          toFac = ref.toFacility;
          return {
            ...ref,
            status: 'Accepted',
            acceptedAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }) + ', Today',
            acceptedByName: doctorName || 'Dr. Rajesh Kulkarni (Medical Officer)'
          };
        }
        return ref;
      })
    );

    addAudit(
      'Referral Accepted',
      currentRole,
      doctorName || 'Dr. Rajesh Kulkarni',
      toFac || 'Chandur PHC',
      `Accepted referral #${referralId} for ${updatedPatName}. Patient added to consultation room queue.`,
      updatedPatId,
      updatedPatName
    );

    setNotification({
      message: `Referral #${referralId} accepted by ${doctorName || 'Doctor'}. Case is ready for consultation.`,
      type: 'info'
    });
  };

  const recordConsultationOutcome = (
    referralId: string,
    outcome: {
      doctorName: string;
      diagnosis: string;
      treatmentPlan: string;
      prescribedMedicines: string[];
      advice: string;
    },
    followUp?: {
      type: FollowUpType;
      dueDate: string;
      instructions: string;
      assignedToAshaName: string;
    }
  ) => {
    let patId = '';
    let patName = '';

    setReferrals(prev =>
      prev.map(ref => {
        if (ref.id === referralId) {
          patId = ref.patientId;
          patName = ref.patientName;
          return {
            ...ref,
            status: 'Completed',
            completedAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }) + ', Today',
            consultationOutcome: {
              ...outcome,
              consultationDate: new Date().toISOString().split('T')[0]
            }
          };
        }
        return ref;
      })
    );

    // If follow-up provided, assign it to ASHA worker
    if (followUp && patId) {
      const pat = patients.find(p => p.id === patId);
      const newFollowUp: FollowUp = {
        id: `fol-${Date.now().toString().slice(-4)}`,
        patientId: patId,
        patientName: patName || pat?.name || 'Patient',
        patientVillage: pat?.village || 'Rampur',
        patientPhone: pat?.phone || '+91 98000 00000',
        type: followUp.type,
        dueDate: followUp.dueDate,
        assignedToAshaName: followUp.assignedToAshaName || pat?.linkedAshaName || 'Sunita Bai',
        status: 'pending',
        instructions: followUp.instructions,
        createdByName: outcome.doctorName,
        createdByRole: 'doctor',
        createdAt: new Date().toISOString().split('T')[0],
        referralId: referralId
      };
      setFollowUps(prev => [newFollowUp, ...prev]);

      addAudit(
        'Follow-up Task Assigned to ASHA',
        'doctor',
        outcome.doctorName,
        'Chandur PHC',
        `Assigned ${followUp.type.toUpperCase()} follow-up to ASHA ${newFollowUp.assignedToAshaName} for ${patName}. Due: ${followUp.dueDate}`,
        patId,
        patName
      );
    }

    addAudit(
      'Consultation & Rx Completed',
      'doctor',
      outcome.doctorName,
      'Chandur PHC',
      `Diagnosed ${patName}: ${outcome.diagnosis}. Prescribed ${outcome.prescribedMedicines.length} medications. Referral marked Completed.`,
      patId,
      patName
    );

    setNotification({
      message: `Consultation recorded for ${patName}. Referral completed & Follow-up dispatched to ASHA!`,
      type: 'success'
    });
  };

  const assignFollowUp = (data: {
    patientId: string;
    type: FollowUpType;
    dueDate: string;
    assignedToAshaName: string;
    instructions: string;
    referralId?: string;
  }): FollowUp => {
    const pat = patients.find(p => p.id === data.patientId);
    const newFollowUp: FollowUp = {
      id: `fol-${Date.now().toString().slice(-4)}`,
      patientId: data.patientId,
      patientName: pat?.name || 'Patient',
      patientVillage: pat?.village || 'Rampur',
      patientPhone: pat?.phone || '+91 98000 00000',
      type: data.type,
      dueDate: data.dueDate,
      assignedToAshaName: data.assignedToAshaName,
      status: 'pending',
      instructions: data.instructions,
      createdByName: currentRole === 'doctor' ? 'Dr. Rajesh Kulkarni' : currentRole === 'anm' ? 'Priya Sharma (CHO)' : 'Medical Staff',
      createdByRole: currentRole,
      createdAt: new Date().toISOString().split('T')[0],
      referralId: data.referralId
    };

    setFollowUps(prev => [newFollowUp, ...prev]);

    addAudit(
      'Follow-up Assigned',
      currentRole,
      newFollowUp.createdByName,
      'Health Center',
      `Scheduled ${data.type} follow-up for ${newFollowUp.patientName} assigned to ASHA ${data.assignedToAshaName}`,
      data.patientId,
      newFollowUp.patientName
    );

    setNotification({
      message: `Follow-up task assigned to ${data.assignedToAshaName}!`,
      type: 'success'
    });

    return newFollowUp;
  };

  const completeFollowUp = (followUpId: string, completionNotes: string) => {
    let patName = '';
    let patId = '';
    let ashaName = '';

    setFollowUps(prev =>
      prev.map(f => {
        if (f.id === followUpId) {
          patName = f.patientName;
          patId = f.patientId;
          ashaName = f.assignedToAshaName;
          return {
            ...f,
            status: 'completed',
            completedDate: new Date().toISOString().split('T')[0],
            completionNotes: completionNotes || 'Home visit completed. Vitals checked and adherence confirmed.'
          };
        }
        return f;
      })
    );

    addAudit(
      'Follow-up Visit Completed',
      'asha',
      ashaName || 'Sunita Bai (ASHA)',
      'Village Home Outreach',
      `Completed scheduled follow-up for ${patName}. Remarks: ${completionNotes.slice(0, 70)}...`,
      patId,
      patName
    );

    setNotification({
      message: `Follow-up for ${patName} marked as completed! Loop closed.`,
      type: 'success'
    });
  };

  const dispenseMedicine = (data: {
    medicineId: string;
    patientId: string;
    quantity: number;
    instructions: string;
    encounterId?: string;
  }): boolean => {
    const med = medicines.find(m => m.id === data.medicineId);
    if (!med) {
      setNotification({ message: 'Medicine not found in inventory', type: 'alert' });
      return false;
    }
    if (med.currentStock < data.quantity) {
      setNotification({
        message: `Insufficient stock! Only ${med.currentStock} ${med.unit} available.`,
        type: 'alert'
      });
      return false;
    }

    const patient = patients.find(p => p.id === data.patientId);
    const patName = patient?.name || 'Patient';

    // Deduct stock
    setMedicines(prev =>
      prev.map(m =>
        m.id === data.medicineId
          ? { ...m, currentStock: m.currentStock - data.quantity }
          : m
      )
    );

    // Create dispense record
    const newRecord: MedicineDispenseRecord = {
      id: `dsp-${Date.now().toString().slice(-4)}`,
      medicineId: data.medicineId,
      medicineName: med.name,
      strength: med.strength,
      patientId: data.patientId,
      patientName: patName,
      quantity: data.quantity,
      dispensedBy: currentUser?.name || 'Pharmacist / Healthcare Worker',
      dispensedDate: new Date().toISOString().replace('T', ' ').slice(0, 16),
      instructions: data.instructions || 'Take as advised by medical officer.',
      facilityName: currentUser?.facility || med.facilityName,
      encounterId: data.encounterId
    };

    setDispenseRecords(prev => [newRecord, ...prev]);

    addAudit(
      'Medicine Dispensed',
      currentRole,
      currentUser?.name || 'Staff',
      currentUser?.facility || med.facilityName,
      `Dispensed ${data.quantity} units of ${med.name} (${med.strength}) to ${patName}. Remaining stock: ${med.currentStock - data.quantity}`,
      data.patientId,
      patName
    );

    setNotification({
      message: `Successfully dispensed ${data.quantity} units of ${med.name} to ${patName}!`,
      type: 'success'
    });

    return true;
  };

  const updateMedicineStock = (medicineId: string, newStock: number) => {
    setMedicines(prev =>
      prev.map(m => {
        if (m.id === medicineId) {
          addAudit(
            'Stock Adjustment',
            currentRole,
            currentUser?.name || 'Staff',
            m.facilityName,
            `Adjusted stock for ${m.name} from ${m.currentStock} to ${newStock} units.`
          );
          return { ...m, currentStock: Math.max(0, newStock) };
        }
        return m;
      })
    );
    setNotification({
      message: 'Medicine inventory stock updated.',
      type: 'info'
    });
  };

  const addMedicine = (data: Omit<MedicineItem, 'id'>): MedicineItem => {
    const newMed: MedicineItem = {
      ...data,
      id: `med-${Date.now().toString().slice(-4)}`
    };
    setMedicines(prev => [newMed, ...prev]);
    addAudit(
      'New Medicine Added',
      currentRole,
      currentUser?.name || 'Staff',
      newMed.facilityName,
      `Added ${newMed.name} (${newMed.strength}) to facility formulary.`
    );
    setNotification({
      message: `${newMed.name} added to formulary.`,
      type: 'success'
    });
    return newMed;
  };

  const dispatchEmergencyAmbulance = (data: {
    ambulanceNumber: string;
    driverName: string;
    driverPhone: string;
    patientId: string;
    patientName: string;
    patientAge: number;
    patientGender?: string;
    pickupLocation: string;
    destinationFacility: string;
    priority: 'Red (Critical)' | 'Yellow (Urgent)';
    triageReason: string;
    etaMinutes: number;
    assignedBedType?: 'ICU' | 'Oxygen Bed' | 'Ventilator' | 'Trauma Ward';
    assignedBedNumber?: string;
    vitalsSummary: string;
  }): EmergencyDispatch => {
    const newDispatch: EmergencyDispatch = {
      id: `disp-${Date.now().toString().slice(-4)}`,
      ambulanceNumber: data.ambulanceNumber,
      driverName: data.driverName,
      driverPhone: data.driverPhone,
      patientId: data.patientId,
      patientName: data.patientName,
      patientAge: data.patientAge,
      patientGender: data.patientGender || 'Unknown',
      pickupLocation: data.pickupLocation,
      destinationFacility: data.destinationFacility,
      status: 'Dispatched',
      priority: data.priority,
      triageReason: data.triageReason,
      dispatchedAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
      etaMinutes: data.etaMinutes,
      assignedBedType: data.assignedBedType,
      assignedBedNumber: data.assignedBedNumber,
      vitalsSummary: data.vitalsSummary
    };

    setEmergencyDispatches(prev => [newDispatch, ...prev]);

    addAudit(
      '108 Ambulance Dispatched',
      currentRole,
      currentUser?.name || 'Emergency Dispatcher',
      '108 Emergency Command Hub',
      `Dispatched ambulance ${data.ambulanceNumber} to ${data.pickupLocation} for ${data.patientName}. Priority: ${data.priority}. Reserved ${data.assignedBedType || 'Bed'} at ${data.destinationFacility}.`,
      data.patientId,
      data.patientName
    );

    setNotification({
      message: `🚨 108 Ambulance Dispatched for ${data.patientName}! Destination: ${data.destinationFacility}`,
      type: 'alert'
    });

    return newDispatch;
  };

  const updateDispatchStatus = (
    dispatchId: string,
    status: EmergencyDispatch['status'],
    etaMinutes?: number
  ) => {
    setEmergencyDispatches(prev =>
      prev.map(d => {
        if (d.id === dispatchId) {
          const updated = {
            ...d,
            status,
            etaMinutes: etaMinutes !== undefined ? etaMinutes : (status === 'Arrived at Emergency' ? 0 : d.etaMinutes)
          };
          addAudit(
            'Ambulance Status Updated',
            currentRole,
            currentUser?.name || 'Dispatcher',
            '108 Emergency Command',
            `Ambulance ${d.ambulanceNumber} status transitioned to: ${status}.`
          );
          return updated;
        }
        return d;
      })
    );
    setNotification({
      message: `Ambulance dispatch status updated: ${status}`,
      type: 'info'
    });
  };

  const updateBedCapacity = (
    facilityId: string,
    updates: Partial<HospitalBedCapacity>
  ) => {
    setBedCapacities(prev =>
      prev.map(b =>
        b.facilityId === facilityId
          ? { ...b, ...updates, lastUpdated: new Date().toISOString().replace('T', ' ').slice(0, 16) }
          : b
      )
    );
    setNotification({
      message: 'Facility bed capacity status updated.',
      type: 'info'
    });
  };

  const togglePatientConsent = (patientId: string) => {
    setPatients(prev =>
      prev.map(p => {
        if (p.id === patientId) {
          const nextVal = !p.hasGivenDigitalConsent;
          addAudit(
            nextVal ? 'Digital Health Consent Granted' : 'Digital Health Consent Revoked',
            'patient',
            p.name,
            'Patient ABHA Portal',
            `${p.name} updated ABHA health record sharing consent to: ${nextVal ? 'ACTIVE' : 'INACTIVE'}`,
            p.id,
            p.name
          );
          return {
            ...p,
            hasGivenDigitalConsent: nextVal
          };
        }
        return p;
      })
    );

    setNotification({
      message: 'ABHA digital consent updated.',
      type: 'info'
    });
  };

  const syncOfflineQueue = () => {
    setPendingOfflineSyncCount(0);
    addAudit(
      'Offline Data Synchronized',
      'asha',
      'Sunita Bai (ASHA)',
      'Rampur Health Sub-centre',
      'Synced 3 field patient registrations and vitals encounters to cloud health registry.'
    );
    setNotification({
      message: 'All local field records synchronized with Central Health Registry!',
      type: 'success'
    });
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY + '_patients');
    localStorage.removeItem(STORAGE_KEY + '_encounters');
    localStorage.removeItem(STORAGE_KEY + '_referrals');
    localStorage.removeItem(STORAGE_KEY + '_followups');
    localStorage.removeItem(STORAGE_KEY + '_appointments');
    localStorage.removeItem(STORAGE_KEY + '_facilities');
    localStorage.removeItem(STORAGE_KEY + '_auditlogs');
    localStorage.removeItem(STORAGE_KEY + '_medicines');
    localStorage.removeItem(STORAGE_KEY + '_dispenseRecords');
    localStorage.removeItem(STORAGE_KEY + '_emergencyDispatches');
    localStorage.removeItem(STORAGE_KEY + '_bedCapacities');

    setPatients(initialPatients);
    setEncounters(initialEncounters);
    setReferrals(initialReferrals);
    setFollowUps(initialFollowUps);
    setAppointments(initialAppointments);
    setFacilities(initialFacilities);
    setAuditLogs(initialAuditLogs);
    setMedicines(initialMedicines);
    setDispenseRecords(initialDispenseRecords);
    setEmergencyDispatches(initialDispatches);
    setBedCapacities(initialBedCapacities);
    setDemoStep(1);
    setCurrentUser(demoUsers[3]);
    setIsAuthenticated(true);
    setCurrentRole('asha');
    setSelectedPatientId('pat-101');
    setPendingOfflineSyncCount(3);
    setIsOffline(false);

    setNotification({
      message: 'Demo dataset reset to default initial state.',
      type: 'info'
    });
  };

  const t = translations[language] || translations.en;

  return (
    <HealthContext.Provider
      value={{
        currentRole,
        setCurrentRole,
        currentUser,
        isAuthenticated,
        login,
        logout,
        switchUserRole,
        availableUsers: demoUsers,
        language,
        setLanguage,
        isPostgresConnected,
        configurePostgres,
        t,
        patients,
        encounters,
        referrals,
        followUps,
        appointments,
        facilities,
        auditLogs,
        medicines,
        dispenseRecords,
        emergencyDispatches,
        bedCapacities,
        isOffline,
        setIsOffline,
        pendingOfflineSyncCount,
        syncOfflineQueue,
        selectedPatientId,
        setSelectedPatientId,
        activeTeleconsultPatient,
        setActiveTeleconsultPatient,
        selectedCasePatient,
        setSelectedCasePatient,
        addPatient,
        addAppointment,
        addEncounter,
        addFollowUp,
        recordEncounter,
        createReferral,
        acceptReferral,
        recordConsultationOutcome,
        assignFollowUp,
        completeFollowUp,
        dispenseMedicine,
        updateMedicineStock,
        addMedicine,
        dispatchEmergencyAmbulance,
        updateDispatchStatus,
        updateBedCapacity,
        togglePatientConsent,
        resetDemoData,
        demoStep,
        setDemoStep,
        notification,
        setNotification
      }}
    >
      {children}
    </HealthContext.Provider>
  );

};

export const useHealth = () => {
  const context = useContext(HealthContext);
  if (!context) {
    throw new Error('useHealth must be used within a HealthProvider');
  }
  return context;
};
