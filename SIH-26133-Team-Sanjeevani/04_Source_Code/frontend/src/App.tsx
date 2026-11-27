import React, { useState, useEffect } from 'react';
import { HealthProvider, useHealth } from './context/HealthContext';
import { Header } from './components/Header';
import { Sidebar, AppModule } from './components/Sidebar';
import { LandingPage } from './components/LandingPage';
import { DashboardModule } from './components/DashboardModule';
import { PatientManagementModule } from './components/PatientManagementModule';
import { ConsultationsModule } from './components/ConsultationsModule';
import { ReferralsModule } from './components/ReferralsModule';
import { FollowUpsModule } from './components/FollowUpsModule';
import { ReportsModule } from './components/ReportsModule';
import { PharmacyModule } from './components/PharmacyModule';
import { EmergencyModule } from './components/EmergencyModule';
import { DoctorView } from './components/DoctorView';
import { AshaView } from './components/AshaView';
import { AnmView } from './components/AnmView';
import { AdminView } from './components/AdminView';
import { PatientView } from './components/PatientView';
import { VoiceAssistant } from './components/VoiceAssistant';
import { PatientTimelineModal } from './components/PatientTimelineModal';
import { TeleconsultModal } from './components/TeleconsultModal';
import { LoginView } from './components/LoginView';
import { teleconsultService } from './services/teleconsultService';
import { Patient, UserRole } from './types';
import { demoUsers } from './data/seedData';
import { SanjeevaniLogo } from './components/SanjeevaniLogo';
import { ShieldCheck, Building2 } from 'lucide-react';

type AppScreen = 'landing' | 'login' | 'workspace';

