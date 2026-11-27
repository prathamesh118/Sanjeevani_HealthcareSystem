import React, { useState, useEffect } from 'react';
import { useHealth } from '../context/HealthContext';
import { Patient, FollowUp, FollowUpType, FollowUpStatus } from '../types';
import {
  CalendarClock,
  Search,
  Filter,
  Plus,
  CheckCircle2,
  Clock,
  AlertTriangle,
  MapPin,
  User,
  X,
  FileCheck2,
  Phone
} from 'lucide-react';

interface FollowUpsModuleProps {
  onSelectPatient: (patient: Patient) => void;
  preselectedPatient?: Patient | null;
  showScheduleModalDefault?: boolean;
  onCloseScheduleModalDefault?: () => void;
}

export const FollowUpsModule: React.FC<FollowUpsModuleProps> = ({
  onSelectPatient,
  preselectedPatient,
  showScheduleModalDefault = false,
  onCloseScheduleModalDefault
}) => {
  const {
    patients,
    followUps,
    assignFollowUp,
    completeFollowUp,
    currentUser
  } = useHealth();

  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Schedule Modal State
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(showScheduleModalDefault);
  const [selectedPatientId, setSelectedPatientId] = useState<string>(
    preselectedPatient ? preselectedPatient.id : (patients[0]?.id || '')
  );
  const [followUpType, setFollowUpType] = useState<FollowUpType>('maternal');
  const [dueDate, setDueDate] = useState<string>(
    new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0]
  );
  const [assignedAshaName, setAssignedAshaName] = useState<string>('Sunita Bai');
  const [instructions, setInstructions] = useState<string>(
    'Perform home vitals check. Verify blood pressure and medicine adherence.'
  );
  const [scheduleErrors, setScheduleErrors] = useState<Record<string, string>>({});

  // Complete Modal State
  const [completingFollowUp, setCompletingFollowUp] = useState<FollowUp | null>(null);
  const [completionNotes, setCompletionNotes] = useState('');

  useEffect(() => {
    if (preselectedPatient) {
      setSelectedPatientId(preselectedPatient.id);
      setIsScheduleModalOpen(true);
    }
  }, [preselectedPatient]);

  // When patient selection changes, auto-fill their linked ASHA
  const handlePatientSelectChange = (patId: string) => {
    setSelectedPatientId(patId);
    const pat = patients.find(p => p.id === patId);
    if (pat && pat.linkedAshaName) {
      setAssignedAshaName(pat.linkedAshaName);
    }
  };

  const handleScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    if (!selectedPatientId) errors.patient = 'Please select a patient';
    if (!dueDate) errors.dueDate = 'Due date is required';
    if (!instructions.trim()) errors.instructions = 'Instructions are required';

    if (Object.keys(errors).length > 0) {
      setScheduleErrors(errors);
      return;
    }

    assignFollowUp({
      patientId: selectedPatientId,
      type: followUpType,
      dueDate,
      assignedToAshaName: assignedAshaName.trim(),
      instructions: instructions.trim()
    });

    setIsScheduleModalOpen(false);
    if (onCloseScheduleModalDefault) onCloseScheduleModalDefault();
    setScheduleErrors({});
  };

  const handleCompleteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!completingFollowUp) return;

    completeFollowUp(
      completingFollowUp.id,
      completionNotes.trim() || 'Home visit completed. Vitals checked and adherence confirmed.'
    );

    setCompletingFollowUp(null);
    setCompletionNotes('');
  };

  // Filter followups
  const filteredFollowUps = followUps.filter(f => {
    const matchesStatus = statusFilter === 'all' || f.status === statusFilter;
    const matchesType = typeFilter === 'all' || f.type === typeFilter;
    const matchesSearch =
      f.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.patientVillage.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.assignedToAshaName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.instructions.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesStatus && matchesType && matchesSearch;
  });

  const getTypeBadge = (type: FollowUpType) => {
    switch (type) {
      case 'maternal':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            Maternal / ANC
          </span>
        );
      case 'child':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200">
            Child Health
          </span>
        );
      case 'chronic':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            NCD / Chronic
          </span>
        );
      case 'post-referral':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
            Post-Referral
          </span>
        );
      case 'general':
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-slate-50 text-slate-700 border border-slate-200">
            General Follow-up
          </span>
        );
    }
  };

  const getStatusBadge = (status: FollowUpStatus) => {
    switch (status) {
      case 'completed':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
            Completed
          </span>
        );
      case 'overdue':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            Overdue
          </span>
        );
      case 'pending':
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
            Scheduled / Pending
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
              placeholder="Search follow-ups by patient, village, or ASHA..."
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
            <option value="pending">Pending</option>
            <option value="overdue">Overdue</option>
            <option value="completed">Completed</option>
          </select>

          {/* Type Filter */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-300 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-teal-500 cursor-pointer"
          >
            <option value="all">All Care Types</option>
            <option value="maternal">Maternal (ANC/PNC)</option>
            <option value="chronic">Chronic (NCD)</option>
            <option value="child">Child Health</option>
            <option value="post-referral">Post-Referral</option>
          </select>
        </div>

        {/* Schedule Button */}
        <button
          onClick={() => setIsScheduleModalOpen(true)}
          className="inline-flex items-center justify-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors cursor-pointer shadow-2xs shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Schedule Follow-Up</span>
        </button>
      </div>

      {/* Follow-Ups Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Field Follow-Up Schedule ({filteredFollowUps.length})
            </h3>
            <p className="text-xs text-slate-500">
              Community outreach visits, home monitoring, and patient compliance tasks
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold">
              <tr>
                <th className="px-4 py-3">Patient &amp; Village</th>
                <th className="px-4 py-3">Care Program</th>
                <th className="px-4 py-3">Due Date</th>
                <th className="px-4 py-3">Assigned Health Worker</th>
                <th className="px-4 py-3">Clinical Instructions</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredFollowUps.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    No matching follow-up records found.
                  </td>
                </tr>
              ) : (
                filteredFollowUps.map(fu => {
                  const pat = patients.find(p => p.id === fu.patientId);

                  return (
                    <tr key={fu.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* Patient */}
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900">{fu.patientName}</div>
                        <div className="text-[10px] text-slate-500 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          <span>{fu.patientVillage}</span>
                          {fu.patientPhone && <span>&bull; {fu.patientPhone}</span>}
                        </div>
                      </td>

                      {/* Care Program */}
                      <td className="px-4 py-3">{getTypeBadge(fu.type)}</td>

                      {/* Due Date */}
                      <td className="px-4 py-3">
                        <div
                          className={`font-semibold ${
                            fu.status === 'overdue'
                              ? 'text-rose-600'
                              : 'text-slate-900'
                          }`}
                        >
                          {fu.dueDate}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          Scheduled by {fu.createdByName}
                        </div>
                      </td>

                      {/* Assigned Worker */}
                      <td className="px-4 py-3 text-slate-700">
                        <div className="font-medium">{fu.assignedToAshaName}</div>
                        <div className="text-[10px] text-slate-500">Field Care Worker</div>
                      </td>

                      {/* Instructions */}
                      <td className="px-4 py-3 text-slate-700 max-w-[220px]">
                        <div className="truncate font-normal" title={fu.instructions}>
                          {fu.instructions}
                        </div>
                        {fu.completionNotes && (
                          <div className="text-[10px] text-emerald-700 mt-0.5 truncate" title={fu.completionNotes}>
                            Completed: {fu.completionNotes}
                          </div>
                        )}
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3">{getStatusBadge(fu.status)}</td>

                      {/* Actions */}
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center space-x-1.5">
                          {fu.status !== 'completed' && (
                            <button
                              onClick={() => {
                                setCompletingFollowUp(fu);
                                setCompletionNotes('');
                              }}
                              className="px-2.5 py-1 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded transition-colors cursor-pointer shadow-2xs"
                            >
                              Complete
                            </button>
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

      {/* Schedule Follow-up Modal */}
      {isScheduleModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-lg border border-slate-200 max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in duration-150">
            {/* Modal Header */}
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Schedule Field Follow-Up Visit
                </h3>
                <p className="text-xs text-slate-500">
                  Assign post-consultation monitoring task to community health worker
                </p>
              </div>
              <button
                onClick={() => {
                  setIsScheduleModalOpen(false);
                  if (onCloseScheduleModalDefault) onCloseScheduleModalDefault();
                }}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleScheduleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
              {/* Patient Selection */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">
                  Patient <span className="text-rose-500">*</span>
                </label>
                <select
                  value={selectedPatientId}
                  onChange={(e) => handlePatientSelectChange(e.target.value)}
                  className={`w-full px-3 py-2 bg-slate-50 border rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 ${
                    scheduleErrors.patient ? 'border-rose-400 bg-rose-50/50' : 'border-slate-300'
                  }`}
                >
                  <option value="">-- Choose Patient --</option>
                  {patients.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.age} Yrs &bull; {p.village} &bull; {p.abhaId || p.id})
                    </option>
                  ))}
                </select>
                {scheduleErrors.patient && (
                  <span className="text-[10px] text-rose-600">{scheduleErrors.patient}</span>
                )}
              </div>

              {/* Follow-up Type & Due Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Program / Category</label>
                  <select
                    value={followUpType}
                    onChange={(e) => setFollowUpType(e.target.value as FollowUpType)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500"
                  >
                    <option value="maternal">Maternal (ANC/PNC)</option>
                    <option value="chronic">Chronic / NCD (BP/Sugar)</option>
                    <option value="child">Child Immunization/Nutrition</option>
                    <option value="post-referral">Post-Referral Check</option>
                    <option value="general">General Check</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">
                    Visit Due Date <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className={`w-full px-3 py-2 bg-slate-50 border rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 ${
                      scheduleErrors.dueDate ? 'border-rose-400 bg-rose-50/50' : 'border-slate-300'
                    }`}
                  />
                  {scheduleErrors.dueDate && (
                    <span className="text-[10px] text-rose-600">{scheduleErrors.dueDate}</span>
                  )}
                </div>
              </div>

              {/* Assigned Worker */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Assigned ASHA Worker</label>
                <input
                  type="text"
                  value={assignedAshaName}
                  onChange={(e) => setAssignedAshaName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>

              {/* Instructions */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">
                  Instructions for Home Visit <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g. Measure BP with digital cuff, check for swelling in legs, ensure taking Tab Labetalol..."
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  className={`w-full px-3 py-2 bg-slate-50 border rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 ${
                    scheduleErrors.instructions ? 'border-rose-400 bg-rose-50/50' : 'border-slate-300'
                  }`}
                />
                {scheduleErrors.instructions && (
                  <span className="text-[10px] text-rose-600">{scheduleErrors.instructions}</span>
                )}
              </div>

              {/* Modal Footer */}
              <div className="pt-3 border-t border-slate-200 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsScheduleModalOpen(false);
                    if (onCloseScheduleModalDefault) onCloseScheduleModalDefault();
                  }}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors cursor-pointer shadow-2xs"
                >
                  Schedule Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Complete Follow-up Modal */}
      {completingFollowUp && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-lg border border-slate-200 max-w-md w-full flex flex-col overflow-hidden animate-in fade-in duration-150">
            {/* Header */}
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Mark Follow-Up Completed
                </h3>
                <p className="text-xs text-slate-500">
                  Record home visit verification notes for {completingFollowUp.patientName}
                </p>
              </div>
              <button
                onClick={() => setCompletingFollowUp(null)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleCompleteSubmit} className="p-5 space-y-3.5 text-xs">
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-slate-700 space-y-1">
                <div className="font-semibold text-slate-900">
                  Target Task: {completingFollowUp.instructions}
                </div>
                <div className="text-[11px] text-slate-500">
                  Assigned to: {completingFollowUp.assignedToAshaName} &bull; Due: {completingFollowUp.dueDate}
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">
                  Visit Findings &amp; Observations:
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g. Visited patient at home in Rampur. BP recorded at 128/84 mmHg. Patient reports symptoms improved, regular with medicines."
                  value={completionNotes}
                  onChange={(e) => setCompletionNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>

              <div className="pt-2 border-t border-slate-200 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setCompletingFollowUp(null)}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors cursor-pointer shadow-2xs"
                >
                  Confirm Completion
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
