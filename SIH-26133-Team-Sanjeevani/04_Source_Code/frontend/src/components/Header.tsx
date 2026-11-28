import React, { useState, useRef, useEffect } from 'react';
import { useHealth } from '../context/HealthContext';
import { Language, UserRole } from '../types';
import {
  Menu,
  Globe,
  Wifi,
  WifiOff,
  RefreshCw,
  LogOut,
  CheckCircle2,
  AlertTriangle,
  Info,
  ShieldCheck,
  Building2,
  Home,
  ChevronDown,
  UserCheck,
  Stethoscope,
  Activity,
  Heart,
  Sparkles,
  Mic,
  Siren,
  Check,
  Layers,
  ArrowRight,
  Lock,
  Database
} from 'lucide-react';
import { AppModule } from './Sidebar';

interface HeaderProps {
  activeModule: AppModule;
  onOpenMobileSidebar: () => void;
  onSelectModule?: (module: AppModule) => void;
  onNavigateToLanding?: () => void;
  onNavigateToLogin?: (role?: UserRole) => void;
  onOpenVoiceAssistant?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeModule,
  onOpenMobileSidebar,
  onSelectModule,
  onNavigateToLanding,
  onNavigateToLogin,
  onOpenVoiceAssistant
}) => {
  const {
    currentUser,
    currentRole,
    switchUserRole,
    logout,
    language,
    setLanguage,
    isOffline,
    setIsOffline,
    pendingOfflineSyncCount,
    syncOfflineQueue,
    resetDemoData,
    notification,
    isPostgresConnected,
    patients,
    referrals,
    medicines
  } = useHealth();

  const [isPersonaMenuOpen, setIsPersonaMenuOpen] = useState(false);
  const personaDropdownRef = useRef<HTMLDivElement>(null);
  const [isDbModalOpen, setIsDbModalOpen] = useState(false);
  const dbModalRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        personaDropdownRef.current &&
        !personaDropdownRef.current.contains(event.target as Node)
      ) {
        setIsPersonaMenuOpen(false);
      }
      if (
        dbModalRef.current &&
        !dbModalRef.current.contains(event.target as Node)
      ) {
        setIsDbModalOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Multilingual Dynamic Titles & Desks based on active language
  const getRoleTitles = (): Record<string, { title: string; subtitle: string; deskName: string }> => {
    if (language === 'hi') {
      return {
        doctor: {
          title: 'डॉक्टर ओपीडी व टेली-परामर्श डेस्क',
          subtitle: 'नैदानिक परीक्षण, लाइव टेली-परामर्श कतार एवं डिजिटल प्रिस्क्रिप्शन प्रबंधन',
          deskName: 'डॉक्टर ओपीडी डेस्क'
        },
        asha: {
          title: 'आशा कार्यकर्ता ग्रामीण स्वास्थ्य केंद्र',
          subtitle: 'घर-घर सर्वेक्षण, मातृ स्वास्थ्य निगरानी एवं प्राथमिक स्वास्थ्य सेवा',
          deskName: 'आशा फील्ड हब'
        },
        anm: {
          title: 'एएनएम / सीएचओ उप-स्वास्थ्य केंद्र क्लिनिक',
          subtitle: 'उप-केंद्र स्तरीय ट्राइएज, प्रसवपूर्व देखभाल एवं चिकित्सा अधिकारी परामर्श',
          deskName: 'एएनएम उप-केंद्र क्लिनिक'
        },
        admin: {
          title: 'जिला स्वास्थ्य नियंत्रण एवं कमान मुख्यालय',
          subtitle: 'जिला स्वास्थ्य विश्लेषण, रेफरल समन्वय एवं एनएचएम सांख्यिकी निगरानी',
          deskName: 'जिला कमान केंद्र'
        },
        patient: {
          title: 'नागरिक आभा डिजिटल स्वास्थ्य लॉकर',
          subtitle: 'मेरा आभा स्वास्थ्य रिकॉर्ड, डिजिटल सहमति प्रबंधक एवं सत्यापित ई-प्रिस्क्रिप्शन',
          deskName: 'नागरिक आभा पोर्टल'
        }
      };
    }
    if (language === 'mr') {
      return {
        doctor: {
          title: 'डॉक्टर ओपीडी व टेली-कन्सल्टेशन डेस्क',
          subtitle: 'वैद्यकीय तपासणी, थेट टेली-कन्सल्टेशन रांग आणि औषधोपचार व्यवस्थापन',
          deskName: 'डॉक्टर ओपीडी डेस्क'
        },
        asha: {
          title: 'आशा सेविका ग्राम आरोग्य केंद्र',
          subtitle: 'घरोघरी सर्वेक्षण, माता-बाल संगोपन ट्रॅकिंग आणि क्षेत्रीय आरोग्य सेवा',
          deskName: 'आशा फील्ड हब'
        },
        anm: {
          title: 'एएनएम / सीएचओ उप-केंद्र क्लिनिक',
          subtitle: 'उप-केंद्र दुय्यम ट्राइएज, प्रसूतीपूर्व तपासणी आणि वैद्यकीय अधिकारी मार्गदर्शन',
          deskName: 'एएनएम उप-केंद्र क्लिनिक'
        },
        admin: {
          title: 'जिल्हा आरोग्य नियंत्रण व संचालन मुख्यालय',
          subtitle: 'जिल्हास्तरीय आरोग्य विश्लेषण, रेफरल ट्रॅकिंग आणि एनएचएम उद्दिष्टे देखरेख',
          deskName: 'जिल्हा कमान केंद्र'
        },
        patient: {
          title: 'नागरिक आभा डिजिटल आरोग्य लॉकर',
          subtitle: 'माझे आभा आरोग्य रेकॉर्ड, डिजिटल संमती व्यवस्थापक आणि तपासणी अहवाल',
          deskName: 'नागरिक आभा पोर्टल'
        }
      };
    }
    return {
      doctor: {
        title: 'Doctor OPD & Teleconsultation Desk',
        subtitle: 'Clinical examination, live teleconsultation queue, and prescription management',
        deskName: 'Doctor OPD Desk'
      },
      asha: {
        title: 'ASHA Field Worker Screening Hub',
        subtitle: 'Village doorstep surveys, maternal care tracking, and frontline outreach',
        deskName: 'ASHA Field Hub'
      },
      anm: {
        title: 'ANM / CHO Sub-centre Care Portal',
        subtitle: 'Sub-centre secondary triage, antenatal care tracking, and Medical Officer escalation',
        deskName: 'ANM Sub-centre Clinic'
      },
      admin: {
        title: 'District Directorate Command & Control',
        subtitle: 'District health analytics, referral continuum tracking, and NHM statutory KPI oversight',
        deskName: 'District Executive Hub'
      },
      patient: {
        title: 'Citizen ABHA Digital Health Portal',
        subtitle: 'My ABHA health records, digital consent manager, and verified prescriptions',
        deskName: 'Citizen ABHA Portal'
      }
    };
  };

  const getModuleTitles = (): Record<AppModule, { title: string; subtitle: string }> => {
    const rTitles = getRoleTitles();
    if (language === 'hi') {
      return {
        'role-portal': rTitles[currentRole] || rTitles.asha,
        dashboard: {
          title: 'स्वास्थ्य सारांश डैशबोर्ड',
          subtitle: 'मुख्य नैदानिक संकेतक, आपातकालीन ट्राइएज एवं वास्तविक परिचालन स्थिति'
        },
        patients: {
          title: 'मरीज़ निर्देशिका व आभा रिकॉर्ड',
          subtitle: 'नागरिक डिजिटल स्वास्थ्य प्रोफाइल, जनसंख्या विवरण व उपचार इतिहास'
        },
        consultations: {
          title: 'डॉक्टर परामर्श व महत्वपूर्ण लक्षण',
          subtitle: 'शारीरिक लक्षण प्रविष्टि, स्वयंचलित ट्राइएज व उपचार योजना'
        },
        referrals: {
          title: 'सलग रेफरल ट्रैकिंग व समन्वय',
          subtitle: 'उप-केंद्र, प्राथमिक स्वास्थ्य केंद्र व जिला अस्पताल के बीच देखभाल श्रृंखला'
        },
        'follow-ups': {
          title: 'फॉलो-अप कार्य व गृह भेंट',
          subtitle: 'परामर्श पश्चात देखभाल, मातृ स्वास्थ्य व आशा कार्यकर्ता कार्य'
        },
        pharmacy: {
          title: 'आवश्यक दवा भंडार व वितरण',
          subtitle: 'दवा उपलब्धता, स्टॉक अलर्ट व सुरक्षित दवा वितरण'
        },
        emergency: {
          title: '108 आपातकालीन एम्बुलेंस व अस्पताल बेड',
          subtitle: 'लाइव 108 एम्बुलेंस ट्रैकिंग, आईसीयू/ऑक्सीजन बेड उपलब्धता'
        },
        reports: {
          title: 'परिचालन व सांख्यिकी रिपोर्ट',
          subtitle: 'डेटा विश्लेषण, रेफरल पूर्णता दर व ऑडिट लॉग'
        }
      };
    }
    if (language === 'mr') {
      return {
        'role-portal': rTitles[currentRole] || rTitles.asha,
        dashboard: {
          title: 'आरोग्य आढावा डॅशबोर्ड',
          subtitle: 'महत्त्वाचे वैद्यकीय निर्देशांक, आपत्कालीन ट्राइएज आणि रिअल-टाइम स्थिती'
        },
        patients: {
          title: 'रुग्ण यादी आणि आभा रेकॉर्ड',
          subtitle: 'नागरिक डिजिटल आरोग्य नोंदी, जनसांख्यिकी आणि वैद्यकीय इतिहास'
        },
        consultations: {
          title: 'तपासणी आणि शारीरिक लक्षणे (व्हाइटल्स)',
          subtitle: 'लक्षणे नोंदवणे, स्वयंचलित क्लिनिकल ट्राइएज आणि उपचार योजना'
        },
        referrals: {
          title: 'रुग्णालय रेफरल ट्रॅकिंग व साखळी',
          subtitle: 'उप-केंद्र, प्रा.आ.केंद्र आणि जिल्हा रुग्णालय यांच्यातील अखंड समन्वय'
        },
        'follow-ups': {
          title: 'पाठपुरावा भेटी व गृह तपासणी',
          subtitle: 'सल्लामसलत पश्चात देखरेख, माता संगोपन आणि आशा सेविका कामे'
        },
        pharmacy: {
          title: 'आवश्यक औषध साठा व वितरण',
          subtitle: 'औषध साठा देखरेख, कमी साठा सूचना आणि सुरक्षित वितरण'
        },
        emergency: {
          title: '१०८ आपत्कालीन रुग्णवाहिका व बेड उपलब्धता',
          subtitle: 'थेट १०८ रुग्णवाहिका ट्रॅकिंग, आयसीयू व ऑक्सिजन बेड क्षमता'
        },
        reports: {
          title: 'आरोग्य अहवाल व विश्लेषण',
          subtitle: 'कामगिरी विश्लेषण, रेफरल पूर्णता दर आणि प्रणाली ऑडिट'
        }
      };
    }
    return {
      'role-portal': rTitles[currentRole] || rTitles.asha,
      dashboard: {
        title: 'Healthcare Overview Dashboard',
        subtitle: 'Key clinical KPIs, triage emergencies, and real-time operational status'
      },
      patients: {
        title: 'Patient Directory & ABHA Management',
        subtitle: 'Citizen health records, demographics, and clinical timelines'
      },
      consultations: {
        title: 'Consultations & Vitals Examination',
        subtitle: 'Record vitals, automated clinical triage, and treatment plans'
      },
      referrals: {
        title: 'Cross-Facility Referral Tracking',
        subtitle: 'Continuity network between Sub-centres, PHCs, and District Hospitals'
      },
      'follow-ups': {
        title: 'Follow-Up Scheduling & Compliance',
        subtitle: 'Post-consultation tracking, maternal care, and field worker tasks'
      },
      pharmacy: {
        title: 'Essential Pharmacy & Medicine Stock',
        subtitle: 'Inventory monitoring, stock alerts, clinical drug interaction verification & dispensing'
      },
      emergency: {
        title: '108 Emergency Dispatch & Hospital Bed Hub',
        subtitle: 'Real-time 108 ambulance tracking, ICU / Oxygen bed capacity & hospital continuum'
      },
      reports: {
        title: 'Operational & Clinical Reports',
        subtitle: 'Data analytics, referral closure metrics, and audit logs'
      }
    };
  };

  const roleTitles = getRoleTitles();
  const moduleTitles = getModuleTitles();

  const roleProfiles: Array<{
    role: UserRole;
    name: string;
    designation: string;
    facility: string;
    tier: string;
    tierNum: number;
    icon: React.ComponentType<{ className?: string }>;
    accentColor: string;
    bgLight: string;
  }> = [
    {
      role: 'doctor',
      name: 'Dr. Rajesh Kulkarni',
      designation: 'Medical Officer (MBBS) & Teleconsult Lead',
      facility: 'Chandur Primary Health Centre (PHC)',
      tier: 'Tier 2 • Primary Care',
      tierNum: 2,
      icon: Stethoscope,
      accentColor: 'text-blue-700 border-blue-200 bg-blue-50',
      bgLight: 'bg-blue-600'
    },
    {
      role: 'asha',
      name: 'Sunita Bai',
      designation: 'Accredited Social Health Activist (ASHA)',
      facility: 'Rampur Village Field Hub',
      tier: 'Tier 1 • Community Outreach',
      tierNum: 1,
      icon: UserCheck,
      accentColor: 'text-teal-700 border-teal-200 bg-teal-50',
      bgLight: 'bg-teal-600'
    },
    {
      role: 'anm',
      name: 'Priya Sharma',
      designation: 'Community Health Officer (CHO) / ANM',
      facility: 'Rampur Health & Wellness Sub-centre',
      tier: 'Tier 1 • Sub-centre Clinic',
      tierNum: 1,
      icon: Activity,
      accentColor: 'text-cyan-800 border-cyan-200 bg-cyan-50',
      bgLight: 'bg-cyan-700'
    },
    {
      role: 'admin',
      name: 'Dr. Arvind Patil',
      designation: 'District Health Officer (DHO) & NHM Nodal Officer',
      facility: 'Nashik District Directorate Command HQ',
      tier: 'Tier 4 • District HQ Command',
      tierNum: 4,
      icon: ShieldCheck,
      accentColor: 'text-slate-800 border-slate-300 bg-slate-100',
      bgLight: 'bg-slate-900'
    },
    {
      role: 'patient',
      name: 'Savita Devi',
      designation: 'Citizen / Registered Patient (High-Risk ANC)',
      facility: 'Rampur Sub-centre / Chandur PHC',
      tier: 'Citizen ABHA Health Locker',
      tierNum: 0,
      icon: Heart,
      accentColor: 'text-rose-700 border-rose-200 bg-rose-50',
      bgLight: 'bg-rose-600'
    }
  ];

  const currentProfile =
    roleProfiles.find((p) => p.role === currentRole) || roleProfiles[0];
  const CurrentRoleIcon = currentProfile.icon;
  const currentModuleInfo = moduleTitles[activeModule] || moduleTitles.dashboard;
  const currentDeskInfo = roleTitles[currentRole] || roleTitles.doctor;

  const getContinuumTiers = () => {
    if (language === 'hi') {
      return [
        { tier: 1, name: 'टियर 1: उप-स्वास्थ्य केंद्र / फील्ड', short: 'T1: उप-केंद्र', role: 'asha' },
        { tier: 2, name: 'टियर 2: प्राथमिक स्वास्थ्य केंद्र (PHC)', short: 'T2: प्रा.स्वा.केंद्र', role: 'doctor' },
        { tier: 3, name: 'टियर 3: सामुदायिक / ग्रामीण अस्पताल', short: 'T3: ग्रा.अस्पताल', role: 'doctor' },
        { tier: 4, name: 'टियर 4: जिला अस्पताल व मुख्यालय', short: 'T4: जिला मुख्यालय', role: 'admin' }
      ];
    }
    if (language === 'mr') {
      return [
        { tier: 1, name: 'टियर 1: उप-केंद्र / क्षेत्रीय सेवा', short: 'T1: उप-केंद्र', role: 'asha' },
        { tier: 2, name: 'टियर 2: प्राथमिक आरोग्य केंद्र (PHC)', short: 'T2: प्रा.आ.केंद्र', role: 'doctor' },
        { tier: 3, name: 'टियर 3: ग्रामीण / उपजिल्हा रुग्णालय', short: 'T3: ग्रा.रुग्णालय', role: 'doctor' },
        { tier: 4, name: 'टियर 4: जिल्हा रुग्णालय व मुख्यालय', short: 'T4: जिल्हा मुख्यालय', role: 'admin' }
      ];
    }
    return [
      { tier: 1, name: 'Tier 1: Sub-centre / Field', short: 'T1: Sub-centre', role: 'asha' },
      { tier: 2, name: 'Tier 2: Primary Health Centre (PHC)', short: 'T2: PHC', role: 'doctor' },
      { tier: 3, name: 'Tier 3: Community / Rural Hospital', short: 'T3: CHC / RH', role: 'doctor' },
      { tier: 4, name: 'Tier 4: District Hospital & HQ', short: 'T4: District HQ', role: 'admin' }
    ];
  };

  const continuumTiers = getContinuumTiers();

  const headerStrings = {
    continuum: language === 'hi' ? 'स्वास्थ्य श्रृंखला:' : language === 'mr' ? 'आरोग्य साखळी:' : 'Continuum:',
    tollFree: language === 'hi' ? 'टोल-फ्री: १०७५ (MoHFW)' : language === 'mr' ? 'टोल-फ्री: १०७५ (MoHFW)' : 'Toll-Free: 1075 (MoHFW)',
    authenticatedSession: language === 'hi' ? 'प्रमाणित स्वास्थ्य सत्र' : language === 'mr' ? 'प्रमाणित आरोग्य सत्र' : 'Authenticated Healthcare Session',
    verifiedActive: language === 'hi' ? 'सक्रिय सत्यापित' : language === 'mr' ? 'सक्रिय सत्यापित' : 'Verified Active',
    switchRolePerspective: language === 'hi' ? 'भूमिका परिप्रेक्ष्य बदलें' : language === 'mr' ? 'भूमिका बदला' : 'Switch Role Perspective',
    oneClickSwitch: language === 'hi' ? '१-क्लिक स्विच' : language === 'mr' ? '१-क्लिक स्विच' : '1-Click Switch',
    roleSwitchHelp: language === 'hi' 
      ? 'भूमिका बदलने से आपका क्लिनिकल डेस्क, साइडबार टूल्स और मरीज़ कतार अपडेट हो जाती है।' 
      : language === 'mr' 
      ? 'भूमिका बदलल्याने तुमचा क्लिनिकल डेस्क, साइडबार टूल्स आणि रुग्ण रांग अपडेट होते.' 
      : 'Switching role updates your clinical desk, sidebar tools, and patient queues.',
    live: language === 'hi' ? 'लाइव' : language === 'mr' ? 'थेट' : 'Live',
    offline: language === 'hi' ? 'ऑफ़लाइन' : language === 'mr' ? 'ऑफलाइन' : 'Offline',
    sync: language === 'hi' ? 'सिंक' : language === 'mr' ? 'सिंक करा' : 'Sync',
    logout: language === 'hi' ? 'लॉगआउट' : language === 'mr' ? 'लॉगआउट' : 'Logout'
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-2xs">
      {/* Indian National Tricolor Accent Bar */}
      <div className="h-1 bg-gradient-to-r from-amber-500 via-white to-emerald-600 w-full shrink-0" />

      {/* Top 4-Tier Continuum & Official Health Service Ribbon */}
      <div className="bg-slate-900 text-slate-300 text-[11px] py-1 px-4 sm:px-6 border-b border-slate-800 flex items-center justify-between gap-3 overflow-x-auto scrollbar-none">
        {/* Left: Continuum Breadcrumb */}
        <div className="flex items-center space-x-2 shrink-0">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1">
            <Building2 className="w-3 h-3 text-teal-400" />
            <span className="hidden sm:inline">{headerStrings.continuum}</span>
          </span>

          <div className="flex items-center space-x-1.5 text-[10px]">
            {continuumTiers.map((t, idx) => {
              const isActive =
                (currentRole === 'asha' || currentRole === 'anm') && t.tier === 1
                  ? true
                  : currentRole === 'doctor' && t.tier === 2
                  ? true
                  : currentRole === 'admin' && t.tier === 4
                  ? true
                  : false;

              return (
                <React.Fragment key={t.tier}>
                  {idx > 0 && <span className="text-slate-600">&rarr;</span>}
                  <span
                    className={`px-1.5 py-0.5 rounded transition-all whitespace-nowrap ${
                      isActive
                        ? 'bg-emerald-500/20 text-emerald-300 font-extrabold border border-emerald-400/50 shadow-2xs'
                        : 'text-slate-400'
                    }`}
                  >
                    {isActive && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block mr-1 animate-pulse" />
                    )}
                    {t.short}
                  </span>
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Right: Emergency & Statutory Helplines */}
        <div className="flex items-center space-x-3 shrink-0 text-[10px]">
          <a
            href="tel:108"
            className="flex items-center space-x-1 font-bold text-rose-300 bg-rose-950/80 px-2 py-0.5 rounded border border-rose-800/60 hover:bg-rose-900 transition-colors"
            title="24x7 Ambulance SOS"
          >
            <Siren className="w-2.5 h-2.5 text-rose-400 animate-pulse" />
            <span>108 SOS</span>
          </a>
          <span className="text-slate-600 hidden md:inline">|</span>
          <span className="text-slate-400 font-semibold hidden md:inline">
            {headerStrings.tollFree}
          </span>
        </div>
      </div>

      {/* Main Header Toolbar */}
      <div className="px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
        {/* Left: Mobile Menu & Current Module Title */}
        <div className="flex items-center space-x-3 min-w-0">
          <button
            onClick={onOpenMobileSidebar}
            className="lg:hidden p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg -ml-1 cursor-pointer transition-colors"
            aria-label="Open sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-bold text-slate-900 truncate leading-tight flex items-center gap-1.5">
              <span>{currentModuleInfo.title}</span>
            </h1>
            <p className="text-[11px] text-slate-500 hidden md:block truncate">
              {currentModuleInfo.subtitle}
            </p>
          </div>
        </div>

        {/* Center / Prominent: PROPER ROLE & FACILITY SWITCHER ("IN ABOVE") */}
        <div className="relative" ref={personaDropdownRef}>
          <div className="flex items-center gap-1.5">
            {/* Interactive Persona Pill */}
            <button
              type="button"
              onClick={() => setIsPersonaMenuOpen(!isPersonaMenuOpen)}
              className="group flex items-center gap-2 pl-2.5 pr-3 py-1.5 rounded-xl border border-slate-200 hover:border-teal-400 bg-white hover:bg-slate-50/80 shadow-2xs transition-all cursor-pointer text-left"
              title="Click to Switch Role Persona or Change Workspace"
            >
              {/* Role Avatar Icon */}
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center text-white shrink-0 shadow-2xs ${currentProfile.bgLight}`}
              >
                <CurrentRoleIcon className="w-3.5 h-3.5" />
              </div>

              {/* Persona Metadata */}
              <div className="hidden sm:block text-left min-w-0 max-w-[200px] lg:max-w-[260px]">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-xs text-slate-900 truncate">
                    {currentUser?.name || currentProfile.name}
                  </span>
                  <span className="text-[9px] uppercase px-1.5 py-0.2 rounded font-extrabold bg-teal-50 text-teal-800 border border-teal-200/80 shrink-0">
                    {currentRole}
                  </span>
                </div>
                <div className="text-[10px] text-slate-500 font-medium truncate leading-tight mt-0.5">
                  {currentUser?.facility || currentProfile.facility}
                </div>
              </div>

              {/* Dropdown Chevron */}
              <ChevronDown
                className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                  isPersonaMenuOpen ? 'rotate-180 text-teal-600' : 'group-hover:text-slate-700'
                }`}
              />
            </button>
          </div>

          {/* Floating Dropdown: Comprehensive Role & Perspective Switcher */}
          {isPersonaMenuOpen && (
            <div className="absolute right-0 sm:left-1/2 sm:-translate-x-1/2 top-full mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 p-3.5 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between px-1 pb-2.5 mb-2 border-b border-slate-100">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
                  <span>{headerStrings.authenticatedSession}</span>
                </span>
                <span className="text-[9px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                  {headerStrings.verifiedActive}
                </span>
              </div>

              {/* Current Active Account Box */}
              <div className="p-3 rounded-xl bg-teal-50/70 border border-teal-200 mb-3 flex items-center space-x-3">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-white shrink-0 shadow-2xs ${currentProfile.bgLight}`}>
                  <CurrentRoleIcon className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-xs text-slate-900 truncate">
                      {currentUser?.name || currentProfile.name}
                    </span>
                    <span className="text-[9px] uppercase px-1.5 py-0.2 rounded font-extrabold bg-teal-700 text-white">
                      {currentRole}
                    </span>
                  </div>
                  <div className="text-[11px] font-semibold text-teal-800 truncate mt-0.5">
                    {currentUser?.designation || currentProfile.designation}
                  </div>
                  <div className="text-[10px] text-slate-500 truncate flex items-center gap-1 mt-0.5">
                    <Building2 className="w-3 h-3 text-slate-400 shrink-0" />
                    <span className="truncate">{currentUser?.facility || currentProfile.facility}</span>
                  </div>
                </div>
              </div>

              {/* Switch Role / Account Section */}
              <div className="px-1 pb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                <span>{headerStrings.switchRolePerspective}</span>
                <span className="text-[9px] font-bold text-teal-800 bg-teal-50 border border-teal-200 px-1.5 py-0.5 rounded-full">
                  {headerStrings.oneClickSwitch}
                </span>
              </div>

              <div className="space-y-1.5">
                {roleProfiles.map((p) => {
                  const isCurrent = currentRole === p.role;
                  const Icon = p.icon;

                  return (
                    <button
                      key={p.role}
                      type="button"
                      onClick={() => {
                        switchUserRole(p.role);
                        onSelectModule?.('role-portal');
                        setIsPersonaMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-2.5 p-2 rounded-xl text-left transition-all cursor-pointer border ${
                        isCurrent
                          ? 'bg-teal-50 border-teal-300 shadow-2xs ring-1 ring-teal-400'
                          : 'bg-white hover:bg-slate-50 border-slate-100 hover:border-slate-200'
                      }`}
                      title={`Switch to ${p.name} (${p.role})`}
                    >
                      {/* Avatar */}
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0 ${p.bgLight}`}>
                        <Icon className="w-4 h-4" />
                      </div>

                      {/* Details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className={`font-bold text-xs truncate ${isCurrent ? 'text-teal-950 font-black' : 'text-slate-900'}`}>
                            {p.name}
                          </span>
                          <span
                            className={`text-[9px] uppercase px-1.5 py-0.2 rounded font-extrabold ${
                              isCurrent
                                ? 'bg-teal-700 text-white'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {p.role}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-500 truncate leading-tight mt-0.5">
                          {p.facility}
                        </div>
                        <div className="text-[9px] font-semibold text-teal-700 mt-0.5">
                          {p.tier}
                        </div>
                      </div>

                      {/* Active Indicator or Switch Arrow */}
                      {isCurrent ? (
                        <div className="w-5 h-5 rounded-full bg-teal-600 text-white flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3" />
                        </div>
                      ) : (
                        <ArrowRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Bottom Quick Help Note */}
              <div className="mt-3 pt-2.5 border-t border-slate-100 text-[10px] text-slate-400 text-center flex items-center justify-center gap-1.5">
                <Sparkles className="w-3 h-3 text-amber-500" />
                <span>{headerStrings.roleSwitchHelp}</span>
              </div>
            </div>
          )}
        </div>

        {/* Right: Controls & Global Actions */}
        <div className="flex items-center space-x-1.5 sm:space-x-2.5 shrink-0">
          {/* Sanjeevani AI Assistant Primary Trigger */}
          <button
            type="button"
            onClick={onOpenVoiceAssistant}
            className="flex items-center space-x-2 px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-teal-600 via-teal-700 to-emerald-700 hover:from-teal-700 hover:to-emerald-800 transition-all cursor-pointer shadow-xs hover:shadow-md border border-teal-400/40 ring-2 ring-teal-500/20 active:scale-95"
            title="Open Sanjeevani AI Clinical & Multilingual Assistant"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
            <span className="font-extrabold tracking-wide">Sanjeevani AI</span>
            <div className="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center">
              <Mic className="w-2.5 h-2.5 text-white" />
            </div>
          </button>

          {/* Cloud PostgreSQL Database Status Pill & Popover */}
          <div className="relative" ref={dbModalRef}>
            <button
              type="button"
              onClick={() => setIsDbModalOpen(!isDbModalOpen)}
              className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer shadow-2xs ${
                isPostgresConnected
                  ? 'border-indigo-200 bg-indigo-50/80 hover:bg-indigo-100/70 text-indigo-800'
                  : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600'
              }`}
              title="Click to view Cloud PostgreSQL (Supabase) Database status"
            >
              <Database className={`w-3.5 h-3.5 ${isPostgresConnected ? 'text-indigo-600' : 'text-slate-400'}`} />
              <span className="hidden xl:inline">PostgreSQL</span>
              <span
                className={`w-2 h-2 rounded-full inline-block ${
                  isPostgresConnected ? 'bg-emerald-500 shadow-sm animate-pulse' : 'bg-slate-300'
                }`}
              />
            </button>

            {/* Database Details Dropdown Modal */}
            {isDbModalOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white border border-slate-200 shadow-2xl p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
                      <Database className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 leading-tight">
                        PostgreSQL Database
                      </h4>
                      <p className="text-[10px] text-slate-500">
                        {isPostgresConnected ? 'Cloud Instance Active' : 'Disconnected (Offline Local Cache)'}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
                      isPostgresConnected
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}
                  >
                    {isPostgresConnected ? 'CONNECTED' : 'LOCAL MODE'}
                  </span>
                </div>

                <div className="mt-3 space-y-2 text-[11px]">
                  <div className="flex items-center justify-between py-1 border-b border-slate-50">
                    <span className="text-slate-500 font-medium">Provider:</span>
                    <span className="font-semibold text-slate-800">Supabase Cloud</span>
                  </div>
                  <div className="flex items-center justify-between py-1 border-b border-slate-50">
                    <span className="text-slate-500 font-medium">Project ID:</span>
                    <span className="font-mono text-[10px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-700">
                      gfnbuyuklhhhkkezlfgi
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1 border-b border-slate-50">
                    <span className="text-slate-500 font-medium">Sync Mode:</span>
                    <span className="font-semibold text-emerald-700 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Live Bi-directional
                    </span>
                  </div>
                  <div className="pt-2">
                    <span className="text-slate-500 font-medium block mb-1.5">Live Database Records:</span>
                    <div className="grid grid-cols-3 gap-1.5 text-center">
                      <div className="bg-slate-50 p-1.5 rounded-lg border border-slate-100">
                        <div className="text-xs font-extrabold text-teal-800">{patients?.length || 16}</div>
                        <div className="text-[9px] text-slate-500">Patients</div>
                      </div>
                      <div className="bg-slate-50 p-1.5 rounded-lg border border-slate-100">
                        <div className="text-xs font-extrabold text-blue-800">{referrals?.length || 4}</div>
                        <div className="text-[9px] text-slate-500">Referrals</div>
                      </div>
                      <div className="bg-slate-50 p-1.5 rounded-lg border border-slate-100">
                        <div className="text-xs font-extrabold text-indigo-800">{medicines?.length || 15}</div>
                        <div className="text-[9px] text-slate-500">Medicines</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-100 text-[10px] text-slate-400 text-center">
                  All clinical writes & triage outcomes sync securely to PostgreSQL.
                </div>
              </div>
            )}
          </div>

          {/* Offline / Online Status Pill */}
          <button
            onClick={() => setIsOffline(!isOffline)}
            className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer shadow-2xs"
            title="Toggle Offline Sync Simulation"
          >
            {isOffline ? (
              <>
                <WifiOff className="w-3.5 h-3.5 text-amber-600" />
                <span className="text-amber-700 font-bold hidden xl:inline">
                  {headerStrings.offline} ({pendingOfflineSyncCount})
                </span>
                {pendingOfflineSyncCount > 0 && (
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      syncOfflineQueue();
                    }}
                    className="ml-1 bg-amber-600 hover:bg-amber-700 text-white font-bold px-1.5 py-0.2 rounded text-[10px]"
                  >
                    {headerStrings.sync}
                  </span>
                )}
              </>
            ) : (
              <>
                <Wifi className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700 font-bold hidden xl:inline">
                  {headerStrings.live}
                </span>
              </>
            )}
          </button>

          {/* Language Switcher */}
          <div className="flex items-center bg-slate-100 rounded-xl p-0.5 border border-slate-200 shadow-2xs">
            <Globe className="w-3 h-3 text-slate-500 ml-1.5 mr-1 hidden sm:inline" />
            {(['en', 'hi', 'mr'] as Language[]).map((lang) => (
              <button
                key={lang}
                onClick={() => setLanguage(lang)}
                className={`px-2 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  language === lang
                    ? 'bg-white text-teal-800 shadow-2xs font-extrabold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lang === 'en' ? 'EN' : lang === 'hi' ? 'हिन्दी' : 'मराठी'}
              </button>
            ))}
          </div>

          {/* Reset Demo Data */}
          <button
            onClick={resetDemoData}
            className="text-slate-500 hover:text-slate-800 hover:bg-slate-100 p-1.5 rounded-xl transition-colors cursor-pointer"
            title="Reset to Initial Demo State"
            aria-label="Reset Demo State"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          {/* Logout Button */}
          <button
            onClick={() => {
              logout();
              if (onNavigateToLogin) {
                onNavigateToLogin();
              } else {
                onNavigateToLanding?.();
              }
            }}
            className="flex items-center space-x-1 px-2.5 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition-colors cursor-pointer shadow-2xs"
            title="Sign Out / Switch Portal"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{headerStrings.logout}</span>
          </button>
        </div>
      </div>

      {/* Global Toast Notification */}
      {notification && (
        <div className="fixed bottom-5 right-5 z-50 max-w-md animate-in fade-in slide-in-from-bottom-5 duration-150">
          <div
            className={`flex items-start space-x-3 p-3.5 rounded-xl shadow-lg border text-sm font-medium ${
              notification.type === 'success'
                ? 'bg-emerald-900 text-emerald-50 border-emerald-800'
                : notification.type === 'alert'
                ? 'bg-amber-950 text-amber-50 border-amber-800'
                : 'bg-slate-900 text-slate-50 border-slate-800'
            }`}
          >
            {notification.type === 'success' && (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            )}
            {notification.type === 'alert' && (
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            )}
            {notification.type === 'info' && (
              <Info className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
            )}
            <div className="flex-1 leading-snug text-xs sm:text-sm">
              {notification.message}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