const MainLayout: React.FC = () => {
  const { isAuthenticated, currentRole, currentUser, login } = useHealth();

  const [currentScreen, setCurrentScreen] = useState<AppScreen>('landing');
  const [selectedLoginRole, setSelectedLoginRole] = useState<UserRole>('doctor');
  const [activeModule, setActiveModule] = useState<AppModule>('role-portal');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [timelinePatient, setTimelinePatient] = useState<Patient | null>(null);
  const [isVoiceAssistantOpen, setIsVoiceAssistantOpen] = useState(false);

  // Whenever role is switched inside workspace, update active module to role-portal
  useEffect(() => {
    setActiveModule('role-portal');
  }, [currentRole]);

  // Register active user with real-time teleconsultation signaling
  useEffect(() => {
    if (currentUser) {
      teleconsultService.init(currentUser);
    }
  }, [currentUser]);

  // Quick Action Modal helpers
  const [registerModalOpen, setRegisterModalOpen] = useState(false);
  const [consultationModalOpen, setConsultationModalOpen] = useState(false);
  const [referralModalOpen, setReferralModalOpen] = useState(false);
  const [followUpModalOpen, setFollowUpModalOpen] = useState(false);
  const [patientForAction, setPatientForAction] = useState<Patient | null>(null);

  // Screen 1: National Landing Page
  if (currentScreen === 'landing') {
    return (
      <div className="relative">
        <LandingPage
          onNavigateToLogin={(role?: UserRole) => {
            if (role) {
              setSelectedLoginRole(role);
            }
            setCurrentScreen('login');
          }}
          onEnterWorkspace={(role?: UserRole) => {
            const targetRole = role || selectedLoginRole || 'doctor';
            const matchedUser = demoUsers.find((u) => u.role === targetRole) || demoUsers[0];
            login(matchedUser);
            setCurrentScreen('workspace');
            setActiveModule('role-portal');
          }}
        />
      </div>
    );
  }

  // Screen 2: Dedicated Role-Based Login Interface
  if (currentScreen === 'login' || !isAuthenticated) {
    return (
      <div className="relative">
        <LoginView
          initialRole={selectedLoginRole}
          onNavigateToLanding={() => setCurrentScreen('landing')}
          onSuccessLogin={() => {
            setCurrentScreen('workspace');
            setActiveModule('role-portal');
          }}
        />
      </div>
    );
  }

  // Handlers for cross-module quick actions
  const handleRecordVitals = (patient: Patient) => {
    setPatientForAction(patient);
    setActiveModule('consultations');
    setConsultationModalOpen(true);
  };

  const handleReferPatient = (patient: Patient) => {
    setPatientForAction(patient);
    setActiveModule('referrals');
    setReferralModalOpen(true);
  };

  const handleSelectPatientForTimeline = (patient: Patient) => {
    setTimelinePatient(patient);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex font-sans">
      {/* Left Sidebar */}
      <Sidebar
        activeModule={activeModule}
        setActiveModule={(mod) => {
          setActiveModule(mod);
          // reset any modal states when clicking sidebar
          setRegisterModalOpen(false);
          setConsultationModalOpen(false);
          setReferralModalOpen(false);
          setFollowUpModalOpen(false);
          setPatientForAction(null);
        }}
        isMobileOpen={isMobileSidebarOpen}
        setIsMobileOpen={setIsMobileSidebarOpen}
        onOpenVoiceAssistant={() => setIsVoiceAssistantOpen(true)}
        onNavigateToLanding={() => setCurrentScreen('landing')}
        onNavigateToLogin={(role?: UserRole) => {
          if (role) {
            setSelectedLoginRole(role);
          }
          setCurrentScreen('login');
        }}
      />

      {/* Main Content Area (Offset by Sidebar on Desktop) */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-72">
        {/* Top Header */}
        <Header
          activeModule={activeModule}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onSelectModule={(mod) => setActiveModule(mod)}
          onOpenVoiceAssistant={() => setIsVoiceAssistantOpen(true)}
          onNavigateToLogin={(role?: UserRole) => {
            if (role) {
              setSelectedLoginRole(role);
            }
            setCurrentScreen('login');
          }}
        />

        {/* Dynamic Module Page */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
          {/* Dedicated Active User Role Workspace */}
          {activeModule === 'role-portal' && (
            <div className="space-y-6">
              {currentRole === 'doctor' && <DoctorView />}
              {currentRole === 'asha' && <AshaView />}
              {currentRole === 'anm' && <AnmView />}
              {currentRole === 'admin' && <AdminView />}
              {currentRole === 'patient' && <PatientView />}
            </div>
          )}

          {activeModule === 'dashboard' && (
            <DashboardModule
              onNavigate={(mod) => setActiveModule(mod)}
              onOpenNewPatient={() => {
                setActiveModule('patients');
                setRegisterModalOpen(true);
              }}
              onOpenNewConsultation={() => {
                setActiveModule('consultations');
                setConsultationModalOpen(true);
              }}
              onOpenNewReferral={() => {
                setActiveModule('referrals');
                setReferralModalOpen(true);
              }}
              onOpenNewFollowUp={() => {
                setActiveModule('follow-ups');
                setFollowUpModalOpen(true);
              }}
              onSelectPatient={handleSelectPatientForTimeline}
            />
          )}

          {activeModule === 'patients' && (
            <PatientManagementModule
              onSelectPatient={handleSelectPatientForTimeline}
              onRecordVitals={handleRecordVitals}
              onReferPatient={handleReferPatient}
              showRegisterModalDefault={registerModalOpen}
              onCloseRegisterModalDefault={() => setRegisterModalOpen(false)}
            />
          )}

          {activeModule === 'consultations' && (
            <ConsultationsModule
              onSelectPatient={handleSelectPatientForTimeline}
              onReferPatient={handleReferPatient}
              preselectedPatient={patientForAction}
              showModalDefault={consultationModalOpen}
              onCloseModalDefault={() => {
                setConsultationModalOpen(false);
                setPatientForAction(null);
              }}
            />
          )}

          {activeModule === 'referrals' && (
            <ReferralsModule
              onSelectPatient={handleSelectPatientForTimeline}
              preselectedPatient={patientForAction}
              showCreateModalDefault={referralModalOpen}
              onCloseCreateModalDefault={() => {
                setReferralModalOpen(false);
                setPatientForAction(null);
              }}
            />
          )}

          {activeModule === 'follow-ups' && (
            <FollowUpsModule
              onSelectPatient={handleSelectPatientForTimeline}
              preselectedPatient={patientForAction}
              showScheduleModalDefault={followUpModalOpen}
              onCloseScheduleModalDefault={() => {
                setFollowUpModalOpen(false);
                setPatientForAction(null);
              }}
            />
          )}

          {activeModule === 'pharmacy' && (
            <PharmacyModule onSelectPatient={handleSelectPatientForTimeline} />
          )}

          {activeModule === 'emergency' && (
            <EmergencyModule onSelectPatient={handleSelectPatientForTimeline} />
          )}

          {activeModule === 'reports' && <ReportsModule />}
        </main>

        {/* Global Modals & Voice Assistant */}
        <PatientTimelineModal
          patient={timelinePatient}
          onClose={() => setTimelinePatient(null)}
        />
        <TeleconsultModal />
        <VoiceAssistant
          isOpen={isVoiceAssistantOpen}
          onClose={() => setIsVoiceAssistantOpen(false)}
          onNavigateToModule={(mod) => setActiveModule(mod)}
        />

        {/* Clean Footer */}
        <footer className="bg-white text-slate-500 text-xs border-t border-slate-200 mt-auto py-3.5 px-4 sm:px-6">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="flex items-center space-x-2">
              <span className="font-bold text-slate-700">Sanjeevani</span>
              <span className="text-slate-300">&bull;</span>
              <span>Healthcare Management Platform</span>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
              <span className="flex items-center space-x-1 font-semibold text-teal-700">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
                <span>ABDM-Compliant Health Record Architecture</span>
              </span>
              <span className="text-slate-300 hidden sm:inline">&bull;</span>
              <span className="flex items-center space-x-1 text-slate-500">
                <Building2 className="w-3.5 h-3.5 text-slate-400" />
                <span>Sub-centre &bull; PHC &bull; RH &bull; DH Continuum</span>
              </span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <HealthProvider>
      <MainLayout />
    </HealthProvider>
  );
}
