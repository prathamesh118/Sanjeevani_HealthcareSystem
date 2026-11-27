import React from 'react';
import { useHealth } from '../context/HealthContext';
import { Patient, Encounter, Referral, TriagePriority } from '../types';
import {
  Users,
  Stethoscope,
  ArrowLeftRight,
  CalendarClock,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Plus,
  Clock,
  Activity,
  ArrowRight,
  TrendingUp,
  Building2,
  Pill,
  Siren,
  Bed,
  BarChart3
} from 'lucide-react';
import { AppModule } from './Sidebar';

interface DashboardModuleProps {
  onNavigate: (module: AppModule) => void;
  onOpenNewPatient: () => void;
  onOpenNewConsultation: () => void;
  onOpenNewReferral: () => void;
  onOpenNewFollowUp: () => void;
  onSelectPatient: (patient: Patient) => void;
}

export const DashboardModule: React.FC<DashboardModuleProps> = ({
  onNavigate,
  onOpenNewPatient,
  onOpenNewConsultation,
  onOpenNewReferral,
  onOpenNewFollowUp,
  onSelectPatient
}) => {
  const {
    patients,
    encounters,
    referrals,
    followUps,
    medicines,
    emergencyDispatches,
    bedCapacities,
    currentUser
  } = useHealth();

  // Metrics from real backend state
  const totalPatients = patients.length;
  const totalEncounters = encounters.length;
  const activeReferrals = referrals.filter(r => r.status !== 'Completed');
  const completedReferrals = referrals.filter(r => r.status === 'Completed').length;
  const referralCompletionRate = referrals.length > 0
    ? Math.round((completedReferrals / referrals.length) * 100)
    : 100;

  const pendingFollowUps = followUps.filter(f => f.status === 'pending');
  const overdueFollowUps = followUps.filter(f => f.status === 'overdue');

  const lowStockMedicines = medicines.filter(m => m.currentStock <= m.minThreshold);
  const activeDispatches = emergencyDispatches.filter(d => d.status !== 'Arrived at Emergency');
  const totalIcuAvailable = bedCapacities.reduce((sum, b) => sum + b.icuAvailable, 0);
  const totalOxygenAvailable = bedCapacities.reduce((sum, b) => sum + b.oxygenAvailable, 0);

  // Urgency Breakdown
  const emergencyCount = encounters.filter(e => e.triagePriority === 'emergency').length;
  const highCount = encounters.filter(e => e.triagePriority === 'high').length;
  const mediumCount = encounters.filter(e => e.triagePriority === 'medium').length;
  const lowCount = encounters.filter(e => e.triagePriority === 'low').length;

  // Urgent cases needing immediate clinician/field attention
  const urgentCases = encounters
    .filter(e => e.triagePriority === 'emergency' || e.triagePriority === 'high')
    .slice(0, 3);

  const recentEncounters = [...encounters].slice(-5).reverse();
  const recentReferrals = [...referrals].slice(-5).reverse();

  const getTriageBadge = (priority: TriagePriority) => {
    switch (priority) {
      case 'emergency':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            Emergency
          </span>
        );
      case 'high':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
            High Priority
          </span>
        );
      case 'medium':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
            Medium
          </span>
        );
      case 'low':
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-50 text-slate-700 border border-slate-200">
            Routine / Low
          </span>
        );
    }
  };

  const getReferralStatusBadge = (status: string) => {
    switch (status) {
      case 'Completed':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
            Completed
          </span>
        );
      case 'Accepted':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-teal-50 text-teal-700 border border-teal-200">
            Accepted
          </span>
        );
      case 'In Progress':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-200">
            In Progress
          </span>
        );
      case 'Created':
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
            Pending / Created
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Quick Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Healthcare Actions</h2>
          <p className="text-xs text-slate-500">Fast workflows for outpatient visits and field coordination</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onOpenNewPatient}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors cursor-pointer shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Register Patient</span>
          </button>
          <button
            onClick={onOpenNewConsultation}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-lg transition-colors cursor-pointer"
          >
            <Stethoscope className="w-3.5 h-3.5" />
            <span>Record Vitals & Visit</span>
          </button>
          <button
            onClick={onOpenNewReferral}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors cursor-pointer"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-slate-500" />
            <span>Create Referral</span>
          </button>
          <button
            onClick={onOpenNewFollowUp}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors cursor-pointer"
          >
            <CalendarClock className="w-3.5 h-3.5 text-slate-500" />
            <span>Schedule Follow-up</span>
          </button>
          <button
            onClick={() => onNavigate('reports')}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-lg transition-colors cursor-pointer"
          >
            <BarChart3 className="w-3.5 h-3.5 text-teal-600" />
            <span>Population Analytics ({totalPatients})</span>
          </button>
          <button
            onClick={() => onNavigate('pharmacy')}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg transition-colors cursor-pointer"
          >
            <Pill className="w-3.5 h-3.5 text-amber-600" />
            <span>Pharmacy ({lowStockMedicines.length > 0 ? `${lowStockMedicines.length} Alert` : 'Stock'})</span>
          </button>
          <button
            onClick={() => onNavigate('emergency')}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-rose-800 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors cursor-pointer"
          >
            <Siren className="w-3.5 h-3.5 text-rose-600" />
            <span>108 Emergency ({activeDispatches.length} Active)</span>
          </button>
        </div>
      </div>

      {/* Live 108 Emergency Telemetry Banner (If any active dispatches) */}
      {activeDispatches.length > 0 && (
        <div className="bg-gradient-to-r from-rose-900 via-rose-800 to-slate-900 rounded-xl p-4 text-white shadow-md border border-rose-700/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in fade-in duration-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg bg-rose-500/20 border border-rose-400/30 flex items-center justify-center shrink-0">
              <Siren className="w-5 h-5 text-rose-300 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-rose-500 text-white tracking-wider animate-pulse">
                  CRITICAL 108 DISPATCH ACTIVE
                </span>
                <span className="text-xs font-mono text-rose-200 font-bold">
                  {activeDispatches[0].ambulanceNumber}
                </span>
              </div>
              <div className="text-xs sm:text-sm font-bold text-white mt-0.5">
                {activeDispatches[0].patientName} &bull; {activeDispatches[0].triageReason}
              </div>
              <div className="text-[11px] text-rose-200/90 mt-0.5">
                Route: {activeDispatches[0].pickupLocation} &rarr; {activeDispatches[0].destinationFacility} &bull; Stage: <strong className="text-white">{activeDispatches[0].status}</strong> (ETA ~{activeDispatches[0].etaMinutes} min)
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('emergency')}
            className="px-3.5 py-2 text-xs font-bold rounded-lg bg-white text-rose-900 hover:bg-rose-50 transition-colors shrink-0 shadow-sm cursor-pointer"
          >
            Track 108 Telemetry &rarr;
          </button>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Patients */}
        <div
          onClick={() => onNavigate('patients')}
          className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs hover:border-slate-300 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Total Patients
            </span>
            <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-slate-900">{totalPatients}</span>
            <span className="text-xs font-medium text-teal-700">ABHA Linked</span>
          </div>
          <div className="mt-2 text-xs text-slate-500 flex items-center gap-1">
            <span>Active in health registry</span>
            <ArrowRight className="w-3 h-3 text-slate-400 ml-auto" />
          </div>
        </div>

        {/* Card 2: Consultations & Vitals */}
        <div
          onClick={() => onNavigate('consultations')}
          className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs hover:border-slate-300 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Consultations & Vitals
            </span>
            <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
              <Stethoscope className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-slate-900">{totalEncounters}</span>
            <span className="text-xs font-semibold text-rose-600">
              {emergencyCount + highCount} Critical/High
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-500 flex items-center gap-1">
            <span>Examinations logged</span>
            <ArrowRight className="w-3 h-3 text-slate-400 ml-auto" />
          </div>
        </div>

        {/* Card 3: Active Referrals */}
        <div
          onClick={() => onNavigate('referrals')}
          className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs hover:border-slate-300 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Active Referrals
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <ArrowLeftRight className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-slate-900">{activeReferrals.length}</span>
            <span className="text-xs font-medium text-emerald-700">
              {referralCompletionRate}% Resolved
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-500 flex items-center gap-1">
            <span>{referrals.length} total referrals</span>
            <ArrowRight className="w-3 h-3 text-slate-400 ml-auto" />
          </div>
        </div>

        {/* Card 4: Follow-up Scheduling */}
        <div
          onClick={() => onNavigate('follow-ups')}
          className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs hover:border-slate-300 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Follow-Up Tasks
            </span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <CalendarClock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-slate-900">{pendingFollowUps.length}</span>
            {overdueFollowUps.length > 0 ? (
              <span className="text-xs font-semibold text-rose-600">
                {overdueFollowUps.length} Overdue
              </span>
            ) : (
              <span className="text-xs font-medium text-emerald-700">Up to date</span>
            )}
          </div>
          <div className="mt-2 text-xs text-slate-500 flex items-center gap-1">
            <span>Field compliance tracking</span>
            <ArrowRight className="w-3 h-3 text-slate-400 ml-auto" />
          </div>
        </div>
      </div>

      {/* Triage Urgency Distribution Strip */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
              Automated Clinical Triage Distribution
            </h3>
            <p className="text-xs text-slate-500">
              Calculated real-time from blood pressure, spO2, heart rate, and symptoms
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-600">
            Total {totalEncounters} Encounters Evaluated
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200">
            <div className="text-xl font-bold text-rose-700">{emergencyCount}</div>
            <div className="text-xs font-semibold text-rose-800">Emergency (Immediate)</div>
          </div>
          <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200">
            <div className="text-xl font-bold text-amber-700">{highCount}</div>
            <div className="text-xs font-semibold text-amber-800">High Risk (&lt;24h)</div>
          </div>
          <div className="p-2.5 rounded-lg bg-blue-50 border border-blue-200">
            <div className="text-xl font-bold text-blue-700">{mediumCount}</div>
            <div className="text-xs font-semibold text-blue-800">Medium (OPD)</div>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-xl font-bold text-slate-700">{lowCount}</div>
            <div className="text-xs font-semibold text-slate-800">Routine / Low</div>
          </div>
        </div>
      </div>

      {/* Urgent Attention Panel if any */}
      {urgentCases.length > 0 && (
        <div className="bg-rose-50/70 border border-rose-200 rounded-xl p-4">
          <div className="flex items-center space-x-2 text-rose-900 font-bold text-xs uppercase tracking-wide mb-2.5">
            <AlertCircle className="w-4 h-4 text-rose-600" />
            <span>High Risk & Emergency Cases Requiring Immediate Follow-through</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {urgentCases.map(enc => {
              const pat = patients.find(p => p.id === enc.patientId);
              return (
                <div
                  key={enc.id}
                  className="bg-white p-3 rounded-lg border border-rose-200 shadow-2xs space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-900 truncate">
                      {enc.patientName}
                    </span>
                    {getTriageBadge(enc.triagePriority)}
                  </div>
                  <div className="text-[11px] text-slate-600 line-clamp-2">
                    {enc.symptomNotes || enc.symptoms.join(', ')}
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                    <span>{enc.facilityName}</span>
                    {pat && (
                      <button
                        onClick={() => onSelectPatient(pat)}
                        className="text-teal-700 font-semibold hover:underline cursor-pointer"
                      >
                        View Record &rarr;
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Two Column Section: Recent Consultations & Recent Referrals */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Consultations Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Recent Consultations</h3>
              <p className="text-xs text-slate-500">Latest outpatient & field examinations</p>
            </div>
            <button
              onClick={() => onNavigate('consultations')}
              className="text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              View All &rarr;
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold">
                <tr>
                  <th className="px-3 py-2.5">Patient</th>
                  <th className="px-3 py-2.5">Vitals (BP/Pulse)</th>
                  <th className="px-3 py-2.5">Triage</th>
                  <th className="px-3 py-2.5">Facility</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentEncounters.map(enc => (
                  <tr key={enc.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-3 py-2.5 font-medium text-slate-900">
                      {enc.patientName}
                      <div className="text-[10px] text-slate-500 font-normal">
                        {enc.date.split(',')[0]}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-slate-700">
                      {enc.vitals.bpSystolic && enc.vitals.bpDiastolic ? (
                        <span>
                          {enc.vitals.bpSystolic}/{enc.vitals.bpDiastolic} mmHg
                        </span>
                      ) : (
                        <span className="text-slate-400">Not recorded</span>
                      )}
                      {enc.vitals.pulse && (
                        <span className="text-slate-500 text-[11px] block">
                          {enc.vitals.pulse} bpm &bull; {enc.vitals.spO2 || 98}%
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5">{getTriageBadge(enc.triagePriority)}</td>
                    <td className="px-3 py-2.5 text-slate-600 max-w-[120px] truncate">
                      {enc.facilityName}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Referrals Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Recent Referrals</h3>
              <p className="text-xs text-slate-500">Continuity pipeline between health tiers</p>
            </div>
            <button
              onClick={() => onNavigate('referrals')}
              className="text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              View All &rarr;
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold">
                <tr>
                  <th className="px-3 py-2.5">Patient</th>
                  <th className="px-3 py-2.5">To Facility</th>
                  <th className="px-3 py-2.5">Urgency</th>
                  <th className="px-3 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentReferrals.map(ref => (
                  <tr key={ref.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-3 py-2.5 font-medium text-slate-900">
                      {ref.patientName}
                      <div className="text-[10px] text-slate-500 font-mono">
                        {ref.id}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-slate-700 max-w-[140px] truncate">
                      {ref.toFacility}
                    </td>
                    <td className="px-3 py-2.5">{getTriageBadge(ref.urgency)}</td>
                    <td className="px-3 py-2.5">{getReferralStatusBadge(ref.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
