import React, { useState } from 'react';
import { useHealth } from '../context/HealthContext';
import { UserRole, Language } from '../types';
import {
  Stethoscope,
  Users,
  Activity,
  ShieldCheck,
  Heart,
  Globe,
  ArrowRight,
  CheckCircle2,
  Building2,
  Lock,
  WifiOff,
  Siren,
  Sparkles,
  ChevronRight,
  HeartPulse,
  Clock,
  AlertTriangle,
  Hospital,
  UserCheck,
  Pill,
  Shield,
  Mic,
  QrCode,
  Smartphone,
  Video,
  FileCheck,
  Phone,
  FileText,
  Menu,
  X,
  Layers,
  Check,
  RefreshCw,
  FolderHeart,
  Network,
  Languages,
  BadgeAlert,
  ArrowUpRight
} from 'lucide-react';
import { SanjeevaniLogo } from './SanjeevaniLogo';
import heroImg from '../assets/images/rural_healthcare_hero_1788025759730.jpg';
import doctorImg from '../assets/images/doctor_teleconsult_1788025790089.jpg';
import ashaImg from '../assets/images/asha_worker_care_1788025776530.jpg';
import patientImg from '../assets/images/patient_family_wellness_1788025804396.jpg';

interface LandingPageProps {
  onEnterWorkspace?: (role?: UserRole) => void;
  onNavigateToLogin?: (role?: UserRole) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onEnterWorkspace,
  onNavigateToLogin
}) => {
  const { language, setLanguage } = useHealth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Helper to open role portal directly or navigate to login
  const handleRolePortalClick = (role: UserRole) => {
    if (onEnterWorkspace) {
      onEnterWorkspace(role);
    } else if (onNavigateToLogin) {
      onNavigateToLogin(role);
    }
  };

  const landingStrings = {
    home: language === 'hi' ? 'होम' : language === 'mr' ? 'मुख्यपृष्ठ' : 'Home',
    about: language === 'hi' ? 'हमारे बारे में' : language === 'mr' ? 'आमच्याबद्दल' : 'About Us',
    solutions: language === 'hi' ? 'समाधान' : language === 'mr' ? 'उपाययोजना' : 'Solutions',
    howItWorks: language === 'hi' ? 'यह कैसे काम करता है' : language === 'mr' ? 'हे कसे कार्य करते' : 'How It Works',
    ecosystem: language === 'hi' ? 'पारिस्थितिकी तंत्र' : language === 'mr' ? 'आरोग्य परिसंस्था' : 'Ecosystem',
    accessibility: language === 'hi' ? 'सुलभता' : language === 'mr' ? 'सुलभता' : 'Accessibility',
    login: language === 'hi' ? 'लॉगिन' : language === 'mr' ? 'लॉगिन' : 'Login',
    heroBadge: language === 'hi' ? 'राष्ट्रीय ग्रामीण स्वास्थ्य निरंतरता मंच' : language === 'mr' ? 'राष्ट्रीय ग्रामीण आरोग्य सातत्य मंच' : 'National Rural Healthcare Continuity Platform',
    heroTitle1: language === 'hi' ? 'संबद्ध स्वास्थ्य सेवा।' : language === 'mr' ? 'अखंड आरोग्य सेवा.' : 'Connected Healthcare.',
    heroTitle2: language === 'hi' ? 'बेहतर निरंतर देखभाल।' : language === 'mr' ? 'उत्तम सातत्यपूर्ण काळजी.' : 'Continuity of Care.',
    heroDesc: language === 'hi' 
      ? 'मरीज़ों, फ्रंटलाइन स्वास्थ्य कार्यकर्ताओं और डॉक्टरों को एक एकीकृत डिजिटल स्वास्थ्य मंच के माध्यम से एक साथ लाना।' 
      : language === 'mr' 
      ? 'रुग्ण, क्षेत्रीय आरोग्य सेविका आणि डॉक्टरांना एकात्मिक डिजिटल आरोग्य मंचाद्वारे एकत्र आणणे.' 
      : 'Unifying rural citizens, frontline ASHA workers, and specialist doctors through an integrated ABDM-compliant digital healthcare platform.',
    primaryCta: language === 'hi' ? 'स्वास्थ्य पोर्टल में प्रवेश करें' : language === 'mr' ? 'आरोग्य पोर्टलमध्ये प्रवेश करा' : 'Access Healthcare Portal',
    secondaryCta: language === 'hi' ? 'हमारा समाधान देखें' : language === 'mr' ? 'उपाययोजना एक्सप्लोर करा' : 'Explore Our Solution'
  };

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // 5 Role definitions for Section F
  const roleCards: Array<{
    role: UserRole;
    title: string;
    badge: string;
    tagline: string;
    description: string;
    responsibilities: string[];
    icon: React.ComponentType<{ className?: string }>;
    accentColor: string;
    bgAccent: string;
    borderColor: string;
    image: string;
  }> = [
    {
      role: 'patient',
      title: 'Citizen / Patient',
      badge: 'Citizen Access',
      tagline: 'Personal health locker & teleconsultation desk',
      description:
        'Empowers rural citizens with access to their verified digital health records, e-prescriptions, and direct consultation booking.',
      responsibilities: [
        '14-digit ABHA digital health record access',
        'Verified prescriptions & diagnostic reports',
        'ABDM digital consent management',
        'Direct teleconsultation appointment booking'
      ],
      icon: Heart,
      accentColor: 'text-rose-700',
      bgAccent: 'bg-rose-50',
      borderColor: 'border-rose-200 hover:border-rose-400',
      image: patientImg
    },
    {
      role: 'asha',
      title: 'ASHA Field Worker',
      badge: 'Community Outreach',
      tagline: 'Village doorstep surveys & offline screening',
      description:
        'Equips frontline community health workers with resilient tools for household surveys, maternal monitoring, and emergency SOS.',
      responsibilities: [
        'Household survey & maternal ANC/PNC monitoring',
        'Offline vitals capture in zero-cellular zones',
        'Automated high-risk priority red-flag alerts',
        'One-tap 108 emergency ambulance summoning'
      ],
      icon: Users,
      accentColor: 'text-emerald-700',
      bgAccent: 'bg-emerald-50',
      borderColor: 'border-emerald-200 hover:border-emerald-400',
      image: ashaImg
    },
    {
      role: 'anm',
      title: 'ANM / CHO Clinician',
      badge: 'Sub-centre Health Post',
      tagline: 'Point-of-care clinical triage & care escalation',
      description:
        'Enables Mid-Level Healthcare Providers at Ayushman Arogya Mandirs to record diagnostics, triage patients, and initiate doctor teleconsultations.',
      responsibilities: [
        'Point-of-care diagnostic vitals examination',
        'Sub-centre outpatient queue management',
        'Assisted teleconsultation links to PHC doctors',
        'Maternal & child immunization schedule tracking'
      ],
      icon: Activity,
      accentColor: 'text-cyan-800',
      bgAccent: 'bg-cyan-50',
      borderColor: 'border-cyan-200 hover:border-cyan-400',
      image: ashaImg
    },
    {
      role: 'doctor',
      title: 'Doctor / Medical Officer',
      badge: 'Primary & Secondary Care',
      tagline: 'Clinical examination, e-Prescriptions & tele-OPD',
      description:
        'Provides Medical Officers at PHCs and hospitals with a streamlined clinical workstation for prioritized consultations, tele-OPD, and referral reviews.',
      responsibilities: [
        'Prioritized triage queue review (NEWS2 scoring)',
        'Low-bandwidth WebRTC video teleconsultation',
        'Digital verified e-prescriptions with formulary check',
        'Cross-facility referral admission & discharge plans'
      ],
      icon: Stethoscope,
      accentColor: 'text-teal-700',
      bgAccent: 'bg-teal-50',
      borderColor: 'border-teal-200 hover:border-teal-400',
      image: doctorImg
    },
    {
      role: 'admin',
      title: 'District Administrator',
      badge: 'Command & Directorate',
      tagline: 'District health telemetry, bed matrix & NHM analytics',
      description:
        'Gives District Health Officers and public health planners complete visibility into emergency fleet movements, hospital bed occupancy, and referral closures.',
      responsibilities: [
        'Real-time 108 emergency fleet tracking and GPS radar',
        'District hospital ICU, Oxygen & Ventilator bed matrix',
        'Cross-tier referral continuity & resolution metrics',
        'National Health Mission (NHM) statutory reporting'
      ],
      icon: ShieldCheck,
      accentColor: 'text-indigo-800',
      bgAccent: 'bg-indigo-50',
      borderColor: 'border-indigo-200 hover:border-indigo-400',
      image: heroImg
    }
  ];

  // Visual Patient Journey Workflow Steps for Section E
  const workflowSteps = [
    {
      step: '01',
      title: 'Patient Registration',
      role: 'Citizen / ASHA',
      facility: 'Doorstep / Sub-centre',
      description:
        'Citizen registration linked with 14-digit ABHA Health ID, Aadhaar verification, and digital health consent.',
      icon: QrCode
    },
    {
      step: '02',
      title: 'Symptoms & Vitals',
      role: 'ASHA / ANM',
      facility: 'Point-of-Care',
      description:
        'Direct recording of blood pressure, blood sugar, SpO2, pulse, temperature, and clinical symptom observations.',
      icon: HeartPulse
    },
    {
      step: '03',
      title: 'AI Priority Support',
      role: 'System Engine',
      facility: 'Automated NEWS2',
      description:
        'Algorithmic risk stratification categorizing cases into Red (Critical), Yellow (Urgent), or Green (Routine) priorities.',
      icon: Sparkles
    },
    {
      step: '04',
      title: 'Professional Review',
      role: 'Medical Officer',
      facility: 'PHC / Hospital OPD',
      description:
        'Doctor conducts in-person or live WebRTC teleconsultation, reviewing longitudinal medical records and diagnostic trends.',
      icon: Stethoscope
    },
    {
      step: '05',
      title: 'Treatment / Referral',
      role: 'Doctor / Pharmacist',
      facility: 'PHC / CHC / DH',
      description:
        'Verified e-prescription generation with Jan Aushadhi formulary dispensing or referral to specialized tertiary care.',
      icon: FileCheck
    },
    {
      step: '06',
      title: 'Community Follow-up',
      role: 'ASHA Worker',
      facility: 'Village Doorstep',
      description:
        'Automated task assigned to local village ASHA worker to verify medicine adherence, recovery vitals, and home care.',
      icon: UserCheck
    },
    {
      step: '07',
      title: 'Continuum Outcome',
      role: 'Integrated Platform',
      facility: 'District Network',
      description:
        'Closed-loop case resolution recorded in the patient longitudinal health record with immutable audit compliance.',
      icon: CheckCircle2
    }
  ];

  // Key Prototype Capabilities for Section G
  const platformCapabilities = [
    {
      title: 'Digital Patient Records',
      description:
        'ABHA-linked electronic health records maintaining complete longitudinal patient history, past visits, and family medical context across all facilities.',
      icon: FolderHeart,
      tag: 'ABDM Aligned'
    },
    {
      title: 'Symptom & Vital Recording',
      description:
        'Point-of-care capture of essential physiological markers including systolic/diastolic blood pressure, pulse, SpO2, blood sugar, temperature, and hemoglobin.',
      icon: HeartPulse,
      tag: 'Point of Care'
    },
    {
      title: 'Explainable Triage Support',
      description:
        'Automated National Early Warning Score (NEWS2) calculating immediate risk tiers with clear clinical rationales to prevent maternal and cardiac delays.',
      icon: Activity,
      tag: 'NEWS2 Protocol'
    },
    {
      title: 'Consultation & Tele-OPD',
      description:
        'Prioritized outpatient queue management with simulated WebRTC video links, clinical examination documentation, and prescription formulation.',
      icon: Video,
      tag: 'e-Sanjeevani Model'
    },
    {
      title: 'Referral Continuity Tracking',
      description:
        'Structured transfer protocols connecting Sub-centres to PHCs, Community Hospitals, and District Hospitals with live acceptance status.',
      icon: Network,
      tag: 'Closed Loop'
    },
    {
      title: 'Follow-Up Management',
      description:
        'Post-consultation follow-up scheduling with designated due dates, specific care instructions, and task completion verification for field workers.',
      icon: Clock,
      tag: 'Field Outreach'
    },
    {
      title: 'Emergency Coordination',
      description:
        'Immediate 108 emergency ambulance dispatch telemetry coupled with live District Hospital ICU, Oxygen, and Ventilator bed availability.',
      icon: Siren,
      tag: '108 Fleet Link'
    },
    {
      title: 'Facility & Medicine Visibility',
      description:
        'Real-time inventory tracking for essential rural medicines, low-stock threshold alerts, and drug interaction safety screening.',
      icon: Pill,
      tag: 'Supply Chain'
    }
  ];

  return (
    <div className="min-h-screen bg-white text-slate-800 font-sans flex flex-col selection:bg-teal-600 selection:text-white">
      {/* =========================================================================
          TOP NATIONAL ACCENT STRIP
          ========================================================================= */}
      <div className="h-1.5 bg-gradient-to-r from-amber-500 via-white to-emerald-600 w-full shrink-0 shadow-2xs" />

      {/* Official Health Mission Top Banner */}
      <div className="bg-slate-900 text-slate-300 text-[11px] py-1.5 px-4 sm:px-6 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center space-x-2.5 min-w-0">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400"></span>
            <span className="font-semibold text-white tracking-wide truncate">
              National Rural Health Continuum Initiative
            </span>
            <span className="text-slate-600 hidden md:inline">|</span>
            <span className="text-slate-400 hidden md:inline truncate text-[11px]">
              Sub-centre &bull; Primary Health Centre &bull; Rural Hospital &bull; District Hospital
            </span>
          </div>

          <div className="flex items-center space-x-4 shrink-0 text-[11px]">
            <span className="text-teal-300 font-medium hidden sm:inline">
              ABDM Architecture Compliant
            </span>
            <span className="text-slate-600 hidden sm:inline">&bull;</span>
            <div className="flex items-center space-x-1.5 text-slate-300">
              <Phone className="w-3 h-3 text-emerald-400" />
              <span>Emergency SOS: <strong className="text-white">108</strong> / <strong className="text-white">104</strong></span>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          SECTION A: NAVIGATION
          ========================================================================= */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          {/* Logo & Tagline */}
          <div className="flex items-center space-x-3">
            <a href="#home" className="flex items-center space-x-2 focus:outline-none">
              <SanjeevaniLogo size="sm" facilitySubtitle="Connected • Accessible • Intelligent Healthcare" />
            </a>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-6 text-xs font-semibold text-slate-600">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('home');
              }}
              className="hover:text-teal-800 transition-colors py-1 cursor-pointer"
            >
              Home
            </a>
            <a
              href="#about"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('about');
              }}
              className="hover:text-teal-800 transition-colors py-1 cursor-pointer"
            >
              About Us
            </a>
            <a
              href="#solutions"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('solutions');
              }}
              className="hover:text-teal-800 transition-colors py-1 cursor-pointer"
            >
              Solutions
            </a>
            <a
              href="#how-it-works"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('how-it-works');
              }}
              className="hover:text-teal-800 transition-colors py-1 cursor-pointer"
            >
              How It Works
            </a>
            <a
              href="#ecosystem"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('ecosystem');
              }}
              className="hover:text-teal-800 transition-colors py-1 cursor-pointer"
            >
              Ecosystem
            </a>
            <a
              href="#accessibility"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('accessibility');
              }}
              className="hover:text-teal-800 transition-colors py-1 cursor-pointer"
            >
              Accessibility
            </a>
          </nav>

          {/* Right Controls: Language Selector & Login Button */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Language Selector */}
            <div className="flex items-center bg-slate-100 rounded-xl p-0.5 border border-slate-200 text-xs">
              <Globe className="w-3.5 h-3.5 text-slate-500 ml-2 mr-1 hidden sm:inline" />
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
                  title={`Switch language to ${lang === 'en' ? 'English' : lang === 'hi' ? 'Hindi' : 'Marathi'}`}
                >
                  {lang === 'en' ? 'EN' : lang === 'hi' ? 'हिन्दी' : 'मराठी'}
                </button>
              ))}
            </div>

            {/* Dedicated Login Screen Navigation Button */}
            <button
              id="btn-nav-login"
              type="button"
              onClick={() => onNavigateToLogin?.()}
              className="flex items-center space-x-1.5 px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold rounded-xl shadow-xs hover:shadow-md transition-all cursor-pointer"
              title="Navigate to Dedicated Role-Based Login Screen"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>{landingStrings.login}</span>
            </button>

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-4 space-y-3 animate-in slide-in-from-top-2 duration-150">
            <nav className="flex flex-col space-y-2 text-xs font-bold text-slate-700">
              <a
                href="#home"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('home');
                }}
                className="px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors"
              >
                Home
              </a>
              <a
                href="#about"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('about');
                }}
                className="px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors"
              >
                About Us
              </a>
              <a
                href="#solutions"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('solutions');
                }}
                className="px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors"
              >
                Solutions
              </a>
              <a
                href="#how-it-works"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('how-it-works');
                }}
                className="px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors"
              >
                How It Works
              </a>
              <a
                href="#ecosystem"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('ecosystem');
                }}
                className="px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors"
              >
                Healthcare Ecosystem
              </a>
              <a
                href="#accessibility"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('accessibility');
                }}
                className="px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors"
              >
                Accessibility
              </a>
            </nav>
            <div className="pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigateToLogin?.();
                }}
                className="w-full py-2.5 bg-teal-700 text-white font-bold text-xs rounded-xl flex items-center justify-center space-x-2"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Go to Dedicated Login Screen</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* =========================================================================
          SECTION B: HERO SECTION
          ========================================================================= */}
      <section id="home" className="relative pt-12 pb-16 lg:pt-20 lg:pb-24 bg-gradient-to-b from-teal-50/40 via-white to-slate-50 overflow-hidden">
        {/* Subtle decorative background gradient circles */}
        <div className="absolute top-10 right-0 -mr-20 w-96 h-96 bg-teal-100/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-20 w-80 h-80 bg-emerald-100/30 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Content Column */}
            <div className="lg:col-span-7 space-y-6">
              {/* Badge */}
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-teal-100/80 border border-teal-200/80 text-teal-900 text-xs font-bold">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-700" />
                <span>{landingStrings.heroBadge}</span>
              </div>

              {/* Headline */}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-[1.15]">
                {landingStrings.heroTitle1}{' '}
                <span className="text-teal-700 block sm:inline">
                  {landingStrings.heroTitle2}
                </span>
              </h1>

              {/* Description */}
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl font-normal">
                {landingStrings.heroDesc}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                {/* Primary CTA: Directly enters the active Healthcare Portal Workspace */}
                <button
                  id="btn-hero-primary"
                  type="button"
                  onClick={() => {
                    if (onEnterWorkspace) {
                      onEnterWorkspace('doctor');
                    } else if (onNavigateToLogin) {
                      onNavigateToLogin('doctor');
                    }
                  }}
                  className="px-6 py-3.5 bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2 cursor-pointer transform hover:-translate-y-0.5"
                >
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>{landingStrings.primaryCta}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {/* Secondary CTA: Scrolls to solutions section */}
                <button
                  id="btn-hero-secondary"
                  type="button"
                  onClick={() => scrollToSection('solutions')}
                  className="px-6 py-3.5 bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm rounded-xl border border-slate-200 hover:border-slate-300 transition-all flex items-center justify-center space-x-2 cursor-pointer shadow-2xs"
                >
                  <span>{landingStrings.secondaryCta}</span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>
              </div>

              {/* Key Trust Notes */}
              <div className="pt-4 border-t border-slate-200/80 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs text-slate-600">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="font-medium">4-Tier Continuum</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="font-medium">Offline-Ready Screening</span>
                </div>
                <div className="flex items-center space-x-2 col-span-2 sm:col-span-1">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="font-medium">ABHA Linked Records</span>
                </div>
              </div>
            </div>

            {/* Right Visual Image Column */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                {/* Main Card with Photography */}
                <div className="relative rounded-3xl overflow-hidden border-2 border-slate-200 shadow-xl bg-white">
                  <img
                    src={heroImg}
                    alt="Rural healthcare coordination in action with frontline workers and patients"
                    className="w-full h-80 sm:h-96 object-cover object-center"
                  />
                  {/* Overlay Gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />

                  {/* On-image status badge */}
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-emerald-500/90 text-white text-[10px] font-extrabold uppercase tracking-wider mb-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
                      <span>Active Coordination Network</span>
                    </div>
                    <div className="font-bold text-sm leading-snug">
                      Connecting Doorsteps to District Care
                    </div>
                    <p className="text-[11px] text-slate-200 mt-0.5">
                      Sub-centre Rampur &bull; Chandur PHC &bull; Nashik District Civil Hospital
                    </p>
                  </div>
                </div>

                {/* Floating Triage Notification Card */}
                <div className="absolute -top-4 -left-4 bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl p-3 shadow-lg max-w-[220px] hidden sm:block animate-in fade-in zoom-in-95 duration-200">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center font-bold">
                      <Activity className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-[10px] uppercase font-bold text-slate-400">NEWS2 Auto-Triage</div>
                      <div className="text-xs font-black text-slate-800">Priority Clinical Routing</div>
                    </div>
                  </div>
                </div>

                {/* Floating 108 SOS Notification Card */}
                <div className="absolute -bottom-4 -right-4 bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl p-3 shadow-lg max-w-[210px] hidden sm:block animate-in fade-in zoom-in-95 duration-200">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center font-bold">
                      <Siren className="w-4 h-4 text-rose-600 animate-pulse" />
                    </div>
                    <div>
                      <div className="text-[10px] uppercase font-bold text-rose-700">108 Emergency Link</div>
                      <div className="text-xs font-black text-slate-800">Direct Bed Reservation</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION C: TRUST AND PLATFORM OVERVIEW
          ========================================================================= */}
      <section id="about" className="py-14 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-teal-700 mb-2">
              Platform Architecture & Purpose
            </h2>
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Designed for Public Health Integrity
            </h3>
            <p className="text-sm text-slate-600 mt-2 font-normal">
              Sanjeevani bridges the geographical and technological gaps in India&apos;s rural healthcare infrastructure through four grounded core pillars.
            </p>
          </div>

          {/* 4 Concise Indicators (No fake numbers) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Indicator 1 */}
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200/90 hover:border-teal-300 transition-all shadow-2xs space-y-3">
              <div className="w-12 h-12 rounded-xl bg-teal-100/70 text-teal-800 flex items-center justify-center">
                <FolderHeart className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-slate-900">Connected Patient Care</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Longitudinal medical records follow patients across all tiers of healthcare facilities without data loss or duplicate examinations.
              </p>
            </div>

            {/* Indicator 2 */}
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200/90 hover:border-emerald-300 transition-all shadow-2xs space-y-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-100/70 text-emerald-800 flex items-center justify-center">
                <Users className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-slate-900">Role-Based Healthcare Access</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Dedicated workspaces tailored to the distinct operational responsibilities of Patients, ASHA workers, ANMs, Doctors, and Administrators.
              </p>
            </div>

            {/* Indicator 3 */}
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200/90 hover:border-cyan-300 transition-all shadow-2xs space-y-3">
              <div className="w-12 h-12 rounded-xl bg-cyan-100/70 text-cyan-800 flex items-center justify-center">
                <Languages className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-slate-900">Multilingual Accessibility</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Operational support in English, Hindi, and Marathi with voice-guided prompts designed for frontline workers and rural citizens.
              </p>
            </div>

            {/* Indicator 4 */}
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200/90 hover:border-indigo-300 transition-all shadow-2xs space-y-3">
              <div className="w-12 h-12 rounded-xl bg-indigo-100/70 text-indigo-800 flex items-center justify-center">
                <Network className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-slate-900">Healthcare Coordination</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Active cross-facility referral tracking, closed-loop doorstep follow-up verification, and synchronized 108 emergency bed coordination.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION D: HEALTHCARE CHALLENGES
          ========================================================================= */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-rose-700 mb-2">
              Critical Problems We Address
            </h2>
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Bridging Gaps in Rural Healthcare Delivery
            </h3>
            <p className="text-sm text-slate-600 mt-2 font-normal">
              Traditional rural healthcare delivery suffers from structural barriers that lead to delayed interventions and preventable complications.
            </p>
          </div>

          {/* 5 Specific Challenges from prompt */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Challenge 1 */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs hover:shadow-sm transition-all space-y-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center font-bold">
                <BadgeAlert className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-slate-900">Fragmented Patient Records</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Patient histories remain isolated in physical paper books and fragmented registers. When a patient arrives at a Primary Health Centre or District Hospital, doctors have zero visibility into past vitals, allergies, or chronic conditions.
              </p>
            </div>

            {/* Challenge 2 */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs hover:shadow-sm transition-all space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-slate-900">Untracked Specialist Referrals</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Patients given paper referral slips frequently get lost in the system. High-risk pregnancies and cardiac complications often fail to reach tertiary centres in time because referrals lack tracking and acceptance confirmation.
              </p>
            </div>

            {/* Challenge 3 */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs hover:shadow-sm transition-all space-y-3">
              <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-700 flex items-center justify-center font-bold">
                <Clock className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-slate-900">Missed Patient Follow-ups</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Following hospital discharge or clinical consultations, there is rarely a structured mechanism to ensure patients take their medicines, report worsening symptoms, or receive timely visits from local village ASHA workers.
              </p>
            </div>

            {/* Challenge 4 */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs hover:shadow-sm transition-all space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold">
                <WifiOff className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-slate-900">Poor Connectivity</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Remote villages and tribal hamlets experience frequent cellular dead zones. Conventional cloud apps freeze and lose survey data, forcing frontline workers to revert to manual paper documentation.
              </p>
            </div>

            {/* Challenge 5 */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs hover:shadow-sm transition-all space-y-3 lg:col-span-2">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center font-bold">
                <Languages className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-slate-900">Language and Accessibility Barriers</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Medical software written purely in English or with complex clinical taxonomies alienates frontline community workers and rural citizens. Without intuitive local-language interfaces (Hindi and Marathi) and voice support, digital adoption fails.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION E: OUR SOLUTION (PATIENT JOURNEY WORKFLOW)
          ========================================================================= */}
      <section id="how-it-works" className="py-16 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-teal-700 mb-2">
              Complete Continuity of Care
            </h2>
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              The Connected Patient Journey
            </h3>
            <p className="text-sm text-slate-600 mt-2 font-normal">
              A transparent, seven-stage clinical continuum connecting the village doorstep to the tertiary hospital.
            </p>
          </div>

          {/* Visual Progression Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-4 relative">
            {workflowSteps.map((s, idx) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.step}
                  className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 hover:border-teal-300 transition-all flex flex-col justify-between relative group shadow-2xs"
                >
                  {/* Step header */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-black text-teal-800 bg-teal-100/70 px-2 py-0.5 rounded-md">
                        {s.step}
                      </span>
                      <Icon className="w-4 h-4 text-slate-500 group-hover:text-teal-700 transition-colors" />
                    </div>

                    <h4 className="text-xs font-black text-slate-900 leading-tight mb-1">
                      {s.title}
                    </h4>

                    <div className="text-[10px] font-bold text-teal-700 mb-1">
                      {s.role}
                    </div>

                    <p className="text-[11px] text-slate-600 leading-snug">
                      {s.description}
                    </p>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-200/60 text-[9px] uppercase tracking-wider font-extrabold text-slate-400">
                    {s.facility}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Workflow Summary Callout */}
          <div className="mt-8 p-4 rounded-2xl bg-teal-50/70 border border-teal-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-teal-950">
            <div className="flex items-center space-x-2 text-center sm:text-left">
              <CheckCircle2 className="w-5 h-5 text-teal-700 shrink-0" />
              <span>
                <strong>Closed-Loop Verification:</strong> Every triage escalation, referral, and follow-up is tracked to verified completion.
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigateToLogin?.()}
              className="text-xs font-bold text-teal-800 hover:text-teal-900 underline whitespace-nowrap cursor-pointer"
            >
              Experience the workflow in portal &rarr;
            </button>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION F: HEALTHCARE ECOSYSTEM (5 ROLE CARDS)
          ========================================================================= */}
      <section id="ecosystem" className="py-16 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-teal-700 mb-2">
              Role-Based Healthcare Access
            </h2>
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              The Sanjeevani Care Ecosystem
            </h3>
            <p className="text-sm text-slate-600 mt-2 font-normal">
              Tailored workspaces for each member of the public healthcare continuum. Click &quot;Access Portal&quot; on any role to proceed to the dedicated login screen with that role pre-selected.
            </p>
          </div>

          {/* 5 Professional Role Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
            {roleCards.map((rc) => {
              const RoleIcon = rc.icon;
              return (
                <div
                  key={rc.role}
                  className={`bg-white rounded-3xl border ${rc.borderColor} shadow-xs hover:shadow-md transition-all flex flex-col overflow-hidden group`}
                >
                  {/* Role Photography & Icon Header */}
                  <div className="relative h-40 overflow-hidden bg-slate-100">
                    <img
                      src={rc.image}
                      alt={rc.title}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />

                    {/* Role Icon Overlay */}
                    <div className="absolute top-3 left-3 w-9 h-9 rounded-xl bg-white/90 backdrop-blur-md flex items-center justify-center shadow-xs">
                      <RoleIcon className={`w-5 h-5 ${rc.accentColor}`} />
                    </div>

                    {/* Role Badge */}
                    <div className="absolute bottom-3 left-3 right-3 text-white">
                      <span className="text-[10px] uppercase font-extrabold tracking-wider px-2 py-0.5 rounded-md bg-white/20 backdrop-blur-md border border-white/20">
                        {rc.badge}
                      </span>
                      <h4 className="text-sm font-black text-white mt-1 leading-tight">
                        {rc.title}
                      </h4>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <p className="text-xs text-slate-600 leading-relaxed font-normal">
                        {rc.description}
                      </p>

                      {/* Responsibilities list */}
                      <div className="mt-3.5 space-y-1.5">
                        <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                          Key Responsibilities:
                        </div>
                        {rc.responsibilities.map((resp, i) => (
                          <div key={i} className="flex items-start space-x-1.5 text-[11px] text-slate-700 leading-tight">
                            <span className="text-teal-600 font-black mt-0.5">&bull;</span>
                            <span>{resp}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Action: Directly enters the active role workspace */}
                    <button
                      id={`btn-ecosystem-${rc.role}`}
                      type="button"
                      onClick={() => handleRolePortalClick(rc.role)}
                      className="w-full py-2.5 px-3 bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center space-x-1.5 cursor-pointer transform hover:-translate-y-0.5"
                    >
                      <span>Access {rc.title.split(' ')[0]} Portal</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigateToLogin?.(rc.role)}
                      className="text-[10px] text-slate-400 hover:text-teal-700 font-semibold text-center block w-full mt-1.5 cursor-pointer transition-colors"
                    >
                      Login with credentials &rarr;
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION G: KEY PLATFORM CAPABILITIES
          ========================================================================= */}
      <section id="solutions" className="py-16 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-teal-700 mb-2">
              Comprehensive Feature Set
            </h2>
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Key Platform Capabilities
            </h3>
            <p className="text-sm text-slate-600 mt-2 font-normal">
              Fully implemented clinical, operational, and administrative modules powering the Sanjeevani rural healthcare network.
            </p>
          </div>

          {/* 8 Accurately Described Capabilities */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {platformCapabilities.map((cap, idx) => {
              const CapIcon = cap.icon;
              return (
                <div
                  key={idx}
                  className="bg-slate-50/70 rounded-2xl p-5 border border-slate-200/90 hover:border-teal-300 transition-all shadow-2xs space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                        <CapIcon className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-bold text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded-full">
                        {cap.tag}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-900">
                      {cap.title}
                    </h4>

                    <p className="text-xs text-slate-600 leading-relaxed font-normal">
                      {cap.description}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-200/60 flex items-center text-[11px] font-semibold text-teal-700">
                    <span>Active in Prototype</span>
                    <Check className="w-3.5 h-3.5 ml-1 text-emerald-600" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION H: ACCESSIBILITY & INCLUSION
          ========================================================================= */}
      <section id="accessibility" className="py-16 bg-gradient-to-b from-slate-50 to-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-teal-700 mb-2">
              Inclusive Healthcare Technology
            </h2>
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Accessibility for Every Frontline Worker
            </h3>
            <p className="text-sm text-slate-600 mt-2 font-normal">
              Engineered to overcome low literacy, regional language divides, and infrastructure challenges in rural communities.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Accessibility Pillar 1 */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs space-y-3">
              <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                <Globe className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-slate-900">English, Hindi & Marathi</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Full interface localization across all 5 roles. Users can seamlessly toggle between English, हिन्दी, and मराठी with localized clinical and administrative terminology.
              </p>
            </div>

            {/* Accessibility Pillar 2 */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs space-y-3">
              <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <Mic className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-slate-900">Voice-Assisted Interaction</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Integrated speech synthesis and voice prompts enable frontline workers to listen to spoken clinical guidance in their native dialect during household surveys.
              </p>
            </div>

            {/* Accessibility Pillar 3 */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs space-y-3">
              <div className="w-11 h-11 rounded-xl bg-cyan-50 text-cyan-700 flex items-center justify-center">
                <Smartphone className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-slate-900">Simple, Touch-Friendly UI</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Large buttons, high-contrast text for outdoor sunlight visibility, and simplified inputs ensure ease of use on entry-level Android smartphones.
              </p>
            </div>

            {/* Accessibility Pillar 4 */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs space-y-3">
              <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                <WifiOff className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-slate-900">Low-Connectivity Support</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Client-side offline-first architecture with a local queue simulation allows field workers to record patient surveys without losing progress during cellular outages.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION I: FINAL CALL TO ACTION (CTA)
          ========================================================================= */}
      <section className="py-16 bg-gradient-to-r from-teal-900 via-teal-800 to-emerald-900 text-white relative overflow-hidden">
        {/* Subtle decorative circles */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-teal-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center relative z-10 space-y-6">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold uppercase tracking-wider text-teal-200">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Integrated Rural Healthcare Network</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
            Better Healthcare Starts with Better Coordination.
          </h2>

          <p className="text-sm sm:text-base text-teal-100/90 max-w-2xl mx-auto font-normal leading-relaxed">
            Connect frontline workers, primary clinicians, and district authorities on a unified, ABDM-aligned digital healthcare continuum.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              id="btn-final-cta"
              type="button"
              onClick={() => {
                if (onEnterWorkspace) {
                  onEnterWorkspace('doctor');
                } else if (onNavigateToLogin) {
                  onNavigateToLogin('doctor');
                }
              }}
              className="px-8 py-3.5 bg-white hover:bg-slate-100 text-teal-950 font-black text-sm rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center space-x-2 cursor-pointer transform hover:-translate-y-0.5"
            >
              <Sparkles className="w-4 h-4 text-teal-700" />
              <span>Access Sanjeevani Portal</span>
              <ArrowRight className="w-4 h-4 text-teal-700" />
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('ecosystem')}
              className="px-6 py-3.5 bg-teal-800/80 hover:bg-teal-700/80 text-white font-bold text-sm rounded-xl border border-teal-600/50 transition-all flex items-center justify-center space-x-1.5 cursor-pointer"
            >
              <span>Explore Roles</span>
              <ChevronRight className="w-4 h-4 text-teal-300" />
            </button>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION J: FOOTER
          ========================================================================= */}
      <footer className="bg-slate-950 text-slate-400 text-xs border-t border-slate-800 py-12 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 items-start">
            {/* Col 1: Brand & Tagline (5 cols) */}
            <div className="lg:col-span-5 space-y-3">
              <SanjeevaniLogo size="sm" facilitySubtitle="Connected • Accessible • Intelligent Healthcare" />
              <p className="text-xs text-slate-400 leading-relaxed max-w-sm mt-3 font-normal">
                An integrated digital healthcare platform uniting patients, ASHA frontline workers, Sub-centre ANMs, PHC doctors, and District Health Officers for coordinated rural healthcare.
              </p>
              <div className="pt-2 text-[11px] text-slate-500">
                Aligned with National Health Mission (NHM) and Ayushman Bharat Digital Mission (ABDM) architecture standards.
              </div>
            </div>

            {/* Col 2: Platform Navigation (3 cols) */}
            <div className="lg:col-span-3 space-y-2.5">
              <h4 className="text-xs font-black uppercase tracking-wider text-white">
                Platform Navigation
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-400 font-medium">
                <li>
                  <a href="#home" onClick={(e) => { e.preventDefault(); scrollToSection('home'); }} className="hover:text-white transition-colors cursor-pointer">
                    Home
                  </a>
                </li>
                <li>
                  <a href="#about" onClick={(e) => { e.preventDefault(); scrollToSection('about'); }} className="hover:text-white transition-colors cursor-pointer">
                    About Sanjeevani
                  </a>
                </li>
                <li>
                  <a href="#solutions" onClick={(e) => { e.preventDefault(); scrollToSection('solutions'); }} className="hover:text-white transition-colors cursor-pointer">
                    Platform Solutions
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" onClick={(e) => { e.preventDefault(); scrollToSection('how-it-works'); }} className="hover:text-white transition-colors cursor-pointer">
                    Patient Journey Workflow
                  </a>
                </li>
                <li>
                  <a href="#ecosystem" onClick={(e) => { e.preventDefault(); scrollToSection('ecosystem'); }} className="hover:text-white transition-colors cursor-pointer">
                    Healthcare Ecosystem
                  </a>
                </li>
                <li>
                  <a href="#accessibility" onClick={(e) => { e.preventDefault(); scrollToSection('accessibility'); }} className="hover:text-white transition-colors cursor-pointer">
                    Accessibility Features
                  </a>
                </li>
              </ul>
            </div>

            {/* Col 3: Statutory Helplines & Support (4 cols) */}
            <div className="lg:col-span-4 space-y-2.5">
              <h4 className="text-xs font-black uppercase tracking-wider text-white">
                National Health Helplines
              </h4>
              <div className="space-y-2 text-xs text-slate-400">
                <div className="flex items-center justify-between p-2 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="font-semibold text-slate-300">Ambulance & Emergency SOS</span>
                  <strong className="text-rose-400 font-black">108</strong>
                </div>
                <div className="flex items-center justify-between p-2 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="font-semibold text-slate-300">National Health Helpline (MoHFW)</span>
                  <strong className="text-emerald-400 font-black">104 / 1075</strong>
                </div>
                <div className="flex items-center justify-between p-2 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="font-semibold text-slate-300">Tele-MANAS Mental Health Support</span>
                  <strong className="text-cyan-400 font-black">14416</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
            <div>
              &copy; {new Date().getFullYear()} Sanjeevani Healthcare Platform. All rights reserved.
            </div>
            <div className="flex items-center space-x-4">
              <span>DPDP Act 2023 Aligned</span>
              <span>&bull;</span>
              <span>NHA ABDM Milestone Compliance</span>
              <span>&bull;</span>
              <button
                type="button"
                onClick={() => onNavigateToLogin?.()}
                className="text-teal-400 hover:text-teal-300 font-bold cursor-pointer"
              >
                Sign In &rarr;
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
