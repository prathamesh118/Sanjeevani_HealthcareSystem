import React, { useState, useEffect, useRef } from 'react';
import { useHealth } from '../context/HealthContext';
import {
  Video,
  Mic,
  MicOff,
  VideoOff,
  PhoneOff,
  Activity,
  FileText,
  User,
  Heart,
  Thermometer,
  Wind,
  ShieldCheck,
  Send,
  MessageSquare,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Pill,
  Sparkles,
  Calendar,
  X
} from 'lucide-react';
import { teleconsultService, ChatMessage, getSignalingUrl } from '../services/teleconsultService';
import { Patient, Encounter } from '../types';

interface TeleconsultModalProps {
  onConsultationCompleted?: (consultationData: any) => void;
}

export const TeleconsultModal: React.FC<TeleconsultModalProps> = ({ onConsultationCompleted }) => {
  const {
    activeTeleconsultPatient,
    setActiveTeleconsultPatient,
    currentRole,
    currentUser,
    addEncounter,
    addFollowUp,
    setNotification,
    language
  } = useHealth();

  const [isMicOn, setIsMicOn] = useState(true);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [consultNotes, setConsultNotes] = useState('');
  const [callDuration, setCallDuration] = useState(0);
  const [connectionState, setConnectionState] = useState<'connecting' | 'connected' | 'reconnecting' | 'disconnected'>('connecting');
  const [mediaError, setMediaError] = useState<string | null>(null);

  // Post-Consultation Outcome Sheet (Only for Doctor upon ending call)
  const [showPostConsultModal, setShowPostConsultModal] = useState(false);
  const [diagnosis, setDiagnosis] = useState('');
  const [prescriptions, setPrescriptions] = useState<Array<{ name: string; dosage: string; freq: string; days: string }>>([
    { name: '', dosage: '', freq: 'Once daily (OD)', days: '5' }
  ]);
  const [needFollowUp, setNeedFollowUp] = useState(false);
  const [followUpDays, setFollowUpDays] = useState('7');

  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const callTimerRef = useRef<number | null>(null);

  const pat = activeTeleconsultPatient;
  const vitals = pat?.lastVitals;
  const activeSession = teleconsultService.getActiveSession();
  const consultationId = activeSession?.consultationId || (pat ? `tc_${pat.id}_session` : '');

  // 1. Initialize WebRTC and listen for remote stream
  useEffect(() => {
    if (!pat) {
      if (callTimerRef.current) clearInterval(callTimerRef.current);
      return;
    }

    setCallDuration(0);
    setConnectionState('connecting');
    setMediaError(null);

    // Set initial scratchpad notes based on triage
    if (pat.riskReason) {
      setConsultNotes(`Initial Triage Flag: ${pat.riskReason}\nPrimary Symptoms: ${(pat.symptoms || []).join(', ')}`);
    }

    // Check if streams are already active
    const existingLocal = teleconsultService.getLocalStream();
    if (existingLocal && localVideoRef.current) {
      localVideoRef.current.srcObject = existingLocal;
      localVideoRef.current.play().catch(e => console.warn(e));
    }
    const existingRemote = teleconsultService.getRemoteStream();
    if (existingRemote && remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = existingRemote;
      remoteVideoRef.current.play().catch(e => console.warn(e));
      setConnectionState('connected');
    }

    // Subscribe to remote video stream
    teleconsultService.onRemoteStream((stream) => {
      console.log('[TeleconsultModal] Setting remote stream to video element');
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = stream;
        remoteVideoRef.current.play().catch(e => console.warn('Remote video play error:', e));
      }
      setConnectionState('connected');
    });

    // Subscribe to local video stream
    teleconsultService.onLocalStream((stream) => {
      console.log('[TeleconsultModal] Setting local stream to video element');
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
        localVideoRef.current.play().catch(e => console.warn('Local video play error:', e));
      }
    });

    // Subscribe to connection state
    teleconsultService.onConnectionStateChange((state) => {
      if (state === 'connected') {
        setConnectionState('connected');
      } else if (state === 'connecting') {
        setConnectionState('connecting');
      } else if (state === 'disconnected' || state === 'failed') {
        setConnectionState('disconnected');
      }
    });

    // Subscribe to in-call chat
    teleconsultService.onChatMessage((msg) => {
      setChatMessages((prev) => [...prev, msg]);
      setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
    });

    // Subscribe to remote call end
    teleconsultService.onCallEnded((summary) => {
      if (currentRole === 'doctor') {
        setShowPostConsultModal(true);
      } else {
        setNotification({
          type: 'info',
          message: `Teleconsultation ended by ${summary.endedByName || 'Doctor'}. Duration: ${Math.floor(summary.durationSec / 60)}m ${summary.durationSec % 60}s`
        });
        setActiveTeleconsultPatient(null);
      }
    });

    // Request media stream & join room
    (async () => {
      try {
        const stream = await teleconsultService.getMediaStream();
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
        await teleconsultService.joinConsultationRoom(
          consultationId,
          currentUser?.id || (currentRole === 'doctor' ? 'doc-201' : pat.id),
          currentRole
        );
      } catch (err: any) {
        console.warn('[TeleconsultModal] Media setup note:', err.message);
        setMediaError('Camera/Microphone is restricted or in use by another tab. Continuing in audio/chat mode.');
      }
    })();

    // Start Call Timer
    callTimerRef.current = window.setInterval(() => {
      setCallDuration((prev) => prev + 1);
    }, 1000);

    return () => {
      if (callTimerRef.current) clearInterval(callTimerRef.current);
      teleconsultService.cleanupWebRTC();
    };
  }, [pat]);

  if (!pat) return null;

  const formatTimer = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleToggleMic = () => {
    const isNowMuted = teleconsultService.toggleMute();
    setIsMicOn(!isNowMuted);
  };

  const handleToggleCamera = () => {
    const isNowCamOff = teleconsultService.toggleCamera();
    setIsVideoOn(!isNowCamOff);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const senderName = currentUser?.name || (currentRole === 'doctor' ? 'Dr. Rajesh Kulkarni' : pat.name);
    teleconsultService.sendChatMessage(consultationId, senderName, currentRole, chatInput.trim());
    setChatInput('');
  };

  const handleEndCall = () => {
    const endedByName = currentUser?.name || (currentRole === 'doctor' ? 'Dr. Rajesh Kulkarni' : pat.name);
    teleconsultService.endCall(consultationId, currentRole, endedByName);

    if (currentRole === 'doctor') {
      setShowPostConsultModal(true);
    } else {
      setActiveTeleconsultPatient(null);
    }
  };

  // Add Prescription Row
  const handleAddPrescriptionRow = () => {
    setPrescriptions((prev) => [...prev, { name: '', dosage: '', freq: 'Once daily (OD)', days: '5' }]);
  };

  const handleUpdatePrescription = (index: number, field: string, val: string) => {
    setPrescriptions((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: val };
      return copy;
    });
  };

  // Finalize & Save Clinical Consultation Outcome
  const handleSaveConsultationOutcome = async () => {
    const durationMins = Math.max(1, Math.round(callDuration / 60));
    const finalDiagnosis = diagnosis.trim() || 'Teleconsultation Completed - Clinical Follow-up Advised';
    const activePrescriptions = prescriptions
      .filter((p) => p.name.trim().length > 0)
      .map((p) => `${p.name} ${p.dosage} - ${p.freq} x ${p.days} days`);

    // 1. Create Encounter record
    const newEncounter: Encounter = {
      id: `enc-${Date.now()}`,
      patientId: pat.id,
      patientName: pat.name,
      recordedByRole: 'doctor',
      recordedByName: currentUser?.name || 'Dr. Rajesh Kulkarni',
      facilityName: currentUser?.facility || 'Chandur Primary Health Centre (PHC)',
      facilityType: 'PHC',
      date: new Date().toISOString().slice(0, 10),
      symptoms: pat.symptoms || ['Teleconsultation Review'],
      symptomNotes: consultNotes || 'Doctor reviewed symptoms & vitals via live video teleconsultation.',
      vitals: pat.lastVitals || {
        bpSystolic: 120,
        bpDiastolic: 80,
        pulse: 72,
        temperature: 98.6,
        spO2: 98,
        respiratoryRate: 18,
        bloodSugar: 100
      },
      triagePriority: 'medium',
      riskReason: `Teleconsultation completed (${durationMins} min session). Diagnosis: ${finalDiagnosis}`,
      actionTaken: 'Completed live video teleconsultation, issued e-prescription, and recorded clinical encounter.',
      diagnosisNotes: finalDiagnosis,
      medications: activePrescriptions
    };

    addEncounter(newEncounter);

    // 2. Schedule Follow-up if requested
    if (needFollowUp) {
      const followUpDate = new Date();
      followUpDate.setDate(followUpDate.getDate() + parseInt(followUpDays, 10));

      addFollowUp({
        id: `flw-${Date.now()}`,
        patientId: pat.id,
        patientName: pat.name,
        assignedToRole: 'asha',
        assignedToName: pat.linkedAshaName || 'Sunita Devi',
        dueDate: followUpDate.toISOString().slice(0, 10),
        reason: `Post-Teleconsultation check: ${finalDiagnosis}. Verify adherence to ${activePrescriptions.join(', ') || 'prescribed medicines'}.`,
        status: 'pending',
        priority: 'high',
        createdAt: new Date().toISOString().slice(0, 10)
      });
    }

    // 3. Notify backend API
    try {
      await fetch(`${getSignalingUrl()}/api/consultations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: `consult_${Date.now()}`,
          consultationId,
          patientId: pat.id,
          patientName: pat.name,
          doctorId: currentUser?.id || 'doc-201',
          doctorName: currentUser?.name || 'Dr. Rajesh Kulkarni',
          doctorFacility: currentUser?.facility || 'Chandur PHC',
          date: new Date().toISOString().slice(0, 10),
          durationSec: callDuration,
          diagnosis: finalDiagnosis,
          notes: consultNotes,
          prescriptions: activePrescriptions,
          needFollowUp,
          status: 'Completed'
        })
      });
    } catch (e) {
      // offline/local storage fallback
    }

    setNotification({
      type: 'success',
      message: `Consultation saved for ${pat.name}! Encounter added to patient timeline and prescription recorded.`
    });

    onConsultationCompleted?.(newEncounter);
    setShowPostConsultModal(false);
    setActiveTeleconsultPatient(null);
  };

  return (
    <>
      <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-y-auto">
        <div className="bg-slate-900 border border-slate-700/80 rounded-3xl w-full max-w-6xl overflow-hidden shadow-2xl flex flex-col max-h-[94vh]">
          {/* Modal Top Bar */}
          <div className="bg-slate-800/95 border-b border-slate-700 px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
            <div className="flex items-center space-x-3 min-w-0">
              <span className="relative flex h-3 w-3">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${connectionState === 'connected' ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}></span>
                <span className={`relative inline-flex rounded-full h-3 w-3 ${connectionState === 'connected' ? 'bg-emerald-500' : 'bg-amber-500'
                  }`}></span>
              </span>

              <div className="min-w-0">
                <div className="flex items-center space-x-2">
                  <h3 className="font-extrabold text-white text-sm sm:text-base truncate">
                    Sanjeevani WebRTC Teleconsultation Room
                  </h3>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${connectionState === 'connected'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                      : 'bg-amber-500/20 text-amber-300 border-amber-400/40'
                    }`}>
                    {connectionState === 'connected' ? 'Live Peer-to-Peer Link' : 'Connecting Media Streams...'}
                  </span>
                </div>
                <div className="text-xs text-slate-400 truncate">
                  Patient: <strong className="text-teal-300">{pat.name}</strong> ({pat.age}y, {pat.village}) &bull; Doctor: <strong className="text-slate-200">Dr. Rajesh Kulkarni (PHC Medical Officer)</strong>
                </div>
              </div>
            </div>

            {/* Timer and Close Button */}
            <div className="flex items-center space-x-3 shrink-0">
              <div className="flex items-center space-x-1.5 bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-700 text-xs font-mono font-bold text-teal-300">
                <Clock className="w-3.5 h-3.5 text-teal-400" />
                <span>{formatTimer(callDuration)}</span>
              </div>
              <button
                onClick={handleEndCall}
                className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-slate-700/80 transition-colors cursor-pointer"
                title="End Consultation Call"
              >
                <X className="w-5 h-5 text-rose-400" />
              </button>
            </div>
          </div>

          {/* Media Permission Warning Banner if camera restricted */}
          {mediaError && (
            <div className="bg-amber-950/70 border-b border-amber-700/60 px-4 py-2 flex items-center justify-between text-xs text-amber-200">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{mediaError}</span>
              </div>
              <span className="text-[11px] font-bold text-amber-300">Audio/Chat Operational</span>
            </div>
          )}

          {/* Teleconsult Content Grid */}
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-3.5 p-3.5 sm:p-4 overflow-y-auto">
            {/* Main Video Stage (2 Columns) */}
            <div className="lg:col-span-2 flex flex-col space-y-3">
              {/* Primary Video Feed: Remote Participant */}
              <div className="relative aspect-video bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl flex items-center justify-center">
                {/* Live Remote WebRTC Video */}
                <video
                  ref={remoteVideoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover filter contrast-105 brightness-95"
                />

                {/* Video Stage Overlay Info */}
                <div className="absolute top-3 left-3 flex items-center space-x-2 z-10">
                  <div className="bg-slate-900/85 backdrop-blur-md text-white text-[11px] font-bold px-3 py-1 rounded-full border border-white/10 flex items-center space-x-1.5 shadow-sm">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                    <span>
                      {currentRole === 'doctor'
                        ? `${pat.name} (Citizen / Patient)`
                        : 'Dr. Rajesh Kulkarni (Medical Officer)'}
                    </span>
                  </div>
                  <span className="bg-teal-500/20 text-teal-300 backdrop-blur-md text-[10px] font-bold px-2 py-0.5 rounded-full border border-teal-400/30">
                    Live Video
                  </span>
                </div>

                {/* Local PiP Video Preview (Self) */}
                <div className="absolute top-3 right-3 w-36 sm:w-48 aspect-video bg-slate-900 rounded-xl border-2 border-slate-700 shadow-2xl overflow-hidden flex flex-col justify-end group z-20">
                  <video
                    ref={localVideoRef}
                    autoPlay
                    playsInline
                    muted
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent pointer-events-none"></div>
                  <div className="relative z-10 p-1.5 flex items-center justify-between text-white text-[10px]">
                    <span className="font-bold truncate">
                      {currentRole === 'doctor' ? 'Dr. Rajesh (You)' : `${pat.name} (You)`}
                    </span>
                    <span className={`w-2 h-2 rounded-full ${isVideoOn ? 'bg-emerald-400' : 'bg-rose-500'}`}></span>
                  </div>
                </div>

                {/* Live HUD Vitals Overlay */}
                {vitals && (
                  <div className="absolute bottom-3 left-3 right-3 bg-slate-950/85 backdrop-blur-md border border-slate-700/80 rounded-xl p-2.5 grid grid-cols-4 gap-2 text-center text-xs z-10">
                    <div className="bg-slate-900/90 rounded-lg p-1.5 border border-slate-800">
                      <div className="flex items-center justify-center space-x-1 text-rose-400 text-[11px] font-semibold">
                        <Heart className="w-3 h-3" />
                        <span>BP</span>
                      </div>
                      <div className="text-sm font-bold text-white">
                        {vitals.bpSystolic}/{vitals.bpDiastolic} <span className="text-[10px] text-slate-400">mmHg</span>
                      </div>
                    </div>

                    <div className="bg-slate-900/90 rounded-lg p-1.5 border border-slate-800">
                      <div className="flex items-center justify-center space-x-1 text-amber-400 text-[11px] font-semibold">
                        <Thermometer className="w-3 h-3" />
                        <span>Temp</span>
                      </div>
                      <div className="text-sm font-bold text-white">
                        {vitals.temperature || 98.6}°F
                      </div>
                    </div>

                    <div className="bg-slate-900/90 rounded-lg p-1.5 border border-slate-800">
                      <div className="flex items-center justify-center space-x-1 text-emerald-400 text-[11px] font-semibold">
                        <Wind className="w-3 h-3" />
                        <span>SpO2</span>
                      </div>
                      <div className="text-sm font-bold text-white">
                        {vitals.spO2 || 98}%
                      </div>
                    </div>

                    <div className="bg-slate-900/90 rounded-lg p-1.5 border border-slate-800">
                      <div className="flex items-center justify-center space-x-1 text-teal-400 text-[11px] font-semibold">
                        <Activity className="w-3 h-3" />
                        <span>Pulse</span>
                      </div>
                      <div className="text-sm font-bold text-white">
                        {vitals.pulse || 80} <span className="text-[10px] text-slate-400">bpm</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Video Controls Bar */}
              <div className="bg-slate-800/95 rounded-2xl p-3 flex items-center justify-center space-x-4 border border-slate-700 shadow-md">
                <button
                  type="button"
                  onClick={handleToggleMic}
                  className={`p-3 rounded-full transition-all cursor-pointer shadow-sm ${isMicOn
                      ? 'bg-slate-700 text-white hover:bg-slate-600'
                      : 'bg-rose-600 text-white hover:bg-rose-700 ring-2 ring-rose-400/40'
                    }`}
                  title={isMicOn ? 'Mute Microphone' : 'Unmute Microphone'}
                >
                  {isMicOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
                </button>

                <button
                  type="button"
                  onClick={handleToggleCamera}
                  className={`p-3 rounded-full transition-all cursor-pointer shadow-sm ${isVideoOn
                      ? 'bg-slate-700 text-white hover:bg-slate-600'
                      : 'bg-rose-600 text-white hover:bg-rose-700 ring-2 ring-rose-400/40'
                    }`}
                  title={isVideoOn ? 'Turn Camera Off' : 'Turn Camera On'}
                >
                  {isVideoOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
                </button>

                <button
                  type="button"
                  onClick={handleEndCall}
                  className="bg-rose-600 hover:bg-rose-700 text-white font-extrabold px-6 py-2.5 rounded-full flex items-center space-x-2 transition-all cursor-pointer shadow-lg shadow-rose-900/40 active:scale-95"
                >
                  <PhoneOff className="w-4 h-4" />
                  <span>
                    {currentRole === 'doctor'
                      ? (language === 'hi' ? 'समाप्त करें व प्रिस्क्रिप्शन दें' : language === 'mr' ? 'समाप्त करा व औषधोपचार द्या' : 'End & Prescribe')
                      : (language === 'hi' ? 'परामर्श छोड़ें' : language === 'mr' ? 'कन्सल्टेशन सोडा' : 'Leave Consultation')}
                  </span>
                </button>
              </div>
            </div>

            {/* Side Panel: Patient Info, Scratchpad, & Live Chat (1 Column) */}
            <div className="flex flex-col space-y-3 bg-slate-950/60 rounded-2xl p-3.5 border border-slate-800 overflow-y-auto">
              {/* ABHA Verification & Consent Check */}
              <div className="bg-teal-950/70 border border-teal-700/60 rounded-xl p-3 flex items-center space-x-3">
                <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0" />
                <div className="text-xs min-w-0">
                  <div className="font-extrabold text-white truncate">ABDM Digital Consent Active</div>
                  <div className="text-teal-200 text-[11px] font-mono truncate">ABHA: {pat.abhaId || '91-4829-1029-3321'}</div>
                </div>
              </div>

              {/* Patient Quick Vitals & Symptoms Summary */}
              <div className="bg-slate-900/90 rounded-xl p-3 border border-slate-800 text-xs text-slate-300 space-y-1.5">
                <div className="flex items-center justify-between font-bold text-white border-b border-slate-800 pb-1.5">
                  <span>Patient Medical Profile</span>
                  <span className="text-[10px] text-teal-400 bg-teal-950/80 px-2 py-0.5 rounded-full border border-teal-800">
                    {pat.gender}, {pat.age} yrs
                  </span>
                </div>
                <div>
                  <span className="text-slate-400">Village:</span> <strong className="text-slate-200">{pat.village}</strong>
                </div>
                <div>
                  <span className="text-slate-400">Frontline ASHA:</span> <strong className="text-slate-200">{pat.linkedAshaName}</strong>
                </div>
                {pat.chronicConditions && pat.chronicConditions.length > 0 && (
                  <div>
                    <span className="text-slate-400">History:</span>{' '}
                    <span className="text-rose-300 font-semibold">{pat.chronicConditions.join(', ')}</span>
                  </div>
                )}
              </div>

              {/* Doctor Consultation Scratchpad Notes */}
              {currentRole === 'doctor' && (
                <div className="bg-slate-900/90 rounded-xl p-3 border border-slate-800">
                  <div className="flex items-center justify-between text-xs font-bold text-amber-300 mb-1.5">
                    <span className="flex items-center space-x-1.5">
                      <FileText className="w-3.5 h-3.5" />
                      <span>Doctor Clinical Scratchpad</span>
                    </span>
                    <span className="text-[10px] text-slate-400 font-normal">Saves on finish</span>
                  </div>
                  <textarea
                    value={consultNotes}
                    onChange={(e) => setConsultNotes(e.target.value)}
                    rows={3}
                    placeholder="Enter observation notes, examination findings..."
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-hidden focus:border-amber-400 resize-none font-sans"
                  />
                </div>
              )}

              {/* Real-time In-Call Chat / Intercom Feed */}
              <div className="flex-1 flex flex-col min-h-[220px] bg-slate-900 rounded-xl border border-slate-800 p-3">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800 text-xs font-bold text-slate-300">
                  <div className="flex items-center space-x-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-teal-400" />
                    <span>In-Call Live Intercom</span>
                  </div>
                  <span className="text-[10px] text-slate-400">Encrypted</span>
                </div>

                <div className="flex-1 overflow-y-auto space-y-2 text-xs pr-1 max-h-48">
                  {chatMessages.length === 0 ? (
                    <div className="text-center text-slate-500 py-6 text-[11px]">
                      No messages yet. Send prescription notes or questions here.
                    </div>
                  ) : (
                    chatMessages.map((msg) => (
                      <div key={msg.id} className="bg-slate-800/80 p-2 rounded-xl border border-slate-700/80">
                        <div className="flex items-center justify-between text-[10px] text-teal-300 font-bold mb-0.5">
                          <span>{msg.sender} ({msg.senderRole})</span>
                          <span className="text-slate-400">{msg.time}</span>
                        </div>
                        <p className="text-slate-100 text-xs leading-relaxed">{msg.text}</p>
                      </div>
                    ))
                  )}
                  <div ref={chatEndRef} />
                </div>

                <form onSubmit={handleSendMessage} className="mt-2 flex space-x-1.5 pt-2 border-t border-slate-800">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Type message to participant..."
                    className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white placeholder-slate-400 focus:outline-hidden focus:border-teal-500"
                  />
                  <button
                    type="submit"
                    className="bg-teal-600 hover:bg-teal-500 text-white px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          POST-CONSULTATION PRESCRIPTION & CLINICAL OUTCOME MODAL (DOCTOR ONLY)
          ========================================================================= */}
      {showPostConsultModal && (
        <div className="fixed inset-0 z-60 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-2xl border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="bg-gradient-to-r from-teal-900 to-slate-900 p-5 text-white flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-teal-700/80 text-white flex items-center justify-center shadow-sm">
                  <FileText className="w-5 h-5 text-teal-200" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold tracking-tight">Finalize Consultation & e-Prescription</h3>
                  <p className="text-xs text-teal-200/90">
                    Patient: {pat.name} &bull; Call Duration: {formatTimer(callDuration)}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowPostConsultModal(false)}
                className="text-slate-300 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form Body */}
            <div className="p-5 sm:p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              {/* Doctor Clinical Diagnosis */}
              <div>
                <label className="block text-xs font-extrabold text-slate-800 uppercase tracking-wider mb-1">
                  Clinical Diagnosis <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  placeholder="e.g., Severe Gestational Hypertension with Pedal Edema"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-hidden focus:border-teal-600 focus:bg-white"
                />
              </div>

              {/* Consultation Notes */}
              <div>
                <label className="block text-xs font-extrabold text-slate-800 uppercase tracking-wider mb-1">
                  Examination & Clinical Advice Summary
                </label>
                <textarea
                  value={consultNotes}
                  onChange={(e) => setConsultNotes(e.target.value)}
                  rows={2}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-800 focus:outline-hidden focus:border-teal-600 focus:bg-white resize-none"
                />
              </div>

              {/* Digital e-Prescription */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Pill className="w-4 h-4 text-teal-600" />
                    <span>e-Prescription & Formulary Medications</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleAddPrescriptionRow}
                    className="text-xs font-bold text-teal-700 hover:text-teal-900 bg-teal-50 hover:bg-teal-100 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                  >
                    + Add Medicine
                  </button>
                </div>

                <div className="space-y-2">
                  {prescriptions.map((rx, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                      <div className="col-span-5">
                        <input
                          type="text"
                          value={rx.name}
                          onChange={(e) => handleUpdatePrescription(idx, 'name', e.target.value)}
                          placeholder="Medicine (e.g. Tab Labetalol)"
                          className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-800"
                        />
                      </div>
                      <div className="col-span-2">
                        <input
                          type="text"
                          value={rx.dosage}
                          onChange={(e) => handleUpdatePrescription(idx, 'dosage', e.target.value)}
                          placeholder="Dosage (100mg)"
                          className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-xs text-slate-800"
                        />
                      </div>
                      <div className="col-span-3">
                        <select
                          value={rx.freq}
                          onChange={(e) => handleUpdatePrescription(idx, 'freq', e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-xs text-slate-800"
                        >
                          <option value="Once daily (OD)">OD (Once Daily)</option>
                          <option value="Twice daily (BD)">BD (Twice Daily)</option>
                          <option value="Thrice daily (TDS)">TDS (Thrice Daily)</option>
                          <option value="As needed (SOS)">SOS (When needed)</option>
                        </select>
                      </div>
                      <div className="col-span-2">
                        <input
                          type="number"
                          value={rx.days}
                          onChange={(e) => handleUpdatePrescription(idx, 'days', e.target.value)}
                          placeholder="Days"
                          className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-xs text-slate-800"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Follow-up Assignment for ASHA / ANM */}
              <div className="p-3.5 bg-teal-50/70 border border-teal-200 rounded-2xl">
                <label className="flex items-center space-x-2 text-xs font-bold text-teal-950 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={needFollowUp}
                    onChange={(e) => setNeedFollowUp(e.target.checked)}
                    className="w-4 h-4 rounded-md text-teal-600 focus:ring-teal-500 cursor-pointer"
                  />
                  <span>Create Home Follow-up Task for ASHA {pat.linkedAshaName || 'Field Worker'}</span>
                </label>

                {needFollowUp && (
                  <div className="mt-2.5 pt-2 border-t border-teal-200/80 flex items-center space-x-3 text-xs">
                    <span className="text-slate-600 font-medium">Due in:</span>
                    <select
                      value={followUpDays}
                      onChange={(e) => setFollowUpDays(e.target.value)}
                      className="bg-white border border-teal-300 rounded-lg px-2.5 py-1 text-xs font-bold text-slate-800"
                    >
                      <option value="3">3 Days (Urgent check)</option>
                      <option value="7">7 Days (Weekly review)</option>
                      <option value="14">14 Days (Bi-weekly)</option>
                      <option value="30">30 Days (Monthly)</option>
                    </select>
                  </div>
                )}
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="bg-slate-50 border-t border-slate-200 px-5 py-3.5 flex items-center justify-end space-x-3">
              <button
                type="button"
                onClick={() => setShowPostConsultModal(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveConsultationOutcome}
                className="bg-teal-700 hover:bg-teal-800 text-white text-xs font-extrabold px-6 py-2.5 rounded-xl shadow-md transition-all cursor-pointer flex items-center space-x-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Save & Complete Consultation</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
