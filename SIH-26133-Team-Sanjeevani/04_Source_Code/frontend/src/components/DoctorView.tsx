import React, { useState, useEffect } from 'react';
import { useHealth } from '../context/HealthContext';
import { Referral, Patient, FollowUpType, Appointment } from '../types';
import {
  Stethoscope,
  CheckCircle,
  Clock,
  AlertCircle,
  AlertTriangle,
  FileText,
  Pill,
  Video,
  User,
  Heart,
  Thermometer,
  Wind,
  Activity,
  ArrowUpDown,
  Send,
  Plus,
  Trash2,
  Calendar,
  Sparkles,
  ChevronRight,
  Hospital,
  ShieldCheck,
  Zap,
  PhoneCall,
  PhoneOff,
  Phone,
  CheckCircle2,
  X
} from 'lucide-react';
import { PatientTimelineModal } from './PatientTimelineModal';
import { teleconsultService, CallStatusUpdate } from '../services/teleconsultService';
import doctorTeleImg from '../assets/images/doctor_teleconsult_1788025790089.jpg';
import ashaCareImg from '../assets/images/asha_worker_care_1788025776530.jpg';

export const DoctorView: React.FC = () => {
  const {
    referrals,
    patients,
    currentUser,
    acceptReferral,
    recordConsultationOutcome,
    setActiveTeleconsultPatient,
    addAppointment,
    setNotification,
    setDemoStep,
    language,
    t
  } = useHealth();

  const [sortByUrgency, setSortByUrgency] = useState<boolean>(true);
  const [selectedReferral, setSelectedReferral] = useState<Referral | null>(() => {
    return referrals.find(r => r.status === 'Created' || r.status === 'Accepted') || referrals[0] || null;
  });
  const [showOutcomeModal, setShowOutcomeModal] = useState<boolean>(false);
  const [showTimelinePatient, setShowTimelinePatient] = useState<Patient | null>(null);

  // Real-time Teleconsultation Calling State
  const [callingState, setCallingState] = useState<'idle' | 'calling' | 'ringing' | 'accepted' | 'declined' | 'unavailable' | 'missed'>('idle');
  const [callingMessage, setCallingMessage] = useState<string>('');
  const [callingPatient, setCallingPatient] = useState<Patient | null>(null);

  // Schedule Appointment Modal State
  const [showScheduleModal, setShowScheduleModal] = useState<boolean>(false);
  const [schedDate, setSchedDate] = useState<string>(new Date(Date.now() + 86400000).toISOString().split('T')[0]);
  const [schedTime, setSchedTime] = useState<string>('11:00 AM');
  const [schedPurpose, setSchedPurpose] = useState<string>('Follow-up High Risk Teleconsultation');

  // Register with signaling service and listen for real-time teleconsult events
  useEffect(() => {
    if (currentUser) {
      teleconsultService.init(currentUser);
    }

    teleconsultService.onCallStatus((update) => {
      setCallingState(update.status);
      setCallingMessage(update.message || update.reason || '');
    });

    teleconsultService.onCallAccepted((session) => {
      setCallingState('accepted');
      setCallingMessage('Patient accepted the call! Entering consultation room...');
      setTimeout(() => {
        setCallingState('idle');
        const targetPat = patients.find(p => p.id === session.patientId);
        if (targetPat) {
          setActiveTeleconsultPatient(targetPat);
        }
      }, 700);
    });
  }, [currentUser, patients]);

  // Handle Initiating Call
  const handleStartCall = (patient: Patient) => {
    setCallingPatient(patient);
    setCallingState('calling');
    setCallingMessage(`Connecting to ${patient.name}...`);

    const consultationId = `tc_${patient.id}_session`;
    teleconsultService.initiateCall({
      consultationId,
      patientId: patient.id,
      patientName: patient.name,
      doctorId: currentUser?.id || 'doc-201',
      doctorName: currentUser?.name || 'Dr. Rajesh Kulkarni',
      doctorRole: 'Doctor (Medical Officer)',
      doctorFacility: currentUser?.facility || 'Chandur Primary Health Centre (PHC)',
      reason: selectedReferral?.reason || 'Clinical Triage & Teleconsultation Review',
      vitals: patient.lastVitals
    });
  };

  const handleCancelCall = () => {
    if (callingPatient) {
      teleconsultService.cancelCall(`tc_${callingPatient.id}_session`);
    }
    setCallingState('idle');
    setCallingPatient(null);
  };

  const handleConfirmSchedule = () => {
    if (!currentPatient) return;

    const newAppt: Appointment = {
      id: `apt-${Date.now()}`,
      patientId: currentPatient.id,
      patientName: currentPatient.name,
      providerName: currentUser?.name || 'Dr. Rajesh Kulkarni',
      providerRole: 'Medical Officer (PHC)',
      facilityName: currentUser?.facility || 'Chandur Primary Health Centre',
      date: schedDate,
      time: schedTime,
      type: 'teleconsult',
      status: 'Scheduled',
      purpose: schedPurpose
    };

    addAppointment(newAppt);
    setNotification({
      type: 'success',
      message: `Teleconsultation appointment scheduled for ${currentPatient.name} on ${schedDate} at ${schedTime}.`
    });
    setShowScheduleModal(false);
  };

  // Consultation Outcome Form State
  const [doctorDiagnosis, setDoctorDiagnosis] = useState('Gestational Hypertension at 28 Weeks (High Risk ANC)');
  const [doctorTreatmentPlan, setDoctorTreatmentPlan] = useState('Initiate oral antihypertensives, strict bed rest, daily kick counts, urine albumin monitoring.');
  const [prescribedMeds, setPrescribedMeds] = useState<string[]>([
    'Tab Labetalol 100mg BD (Post Meals)',
    'Tab Calcium 500mg OD',
    'Tab Folic Acid + Iron 100mg OD'
  ]);
  const [newMedInput, setNewMedInput] = useState('');
  const [doctorAdvice, setDoctorAdvice] = useState('Immediate emergency visit if severe headache, blurred vision, or epigastric pain occurs.');
  
  // Follow-up Assignment State
  const [assignFollowUpChecked, setAssignFollowUpChecked] = useState<boolean>(true);
  const [followUpType, setFollowUpType] = useState<FollowUpType>('maternal');
  const [followUpDueDate, setFollowUpDueDate] = useState<string>(
    new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0]
  );
  const [followUpInstructions, setFollowUpInstructions] = useState(
    'Check Blood Pressure with digital cuff. Verify patient is taking Labetalol 100mg BD regularly. Inspect for worsening pedal edema.'
  );


  // Multilingual Strings for Doctor OPD & Teleconsult Desk
  const docStrings = {
    doctorTitle: language === 'hi' ? 'डॉ. राजेश कुलकर्णी • चिकित्सा अधिकारी' : language === 'mr' ? 'डॉ. राजेश कुलकर्णी • वैद्यकीय अधिकारी' : 'Dr. Rajesh Kulkarni • Medical Officer',
    facilityLabel: language === 'hi' ? 'सुविधा:' : language === 'mr' ? 'आरोग्य केंद्र:' : 'Facility:',
    facilityName: language === 'hi' ? 'चांदूर प्राथमिक स्वास्थ्य केंद्र (PHC) • विशेषज्ञ टेली-परामर्श डेस्क' : language === 'mr' ? 'चांदूर प्राथमिक आरोग्य केंद्र (PHC) • विशेषज्ञ टेली-कन्सल्टेशन डेस्क' : 'Chandur Primary Health Centre (PHC) • Specialist Teleconsult Desk',
    sortByUrgency: language === 'hi' ? 'प्राथमिकता अनुसार क्रमबद्ध' : language === 'mr' ? 'प्राधान्यतेनुसार क्रमवारी' : 'Sort by Urgency',
    highToLow: language === 'hi' ? '(उच्च → निम्न)' : language === 'mr' ? '(उच्च → सामान्य)' : '(High → Low)',
    normal: language === 'hi' ? '(सामान्य)' : language === 'mr' ? '(सामान्य)' : '(Normal)',
    incomingReferrals: language === 'hi' ? 'आगमन उप-केंद्र रेफरल' : language === 'mr' ? 'प्राप्त उप-केंद्र रेफरल' : 'Incoming Sub-centre Referrals',
    cases: language === 'hi' ? 'केस' : language === 'mr' ? 'केसेस' : 'Cases',
    from: language === 'hi' ? 'प्रेषक:' : language === 'mr' ? 'कडून:' : 'From:',
    by: language === 'hi' ? 'द्वारा:' : language === 'mr' ? 'द्वारे:' : 'By:',
    status: language === 'hi' ? 'स्थिति:' : language === 'mr' ? 'स्थिती:' : 'Status:',
    urgency: language === 'hi' ? 'प्राथमिकता' : language === 'mr' ? 'प्राधान्यता' : 'Urgency',
    village: language === 'hi' ? 'गांव:' : language === 'mr' ? 'गाव:' : 'Village:',
    referredFrom: language === 'hi' ? 'रेफरल केंद्र:' : language === 'mr' ? 'रेफरल केंद्र:' : 'Referred From:',
    startVideoCall: language === 'hi' ? 'वीडियो कॉल शुरू करें' : language === 'mr' ? 'व्हिडिओ कॉल सुरू करा' : 'Start Video Call',
    startVideoConsultation: language === 'hi' ? 'वीडियो परामर्श शुरू करें' : language === 'mr' ? 'व्हिडिओ कन्सल्टेशन सुरू करा' : 'Start Video Consultation',
    schedule: language === 'hi' ? 'शेड्यूल' : language === 'mr' ? 'निश्चित करा' : 'Schedule',
    scheduleForLater: language === 'hi' ? 'बाद के लिए निर्धारित करें' : language === 'mr' ? 'नंतरसाठी निश्चित करा' : 'Schedule for Later',
    timeline: language === 'hi' ? 'टाइमलाइन' : language === 'mr' ? 'इतिहास' : 'Timeline',
    triageSummary: language === 'hi' ? 'रेफरल कारण व फ्रंटलाइन ट्राइएज सारांश' : language === 'mr' ? 'रेफरल कारण व फ्रंटलाइन ट्राइएज सारांश' : 'Referral Trigger & Frontline Triage Summary',
    patientVitals: language === 'hi' ? 'मरीज़ के शारीरिक लक्षण (वाइटल्स)' : language === 'mr' ? 'रुग्ण शारीरिक लक्षणे (व्हाइटल्स)' : 'Patient Examination & Vitals Summary',
    bp: language === 'hi' ? 'रक्तचाप (बीपी)' : language === 'mr' ? 'रक्तदाब (बीपी)' : 'BP (mmHg)',
    oxygen: language === 'hi' ? 'ऑक्सीजन (SpO2)' : language === 'mr' ? 'ऑक्सिजन (SpO2)' : 'Oxygen (SpO2)',
    temperature: language === 'hi' ? 'तापमान' : language === 'mr' ? 'तापमान' : 'Temperature',
    pulse: language === 'hi' ? 'नाड़ी गति' : language === 'mr' ? 'नाडीचे ठोके' : 'Pulse',
    pastHistory: language === 'hi' ? 'पूर्व इतिहास व सह-रुग्णता:' : language === 'mr' ? 'मागील इतिहास व आजार:' : 'Past History & Comorbidities:',
    noHistory: language === 'hi' ? 'कोई पूर्व इतिहास दर्ज नहीं।' : language === 'mr' ? 'मागील नोंदी उपलब्ध नाहीत.' : 'No prior chronic history on record.',
    subcentreOnline: language === 'hi' ? 'उप-केंद्र ऑनलाइन' : language === 'mr' ? 'उप-केंद्र ऑनलाइन' : 'Sub-centre Online',
    acceptCase: language === 'hi' ? 'केस स्वीकार करें' : language === 'mr' ? 'केस स्वीकारा' : 'Accept Referral Case',
    recordOutcome: language === 'hi' ? 'परामर्श व डिजिटल प्रिस्क्रिप्शन दर्ज करें' : language === 'mr' ? 'सल्लामसलत व डिजिटल औषधोपचार नोंदवा' : 'Record Consultation Outcome & Rx',
    viewUpdateRx: language === 'hi' ? 'प्रिस्क्रिप्शन देखें / अपडेट करें' : language === 'mr' ? 'औषधोपचार पहा / अपडेट करा' : 'View/Update Consultation Rx',
    outcomeRecorded: language === 'hi' ? 'परामर्श संपन्न व दर्ज' : language === 'mr' ? 'सल्लामसलत पूर्ण व नोंदवले' : 'Consultation Outcome Recorded',
    completedBadge: language === 'hi' ? 'पूर्ण' : language === 'mr' ? 'पूर्ण' : 'Completed',
    diagnosis: language === 'hi' ? 'निदान:' : language === 'mr' ? 'निदान:' : 'Diagnosis:',
    treatment: language === 'hi' ? 'उपचार:' : language === 'mr' ? 'उपचार:' : 'Treatment:',
    advice: language === 'hi' ? 'सलाह:' : language === 'mr' ? 'सल्ला:' : 'Advice:',
    noSelection: language === 'hi' ? 'केस विवरण देखने के लिए बाईं सूची से एक रेफरल चुनें।' : language === 'mr' ? 'केस तपशील पाहण्यासाठी डाव्या यादीतून रेफरल निवडा.' : 'Select a referral from the list on the left to review case details.'
  };

  // Sort referrals by urgency
  const urgencyWeight = { emergency: 4, high: 3, medium: 2, low: 1 };
  const sortedReferrals = [...referrals].sort((a, b) => {
    if (sortByUrgency) {
      return (urgencyWeight[b.urgency] || 0) - (urgencyWeight[a.urgency] || 0);
    }
    return 0;
  });

  const currentPatient = selectedReferral
    ? patients.find(p => p.id === selectedReferral.patientId)
    : null;

  const handleAddMed = () => {
    if (!newMedInput.trim()) return;
    setPrescribedMeds(prev => [...prev, newMedInput.trim()]);
    setNewMedInput('');
  };

  const handleRemoveMed = (idx: number) => {
    setPrescribedMeds(prev => prev.filter((_, i) => i !== idx));
  };

  const handleAcceptCase = () => {
    if (!selectedReferral) return;
    acceptReferral(selectedReferral.id, 'Dr. Rajesh Kulkarni (Medical Officer)');
  };

  const handleSaveConsultationOutcome = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReferral) return;

    recordConsultationOutcome(
      selectedReferral.id,
      {
        doctorName: 'Dr. Rajesh Kulkarni (Medical Officer)',
        diagnosis: doctorDiagnosis,
        treatmentPlan: doctorTreatmentPlan,
        prescribedMedicines: prescribedMeds,
        advice: doctorAdvice
      },
      assignFollowUpChecked
        ? {
            type: followUpType,
            dueDate: followUpDueDate,
            instructions: followUpInstructions,
            assignedToAshaName: currentPatient?.linkedAshaName || 'Sunita Bai'
          }
        : undefined
    );

    setShowOutcomeModal(false);
    // Advances to step 3 in SIH continuity of care demo
    setDemoStep(3);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner with Doctor Info */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center space-x-3.5">
          <div className="w-12 h-12 rounded-xl bg-teal-800 text-teal-100 flex items-center justify-center font-bold text-xl shadow-md">
            RK
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                {docStrings.doctorTitle}
              </h2>
              <span className="bg-teal-100 text-teal-900 text-xs font-bold px-2.5 py-0.5 rounded-full">
                MBBS, DNB
              </span>
            </div>
            <p className="text-xs text-slate-600">
              {docStrings.facilityLabel} <strong>{docStrings.facilityName}</strong>
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setSortByUrgency(!sortByUrgency)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 ${
              sortByUrgency
                ? 'bg-teal-50 border-teal-300 text-teal-900'
                : 'bg-white border-slate-300 text-slate-700'
            }`}
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
            <span>{docStrings.sortByUrgency} {sortByUrgency ? docStrings.highToLow : docStrings.normal}</span>
          </button>
        </div>
      </div>

      {/* Grid: Referral Queue (Left) & Deep Patient Case View (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Referral Queue List (5 Cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
              <Hospital className="w-4 h-4 text-teal-700" />
              <span>{docStrings.incomingReferrals}</span>
            </h3>
            <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
              {referrals.length} {docStrings.cases}
            </span>
          </div>

          <div className="space-y-2.5 max-h-[620px] overflow-y-auto pr-1">
            {sortedReferrals.map(ref => {
              const isSelected = selectedReferral?.id === ref.id;
              return (
                <div
                  key={ref.id}
                  onClick={() => setSelectedReferral(ref)}
                  className={`p-3.5 rounded-xl border-2 transition-all cursor-pointer text-left ${
                    isSelected
                      ? 'bg-teal-50/90 border-teal-600 ring-1 ring-teal-600/40 shadow-sm'
                      : 'bg-slate-50/70 border-slate-200 hover:bg-slate-100/80'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center space-x-2">
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded-md uppercase ${
                        ref.urgency === 'emergency' ? 'bg-rose-600 text-white' :
                        ref.urgency === 'high' ? 'bg-amber-500 text-slate-950' : 'bg-teal-600 text-white'
                      }`}>
                        {ref.urgency}
                      </span>
                      <span className="font-bold text-sm text-slate-900">{ref.patientName}</span>
                      <span className="text-xs text-slate-500 font-medium">({ref.patientAge}y, {ref.patientGender})</span>
                    </div>

                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      ref.status === 'Completed' ? 'bg-emerald-100 text-emerald-800' :
                      ref.status === 'Accepted' ? 'bg-teal-100 text-teal-800' :
                      ref.status === 'In Progress' ? 'bg-indigo-100 text-indigo-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {ref.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 line-clamp-2 font-medium">
                    {ref.reason}
                  </p>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2 pt-2 border-t border-slate-200/80">
                    <span>{docStrings.from} <strong>{ref.fromFacility.split('(')[0]}</strong></span>
                    <span>{docStrings.by} {ref.referredByName}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Case Details & Clinical Action Panel (7 Cols) */}
        <div className="lg:col-span-7">
          {selectedReferral ? (
            <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-5">
              {/* Top Case Action Strip */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-slate-900 text-white rounded-xl">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-mono font-bold bg-teal-800 text-teal-100 px-2 py-0.5 rounded">
                      #{selectedReferral.id}
                    </span>
                    <span className={`text-xs font-black uppercase px-2 py-0.5 rounded ${
                      selectedReferral.urgency === 'emergency' ? 'bg-rose-600 text-white' :
                      selectedReferral.urgency === 'high' ? 'bg-amber-500 text-slate-950' : 'bg-teal-600 text-white'
                    }`}>
                      {selectedReferral.urgency} Urgency
                    </span>
                    <span className="text-xs text-slate-300">{docStrings.status} <strong>{selectedReferral.status}</strong></span>
                  </div>
                  <h3 className="text-xl font-bold text-white mt-1">
                    {selectedReferral.patientName} ({selectedReferral.patientAge}y, {selectedReferral.patientGender})
                  </h3>
                  <div className="text-xs text-slate-300">
                    {docStrings.village} {selectedReferral.patientVillage} &bull; {docStrings.referredFrom} {selectedReferral.fromFacility}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {currentPatient && (
                    <button
                      onClick={() => handleStartCall(currentPatient)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-3.5 py-2 rounded-xl transition-all cursor-pointer flex items-center space-x-1.5 shadow-sm active:scale-95"
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>{docStrings.startVideoCall}</span>
                    </button>
                  )}

                  {currentPatient && (
                    <button
                      onClick={() => setShowScheduleModal(true)}
                      className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-semibold text-xs px-3 py-2 rounded-xl transition-colors cursor-pointer flex items-center space-x-1"
                    >
                      <Calendar className="w-3.5 h-3.5 text-teal-300" />
                      <span>{docStrings.schedule}</span>
                    </button>
                  )}

                  {currentPatient && (
                    <button
                      onClick={() => setShowTimelinePatient(currentPatient)}
                      className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-semibold text-xs px-3 py-2 rounded-xl transition-colors cursor-pointer flex items-center space-x-1"
                    >
                      <Activity className="w-3.5 h-3.5 text-teal-400" />
                      <span>{docStrings.timeline}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Referral Reason & Clinical Summary */}
              <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-4 space-y-2">
                <div className="text-xs font-bold text-amber-950 uppercase tracking-wide flex items-center space-x-1.5">
                  <AlertCircle className="w-4 h-4 text-amber-600" />
                  <span>{docStrings.triageSummary}</span>
                </div>
                <p className="text-sm font-semibold text-slate-900">
                  {selectedReferral.reason}
                </p>
                {selectedReferral.clinicalSummary && (
                  <p className="text-xs text-slate-700 bg-white/80 p-2.5 rounded-lg border border-amber-200/60">
                    {selectedReferral.clinicalSummary}
                  </p>
                )}
                <div className="text-[11px] text-slate-600 flex items-center justify-between pt-1">
                  <span>Referred by: <strong>{selectedReferral.referredByName} ({selectedReferral.referredByRole.toUpperCase()})</strong></span>
                  <span>Date: {selectedReferral.createdAt}</span>
                </div>
              </div>

              {/* Patient Vitals & Medical History Card */}
              {currentPatient && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                  <div className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Recorded Baseline Vitals &amp; Medical History
                  </div>

                  {currentPatient.lastVitals && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      <div className="bg-white p-2 rounded-lg border border-slate-200">
                        <span className="text-slate-500 text-[10px] block">BP (mmHg)</span>
                        <strong className="text-rose-700 text-sm font-extrabold">
                          {currentPatient.lastVitals.bpSystolic}/{currentPatient.lastVitals.bpDiastolic}
                        </strong>
                      </div>
                      <div className="bg-white p-2 rounded-lg border border-slate-200">
                        <span className="text-slate-500 text-[10px] block">Oxygen (SpO2)</span>
                        <strong className="text-emerald-700 text-sm font-extrabold">
                          {currentPatient.lastVitals.spO2 || 98}%
                        </strong>
                      </div>
                      <div className="bg-white p-2 rounded-lg border border-slate-200">
                        <span className="text-slate-500 text-[10px] block">Temperature</span>
                        <strong className="text-slate-900 text-sm font-extrabold">
                          {currentPatient.lastVitals.temperature || 98.6}°F
                        </strong>
                      </div>
                      <div className="bg-white p-2 rounded-lg border border-slate-200">
                        <span className="text-slate-500 text-[10px] block">Pulse</span>
                        <strong className="text-slate-900 text-sm font-extrabold">
                          {currentPatient.lastVitals.pulse || 80} bpm
                        </strong>
                      </div>
                    </div>
                  )}

                  <div className="text-xs text-slate-700 bg-white p-2.5 rounded-lg border border-slate-200">
                    <span className="font-bold text-slate-900">Past History &amp; Comorbidities: </span>
                    {currentPatient.medicalHistory || 'No prior chronic history on record.'}
                  </div>
                </div>
              )}

              {/* Teleconsultation Video Launch Banner with Real Photo */}
              <div className="bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 rounded-2xl p-4 text-white border border-teal-800/40 shadow-sm relative overflow-hidden flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-white/20 shadow-md">
                    <img
                      src={doctorTeleImg}
                      alt="Doctor Teleconsultation"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 to-transparent"></div>
                    <div className="absolute bottom-1 right-1 w-3 h-3 rounded-full bg-emerald-400 border border-slate-900 animate-pulse"></div>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-extrabold bg-teal-500/30 text-teal-300 px-2 py-0.5 rounded-full uppercase tracking-wider border border-teal-400/30">
                        eSanjeevani / ABDM Telemedicine
                      </span>
                      <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                        Sub-centre Online
                      </span>
                    </div>
                    <h4 className="font-extrabold text-sm text-white mt-1">
                      Start Video Teleconsultation with {selectedReferral.patientName}
                    </h4>
                    <p className="text-[11px] text-slate-300">
                      Live connection assisted by ASHA {selectedReferral.referredByName} with real-time HUD vitals
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                  <button
                    onClick={() => {
                      if (currentPatient) {
                        handleStartCall(currentPatient);
                      }
                    }}
                    className="flex-1 sm:flex-initial bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-extrabold text-xs px-5 py-3 rounded-xl transition-all cursor-pointer flex items-center justify-center space-x-2 shadow-md hover:scale-105 active:scale-95"
                  >
                    <Video className="w-4 h-4" />
                    <span>{docStrings.startVideoConsultation}</span>
                  </button>
                  <button
                    onClick={() => setShowScheduleModal(true)}
                    className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-xs px-4 py-3 rounded-xl transition-colors cursor-pointer flex items-center justify-center space-x-1.5"
                  >
                    <Calendar className="w-3.5 h-3.5 text-teal-400" />
                    <span>{docStrings.scheduleForLater}</span>
                  </button>
                </div>
              </div>

              {/* Action Buttons: Accept Referral & Record Outcome */}
              <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row gap-3">
                {selectedReferral.status === 'Created' && (
                  <button
                    onClick={handleAcceptCase}
                    className="flex-1 bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm py-3 px-4 rounded-xl transition-colors cursor-pointer flex items-center justify-center space-x-2 shadow-xs"
                  >
                    <CheckCircle className="w-4 h-4 text-teal-200" />
                    <span>{docStrings.acceptCase}</span>
                  </button>
                )}

                <button
                  onClick={() => {
                    if (selectedReferral.status === 'Created') {
                      handleAcceptCase();
                    }
                    setShowOutcomeModal(true);
                  }}
                  className="flex-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-sm py-3 px-4 rounded-xl transition-colors cursor-pointer flex items-center justify-center space-x-2 shadow-md"
                >
                  <Stethoscope className="w-4 h-4" />
                  <span>
                    {selectedReferral.status === 'Completed' ? docStrings.viewUpdateRx : docStrings.recordOutcome}
                  </span>
                </button>
              </div>

              {/* If Completed, show previous outcome */}
              {selectedReferral.consultationOutcome && (
                <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-emerald-950">
                    <span>Consultation Outcome Recorded ({selectedReferral.consultationOutcome.doctorName})</span>
                    <span className="bg-emerald-200 text-emerald-900 px-2 py-0.5 rounded">Completed</span>
                  </div>
                  <div className="text-xs text-emerald-900">
                    <strong>Diagnosis:</strong> {selectedReferral.consultationOutcome.diagnosis}
                  </div>
                  <div className="text-xs text-slate-700">
                    <strong>Treatment:</strong> {selectedReferral.consultationOutcome.treatmentPlan}
                  </div>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {selectedReferral.consultationOutcome.prescribedMedicines.map((m, i) => (
                      <span key={i} className="bg-white border border-emerald-300 text-emerald-800 text-[11px] font-medium px-2 py-0.5 rounded flex items-center space-x-1">
                        <Pill className="w-2.5 h-2.5" />
                        <span>{m}</span>
                      </span>
                    ))}
                  </div>
                  <div className="text-xs text-emerald-800 italic">
                    <strong>Advice:</strong> {selectedReferral.consultationOutcome.advice}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-12 text-center text-slate-500 border border-slate-200">
              Select a referral from the list on the left to review case details.
            </div>
          )}
        </div>
      </div>

      {/* Modal: Record Consultation Outcome, Rx, and Assign ASHA Follow-up */}
      {showOutcomeModal && selectedReferral && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl border border-slate-200 max-h-[92vh] flex flex-col">
            <div className="bg-teal-900 text-white px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold">Medical Officer Consultation &amp; Prescription (Rx)</h3>
                <p className="text-xs text-teal-200">Patient: {selectedReferral.patientName} &bull; Ref #{selectedReferral.id}</p>
              </div>
              <button onClick={() => setShowOutcomeModal(false)} className="text-teal-300 hover:text-white text-lg">
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveConsultationOutcome} className="p-6 space-y-4 text-xs overflow-y-auto flex-1">
              <div>
                <label className="font-bold text-slate-800 block mb-1">Clinical Diagnosis *</label>
                <input
                  type="text"
                  required
                  value={doctorDiagnosis}
                  onChange={e => setDoctorDiagnosis(e.target.value)}
                  placeholder="e.g. Gestational Hypertension 28wks ANC"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-sm font-bold text-slate-900 focus:outline-hidden focus:border-teal-600"
                />
              </div>

              <div>
                <label className="font-bold text-slate-800 block mb-1">Treatment Plan &amp; Clinical Impression</label>
                <textarea
                  value={doctorTreatmentPlan}
                  onChange={e => setDoctorTreatmentPlan(e.target.value)}
                  rows={2}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs text-slate-900 focus:outline-hidden focus:border-teal-600"
                />
              </div>

              {/* Prescribed Medicines Builder */}
              <div>
                <label className="font-bold text-slate-800 block mb-1">Prescribed Medicines (Rx)</label>
                <div className="flex space-x-2 mb-2">
                  <input
                    type="text"
                    value={newMedInput}
                    onChange={e => setNewMedInput(e.target.value)}
                    placeholder="Add medicine (e.g. Tab Labetalol 100mg BD)..."
                    className="flex-1 bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs text-slate-900"
                  />
                  <button
                    type="button"
                    onClick={handleAddMed}
                    className="bg-teal-700 hover:bg-teal-800 text-white font-bold px-3 py-1.5 rounded-lg flex items-center space-x-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {prescribedMeds.map((med, idx) => (
                    <span key={idx} className="bg-teal-50 border border-teal-300 text-teal-900 text-xs font-semibold px-2.5 py-1 rounded-lg flex items-center space-x-1.5">
                      <Pill className="w-3 h-3 text-teal-600" />
                      <span>{med}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveMed(idx)}
                        className="text-slate-400 hover:text-rose-600 ml-1 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-800 block mb-1">Doctor Advice &amp; Warning Signs</label>
                <input
                  type="text"
                  value={doctorAdvice}
                  onChange={e => setDoctorAdvice(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs text-slate-900 focus:outline-hidden focus:border-teal-600"
                />
              </div>

              {/* Crucial Section: Assign Home Follow-Up to Village ASHA */}
              <div className="bg-amber-50/80 border-2 border-amber-300 rounded-xl p-4 space-y-3">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="followupCheck"
                    checked={assignFollowUpChecked}
                    onChange={e => setAssignFollowUpChecked(e.target.checked)}
                    className="w-4 h-4 text-amber-600 rounded focus:ring-amber-500 cursor-pointer"
                  />
                  <label htmlFor="followupCheck" className="font-bold text-amber-950 text-xs cursor-pointer flex items-center space-x-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    <span>Assign Home Follow-up Task to Village ASHA ({currentPatient?.linkedAshaName || 'Sunita Bai'})</span>
                  </label>
                </div>

                {assignFollowUpChecked && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Follow-up Category</label>
                      <select
                        value={followUpType}
                        onChange={e => setFollowUpType(e.target.value as FollowUpType)}
                        className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs font-semibold"
                      >
                        <option value="maternal">Maternal (ANC/PNC)</option>
                        <option value="chronic">Chronic NCD (Diabetes/HTN)</option>
                        <option value="child">Child / Pediatric</option>
                        <option value="post-referral">Post-Referral Check</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Due Date</label>
                      <input
                        type="date"
                        value={followUpDueDate}
                        onChange={e => setFollowUpDueDate(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs font-semibold"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="font-bold text-slate-700 block mb-1">Instructions for ASHA Worker:</label>
                      <textarea
                        value={followUpInstructions}
                        onChange={e => setFollowUpInstructions(e.target.value)}
                        rows={2}
                        className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs text-slate-900 focus:outline-hidden focus:border-amber-400"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowOutcomeModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-bold hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs sm:text-sm shadow-md cursor-pointer flex items-center space-x-1.5"
                >
                  <CheckCircle className="w-4 h-4 text-teal-200" />
                  <span>Finalize Consultation &amp; Dispatch Task</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Live Teleconsultation Outgoing Call Status */}
      {callingState !== 'idle' && callingPatient && (
        <div className="fixed inset-0 z-60 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-6 sm:p-8 max-w-md w-full text-center shadow-2xl text-white animate-in fade-in zoom-in-95 duration-150">
            <div className="relative mx-auto w-24 h-24 mb-5 flex items-center justify-center">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                callingState === 'declined' || callingState === 'unavailable'
                  ? 'bg-rose-500'
                  : 'bg-emerald-400'
              }`}></span>
              <div className="relative w-20 h-20 rounded-2xl bg-teal-800 text-white flex items-center justify-center text-3xl font-extrabold shadow-lg border-2 border-teal-400/40">
                {callingPatient.name.charAt(0)}
              </div>
            </div>

            <div className="inline-block px-3 py-1 rounded-full text-xs font-bold mb-2 uppercase tracking-wider bg-teal-500/20 text-teal-300 border border-teal-400/30">
              {callingState === 'calling' && 'Connecting Link...'}
              {callingState === 'ringing' && 'Ringing on Patient Device...'}
              {callingState === 'accepted' && 'Patient Accepted! Joining Room...'}
              {callingState === 'declined' && 'Call Declined'}
              {callingState === 'unavailable' && 'Patient Offline'}
              {callingState === 'missed' && 'Call Unanswered'}
            </div>

            <h3 className="text-xl font-extrabold">{callingPatient.name}</h3>
            <p className="text-xs text-slate-400 mt-1">
              Village: {callingPatient.village} &bull; ABHA: {callingPatient.abhaId}
            </p>

            <p className="text-xs text-slate-300 my-4 bg-slate-800/80 p-3 rounded-xl border border-slate-700/80">
              {callingMessage || (callingState === 'ringing' ? 'Waiting for patient to accept video call...' : 'Establishing secure teleconsultation session...')}
            </p>

            <div className="flex items-center justify-center space-x-3 pt-2">
              {(callingState === 'declined' || callingState === 'unavailable' || callingState === 'missed') ? (
                <>
                  <button
                    onClick={() => {
                      setCallingState('idle');
                      setShowScheduleModal(true);
                    }}
                    className="bg-teal-700 hover:bg-teal-800 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center space-x-1.5"
                  >
                    <Calendar className="w-3.5 h-3.5 text-teal-200" />
                    <span>Schedule Appointment</span>
                  </button>
                  <button
                    onClick={() => setCallingState('idle')}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs px-4 py-2.5 rounded-xl"
                  >
                    Close
                  </button>
                </>
              ) : (
                <button
                  onClick={handleCancelCall}
                  className="bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs px-5 py-2.5 rounded-full transition-all cursor-pointer flex items-center space-x-1.5 shadow-md shadow-rose-900/40"
                >
                  <PhoneOff className="w-4 h-4" />
                  <span>Cancel Call</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal: Schedule Teleconsultation Appointment */}
      {showScheduleModal && currentPatient && (
        <div className="fixed inset-0 z-60 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-gradient-to-r from-teal-900 to-slate-900 p-5 text-white flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-teal-700 text-white flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-teal-200" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold">Schedule Video Teleconsultation</h3>
                  <p className="text-xs text-teal-200/90">Patient: {currentPatient.name}</p>
                </div>
              </div>
              <button
                onClick={() => setShowScheduleModal(false)}
                className="text-slate-300 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-4 text-xs">
              <div>
                <label className="block font-extrabold text-slate-800 uppercase tracking-wider mb-1">
                  Consultation Date
                </label>
                <input
                  type="date"
                  value={schedDate}
                  onChange={(e) => setSchedDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-bold text-slate-900 focus:outline-hidden focus:border-teal-600 focus:bg-white"
                />
              </div>

              <div>
                <label className="block font-extrabold text-slate-800 uppercase tracking-wider mb-1">
                  Time Slot
                </label>
                <select
                  value={schedTime}
                  onChange={(e) => setSchedTime(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-bold text-slate-900 focus:outline-hidden focus:border-teal-600 focus:bg-white"
                >
                  <option value="10:00 AM">10:00 AM (Morning OPD)</option>
                  <option value="11:30 AM">11:30 AM (Morning Tele-Slot)</option>
                  <option value="02:00 PM">02:00 PM (Afternoon Clinic)</option>
                  <option value="03:30 PM">03:30 PM (Specialist Review)</option>
                  <option value="05:00 PM">05:00 PM (Evening Tele-OPD)</option>
                </select>
              </div>

              <div>
                <label className="block font-extrabold text-slate-800 uppercase tracking-wider mb-1">
                  Consultation Purpose &amp; Pre-requisite
                </label>
                <textarea
                  value={schedPurpose}
                  onChange={(e) => setSchedPurpose(e.target.value)}
                  rows={2}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 focus:outline-hidden focus:border-teal-600 focus:bg-white resize-none"
                />
              </div>

              <div className="p-3 bg-teal-50 border border-teal-200 rounded-xl text-teal-900 text-[11px] leading-relaxed">
                Appointment will be added to the patient's ABDM portal and linked ASHA {currentPatient.linkedAshaName} will be notified to assist with diagnostics.
              </div>
            </div>

            <div className="bg-slate-50 border-t border-slate-200 px-5 py-3.5 flex items-center justify-end space-x-3">
              <button
                type="button"
                onClick={() => setShowScheduleModal(false)}
                className="px-4 py-2 font-bold text-slate-600 hover:text-slate-900"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmSchedule}
                className="bg-teal-700 hover:bg-teal-800 text-white font-extrabold text-xs px-5 py-2.5 rounded-xl shadow-md transition-all cursor-pointer flex items-center space-x-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirm &amp; Notify Patient</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {showTimelinePatient && (
        <PatientTimelineModal
          patient={showTimelinePatient}
          onClose={() => setShowTimelinePatient(null)}
        />
      )}
    </div>
  );
};
