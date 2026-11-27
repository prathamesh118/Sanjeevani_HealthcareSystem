import React from 'react';
import { useHealth } from '../context/HealthContext';
import {
  LayoutDashboard,
  Users,
  Stethoscope,
  ArrowLeftRight,
  CalendarClock,
  FileBarChart,
  Pill,
  Siren,
  X,
  ShieldCheck,
  UserCheck,
  Building2,
  ChevronRight,
  Heart,
  Activity,
  Home,
  Sparkles,
  Mic,
  Lock
} from 'lucide-react';
import { SanjeevaniLogo } from './SanjeevaniLogo';
import { UserRole } from '../types';

export type AppModule =
  | 'role-portal'
  | 'dashboard'
  | 'patients'
  | 'consultations'
  | 'referrals'
  | 'follow-ups'
  | 'pharmacy'
  | 'emergency'
  | 'reports';

interface SidebarProps {
  activeModule: AppModule;
  setActiveModule: (module: AppModule) => void;
  isMobileOpen: boolean;
  setIsMobileOpen: (open: boolean) => void;
  onNavigateToLanding?: () => void;
  onNavigateToLogin?: (role?: UserRole) => void;
  onOpenVoiceAssistant?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeModule,
  setActiveModule,
  isMobileOpen,
  setIsMobileOpen,
  onNavigateToLanding,
  onNavigateToLogin,
  onOpenVoiceAssistant
}) => {
  const {
    patients,
    encounters,
    referrals,
    followUps,
    medicines,
    emergencyDispatches,
    currentUser,
    currentRole,
    switchUserRole,
    logout,
    language
  } = useHealth();

  const activeReferralsCount = referrals.filter(r => r.status !== 'Completed').length;
  const pendingFollowUpsCount = followUps.filter(f => f.status !== 'completed').length;
  const lowStockCount = medicines.filter(m => m.currentStock <= m.minThreshold).length;
  const activeDispatchesCount = emergencyDispatches.filter(d => d.status !== 'Arrived at Emergency').length;

  interface NavItem {
    id: AppModule;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number | string;
    badgeColor?: string;
    isPrimaryDesk?: boolean;
  }

  const sidebarStrings = {
    sanjeevaniAi: 'Sanjeevani AI',
    voice: language === 'hi' ? 'वॉयस' : language === 'mr' ? 'आवाज' : 'Voice',
    aiSubtitle: language === 'hi' ? 'क्लिनिकल व ट्राइएज प्रश्न' : language === 'mr' ? 'वैद्यकीय व ट्राइएज प्रश्न' : '{sidebarStrings.aiSubtitle}',
    online: language === 'hi' ? 'ऑनलाइन' : language === 'mr' ? 'ऑनलाइन' : 'Online',
    switchWorkspace: language === 'hi' ? 'कार्यक्षेत्र बदलें' : language === 'mr' ? 'कार्यक्षेत्र बदला' : 'Switch Workspace',
    authRequired: language === 'hi' ? 'सत्यापन आवश्यक' : language === 'mr' ? 'प्रमाणीकरण आवश्यक' : 'Auth Required',
    activeDeskBadge: language === 'hi' ? 'सक्रिय डेस्क' : language === 'mr' ? 'सक्रिय डेस्क' : 'Active Desk',
    districtHqBadge: language === 'hi' ? 'जिला मुख्यालय' : language === 'mr' ? 'जिल्हा मुख्यालय' : 'District HQ',
    roles: {
      doctor: language === 'hi' ? 'डॉक्टर' : language === 'mr' ? 'डॉक्टर' : 'Doctor',
      asha: language === 'hi' ? 'आशा' : language === 'mr' ? 'आशा' : 'ASHA',
      anm: language === 'hi' ? 'एएनएम' : language === 'mr' ? 'एएनएम' : 'ANM',
      admin: language === 'hi' ? 'प्रशासक' : language === 'mr' ? 'प्रशासक' : 'Admin',
      patient: language === 'hi' ? 'नागरिक' : language === 'mr' ? 'नागरिक' : 'Citizen'
    }
  };

  const getRoleNavConfigs = (): Record<UserRole, { sectionTitle: string; items: NavItem[] }> => {
    if (language === 'hi') {
      return {
        patient: {
          sectionTitle: 'नागरिक स्वास्थ्य सेवाएं',
          items: [
            { id: 'role-portal', label: 'मेरा आभा स्वास्थ्य लॉकर', icon: Heart, badge: sidebarStrings.activeDeskBadge, badgeColor: 'bg-rose-100 text-rose-800 font-bold', isPrimaryDesk: true },
            { id: 'patients', label: 'स्वास्थ्य रिकॉर्ड व टाइमलाइन', icon: Users, badge: 'ABDM', badgeColor: 'bg-teal-50 text-teal-800 font-bold' },
            { id: 'consultations', label: 'टेली-परामर्श व प्रिस्क्रिप्शन', icon: Stethoscope, badge: encounters.length, badgeColor: 'bg-teal-50 text-teal-700' },
            { id: 'pharmacy', label: 'प्रिस्क्रिप्शन व दवाइयां', icon: Pill, badge: medicines.length, badgeColor: 'bg-blue-50 text-blue-700' },
            { id: 'referrals', label: 'अस्पताल रेफरल ट्रैकिंग', icon: ArrowLeftRight, badge: activeReferralsCount > 0 ? activeReferralsCount : undefined, badgeColor: 'bg-amber-100 text-amber-800' },
            { id: 'emergency', label: '108 आपातकालीन एम्बुलेंस', icon: Siren, badge: '24x7', badgeColor: 'bg-rose-100 text-rose-800 font-bold' }
          ]
        },
        asha: {
          sectionTitle: 'क्षेत्रीय सर्वेक्षण व आउटरीच',
          items: [
            { id: 'role-portal', label: 'आशा कार्यकर्ता फील्ड हब', icon: UserCheck, badge: sidebarStrings.activeDeskBadge, badgeColor: 'bg-teal-100 text-teal-800 font-bold', isPrimaryDesk: true },
            { id: 'patients', label: 'ग्रामीण मरीज़ निर्देशिका', icon: Users, badge: patients.length, badgeColor: 'bg-slate-100 text-slate-700' },
            { id: 'follow-ups', label: 'गृह भेंट व फॉलो-अप', icon: CalendarClock, badge: pendingFollowUpsCount, badgeColor: pendingFollowUpsCount > 0 ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-600' },
            { id: 'referrals', label: 'उप-केंद्र व पीएचसी रेफरल', icon: ArrowLeftRight, badge: activeReferralsCount, badgeColor: activeReferralsCount > 0 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600' },
            { id: 'emergency', label: '108 आपातकालीन सेवा', icon: Siren, badge: activeDispatchesCount > 0 ? activeDispatchesCount : undefined, badgeColor: 'bg-rose-100 text-rose-800' },
            { id: 'reports', label: 'ग्रामीण स्वास्थ्य सांख्यिकी', icon: FileBarChart }
          ]
        },
        anm: {
          sectionTitle: 'उप-स्वास्थ्य केंद्र क्लिनिक',
          items: [
            { id: 'role-portal', label: 'एएनएम उप-केंद्र क्लिनिक', icon: Activity, badge: sidebarStrings.activeDeskBadge, badgeColor: 'bg-cyan-100 text-cyan-800 font-bold', isPrimaryDesk: true },
            { id: 'patients', label: 'उप-केंद्र मरीज़ निर्देशिका', icon: Users, badge: patients.length, badgeColor: 'bg-slate-100 text-slate-700' },
            { id: 'consultations', label: 'शारीरिक परीक्षण व वाइटल्स', icon: Stethoscope, badge: encounters.length, badgeColor: 'bg-teal-50 text-teal-700' },
            { id: 'referrals', label: 'रेफरल समन्वय व ट्रैकिंग', icon: ArrowLeftRight, badge: activeReferralsCount, badgeColor: activeReferralsCount > 0 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600' },
            { id: 'follow-ups', label: 'निर्धारित क्लिनिक विज़िट', icon: CalendarClock, badge: pendingFollowUpsCount, badgeColor: pendingFollowUpsCount > 0 ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-600' },
            { id: 'emergency', label: '108 आपातकालीन स्थानांतरण', icon: Siren, badge: activeDispatchesCount > 0 ? activeDispatchesCount : undefined, badgeColor: 'bg-rose-100 text-rose-800' },
            { id: 'reports', label: 'उप-केंद्र स्वास्थ्य रिपोर्ट', icon: FileBarChart }
          ]
        },
        doctor: {
          sectionTitle: 'डॉक्टर क्लिनिकल कार्यक्षेत्र',
          items: [
            { id: 'role-portal', label: 'डॉक्टर ओपीडी व टेली-परामर्श', icon: Stethoscope, badge: sidebarStrings.activeDeskBadge, badgeColor: 'bg-blue-100 text-blue-800 font-bold', isPrimaryDesk: true },
            { id: 'dashboard', label: 'क्लिनिकल डैशबोर्ड', icon: LayoutDashboard },
            { id: 'patients', label: 'मरीज़ क्लिनिकल रिकॉर्ड', icon: Users, badge: patients.length, badgeColor: 'bg-slate-100 text-slate-700' },
            { id: 'consultations', label: 'परामर्श व नैदानिक जांच', icon: Stethoscope, badge: encounters.length, badgeColor: 'bg-teal-50 text-teal-700' },
            { id: 'referrals', label: 'रेफरल प्रवेश व समीक्षा', icon: ArrowLeftRight, badge: activeReferralsCount, badgeColor: activeReferralsCount > 0 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600' },
            { id: 'pharmacy', label: 'दवा भंडार व वितरण', icon: Pill, badge: lowStockCount > 0 ? lowStockCount : undefined, badgeColor: 'bg-amber-100 text-amber-800' },
            { id: 'emergency', label: 'आपातकालीन व बेड हब', icon: Siren, badge: activeDispatchesCount > 0 ? activeDispatchesCount : undefined, badgeColor: 'bg-rose-100 text-rose-800' },
            { id: 'reports', label: 'क्लिनिकल व सांख्यिकी रिपोर्ट', icon: FileBarChart }
          ]
        },
        admin: {
          sectionTitle: 'जिला स्वास्थ्य प्रशासन मुख्यालय',
          items: [
            { id: 'role-portal', label: 'जिला कमान एवं नियंत्रण', icon: ShieldCheck, badge: sidebarStrings.districtHqBadge, badgeColor: 'bg-slate-200 text-slate-800 font-bold', isPrimaryDesk: true },
            { id: 'dashboard', label: 'जिला कार्यकारी डैशबोर्ड', icon: LayoutDashboard },
            { id: 'patients', label: 'जिला जनसंख्या निर्देशिका', icon: Users, badge: patients.length, badgeColor: 'bg-slate-100 text-slate-700' },
            { id: 'referrals', label: 'सतत रेफरल नेटवर्क', icon: ArrowLeftRight, badge: activeReferralsCount, badgeColor: activeReferralsCount > 0 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600' },
            { id: 'pharmacy', label: 'आवश्यक दवा आपूर्ति श्रृंखला', icon: Pill, badge: lowStockCount > 0 ? lowStockCount : undefined, badgeColor: 'bg-amber-100 text-amber-800' },
            { id: 'emergency', label: '108 एम्बुलेंस व अस्पताल बेड', icon: Siren, badge: activeDispatchesCount > 0 ? activeDispatchesCount : undefined, badgeColor: 'bg-rose-100 text-rose-800' },
            { id: 'reports', label: 'एनएचएम रिपोर्ट व ऑडिट लॉग', icon: FileBarChart }
          ]
        }
      };
    }

    if (language === 'mr') {
      return {
        patient: {
          sectionTitle: 'नागरिक आरोग्य सेवा',
          items: [
            { id: 'role-portal', label: 'माझे आभा आरोग्य लॉकर', icon: Heart, badge: sidebarStrings.activeDeskBadge, badgeColor: 'bg-rose-100 text-rose-800 font-bold', isPrimaryDesk: true },
            { id: 'patients', label: 'आरोग्य नोंदी व इतिहास', icon: Users, badge: 'ABDM', badgeColor: 'bg-teal-50 text-teal-800 font-bold' },
            { id: 'consultations', label: 'टेली-कन्सल्टेशन व नोंदी', icon: Stethoscope, badge: encounters.length, badgeColor: 'bg-teal-50 text-teal-700' },
            { id: 'pharmacy', label: 'औषधोपचार व औषधे', icon: Pill, badge: medicines.length, badgeColor: 'bg-blue-50 text-blue-700' },
            { id: 'referrals', label: 'रुग्णालय रेफरल ट्रॅकिंग', icon: ArrowLeftRight, badge: activeReferralsCount > 0 ? activeReferralsCount : undefined, badgeColor: 'bg-amber-100 text-amber-800' },
            { id: 'emergency', label: '१०८ आपत्कालीन रुग्णवाहिका', icon: Siren, badge: '24x7', badgeColor: 'bg-rose-100 text-rose-800 font-bold' }
          ]
        },
        asha: {
          sectionTitle: 'क्षेत्रीय सर्वेक्षण व तपासणी',
          items: [
            { id: 'role-portal', label: 'आशा सेविका फील्ड हब', icon: UserCheck, badge: sidebarStrings.activeDeskBadge, badgeColor: 'bg-teal-100 text-teal-800 font-bold', isPrimaryDesk: true },
            { id: 'patients', label: 'गाव रुग्ण नोंदवही', icon: Users, badge: patients.length, badgeColor: 'bg-slate-100 text-slate-700' },
            { id: 'follow-ups', label: 'घरोघरी पाठपुरावा भेटी', icon: CalendarClock, badge: pendingFollowUpsCount, badgeColor: pendingFollowUpsCount > 0 ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-600' },
            { id: 'referrals', label: 'उप-केंद्र व प्रा.आ.केंद्र रेफरल', icon: ArrowLeftRight, badge: activeReferralsCount, badgeColor: activeReferralsCount > 0 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600' },
            { id: 'emergency', label: '१०८ आपत्कालीन सेवा', icon: Siren, badge: activeDispatchesCount > 0 ? activeDispatchesCount : undefined, badgeColor: 'bg-rose-100 text-rose-800' },
            { id: 'reports', label: 'गाव आरोग्य आकडेवारी', icon: FileBarChart }
          ]
        },
        anm: {
          sectionTitle: 'उप-केंद्र क्लिनिक सेवा',
          items: [
            { id: 'role-portal', label: 'एएनएम उप-केंद्र क्लिनिक', icon: Activity, badge: sidebarStrings.activeDeskBadge, badgeColor: 'bg-cyan-100 text-cyan-800 font-bold', isPrimaryDesk: true },
            { id: 'patients', label: 'उप-केंद्र रुग्ण यादी', icon: Users, badge: patients.length, badgeColor: 'bg-slate-100 text-slate-700' },
            { id: 'consultations', label: 'तपासणी व शारीरिक लक्षणे', icon: Stethoscope, badge: encounters.length, badgeColor: 'bg-teal-50 text-teal-700' },
            { id: 'referrals', label: 'रेफरल समन्वय केंद्र', icon: ArrowLeftRight, badge: activeReferralsCount, badgeColor: activeReferralsCount > 0 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600' },
            { id: 'follow-ups', label: 'नियोजित क्लिनिक भेटी', icon: CalendarClock, badge: pendingFollowUpsCount, badgeColor: pendingFollowUpsCount > 0 ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-600' },
            { id: 'emergency', label: '१०८ आपत्कालीन स्थलांतर', icon: Siren, badge: activeDispatchesCount > 0 ? activeDispatchesCount : undefined, badgeColor: 'bg-rose-100 text-rose-800' },
            { id: 'reports', label: 'उप-केंद्र आरोग्य अहवाल', icon: FileBarChart }
          ]
        },
        doctor: {
          sectionTitle: 'डॉक्टर क्लिनिकल कार्यक्षेत्र',
          items: [
            { id: 'role-portal', label: 'डॉक्टर ओपीडी व टेली-कन्सल्टेशन', icon: Stethoscope, badge: sidebarStrings.activeDeskBadge, badgeColor: 'bg-blue-100 text-blue-800 font-bold', isPrimaryDesk: true },
            { id: 'dashboard', label: 'क्लिनिकल डॅशबोर्ड', icon: LayoutDashboard },
            { id: 'patients', label: 'रुग्ण क्लिनिकल नोंदी', icon: Users, badge: patients.length, badgeColor: 'bg-slate-100 text-slate-700' },
            { id: 'consultations', label: 'तपासणी व सल्लामसलत', icon: Stethoscope, badge: encounters.length, badgeColor: 'bg-teal-50 text-teal-700' },
            { id: 'referrals', label: 'रेफरल दाखल व तपासणी', icon: ArrowLeftRight, badge: activeReferralsCount, badgeColor: activeReferralsCount > 0 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600' },
            { id: 'pharmacy', label: 'औषध साठा व वितरण', icon: Pill, badge: lowStockCount > 0 ? lowStockCount : undefined, badgeColor: 'bg-amber-100 text-amber-800' },
            { id: 'emergency', label: 'आपत्कालीन व बेड हब', icon: Siren, badge: activeDispatchesCount > 0 ? activeDispatchesCount : undefined, badgeColor: 'bg-rose-100 text-rose-800' },
            { id: 'reports', label: 'वैद्यकीय व रुग्ण अहवाल', icon: FileBarChart }
          ]
        },
        admin: {
          sectionTitle: 'जिल्हा आरोग्य प्रशासन मुख्यालय',
          items: [
            { id: 'role-portal', label: 'जिल्हा कमान व नियंत्रण', icon: ShieldCheck, badge: sidebarStrings.districtHqBadge, badgeColor: 'bg-slate-200 text-slate-800 font-bold', isPrimaryDesk: true },
            { id: 'dashboard', label: 'जिल्हा कार्यकारी डॅशबोर्ड', icon: LayoutDashboard },
            { id: 'patients', label: 'जिल्हा लोकसंख्या यादी', icon: Users, badge: patients.length, badgeColor: 'bg-slate-100 text-slate-700' },
            { id: 'referrals', label: 'अखंड रेफरल नेटवर्क', icon: ArrowLeftRight, badge: activeReferralsCount, badgeColor: activeReferralsCount > 0 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600' },
            { id: 'pharmacy', label: 'आवश्यक औषध पुरवठा साखळी', icon: Pill, badge: lowStockCount > 0 ? lowStockCount : undefined, badgeColor: 'bg-amber-100 text-amber-800' },
            { id: 'emergency', label: '१०८ रुग्णवाहिका व बेड', icon: Siren, badge: activeDispatchesCount > 0 ? activeDispatchesCount : undefined, badgeColor: 'bg-rose-100 text-rose-800' },
            { id: 'reports', label: 'एनएचएम अहवाल व ऑडिट लॉग', icon: FileBarChart }
          ]
        }
      };
    }

    return {
      patient: {
        sectionTitle: 'Citizen Health Services',
        items: [
          { id: 'role-portal', label: 'My ABHA Health Locker', icon: Heart, badge: sidebarStrings.activeDeskBadge, badgeColor: 'bg-rose-100 text-rose-800 font-bold', isPrimaryDesk: true },
          { id: 'patients', label: 'Health Records & Timeline', icon: Users, badge: 'ABDM', badgeColor: 'bg-teal-50 text-teal-800 font-bold' },
          { id: 'consultations', label: 'Teleconsultations & Notes', icon: Stethoscope, badge: encounters.length, badgeColor: 'bg-teal-50 text-teal-700' },
          { id: 'pharmacy', label: 'Prescriptions & Medicines', icon: Pill, badge: medicines.length, badgeColor: 'bg-blue-50 text-blue-700' },
          { id: 'referrals', label: 'Hospital Referrals', icon: ArrowLeftRight, badge: activeReferralsCount > 0 ? activeReferralsCount : undefined, badgeColor: 'bg-amber-100 text-amber-800' },
          { id: 'emergency', label: '108 Ambulance SOS', icon: Siren, badge: '24x7', badgeColor: 'bg-rose-100 text-rose-800 font-bold' }
        ]
      },
      asha: {
        sectionTitle: 'Field Outreach & Survey',
        items: [
          { id: 'role-portal', label: 'ASHA Field Worker Hub', icon: UserCheck, badge: sidebarStrings.activeDeskBadge, badgeColor: 'bg-teal-100 text-teal-800 font-bold', isPrimaryDesk: true },
          { id: 'patients', label: 'Village Patient Registry', icon: Users, badge: patients.length, badgeColor: 'bg-slate-100 text-slate-700' },
          { id: 'follow-ups', label: 'Doorstep Follow-Ups', icon: CalendarClock, badge: pendingFollowUpsCount, badgeColor: pendingFollowUpsCount > 0 ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-600' },
          { id: 'referrals', label: 'Referrals to Sub-centre/PHC', icon: ArrowLeftRight, badge: activeReferralsCount, badgeColor: activeReferralsCount > 0 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600' },
          { id: 'emergency', label: '108 Emergency Dispatch', icon: Siren, badge: activeDispatchesCount > 0 ? activeDispatchesCount : undefined, badgeColor: 'bg-rose-100 text-rose-800' },
          { id: 'reports', label: 'Village Screening Stats', icon: FileBarChart }
        ]
      },
      anm: {
        sectionTitle: 'Sub-centre Clinic Suite',
        items: [
          { id: 'role-portal', label: 'ANM Sub-centre Clinic Hub', icon: Activity, badge: sidebarStrings.activeDeskBadge, badgeColor: 'bg-cyan-100 text-cyan-800 font-bold', isPrimaryDesk: true },
          { id: 'patients', label: 'Sub-centre Patient Directory', icon: Users, badge: patients.length, badgeColor: 'bg-slate-100 text-slate-700' },
          { id: 'consultations', label: 'Clinical Vitals Examination', icon: Stethoscope, badge: encounters.length, badgeColor: 'bg-teal-50 text-teal-700' },
          { id: 'referrals', label: 'Referral Continuity Hub', icon: ArrowLeftRight, badge: activeReferralsCount, badgeColor: activeReferralsCount > 0 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600' },
          { id: 'follow-ups', label: 'Scheduled Clinic Visits', icon: CalendarClock, badge: pendingFollowUpsCount, badgeColor: pendingFollowUpsCount > 0 ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-600' },
          { id: 'emergency', label: '108 Emergency Transfer', icon: Siren, badge: activeDispatchesCount > 0 ? activeDispatchesCount : undefined, badgeColor: 'bg-rose-100 text-rose-800' },
          { id: 'reports', label: 'Sub-centre Health Metrics', icon: FileBarChart }
        ]
      },
      doctor: {
        sectionTitle: 'Doctor Clinical Workspace',
        items: [
          { id: 'role-portal', label: 'Doctor OPD & Teleconsult Desk', icon: Stethoscope, badge: sidebarStrings.activeDeskBadge, badgeColor: 'bg-blue-100 text-blue-800 font-bold', isPrimaryDesk: true },
          { id: 'dashboard', label: 'Clinical Dashboard', icon: LayoutDashboard },
          { id: 'patients', label: 'Patient Clinical Records', icon: Users, badge: patients.length, badgeColor: 'bg-slate-100 text-slate-700' },
          { id: 'consultations', label: 'Consultations & Examination', icon: Stethoscope, badge: encounters.length, badgeColor: 'bg-teal-50 text-teal-700' },
          { id: 'referrals', label: 'Referral Admissions', icon: ArrowLeftRight, badge: activeReferralsCount, badgeColor: activeReferralsCount > 0 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600' },
          { id: 'pharmacy', label: 'Pharmacy Stock & Dispense', icon: Pill, badge: lowStockCount > 0 ? lowStockCount : undefined, badgeColor: 'bg-amber-100 text-amber-800' },
          { id: 'emergency', label: 'Emergency & Bed Hub', icon: Siren, badge: activeDispatchesCount > 0 ? activeDispatchesCount : undefined, badgeColor: 'bg-rose-100 text-rose-800' },
          { id: 'reports', label: 'Clinical & Morbidity Reports', icon: FileBarChart }
        ]
      },
      admin: {
        sectionTitle: 'District Directorate Administration',
        items: [
          { id: 'role-portal', label: 'District Command & Control', icon: ShieldCheck, badge: sidebarStrings.districtHqBadge, badgeColor: 'bg-slate-200 text-slate-800 font-bold', isPrimaryDesk: true },
          { id: 'dashboard', label: 'District Executive Dashboard', icon: LayoutDashboard },
          { id: 'patients', label: 'District Population Directory', icon: Users, badge: patients.length, badgeColor: 'bg-slate-100 text-slate-700' },
          { id: 'referrals', label: 'Continuum Referral Network', icon: ArrowLeftRight, badge: activeReferralsCount, badgeColor: activeReferralsCount > 0 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600' },
          { id: 'pharmacy', label: 'Essential Drug Supply Chain', icon: Pill, badge: lowStockCount > 0 ? lowStockCount : undefined, badgeColor: 'bg-amber-100 text-amber-800' },
          { id: 'emergency', label: '108 Fleet & Hospital Beds', icon: Siren, badge: activeDispatchesCount > 0 ? activeDispatchesCount : undefined, badgeColor: 'bg-rose-100 text-rose-800' },
          { id: 'reports', label: 'NHM Reports & Audit Logs', icon: FileBarChart }
        ]
      }
    };
  };

  const roleNavConfigs = getRoleNavConfigs();
  const currentNavConfig = roleNavConfigs[currentRole] || roleNavConfigs.doctor;
  const navItems = currentNavConfig.items;

  const handleSelect = (mod: AppModule) => {
    setActiveModule(mod);
    setIsMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          onClick={() => setIsMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-xs lg:hidden transition-opacity"
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-white border-r border-slate-200/90 flex flex-col transition-transform duration-200 ease-in-out lg:translate-x-0 shadow-xs ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-4 border-b border-slate-200 flex items-center justify-between">
          <SanjeevaniLogo size="sm" facilitySubtitle="Rural Healthcare Continuum" />
          <button
            onClick={() => setIsMobileOpen(false)}
            className="lg:hidden p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sanjeevani AI Assistant Dedicated Sidebar Card */}
        <div className="px-3 py-2.5 border-b border-slate-100 bg-gradient-to-r from-teal-50/70 to-emerald-50/70">
          <button
            type="button"
            onClick={() => {
              onOpenVoiceAssistant?.();
              setIsMobileOpen(false);
            }}
            className="group w-full flex items-center justify-between p-2 rounded-xl bg-white hover:bg-teal-50/90 transition-all cursor-pointer border border-teal-200/90 hover:border-teal-400 shadow-2xs hover:shadow-xs"
            title="Open Sanjeevani AI Voice & Multilingual Assistant"
          >
            <div className="flex items-center space-x-2.5 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-teal-600 via-teal-700 to-emerald-700 text-white flex items-center justify-center shadow-xs shrink-0">
                <Sparkles className="w-3.5 h-3.5 text-amber-200" />
              </div>
              <div className="text-left min-w-0">
                <div className="text-xs font-bold text-slate-800 group-hover:text-teal-900 flex items-center gap-1.5 leading-none">
                  <span>Sanjeevani AI</span>
                  <span className="text-[9px] bg-teal-100 text-teal-800 font-extrabold px-1.5 py-0.2 rounded uppercase">{sidebarStrings.voice}</span>
                </div>
                <div className="text-[10px] text-slate-500 truncate leading-tight mt-1">
                  {sidebarStrings.aiSubtitle}
                </div>
              </div>
            </div>
            <div className="w-6 h-6 rounded-full bg-teal-50 group-hover:bg-teal-600 text-teal-600 group-hover:text-white flex items-center justify-center transition-colors shrink-0">
              <Mic className="w-3.5 h-3.5" />
            </div>
          </button>
        </div>

        {/* Navigation Modules (Clean list with Primary Desk as Item #1) */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
          <div className="px-3 pb-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase flex items-center justify-between">
            <span>{currentNavConfig.sectionTitle}</span>
            <span className="text-[9px] uppercase font-bold text-teal-700 bg-teal-50 px-1.5 py-0.2 rounded border border-teal-200/60">
              {currentRole}
            </span>
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeModule === item.id;
            const isPrimary = item.isPrimaryDesk;

            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`group relative w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs sm:text-[13px] transition-all text-left cursor-pointer ${
                  isActive
                    ? isPrimary
                      ? 'bg-gradient-to-r from-teal-700 to-emerald-800 text-white font-extrabold shadow-sm ring-1 ring-teal-600'
                      : 'bg-teal-50 text-teal-900 font-bold shadow-2xs border border-teal-200/80'
                    : isPrimary
                    ? 'bg-slate-50/80 hover:bg-teal-50/60 text-slate-800 font-semibold border border-slate-200/80 hover:border-teal-200'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                }`}
                title={item.label}
              >
                {isActive && !isPrimary && (
                  <span className="absolute left-0 top-2 bottom-2 w-1 bg-teal-600 rounded-r-full" />
                )}

                <div className="flex items-center space-x-2.5 min-w-0 pr-2">
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isActive
                        ? isPrimary
                          ? 'text-white'
                          : 'text-teal-600'
                        : isPrimary
                        ? 'text-teal-600 group-hover:text-teal-700'
                        : 'text-slate-400 group-hover:text-slate-600'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </div>

                {item.badge !== undefined && (
                  <span
                    className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full shrink-0 shadow-2xs ${
                      isActive && isPrimary
                        ? 'bg-white/20 text-white border border-white/30 backdrop-blur-xs'
                        : item.badgeColor || 'bg-slate-100 text-slate-600 border border-slate-200/70'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom Section: Active User Node & Perspective Switcher */}
        <div className="p-3 border-t border-slate-200 bg-slate-50/70 space-y-2.5">
          {/* User Profile Card */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-2.5 shadow-2xs transition-all hover:border-teal-200">
            <div className="flex items-center gap-2.5">
              {/* User Avatar with initials */}
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center text-white font-extrabold text-xs shrink-0 shadow-2xs ${
                  currentUser?.avatarColor || 'bg-teal-600'
                }`}
              >
                {currentUser?.name
                  ? currentUser.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()
                  : 'U'}
              </div>

              {/* User Identity Details */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <span className="font-bold text-slate-900 text-xs truncate">
                    {currentUser?.name || 'Healthcare User'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[8px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1 py-0.2 rounded-full shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    {sidebarStrings.online}</span>
                </div>
                <div className="text-[10px] text-slate-500 font-medium truncate mt-0.5">
                  {currentUser?.facility || 'Chandur PHC'}
                </div>
              </div>
            </div>
          </div>

          {/* Quick Perspective Switcher */}
          <div className="space-y-1 px-0.5">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
              <span>{sidebarStrings.switchWorkspace}</span>
              <span className="text-[9px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded border border-slate-200">
                {sidebarStrings.authRequired}</span>
            </div>

            {/* Segmented Control Bar with Icons */}
            <div className="grid grid-cols-5 gap-1 p-1 bg-slate-200/60 rounded-xl border border-slate-200/80">
              {(
                [
                  { role: 'doctor', label: sidebarStrings.roles.doctor, icon: Stethoscope },
                  { role: 'asha', label: sidebarStrings.roles.asha, icon: UserCheck },
                  { role: 'anm', label: sidebarStrings.roles.anm, icon: Activity },
                  { role: 'admin', label: sidebarStrings.roles.admin, icon: ShieldCheck },
                  { role: 'patient', label: sidebarStrings.roles.patient, icon: Heart }
                ] as const
              ).map((item) => {
                const isSelected = currentRole === item.role;
                const Icon = item.icon;
                return (
                  <button
                    key={item.role}
                    type="button"
                    onClick={() => {
                      switchUserRole(item.role);
                      setActiveModule('role-portal');
                      setIsMobileOpen(false);
                    }}
                    className={`flex flex-col items-center justify-center py-1.5 px-0.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-teal-700 text-white shadow-xs font-extrabold ring-1 ring-teal-800'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-white/80'
                    }`}
                    title={
                      isSelected
                        ? `Currently active: ${item.label} Desk`
                        : `Switch to ${item.label} Desk`
                    }
                  >
                    <Icon
                      className={`w-3.5 h-3.5 mb-0.5 ${
                        isSelected ? 'text-white' : 'text-slate-400'
                      }`}
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
