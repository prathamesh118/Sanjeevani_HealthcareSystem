import React, { useState, useEffect } from 'react';
import { useHealth } from '../context/HealthContext';
import { Patient, Referral, TriagePriority, ReferralStatus, FollowUpType } from '../types';
import { checkDrugSafety } from '../utils/drugSafety';
import {
  ArrowLeftRight,
  Search,
  Filter,
  Plus,
  CheckCircle2,
  Clock,
  AlertCircle,
  AlertTriangle,
  FileText,
  Pill,
  Building2,
  X,
  User,
  Calendar,
  Check,
  Send,
  Trash2
} from 'lucide-react';

interface ReferralsModuleProps {
  onSelectPatient: (patient: Patient) => void;
  preselectedPatient?: Patient | null;
  showCreateModalDefault?: boolean;
  onCloseCreateModalDefault?: () => void;
}

export const ReferralsModule: React.FC<ReferralsModuleProps> = ({
  onSelectPatient,
  preselectedPatient,
  showCreateModalDefault = false,
  onCloseCreateModalDefault
}) => {
  const {
    patients,
    referrals,
    facilities,
    createReferral,
    acceptReferral,
    recordConsultationOutcome,
    currentUser,
    currentRole
  } = useHealth();

  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [urgencyFilter, setUrgencyFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Create Referral Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(showCreateModalDefault);
  const [createPatientId, setCreatePatientId] = useState<string>(
    preselectedPatient ? preselectedPatient.id : (patients[0]?.id || '')
  );
  const [fromFacility, setFromFacility] = useState('Rampur Health Sub-centre');
  const [fromFacilityType, setFromFacilityType] = useState('Sub-centre');
  const [toFacility, setToFacility] = useState('Chandur Primary Health Centre (PHC)');
  const [toFacilityType, setToFacilityType] = useState('PHC');
  const [referralReason, setReferralReason] = useState('High BP reading (165/102 mmHg) and severe morning headache. High Risk ANC triage.');
  const [urgency, setUrgency] = useState<TriagePriority>('high');
  const [clinicalSummary, setClinicalSummary] = useState('Patient 28 weeks ANC. Pedal edema present. Advise urgent doctor evaluation.');
  const [createErrors, setCreateErrors] = useState<Record<string, string>>({});

  // Outcome Modal State
  const [selectedReferralForOutcome, setSelectedReferralForOutcome] = useState<Referral | null>(null);
  const [doctorDiagnosis, setDoctorDiagnosis] = useState('Gestational Hypertension at 28 Weeks (High Risk ANC)');
  const [doctorTreatmentPlan, setDoctorTreatmentPlan] = useState('Initiate oral antihypertensives, strict bed rest, daily kick counts, urine albumin monitoring.');
  const [prescribedMeds, setPrescribedMeds] = useState<string[]>([
    'Tab Labetalol 100mg BD (Post Meals)',
    'Tab Calcium 500mg OD',
    'Tab Folic Acid + Iron 100mg OD'
  ]);
  const [newMedInput, setNewMedInput] = useState('');
  const [doctorAdvice, setDoctorAdvice] = useState('Immediate emergency visit if severe headache, blurred vision, or epigastric pain occurs.');
  const [assignFollowUpChecked, setAssignFollowUpChecked] = useState<boolean>(true);
  const [followUpDueDate, setFollowUpDueDate] = useState<string>(
    new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0]
  );
  const [followUpInstructions, setFollowUpInstructions] = useState(
    'Check Blood Pressure with digital cuff. Verify patient is taking Labetalol 100mg BD regularly. Inspect for worsening pedal edema.'
  );

  const outcomePatient = selectedReferralForOutcome
    ? patients.find(p => p.id === selectedReferralForOutcome.patientId)
    : null;
  const outcomeWarnings = checkDrugSafety(prescribedMeds, outcomePatient, outcomePatient?.lastVitals);

  useEffect(() => {
    if (preselectedPatient) {
      setCreatePatientId(preselectedPatient.id);
      setIsCreateModalOpen(true);
    }
  }, [preselectedPatient]);

  // Handle Add / Remove Meds
  const handleAddMed = () => {
    if (!newMedInput.trim()) return;
    setPrescribedMeds(prev => [...prev, newMedInput.trim()]);
    setNewMedInput('');
  };

  const handleRemoveMed = (idx: number) => {
    setPrescribedMeds(prev => prev.filter((_, i) => i !== idx));
  };

  // Create Referral Submit
  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    if (!createPatientId) errors.patient = 'Please select a patient';
    if (!referralReason.trim()) errors.reason = 'Referral reason is required';

    if (Object.keys(errors).length > 0) {
      setCreateErrors(errors);
      return;
    }

    createReferral({
      patientId: createPatientId,
      fromFacility,
      fromFacilityType,
      toFacility,
      toFacilityType,
      reason: referralReason.trim(),
      urgency,
      clinicalSummary: clinicalSummary.trim()
    });

    setIsCreateModalOpen(false);
    if (onCloseCreateModalDefault) onCloseCreateModalDefault();
    setCreateErrors({});
  };

  // Record Outcome Submit
  const handleOutcomeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReferralForOutcome) return;

    const outcomeData = {
      doctorName: currentUser?.name || 'Dr. Rajesh Kulkarni (Medical Officer)',
      diagnosis: doctorDiagnosis.trim(),
      treatmentPlan: doctorTreatmentPlan.trim(),
      prescribedMedicines: prescribedMeds,
      advice: doctorAdvice.trim()
    };

    const followUpData = assignFollowUpChecked
      ? {
          type: 'maternal' as FollowUpType,
          dueDate: followUpDueDate,
          instructions: followUpInstructions.trim(),
          assignedToAshaName: 'Sunita Bai'
        }
      : undefined;

    recordConsultationOutcome(selectedReferralForOutcome.id, outcomeData, followUpData);
    setSelectedReferralForOutcome(null);
  };

  // Filter referrals
  const filteredReferrals = referrals.filter(ref => {
    const matchesStatus = statusFilter === 'all' || ref.status === statusFilter;
    const matchesUrgency = urgencyFilter === 'all' || ref.urgency === urgencyFilter;
    const matchesSearch =
      ref.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ref.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ref.toFacility.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ref.fromFacility.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ref.reason.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesStatus && matchesUrgency && matchesSearch;
  });

  const getUrgencyBadge = (urgencyLevel: TriagePriority) => {
    switch (urgencyLevel) {
      case 'emergency':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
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
            Routine
          </span>
        );
    }
  };

  const getStatusBadge = (status: ReferralStatus) => {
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
            Pending Action
          </span>
        );
    }
  };

  return (
    <div className="space-y-4">
      {/* Search & Actions Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-1 items-center gap-2 flex-wrap sm:flex-nowrap">
          {/* Search Input */}
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search referrals by ID, patient, reason, facility..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 focus:bg-white transition-colors"
            />
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-300 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-teal-500 cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="Created">Pending (Created)</option>
            <option value="Accepted">Accepted</option>
            <option value="Completed">Completed</option>
          </select>

          {/* Urgency Filter */}
          <select
            value={urgencyFilter}
            onChange={(e) => setUrgencyFilter(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-300 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-teal-500 cursor-pointer"
          >
            <option value="all">All Urgency Levels</option>
            <option value="emergency">Emergency</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Routine</option>
          </select>
        </div>

        {/* Create Referral Button */}
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex items-center justify-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors cursor-pointer shadow-2xs shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Create Referral</span>
        </button>
      </div>

      {/* Referrals Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Referral Pipeline ({filteredReferrals.length})
            </h3>
            <p className="text-xs text-slate-500">
              Continuity tracking between Sub-centres, PHCs, and Hospitals
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold">
              <tr>
                <th className="px-4 py-3">Referral ID &amp; Date</th>
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">Continuity Route</th>
                <th className="px-4 py-3">Clinical Reason</th>
                <th className="px-4 py-3">Urgency</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredReferrals.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    No matching referral records found.
                  </td>
                </tr>
              ) : (
                filteredReferrals.map(ref => {
                  const pat = patients.find(p => p.id === ref.patientId);

                  return (
                    <tr key={ref.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* ID & Date */}
                      <td className="px-4 py-3">
                        <div className="font-mono font-bold text-teal-800">{ref.id}</div>
                        <div className="text-[10px] text-slate-500">{ref.createdAt}</div>
                      </td>

                      {/* Patient */}
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900">{ref.patientName}</div>
                        <div className="text-[10px] text-slate-500">
                          {ref.patientAge} Yrs &bull; {ref.patientVillage}
                        </div>
                      </td>

                      {/* Continuity Route */}
                      <td className="px-4 py-3 text-slate-700 max-w-[200px]">
                        <div className="flex items-center space-x-1.5 text-slate-600 text-[11px]">
                          <span className="truncate">{ref.fromFacility}</span>
                        </div>
                        <div className="flex items-center space-x-1 text-slate-900 font-medium">
                          <span>&rarr;</span>
                          <span className="truncate">{ref.toFacility}</span>
                        </div>
                      </td>

                      {/* Clinical Reason */}
                      <td className="px-4 py-3 text-slate-700 max-w-[220px]">
                        <div className="truncate font-medium" title={ref.reason}>
                          {ref.reason}
                        </div>
                        {ref.clinicalSummary && (
                          <div className="text-[10px] text-slate-500 truncate" title={ref.clinicalSummary}>
                            {ref.clinicalSummary}
                          </div>
                        )}
                      </td>

                      {/* Urgency */}
                      <td className="px-4 py-3">{getUrgencyBadge(ref.urgency)}</td>

                      {/* Status */}
                      <td className="px-4 py-3">{getStatusBadge(ref.status)}</td>

                      {/* Actions */}
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center space-x-1.5">
                          {ref.status === 'Created' && (
                            <button
                              onClick={() =>
                                acceptReferral(
                                  ref.id,
                                  currentUser?.name || 'Dr. Rajesh Kulkarni'
                                )
                              }
                              className="px-2.5 py-1 text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 rounded border border-teal-200 transition-colors cursor-pointer"
                            >
                              Accept Case
                            </button>
                          )}

                          {ref.status !== 'Completed' && (
                            <button
                              onClick={() => setSelectedReferralForOutcome(ref)}
                              className="px-2.5 py-1 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded transition-colors cursor-pointer shadow-2xs"
                            >
                              Prescribe / Outcome
                            </button>
                          )}

                          {ref.status === 'Completed' && (
                            <span className="text-[11px] font-medium text-emerald-700">
                              Resolved
                            </span>
                          )}

                          {pat && (
                            <button
                              onClick={() => onSelectPatient(pat)}
                              className="p-1 text-slate-400 hover:text-slate-700 rounded"
                              title="View Patient Record"
                            >
                              <User className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Referral Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-lg border border-slate-200 max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in duration-150">
            {/* Modal Header */}
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Initiate Inter-Facility Referral
                </h3>
                <p className="text-xs text-slate-500">
                  Direct referral handoff into higher-tier health node
                </p>
              </div>
              <button
                onClick={() => {
                  setIsCreateModalOpen(false);
                  if (onCloseCreateModalDefault) onCloseCreateModalDefault();
                }}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleCreateSubmit} className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
              {/* Patient Selection */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">
                  Patient <span className="text-rose-500">*</span>
                </label>
                <select
                  value={createPatientId}
                  onChange={(e) => setCreatePatientId(e.target.value)}
                  className={`w-full px-3 py-2 bg-slate-50 border rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 ${
                    createErrors.patient ? 'border-rose-400 bg-rose-50/50' : 'border-slate-300'
                  }`}
                >
                  <option value="">-- Choose Patient --</option>
                  {patients.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.age} Yrs &bull; {p.village} &bull; {p.abhaId || p.id})
                    </option>
                  ))}
                </select>
                {createErrors.patient && (
                  <span className="text-[10px] text-rose-600">{createErrors.patient}</span>
                )}
              </div>

              {/* Origin & Destination Facility */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Referring Facility</label>
                  <input
                    type="text"
                    value={fromFacility}
                    onChange={(e) => setFromFacility(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Target Facility</label>
                  <input
                    type="text"
                    value={toFacility}
                    onChange={(e) => setToFacility(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>
              </div>

              {/* Urgency Selection */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Clinical Urgency</label>
                <div className="grid grid-cols-4 gap-2">
                  {(['emergency', 'high', 'medium', 'low'] as TriagePriority[]).map((level) => (
                    <button
                      type="button"
                      key={level}
                      onClick={() => setUrgency(level)}
                      className={`py-2 px-2 rounded-lg font-bold text-center capitalize border transition-all cursor-pointer ${
                        urgency === level
                          ? level === 'emergency'
                            ? 'bg-rose-100 text-rose-800 border-rose-400'
                            : level === 'high'
                            ? 'bg-amber-100 text-amber-900 border-amber-400'
                            : 'bg-teal-100 text-teal-900 border-teal-400'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              {/* Referral Reason */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">
                  Primary Reason for Referral <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Gestational hypertension with blurred vision requiring doctor assessment"
                  value={referralReason}
                  onChange={(e) => setReferralReason(e.target.value)}
                  className={`w-full px-3 py-2 bg-slate-50 border rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 ${
                    createErrors.reason ? 'border-rose-400 bg-rose-50/50' : 'border-slate-300'
                  }`}
                />
                {createErrors.reason && (
                  <span className="text-[10px] text-rose-600">{createErrors.reason}</span>
                )}
              </div>

              {/* Clinical Summary */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Clinical Summary &amp; Findings</label>
                <textarea
                  rows={3}
                  value={clinicalSummary}
                  onChange={(e) => setClinicalSummary(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>

              {/* Modal Footer */}
              <div className="pt-3 border-t border-slate-200 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreateModalOpen(false);
                    if (onCloseCreateModalDefault) onCloseCreateModalDefault();
                  }}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors cursor-pointer shadow-2xs"
                >
                  Send Referral
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Record Consultation Outcome Modal */}
      {selectedReferralForOutcome && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-lg border border-slate-200 max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in duration-150">
            {/* Modal Header */}
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Record Consultation Outcome &amp; Prescription
                </h3>
                <p className="text-xs text-slate-500">
                  Referral #{selectedReferralForOutcome.id} &bull; Patient:{' '}
                  {selectedReferralForOutcome.patientName}
                </p>
              </div>
              <button
                onClick={() => setSelectedReferralForOutcome(null)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleOutcomeSubmit} className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
              {/* Doctor Diagnosis */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Doctor's Diagnosis</label>
                <input
                  type="text"
                  value={doctorDiagnosis}
                  onChange={(e) => setDoctorDiagnosis(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 font-medium"
                />
              </div>

              {/* Treatment Plan */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Clinical Treatment Plan</label>
                <textarea
                  rows={2}
                  value={doctorTreatmentPlan}
                  onChange={(e) => setDoctorTreatmentPlan(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>

              {/* Prescribed Medications */}
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700">Prescribed Medications</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. Tab Metformin 500mg BD"
                    value={newMedInput}
                    onChange={(e) => setNewMedInput(e.target.value)}
                    className="flex-1 px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddMed}
                    className="px-3 py-1.5 bg-teal-50 text-teal-800 font-bold border border-teal-200 rounded-lg hover:bg-teal-100"
                  >
                    + Add
                  </button>
                </div>

                <div className="space-y-1 pt-1">
                  {prescribedMeds.map((med, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200"
                    >
                      <span className="font-medium text-slate-800">{med}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveMed(idx)}
                        className="text-slate-400 hover:text-rose-600 p-0.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Live Drug Safety Alerts */}
                {outcomeWarnings.length > 0 && (
                  <div className="bg-rose-50 border border-rose-200 rounded-lg p-3 text-xs space-y-1.5 animate-in fade-in duration-150">
                    <div className="flex items-center space-x-1.5 font-bold text-rose-700">
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      <span>Clinical Safety Alerts ({outcomeWarnings.length}):</span>
                    </div>
                    {outcomeWarnings.map((w, i) => (
                      <div key={i} className="text-rose-900 text-[11px] pl-5 space-y-0.5">
                        <span className="font-bold">{w.title}:</span> {w.description}
                        <div className="text-teal-900 font-semibold">
                          Action: {w.recommendation}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Doctor Advice */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Clinical Advice &amp; Warning Signs</label>
                <textarea
                  rows={2}
                  value={doctorAdvice}
                  onChange={(e) => setDoctorAdvice(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>

              {/* Assign Follow-up */}
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-3">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="followupCheck"
                    checked={assignFollowUpChecked}
                    onChange={(e) => setAssignFollowUpChecked(e.target.checked)}
                    className="w-4 h-4 text-teal-600 rounded border-slate-300 focus:ring-teal-500 cursor-pointer"
                  />
                  <label htmlFor="followupCheck" className="font-bold text-slate-900 cursor-pointer select-none">
                    Assign Post-Consultation Follow-up to Field Worker (ASHA)
                  </label>
                </div>

                {assignFollowUpChecked && (
                  <div className="space-y-2 pt-1 border-t border-slate-200">
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-600">
                        Follow-Up Due Date:
                      </label>
                      <input
                        type="date"
                        value={followUpDueDate}
                        onChange={(e) => setFollowUpDueDate(e.target.value)}
                        className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-600">
                        Instructions for ASHA Worker:
                      </label>
                      <textarea
                        rows={2}
                        value={followUpInstructions}
                        onChange={(e) => setFollowUpInstructions(e.target.value)}
                        className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 text-xs"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="pt-3 border-t border-slate-200 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setSelectedReferralForOutcome(null)}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors cursor-pointer shadow-2xs"
                >
                  Complete Referral &amp; Save Outcome
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
