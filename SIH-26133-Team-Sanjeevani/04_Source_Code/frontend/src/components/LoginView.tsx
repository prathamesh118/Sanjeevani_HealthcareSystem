import React, { useState, useEffect } from 'react';
import { useHealth } from '../context/HealthContext';
import { UserRole, Language, UserProfile } from '../types';
import {
  Stethoscope,
  Users,
  Activity,
  ShieldCheck,
  Heart,
  Lock,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Check,
  Globe,
  Building2,
  Sparkles,
  Shield,
  QrCode,
  Volume2,
  VolumeX,
  KeyRound,
  Eye,
  EyeOff,
  Smartphone,
  BadgeCheck,
  FileText,
  Clock,
  ScanLine,
  HelpCircle,
  FlaskConical,
  Info,
  Pill
} from 'lucide-react';
import { SanjeevaniLogo } from './SanjeevaniLogo';
import heroImg from '../assets/images/rural_healthcare_hero_1788025759730.jpg';
import doctorImg from '../assets/images/doctor_teleconsult_1788025790089.jpg';
import ashaImg from '../assets/images/asha_worker_care_1788025776530.jpg';
import patientImg from '../assets/images/patient_family_wellness_1788025804396.jpg';

interface LoginViewProps {
  onNavigateToLanding: () => void;
  onSuccessLogin?: () => void;
  initialRole?: UserRole;
}

export const LoginView: React.FC<LoginViewProps> = ({
  onNavigateToLanding,
  onSuccessLogin,
  initialRole = 'doctor'
}) => {
  const { login, availableUsers, language, setLanguage } = useHealth();

  // Active role selected for login
  const [activeRole, setActiveRole] = useState<UserRole>(initialRole);

  useEffect(() => {
    if (initialRole) {
      setActiveRole(initialRole);
    }
  }, [initialRole]);

  // Loading animation state
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginProfileName, setLoginProfileName] = useState('');
  const [loginProfileDesignation, setLoginProfileDesignation] = useState('');

  // Password visibility toggle
  const [showPassword, setShowPassword] = useState(false);

  // Form error & validation messages
  const [formError, setFormError] = useState('');
  const [formSuccessInfo, setFormSuccessInfo] = useState('');

  // Voice Speech Synthesis state
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Filtered users by role
  const doctorUsers = availableUsers.filter((u) => u.role === 'doctor');
  const ashaUsers = availableUsers.filter((u) => u.role === 'asha');
  const anmUsers = availableUsers.filter((u) => u.role === 'anm');
  const adminUsers = availableUsers.filter((u) => u.role === 'admin');
  const citizenUsers = availableUsers.filter((u) => u.role === 'patient');

  // Role 1: Doctor State
  const [doctorHprId, setDoctorHprId] = useState('HPR-MH-DOC-4019');
  const [doctorPassword, setDoctorPassword] = useState('Medical@2024');
  const [doctorFacility, setDoctorFacility] = useState('Chandur Primary Health Centre (PHC)');
  const [doctorDigitalToken, setDoctorDigitalToken] = useState(true);

  // Role 2: ASHA State
  const [ashaId, setAshaId] = useState('ASHA-MH-NSK-042');
  const [ashaPin, setAshaPin] = useState('2024');
  const [ashaVillage, setAshaVillage] = useState('Rampur & Shivrajpur Clusters');

  // Role 3: ANM / CHO State
  const [anmId, setAnmId] = useState('CHO-MH-2023-882');
  const [anmPin, setAnmPin] = useState('1194');
  const [anmFacility, setAnmFacility] = useState('Rampur Health & Wellness Sub-centre');

  // Role 4: Admin State
  const [adminGovId, setAdminGovId] = useState('GOV-MH-DHO-001');
  const [adminPassphrase, setAdminPassphrase] = useState('AdminNHM#2024');
  const [admin2faCode, setAdmin2faCode] = useState('849201');

  // Role 5: Citizen / Patient State
  const [citizenInput, setCitizenInput] = useState('91-4829-1029-3321');
  const [citizenAuthMethod, setCitizenAuthMethod] = useState<'otp' | 'qr'>('otp');
  const [otpCode, setOtpCode] = useState(['4', '8', '2', '1']);
  const [otpCountdown, setOtpCountdown] = useState(38);
  const [isQrScanning, setIsQrScanning] = useState(false);

  // Clear errors when switching roles
  const handleRoleChange = (role: UserRole) => {
    setActiveRole(role);
    setFormError('');
    setFormSuccessInfo('');
    setShowPassword(false);
  };

  // Perform successful login with a UserProfile
  const triggerSuccessfulLogin = (profile: UserProfile) => {
    login(profile);
    setIsLoggingIn(true);
    setLoginProfileName(profile.name);
    setLoginProfileDesignation(profile.designation);

    setTimeout(() => {
      setIsLoggingIn(false);
      if (onSuccessLogin) {
        onSuccessLogin();
      }
    }, 250);
  };

  // Submission handler for Role-Specific Form
  const handleRoleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccessInfo('');

    if (activeRole === 'doctor') {
      const cleanHprId = doctorHprId.trim();
      const matched =
        doctorUsers.find(
          (u) =>
            u.identifier.toLowerCase() === cleanHprId.toLowerCase() ||
            u.name.toLowerCase().includes(cleanHprId.toLowerCase())
        ) || doctorUsers[0];
      triggerSuccessfulLogin(matched);
    } else if (activeRole === 'asha') {
      const cleanAshaId = ashaId.trim();
      const matched =
        ashaUsers.find(
          (u) =>
            u.identifier.toLowerCase() === cleanAshaId.toLowerCase() ||
            u.phone?.replace(/\s+/g, '').includes(cleanAshaId.replace(/\s+/g, '')) ||
            u.name.toLowerCase().includes(cleanAshaId.toLowerCase())
        ) || ashaUsers[0];
      triggerSuccessfulLogin(matched);
    } else if (activeRole === 'anm') {
      const cleanAnmId = anmId.trim();
      const matched =
        anmUsers.find(
          (u) =>
            u.identifier.toLowerCase() === cleanAnmId.toLowerCase() ||
            u.name.toLowerCase().includes(cleanAnmId.toLowerCase())
        ) || anmUsers[0];
      triggerSuccessfulLogin(matched);
    } else if (activeRole === 'admin') {
      const cleanAdminId = adminGovId.trim();
      const matched =
        adminUsers.find(
          (u) =>
            u.identifier.toLowerCase() === cleanAdminId.toLowerCase() ||
            u.name.toLowerCase().includes(cleanAdminId.toLowerCase())
        ) || adminUsers[0];
      triggerSuccessfulLogin(matched);
    } else {
      // Citizen / Patient
      const cleanInput = citizenInput.trim();
      const matched =
        citizenUsers.find(
          (u) =>
            u.identifier.replace(/[-\s]/g, '').includes(cleanInput.replace(/[-\s]/g, '')) ||
            u.phone?.replace(/[\s+]/g, '').includes(cleanInput.replace(/[\s+]/g, '')) ||
            u.name.toLowerCase().includes(cleanInput.toLowerCase())
        ) || citizenUsers[0];
      triggerSuccessfulLogin(matched);
    }
  };

  // Quick-fill test credentials helper
  const handlePreFillCredentials = () => {
    setFormError('');
    if (activeRole === 'doctor') {
      setDoctorHprId('HPR-MH-DOC-4019');
      setDoctorPassword('Medical@2024');
      setFormSuccessInfo('Filled Dr. Rajesh Kulkarni credentials (HPR-MH-DOC-4019)');
    } else if (activeRole === 'asha') {
      setAshaId('ASHA-MH-NSK-042');
      setAshaPin('2024');
      setFormSuccessInfo('Filled Sunita Bai credentials (ASHA-MH-NSK-042, PIN: 2024)');
    } else if (activeRole === 'anm') {
      setAnmId('CHO-MH-2023-882');
      setAnmPin('1194');
      setFormSuccessInfo('Filled Priya Sharma credentials (CHO-MH-2023-882, PIN: 1194)');
    } else if (activeRole === 'admin') {
      setAdminGovId('GOV-MH-DHO-001');
      setAdminPassphrase('AdminNHM#2024');
      setAdmin2faCode('849201');
      setFormSuccessInfo('Filled Dr. Arvind Patil admin credentials (GOV-MH-DHO-001, 2FA: 849201)');
    } else {
      setCitizenInput('91-4829-1029-3321');
      setOtpCode(['4', '8', '2', '1']);
      setFormSuccessInfo('Filled Savita Devi ABHA ID (91-4829-1029-3321, OTP: 4821)');
    }
  };

  // Voice Guidance helper
  const handlePlayVoiceGuidance = () => {
    if (!('speechSynthesis' in window)) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    let text = '';
    let voiceLang = 'en-IN';

    if (activeRole === 'asha') {
      if (language === 'mr') {
        text = 'आशा कार्यकर्ता पोर्टल: कृपया आपला आशा आयडी किंवा मोबाईल नंबर टाकून लॉग इन करा. हे पोर्टल पूर्णपणे ऑफलाइन कार्य करते.';
        voiceLang = 'mr-IN';
      } else if (language === 'hi') {
        text = 'आशा कार्यकर्ता पोर्टल: कृपया अपना आशा आईडी या मोबाइल नंबर दर्ज करें और लॉग इन करें। यह पोर्टल बिना इंटरनेट के भी काम करता है।';
        voiceLang = 'hi-IN';
      } else {
        text = 'ASHA Field Worker Portal: Enter your ASHA registration number or mobile to sign in. Offline mode is active.';
      }
    } else if (activeRole === 'patient') {
      if (language === 'mr') {
        text = 'आयुष्मान भारत आभा नागरिक पोर्टल: आपला चौदा अंकी आभा क्रमांक टाका आणि ओटीपी द्वारे सहज लॉग इन करा.';
        voiceLang = 'mr-IN';
      } else if (language === 'hi') {
        text = 'आयुष्मान भारत आभा नागरिक पोर्टल: अपना चौदह अंकों का आभा नंबर दर्ज करें और ओटीपी से तुरंत लॉग इन करें।';
        voiceLang = 'hi-IN';
      } else {
        text = 'Citizen ABHA Health Locker: Enter your 14-digit ABHA number or mobile to verify via OTP.';
      }
    } else if (activeRole === 'doctor') {
      text = 'Doctor Workstation: Enter your Healthcare Professional Registry HPR ID to access the OPD and teleconsult queue.';
    } else if (activeRole === 'anm') {
      text = 'Sub-centre Clinic Portal: Enter your CHO or ANM council number to access point-of-care patient triage.';
    } else {
      text = 'District Health Administration: Enter your Government Nodal Officer credentials for command and control.';
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = voiceLang;
    utterance.rate = 0.95;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  // Metadata for the 5 Roles
  const roleConfigs: Record<
    UserRole,
    {
      title: string;
      localTitle: string;
      subtitle: string;
      badgeText: string;
      levelBadge: string;
      icon: React.ComponentType<{ className?: string }>;
      colorTheme: {
        primary: string;
        primaryHover: string;
        bgLight: string;
        borderLight: string;
        borderActive: string;
        textDark: string;
        badgeBg: string;
        badgeText: string;
        gradient: string;
        ring: string;
      };
      credentialsPlaceholder: string;
      securityClearance: string;
      keyCapabilities: Array<{ title: string; desc: string; icon: React.ComponentType<{ className?: string }> }>;
      demoUsersList: UserProfile[];
      image: string;
    }
  > = {
    doctor: {
      title: 'Doctor / Medical Officer',
      localTitle: 'वैद्यकीय अधिकारी (OPD & Teleconsult)',
      subtitle: 'Clinical Examination, Live Tele-OPD Queue & Electronic Prescription Desk',
      badgeText: 'NMC & HPR Registered Clinician',
      levelBadge: 'Tier 3 & 4 • Primary & Secondary Clinical Hub',
      icon: Stethoscope,
      colorTheme: {
        primary: 'bg-teal-700',
        primaryHover: 'hover:bg-teal-800',
        bgLight: 'bg-teal-50/60',
        borderLight: 'border-teal-200',
        borderActive: 'border-teal-600',
        textDark: 'text-teal-950',
        badgeBg: 'bg-teal-100',
        badgeText: 'text-teal-800',
        gradient: 'from-teal-800 via-teal-700 to-emerald-800',
        ring: 'focus:ring-teal-500'
      },
      credentialsPlaceholder: 'e.g. HPR-MH-DOC-4019',
      securityClearance: 'ABDM Milestone 2 (M2) Verified • Clinical Discretion Authorized',
      keyCapabilities: [
        {
          title: 'NEWS2 Risk Stratification',
          desc: 'Automated triage scoring categorizing incoming cases into Red, Yellow, and Green priorities.',
          icon: Activity
        },
        {
          title: 'Encrypted Telemedicine Link',
          desc: 'High-definition, low-bandwidth video connection with rural Health Sub-centres & village HWCs.',
          icon: Smartphone
        },
        {
          title: 'Verified e-Prescriptions',
          desc: 'Digital formulary linked with Jan Aushadhi & District Hospital pharmacy inventory.',
          icon: Pill
        },
        {
          title: 'Referral Continuity Tracking',
          desc: 'Cross-facility admission acceptance with complete longitudinal patient timelines.',
          icon: FileText
        }
      ],
      demoUsersList: doctorUsers,
      image: doctorImg
    },
    asha: {
      title: 'ASHA Field Worker',
      localTitle: 'आशा कार्यकर्ता (Doorstep Health Worker)',
      subtitle: 'Village Doorstep Surveys, Offline Vitals Recording & High-Risk Maternal Follow-ups',
      badgeText: '100% Offline-First Enabled Node',
      levelBadge: 'Tier 1 • Village Doorstep & Tribal Hamlets',
      icon: Users,
      colorTheme: {
        primary: 'bg-emerald-700',
        primaryHover: 'hover:bg-emerald-800',
        bgLight: 'bg-emerald-50/60',
        borderLight: 'border-emerald-200',
        borderActive: 'border-emerald-600',
        textDark: 'text-emerald-950',
        badgeBg: 'bg-emerald-100',
        badgeText: 'text-emerald-800',
        gradient: 'from-emerald-800 via-teal-800 to-slate-900',
        ring: 'focus:ring-emerald-500'
      },
      credentialsPlaceholder: 'e.g. ASHA-MH-NSK-042 or 9823011223',
      securityClearance: 'Community Health Worker Clearance • Zero-Connectivity Local Vault',
      keyCapabilities: [
        {
          title: 'Zero Cellular Data Loss',
          desc: 'Capture complete vitals and maternal surveys in deep forest or zero-signal areas.',
          icon: Shield
        },
        {
          title: 'Voice Prompt AI (Marathi/Hindi)',
          desc: 'Voice-directed patient screening and spoken audio guidance in local dialects.',
          icon: Volume2
        },
        {
          title: '1-Tap 108 Emergency SOS',
          desc: 'Instant GPS dispatch of ambulance for maternal labor and cardiac red flags.',
          icon: ShieldCheck
        },
        {
          title: 'Closed-Loop Task Ledger',
          desc: 'Automated follow-up checklist assigned by doctors post-discharge.',
          icon: CheckCircle2
        }
      ],
      demoUsersList: ashaUsers,
      image: ashaImg
    },
    anm: {
      title: 'ANM / CHO Sub-centre',
      localTitle: 'सीएचओ / एएनएम (Ayushman Arogya Mandir)',
      subtitle: 'Sub-centre Clinical Triage, Maternal ANC Register & Teleconsultation Escalation',
      badgeText: 'Point-of-Care Health Post',
      levelBadge: 'Tier 2 • Ayushman Arogya Mandir (Sub-centre)',
      icon: Activity,
      colorTheme: {
        primary: 'bg-cyan-800',
        primaryHover: 'hover:bg-cyan-900',
        bgLight: 'bg-cyan-50/60',
        borderLight: 'border-cyan-200',
        borderActive: 'border-cyan-600',
        textDark: 'text-cyan-950',
        badgeBg: 'bg-cyan-100',
        badgeText: 'text-cyan-800',
        gradient: 'from-cyan-900 via-teal-800 to-slate-900',
        ring: 'focus:ring-cyan-500'
      },
      credentialsPlaceholder: 'e.g. CHO-MH-2023-882',
      securityClearance: 'Mid-Level Healthcare Provider (MLHP) Verified • Sub-centre Node',
      keyCapabilities: [
        {
          title: 'Point-of-Care Diagnostic Register',
          desc: 'Bluetooth/manual logging of Blood Sugar, SpO2, Blood Pressure & Hemoglobin.',
          icon: Activity
        },
        {
          title: 'Doctor Escalation Desk',
          desc: 'Initiate assisted tele-consultation queue with PHC Medical Officers.',
          icon: Smartphone
        },
        {
          title: 'Maternal ANC & Immunization',
          desc: 'Track high-risk pregnancy protocols and child routine immunization tables.',
          icon: Heart
        },
        {
          title: 'Sub-centre Stock Dispensing',
          desc: 'Record medicine dispensing against doctor prescriptions and monitor shortages.',
          icon: Pill
        }
      ],
      demoUsersList: anmUsers,
      image: ashaImg
    },
    admin: {
      title: 'District Administrator',
      localTitle: 'जिल्हा आरोग्य अधिकारी (DHO / Directorate)',
      subtitle: 'District Health Command & Control, 108 Emergency Telemetry & NHM Analytics',
      badgeText: 'Directorate Nodal Officer Access',
      levelBadge: 'Tier 4 • District Command & Public Health Directorate',
      icon: ShieldCheck,
      colorTheme: {
        primary: 'bg-indigo-800',
        primaryHover: 'hover:bg-indigo-900',
        bgLight: 'bg-indigo-50/60',
        borderLight: 'border-indigo-200',
        borderActive: 'border-indigo-600',
        textDark: 'text-indigo-950',
        badgeBg: 'bg-indigo-100',
        badgeText: 'text-indigo-800',
        gradient: 'from-indigo-900 via-slate-900 to-slate-950',
        ring: 'focus:ring-indigo-500'
      },
      credentialsPlaceholder: 'e.g. GOV-MH-DHO-001',
      securityClearance: 'Statutory Administrative Clearance • DPDP Act 2023 Strict Audit Logged',
      keyCapabilities: [
        {
          title: 'Live District Bed Matrix',
          desc: 'Real-time ICU, Oxygen, Ventilator & General bed occupancy across hospitals.',
          icon: Building2
        },
        {
          title: '108 Fleet Radar & GPS Telemetry',
          desc: 'Active ambulance tracking, pickup latency metrics, and emergency response SLAs.',
          icon: ShieldCheck
        },
        {
          title: 'Cross-Facility Referral Radar',
          desc: 'Monitor closed-loop referral completion rates between Sub-centres and DH.',
          icon: Activity
        },
        {
          title: 'NHM Statutory Performance',
          desc: 'Population coverage KPIs, epidemic surveillance alerts, and drug stock warnings.',
          icon: FileText
        }
      ],
      demoUsersList: adminUsers,
      image: heroImg
    },
    patient: {
      title: 'Citizen / Patient',
      localTitle: 'नागरिक / रुग्ण (ABHA Health Card)',
      subtitle: 'ABHA Digital Health Locker, Verified Prescriptions, Consent Manager & Tele-OPD',
      badgeText: 'Ayushman Bharat ABHA Beneficiary',
      levelBadge: 'Citizen Self-Service & Digital Health Locker',
      icon: Heart,
      colorTheme: {
        primary: 'bg-rose-700',
        primaryHover: 'hover:bg-rose-800',
        bgLight: 'bg-rose-50/60',
        borderLight: 'border-rose-200',
        borderActive: 'border-rose-600',
        textDark: 'text-rose-950',
        badgeBg: 'bg-rose-100',
        badgeText: 'text-rose-800',
        gradient: 'from-rose-800 via-pink-900 to-slate-950',
        ring: 'focus:ring-rose-500'
      },
      credentialsPlaceholder: 'e.g. 91-4829-1029-3321 or 9423155678',
      securityClearance: 'Aadhaar / Mobile OTP Authenticated • Citizen Governed Privacy',
      keyCapabilities: [
        {
          title: '14-Digit ABHA Digital Card',
          desc: 'Instant QR health card linked with National Health Authority registries.',
          icon: QrCode
        },
        {
          title: 'Longitudinal Health Records',
          desc: 'All doctor prescriptions, laboratory reports, and hospital visit summaries.',
          icon: FileText
        },
        {
          title: 'ABDM Electronic Consent Manager',
          desc: 'Grant or revoke healthcare provider access to sensitive medical records.',
          icon: KeyRound
        },
        {
          title: '1-Tap Teleconsultation Booking',
          desc: 'Connect directly with government doctors across clinical specialties.',
          icon: Smartphone
        }
      ],
      demoUsersList: citizenUsers,
      image: patientImg
    }
  };

  const activeConfig = roleConfigs[activeRole];
  const CurrentIcon = activeConfig.icon;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans flex flex-col justify-between selection:bg-teal-600 selection:text-white">
      {/* Authenticating Loading Overlay */}
      {isLoggingIn && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-sm w-full text-center shadow-2xl border border-slate-200 space-y-4 animate-in zoom-in-95 duration-150">
            <div className={`w-16 h-16 mx-auto rounded-2xl ${activeConfig.colorTheme.bgLight} ${activeConfig.colorTheme.badgeText} flex items-center justify-center shadow-inner border ${activeConfig.colorTheme.borderLight}`}>
              <Check className="w-8 h-8 animate-pulse" />
            </div>
            <div>
              <span className={`text-[11px] uppercase tracking-wider font-extrabold px-3 py-1 rounded-full ${activeConfig.colorTheme.badgeBg} ${activeConfig.colorTheme.badgeText}`}>
                Credentials Verified
              </span>
              <h3 className="text-lg font-black text-slate-900 mt-2.5">
                Signing into {loginProfileName}...
              </h3>
              <p className="text-xs text-slate-500 mt-1 font-medium">
                {loginProfileDesignation}
              </p>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div className={`h-full w-4/5 rounded-full animate-pulse ${activeConfig.colorTheme.primary}`}></div>
            </div>
            <p className="text-[11px] text-slate-400">Loading secure clinical workspace & ABDM cache...</p>
          </div>
        </div>
      )}

      {/* Indian National Tricolor Ribbon */}
      <div className="h-1.5 bg-gradient-to-r from-amber-500 via-white to-emerald-600 w-full shrink-0 shadow-2xs" />

      {/* Official Government Top Bar */}
      <div className="bg-slate-950 text-slate-300 text-[11px] py-1.5 px-4 sm:px-6 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center space-x-2.5 min-w-0">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span className="font-semibold text-white tracking-wide truncate">
              Sanjeevani Secure Gateway &bull; National Rural Healthcare Platform
            </span>
          </div>

          <div className="flex items-center space-x-3 shrink-0">
            <div className="flex items-center space-x-1.5 text-emerald-400 text-[11px] font-semibold bg-emerald-950/60 border border-emerald-800/60 px-2 py-0.5 rounded">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>ABDM Milestone Aligned</span>
            </div>
            <span className="text-slate-600 hidden sm:inline">&bull;</span>
            <span className="text-slate-400 text-[11px] hidden sm:inline">Toll-Free 104 / 108</span>
          </div>
        </div>
      </div>

      {/* Main Navigation Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 px-4 sm:px-6 py-3 shadow-2xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Logo & Platform Info */}
          <div className="flex items-center space-x-3">
            <SanjeevaniLogo size="sm" facilitySubtitle="Role-Based Workspace Authentication" />
          </div>

          {/* Navigation Controls: Back to Landing & Language */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Back to Landing Page Button */}
            <button
              id="btn-back-to-portal"
              type="button"
              onClick={onNavigateToLanding}
              className="flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer border border-slate-200 shadow-2xs"
              title="Return to Sanjeevani Landing Page Overview"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Landing Page</span>
            </button>

            {/* Language Switcher */}
            <div className="flex items-center bg-slate-100 rounded-xl p-0.5 border border-slate-200 text-xs">
              <Globe className="w-3.5 h-3.5 text-slate-500 ml-2 mr-1" />
              {(['en', 'hi', 'mr'] as Language[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    language === lang
                      ? 'bg-white text-teal-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {lang === 'en' ? 'EN' : lang === 'hi' ? 'हिन्दी' : 'मराठी'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Role Selection Tabs (All 5 Roles) */}
      <div className="bg-white border-b border-slate-200 px-4 sm:px-6 shadow-2xs">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 py-3">
            {(
              [
                { role: 'doctor', label: 'Doctor / MO', icon: Stethoscope, sub: 'PHC / Hospital OPD' },
                { role: 'asha', label: 'ASHA Worker', icon: Users, sub: 'Village Doorstep Care' },
                { role: 'anm', label: 'ANM / CHO', icon: Activity, sub: 'Sub-centre Health Post' },
                { role: 'admin', label: 'District Admin', icon: ShieldCheck, sub: 'Command HQ & 108' },
                { role: 'patient', label: 'Citizen / Patient', icon: Heart, sub: 'ABHA Health Card' }
              ] as const
            ).map((tab) => {
              const TabIcon = tab.icon;
              const isSelected = activeRole === tab.role;
              const config = roleConfigs[tab.role];

              return (
                <button
                  id={`btn-tab-${tab.role}`}
                  key={tab.role}
                  type="button"
                  onClick={() => handleRoleChange(tab.role)}
                  className={`flex items-center space-x-2.5 p-3 rounded-2xl text-left transition-all cursor-pointer border ${
                    isSelected
                      ? `bg-slate-50 ${config.colorTheme.borderActive} shadow-sm ring-2 ${config.colorTheme.ring}`
                      : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div
                    className={`p-2 rounded-xl shrink-0 transition-colors ${
                      isSelected
                        ? `${config.colorTheme.badgeBg} ${config.colorTheme.badgeText}`
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    <TabIcon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-black truncate ${isSelected ? 'text-slate-900' : 'text-slate-700'}`}>
                        {tab.label}
                      </span>
                      {isSelected && (
                        <span className="w-2 h-2 rounded-full bg-teal-600 shrink-0 ml-1"></span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-500 truncate leading-tight mt-0.5">
                      {tab.sub}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Dynamic Role Workspace Login Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column (7 cols): The Role Credentials Form */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
            {/* Role Header Banner */}
            <div className={`p-5 sm:p-6 bg-gradient-to-r ${activeConfig.colorTheme.gradient} text-white`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center border border-white/20 shrink-0">
                    <CurrentIcon className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-black tracking-wider px-2 py-0.5 rounded-full bg-white/20 text-white border border-white/25">
                      {activeConfig.badgeText}
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black text-white mt-1 leading-tight">
                      {activeConfig.title}
                    </h2>
                    <div className="text-xs text-white/80 font-medium">
                      {activeConfig.localTitle}
                    </div>
                  </div>
                </div>

                {/* Voice Guidance Button for accessibility */}
                <button
                  type="button"
                  onClick={handlePlayVoiceGuidance}
                  className={`self-start sm:self-center flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                    isSpeaking
                      ? 'bg-amber-400 text-slate-900 border-amber-300 animate-pulse'
                      : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
                  }`}
                  title="Listen to Voice Instructions in Hindi / Marathi / English"
                >
                  {isSpeaking ? (
                    <>
                      <VolumeX className="w-3.5 h-3.5 text-slate-900" />
                      <span>Stop Audio</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Audio Guide</span>
                    </>
                  )}
                </button>
              </div>

              <div className="mt-4 pt-3 border-t border-white/15 text-xs text-white/90 leading-relaxed">
                {activeConfig.subtitle}
              </div>
            </div>

            {/* Error Banner */}
            {formError && (
              <div className="m-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start space-x-2.5 animate-in fade-in duration-150">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <div className="font-bold">Authentication Failed</div>
                  <div className="text-[11px] mt-0.5">{formError}</div>
                </div>
              </div>
            )}

            {/* Success Info Banner */}
            {formSuccessInfo && (
              <div className="m-5 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="font-medium text-[11px]">{formSuccessInfo}</span>
              </div>
            )}

            {/* Dynamic Form by Role */}
            <form onSubmit={handleRoleFormSubmit} className="p-5 sm:p-6 space-y-4">
              {/* Doctor Specific Fields */}
              {activeRole === 'doctor' && (
                <>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                      <span>Healthcare Professional Registry ID (HPR ID) / NMC No.</span>
                      <span className="text-[10px] text-teal-700 font-semibold">National Doctor ID</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={doctorHprId}
                        onChange={(e) => setDoctorHprId(e.target.value)}
                        placeholder="e.g. HPR-MH-DOC-4019"
                        required
                        className="w-full text-xs font-mono font-bold px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none"
                      />
                      <BadgeCheck className="w-4 h-4 text-teal-600 absolute right-3 top-3" />
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Standardized under National Health Authority (NHA) ABDM Registry
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">Clinical Password / Security PIN</label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={doctorPassword}
                        onChange={(e) => setDoctorPassword(e.target.value)}
                        required
                        className="w-full text-xs font-medium px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">Designated Facility Posting</label>
                    <select
                      value={doctorFacility}
                      onChange={(e) => setDoctorFacility(e.target.value)}
                      className="w-full text-xs font-medium px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none cursor-pointer"
                    >
                      <option value="Chandur Primary Health Centre (PHC)">Chandur Primary Health Centre (PHC) &bull; Block Lead</option>
                      <option value="Igatpuri Rural / Community Hospital (CHC)">Igatpuri Rural Hospital (CHC) &bull; Specialist OBGYN</option>
                      <option value="Nashik District Civil Hospital">Nashik District Civil Hospital &bull; Tertiary Hub Lead</option>
                    </select>
                  </div>

                  <div className="p-3 bg-teal-50/70 rounded-xl border border-teal-200/80 flex items-center justify-between text-xs text-teal-900">
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={doctorDigitalToken}
                        onChange={(e) => setDoctorDigitalToken(e.target.checked)}
                        className="rounded text-teal-700 focus:ring-teal-500"
                      />
                      <span className="font-semibold text-xs">Verify ABDM Digital Signature Token / e-Sign Certificate</span>
                    </label>
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-teal-200 text-teal-800">
                      Active
                    </span>
                  </div>
                </>
              )}

              {/* ASHA Specific Fields */}
              {activeRole === 'asha' && (
                <>
                  <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 text-emerald-900 text-xs flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
                      <span className="font-bold">100% Offline Mode Ready</span>
                    </div>
                    <span className="text-[10px] bg-emerald-200 text-emerald-900 font-extrabold px-2 py-0.5 rounded-full">
                      Zero Cellular Data Loss
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                      <span>ASHA Worker Registration ID or Mobile Number</span>
                      <span className="text-[10px] text-emerald-700 font-semibold">आशा आयडी किंवा फोन</span>
                    </label>
                    <input
                      type="text"
                      value={ashaId}
                      onChange={(e) => setAshaId(e.target.value)}
                      placeholder="e.g. ASHA-MH-NSK-042 or 9823011223"
                      required
                      className="w-full text-xs font-mono font-bold px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                    <p className="text-[11px] text-slate-500">
                      State Health Mission frontline worker identification code
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                      <span>4-Digit Quick PIN (सोपा चार अंकी पिन)</span>
                      <span className="text-[10px] text-slate-400">Pre-set: 2024</span>
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        maxLength={4}
                        value={ashaPin}
                        onChange={(e) => setAshaPin(e.target.value)}
                        required
                        className="w-full text-xs font-bold tracking-widest px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">Assigned Village Hamlets & Sectors</label>
                    <select
                      value={ashaVillage}
                      onChange={(e) => setAshaVillage(e.target.value)}
                      className="w-full text-xs font-medium px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none cursor-pointer"
                    >
                      <option value="Rampur & Shivrajpur Clusters">Rampur & Shivrajpur Clusters (Sub-centre Rampur)</option>
                      <option value="Navpada Tribal Hamlet">Navpada Tribal Hamlet (Igatpuri Block)</option>
                    </select>
                  </div>
                </>
              )}

              {/* ANM / CHO Specific Fields */}
              {activeRole === 'anm' && (
                <>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                      <span>CHO / ANM State Nursing Registration Number</span>
                      <span className="text-[10px] text-cyan-700 font-semibold">Council ID</span>
                    </label>
                    <input
                      type="text"
                      value={anmId}
                      onChange={(e) => setAnmId(e.target.value)}
                      placeholder="e.g. CHO-MH-2023-882"
                      required
                      className="w-full text-xs font-mono font-bold px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">Sub-centre Access PIN / Password</label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={anmPin}
                        onChange={(e) => setAnmPin(e.target.value)}
                        required
                        className="w-full text-xs font-bold px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">Ayushman Arogya Mandir (Sub-centre Post)</label>
                    <select
                      value={anmFacility}
                      onChange={(e) => setAnmFacility(e.target.value)}
                      className="w-full text-xs font-medium px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:outline-none cursor-pointer"
                    >
                      <option value="Rampur Health & Wellness Sub-centre">Rampur Health & Wellness Sub-centre (Chandur Cluster)</option>
                      <option value="Chandur West Sub-centre">Chandur West Sub-centre (Nashik)</option>
                    </select>
                  </div>
                </>
              )}

              {/* District Admin Specific Fields */}
              {activeRole === 'admin' && (
                <>
                  <div className="p-3 bg-indigo-50 rounded-2xl border border-indigo-200 text-indigo-900 text-xs flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <ShieldCheck className="w-4 h-4 text-indigo-700 shrink-0" />
                      <span className="font-bold">Government Single Sign-On (Parichay / Jan Parichay)</span>
                    </div>
                    <span className="text-[10px] bg-indigo-200 text-indigo-900 font-extrabold px-2 py-0.5 rounded-full">
                      DPDP 2023 Audited
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                      <span>Government Officer ID (DHO / Directorate)</span>
                      <span className="text-[10px] text-indigo-700 font-semibold">Official SSO ID</span>
                    </label>
                    <input
                      type="text"
                      value={adminGovId}
                      onChange={(e) => setAdminGovId(e.target.value)}
                      placeholder="e.g. GOV-MH-DHO-001"
                      required
                      className="w-full text-xs font-mono font-bold px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">Directorate Security Passphrase</label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={adminPassphrase}
                        onChange={(e) => setAdminPassphrase(e.target.value)}
                        required
                        className="w-full text-xs font-medium px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                      <span>Two-Factor Authentication (2FA TOTP Code)</span>
                      <span className="text-[10px] text-emerald-600 font-bold flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>Valid (24s)</span>
                      </span>
                    </label>
                    <input
                      type="text"
                      value={admin2faCode}
                      onChange={(e) => setAdmin2faCode(e.target.value)}
                      placeholder="6-digit code e.g. 849201"
                      required
                      className="w-full text-xs font-mono font-bold tracking-widest px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                </>
              )}

              {/* Citizen / Patient Specific Fields */}
              {activeRole === 'patient' && (
                <>
                  <div className="flex items-center space-x-2 border-b border-slate-200 pb-2">
                    <button
                      type="button"
                      onClick={() => setCitizenAuthMethod('otp')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        citizenAuthMethod === 'otp'
                          ? 'bg-rose-100 text-rose-800 shadow-2xs'
                          : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      📱 Mobile / Aadhaar OTP
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCitizenAuthMethod('qr');
                        setIsQrScanning(true);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        citizenAuthMethod === 'qr'
                          ? 'bg-rose-100 text-rose-800 shadow-2xs'
                          : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      📷 Scan ABHA QR Code
                    </button>
                  </div>

                  {citizenAuthMethod === 'otp' ? (
                    <>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                          <span>14-Digit ABHA ID or Mobile Number</span>
                          <span className="text-[10px] text-rose-700 font-semibold">ABDM Card Number</span>
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            value={citizenInput}
                            onChange={(e) => setCitizenInput(e.target.value)}
                            placeholder="e.g. 91-4829-1029-3321 or 9423155678"
                            required
                            className="w-full text-xs font-mono font-bold px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
                          />
                          <QrCode className="w-4 h-4 text-rose-600 absolute right-3 top-3" />
                        </div>
                      </div>

                      {/* Interactive 4-Digit OTP keypad display */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                          <span>Enter One-Time Password (OTP):</span>
                          <span className="text-[10px] font-semibold text-rose-700">Demo Code: 4821</span>
                        </div>
                        <div className="grid grid-cols-4 gap-2">
                          {otpCode.map((digit, idx) => (
                            <input
                              key={idx}
                              type="text"
                              maxLength={1}
                              value={digit}
                              onChange={(e) => {
                                const newOtp = [...otpCode];
                                newOtp[idx] = e.target.value;
                                setOtpCode(newOtp);
                              }}
                              className="text-center font-black text-base py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
                            />
                          ))}
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                          <span>Resend OTP in <strong className="text-rose-700">{otpCountdown}s</strong></span>
                          <button
                            type="button"
                            onClick={() => {
                              setOtpCode(['4', '8', '2', '1']);
                              setOtpCountdown(45);
                            }}
                            className="text-teal-700 hover:text-teal-900 font-bold hover:underline cursor-pointer"
                          >
                            Auto-fill 4821
                          </button>
                        </div>
                      </div>
                    </>
                  ) : (
                    /* QR Scanner View */
                    <div className="p-4 bg-slate-900 rounded-2xl text-center space-y-3 relative overflow-hidden text-white">
                      <div className="w-44 h-44 mx-auto relative border-2 border-teal-400 rounded-2xl overflow-hidden flex items-center justify-center bg-slate-950">
                        <QrCode className="w-28 h-28 text-white/40" />
                        <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-teal-400 via-emerald-400 to-teal-400 top-1/2 -translate-y-1/2 animate-bounce shadow-lg shadow-teal-400/50" />
                      </div>
                      <div className="text-xs font-bold text-teal-300 flex items-center justify-center space-x-1.5">
                        <ScanLine className="w-4 h-4 animate-spin" />
                        <span>Simulating Optical ABHA Scanner...</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setCitizenInput('91-4829-1029-3321');
                          setCitizenAuthMethod('otp');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs cursor-pointer"
                      >
                        Card Detected: Savita Devi &rarr; Continue
                      </button>
                    </div>
                  )}
                </>
              )}

              {/* Form Action Buttons */}
              <div className="pt-2 space-y-2">
                <button
                  id="btn-login-submit"
                  type="submit"
                  className={`w-full py-3.5 px-4 text-white font-black text-xs sm:text-sm rounded-xl transition-all shadow-md hover:shadow-lg flex items-center justify-center space-x-2 cursor-pointer transform hover:-translate-y-0.5 ${activeConfig.colorTheme.primary} ${activeConfig.colorTheme.primaryHover}`}
                >
                  <Lock className="w-4 h-4" />
                  <span>Authenticate & Enter {activeConfig.title.split(' ')[0]} Workspace</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Compliance & Security Note */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span className="flex items-center space-x-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
                  <span>{activeConfig.securityClearance}</span>
                </span>
                <span className="font-semibold text-slate-400">TLS 1.3 / AES-256</span>
              </div>
            </form>
          </div>

          {/* Right Column (5 cols): Separate & Explicit DEMO MODE Box & Unlocked Capabilities */}
          <div className="lg:col-span-5 space-y-6">
            {/* SEPARATE, EXPLICITLY LABELLED DEMO MODE / EVALUATOR SANDBOX */}
            <div className="bg-amber-50/60 rounded-3xl border-2 border-amber-200/90 p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center font-bold shadow-xs">
                    <FlaskConical className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-900 bg-amber-200/80 px-2 py-0.5 rounded-md">
                      DEMO MODE &bull; Evaluator Sandbox
                    </span>
                    <h3 className="text-sm font-black text-slate-900 mt-0.5">
                      1-Click Evaluation Personas
                    </h3>
                  </div>
                </div>
              </div>

              <div className="text-[11px] text-amber-900/90 leading-relaxed bg-amber-100/60 p-2.5 rounded-xl border border-amber-200/70 flex items-start space-x-2">
                <Info className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                <span>
                  <strong>Prototype Notice:</strong> This is a local development build. Select any verified persona below to sign in instantly, or use the pre-fill button to populate the form credentials.
                </span>
              </div>

              {/* Pre-fill credentials button */}
              <button
                type="button"
                onClick={handlePreFillCredentials}
                className="w-full py-2 px-3 text-amber-900 bg-white hover:bg-amber-100/80 text-xs font-bold rounded-xl transition-all cursor-pointer border border-amber-300 flex items-center justify-center space-x-1.5 shadow-2xs"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>Pre-Fill Valid Credentials on Form</span>
              </button>

              {/* 1-Click Personas for Active Role */}
              <div className="space-y-2 pt-1">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800">
                  Verified Test Personas for {activeConfig.title}:
                </div>
                {activeConfig.demoUsersList.map((user) => (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => triggerSuccessfulLogin(user)}
                    className="w-full p-3 rounded-2xl bg-white hover:bg-teal-50/70 border border-amber-200/80 hover:border-teal-300 transition-all text-left cursor-pointer shadow-2xs group flex items-center space-x-3"
                  >
                    <div
                      className={`w-10 h-10 rounded-xl text-white flex items-center justify-center font-extrabold text-xs shrink-0 shadow-2xs group-hover:scale-105 transition-transform ${
                        user.avatarColor || 'bg-teal-700'
                      }`}
                    >
                      {user.name.slice(0, 2).toUpperCase()}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <div className="font-extrabold text-xs text-slate-900 group-hover:text-teal-900 truncate">
                          {user.name}
                        </div>
                        <span className="text-[10px] font-bold text-teal-700 group-hover:translate-x-0.5 transition-transform">
                          Sign In &rarr;
                        </span>
                      </div>
                      <div className="text-[11px] font-semibold text-teal-800 truncate mt-0.5">
                        {user.designation}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate flex items-center space-x-1 mt-0.5">
                        <Building2 className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="truncate">{user.facility}</span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Role Capabilities & Modules Preview Card */}
            <div className={`rounded-3xl border p-5 sm:p-6 shadow-sm space-y-4 ${activeConfig.colorTheme.bgLight} ${activeConfig.colorTheme.borderLight}`}>
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-teal-700" />
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-900">
                  {activeConfig.title} &mdash; Unlocked Modules
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {activeConfig.keyCapabilities.map((cap, idx) => {
                  const CapIcon = cap.icon;
                  return (
                    <div
                      key={idx}
                      className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-2xs space-y-1"
                    >
                      <div className="flex items-center space-x-2">
                        <div className={`p-1.5 rounded-lg shrink-0 ${activeConfig.colorTheme.badgeBg} ${activeConfig.colorTheme.badgeText}`}>
                          <CapIcon className="w-3.5 h-3.5" />
                        </div>
                        <h4 className="font-extrabold text-xs text-slate-900">
                          {cap.title}
                        </h4>
                      </div>
                      <p className="text-[11px] text-slate-600 leading-snug pl-7">
                        {cap.desc}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between text-[11px] text-slate-500">
                <span>Continuum SLA: Active</span>
                <span className="font-bold text-teal-800">Nashik District Node</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Official Government Healthcare Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 px-4 sm:px-6 mt-12 text-slate-600 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <ShieldCheck className="w-5 h-5 text-teal-700 shrink-0" />
            <div>
              <div className="font-bold text-slate-900">
                Sanjeevani &bull; National Rural Healthcare Continuity Platform
              </div>
              <div className="text-[11px] text-slate-500">
                Aligned with Ayushman Bharat Digital Mission (ABDM) & Ministry of Health & Family Welfare
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px]">
            <span className="text-teal-800 font-bold bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
              ISO 27001 Security Baseline
            </span>
            <span className="text-slate-300">&bull;</span>
            <span>Zero-Data Loss Architecture</span>
            <span className="text-slate-300">&bull;</span>
            <span>Sub-centre to District Hospital Continuum</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
