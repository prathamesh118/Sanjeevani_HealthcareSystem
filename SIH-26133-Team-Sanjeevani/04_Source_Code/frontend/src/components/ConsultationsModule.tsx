import React, { useState, useEffect } from 'react';
import { useHealth } from '../context/HealthContext';
import { Patient, Vitals, TriagePriority } from '../types';
import { calculateTriage } from '../utils/triage';
import { checkDrugSafety } from '../utils/drugSafety';
import {
  Stethoscope,
  Search,
  Filter,
  Plus,
  Heart,
  Activity,
  Thermometer,
  Wind,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  X,
  ArrowRight,
  ArrowLeftRight,
  Calendar,
  Building2,
  Clock
} from 'lucide-react';

interface ConsultationsModuleProps {
  onSelectPatient: (patient: Patient) => void;
  onReferPatient: (patient: Patient) => void;
  preselectedPatient?: Patient | null;
  showModalDefault?: boolean;
  onCloseModalDefault?: () => void;
}

export const ConsultationsModule: React.FC<ConsultationsModuleProps> = ({
  onSelectPatient,
  onReferPatient,
  preselectedPatient,
  showModalDefault = false,
  onCloseModalDefault
}) => {
  const {
    patients,
    encounters,
    recordEncounter,
    currentUser,
    currentRole
  } = useHealth();

  const [triageFilter, setTriageFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(showModalDefault);

  // Form State
  const [selectedPatientId, setSelectedPatientId] = useState<string>(
    preselectedPatient ? preselectedPatient.id : (patients[0]?.id || '')
  );

  const [vitals, setVitals] = useState<Vitals>({
    bpSystolic: 120,
    bpDiastolic: 80,
    pulse: 76,
    spO2: 98,
    temperature: 98.6,
    weight: 60,
    bloodSugar: undefined
  });

  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [symptomNotes, setSymptomNotes] = useState('');
  const [facilityName, setFacilityName] = useState(currentUser?.facility || 'Chandur PHC');
  const [facilityType, setFacilityType] = useState<'Sub-centre' | 'PHC' | 'Rural Hospital' | 'District Hospital'>('PHC');
  const [actionTaken, setActionTaken] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (preselectedPatient) {
      setSelectedPatientId(preselectedPatient.id);
      setIsModalOpen(true);
    }
  }, [preselectedPatient]);

  const commonSymptomChips = [
    'High BP in Pregnancy',
    'Morning Headaches',
    'Swelling in Feet / Edema',
    'High Fever > 3 Days',
    'Severe Breathlessness / Choking',
    'Chest Pain / Tightness',
    'Dizziness / Fainting',
    'Persistent Vomiting',
    'Cough & Cold',
    'Abdominal Pain'
  ];

  // Dynamic live triage calculation
  const calculatedTriage = calculateTriage(vitals, selectedSymptoms);
  const targetPatientForModal = patients.find(p => p.id === selectedPatientId);
  const consultationWarnings = checkDrugSafety(actionTaken ? [actionTaken] : [], targetPatientForModal, vitals);

  const toggleSymptom = (symptom: string) => {
    setSelectedSymptoms(prev =>
      prev.includes(symptom) ? prev.filter(s => s !== symptom) : [...prev, symptom]
    );
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    if (!selectedPatientId) {
      errors.patient = 'Please select a patient';
    }
    if (vitals.bpSystolic && (vitals.bpSystolic < 50 || vitals.bpSystolic > 300)) {
      errors.bpSystolic = 'Valid systolic BP required';
    }
    if (vitals.bpDiastolic && (vitals.bpDiastolic < 30 || vitals.bpDiastolic > 200)) {
      errors.bpDiastolic = 'Valid diastolic BP required';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const targetPatient = patients.find(p => p.id === selectedPatientId);
    if (!targetPatient) return;

    recordEncounter({
      patientId: targetPatient.id,
      symptoms: selectedSymptoms,
      symptomNotes: symptomNotes.trim(),
      vitals,
      facilityName,
      facilityType,
      recordedByName: currentUser?.name || 'Dr. Rajesh Kulkarni',
      actionTaken: actionTaken.trim() || 'Clinical evaluation completed. Vitals logged to record.'
    });

    setIsModalOpen(false);
    if (onCloseModalDefault) onCloseModalDefault();

    // Reset Form
    setSelectedSymptoms([]);
    setSymptomNotes('');
    setActionTaken('');
    setFormErrors({});
  };

  // Filter encounters
  const filteredEncounters = encounters.filter(enc => {
    const matchesTriage = triageFilter === 'all' || enc.triagePriority === triageFilter;
    const matchesSearch =
      enc.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      enc.symptoms.some(s => s.toLowerCase().includes(searchQuery.toLowerCase())) ||
      enc.facilityName.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesTriage && matchesSearch;
  });

  const getTriageBadge = (priority: TriagePriority) => {
    switch (priority) {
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

  return (
    <div className="space-y-4">
      {/* Search & Actions Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-1 items-center gap-2">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search consultations by patient, symptoms, or facility..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 focus:bg-white transition-colors"
            />
          </div>

          {/* Triage Filter */}
          <div className="flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-slate-400 hidden sm:inline" />
            <select
              value={triageFilter}
              onChange={(e) => setTriageFilter(e.target.value)}
              className="text-xs bg-slate-50 border border-slate-300 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-teal-500 cursor-pointer"
            >
              <option value="all">All Triage Levels</option>
              <option value="emergency">Emergency Only</option>
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Routine / Low</option>
            </select>
          </div>
        </div>

        {/* Record Consultation Button */}
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center justify-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors cursor-pointer shadow-2xs"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Record Consultation &amp; Vitals</span>
        </button>
      </div>

      {/* Consultations Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Clinical Consultations ({filteredEncounters.length})
            </h3>
            <p className="text-xs text-slate-500">
              Examined visits with biometric vital logs and triage status
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold">
              <tr>
                <th className="px-4 py-3">Date &amp; Facility</th>
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">Vitals Logged</th>
                <th className="px-4 py-3">Symptoms / Notes</th>
                <th className="px-4 py-3">Triage</th>
                <th className="px-4 py-3">Clinician / Staff</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredEncounters.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    No matching consultation records found.
                  </td>
                </tr>
              ) : (
                filteredEncounters.map(enc => {
                  const pat = patients.find(p => p.id === enc.patientId);

                  return (
                    <tr key={enc.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* Date & Facility */}
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{enc.date.split(',')[0]}</div>
                        <div className="text-[10px] text-slate-500 flex items-center gap-1">
                          <Building2 className="w-3 h-3 text-slate-400" />
                          <span>{enc.facilityName}</span>
                        </div>
                      </td>

                      {/* Patient */}
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900">{enc.patientName}</div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          {enc.patientId}
                        </div>
                      </td>

                      {/* Vitals */}
                      <td className="px-4 py-3 text-slate-700">
                        {enc.vitals.bpSystolic && enc.vitals.bpDiastolic ? (
                          <div className="font-semibold text-slate-900">
                            {enc.vitals.bpSystolic}/{enc.vitals.bpDiastolic}{' '}
                            <span className="text-[10px] text-slate-500 font-normal">mmHg</span>
                          </div>
                        ) : null}
                        <div className="text-[10px] text-slate-500 flex items-center gap-1.5 flex-wrap">
                          {enc.vitals.pulse && <span>Pulse: {enc.vitals.pulse} bpm</span>}
                          {enc.vitals.spO2 && <span>SpO2: {enc.vitals.spO2}%</span>}
                          {enc.vitals.temperature && <span>Temp: {enc.vitals.temperature}°F</span>}
                        </div>
                      </td>

                      {/* Symptoms */}
                      <td className="px-4 py-3 text-slate-700 max-w-[220px]">
                        {enc.symptoms.length > 0 ? (
                          <div className="flex flex-wrap gap-1 mb-1">
                            {enc.symptoms.map((s, i) => (
                              <span
                                key={i}
                                className="inline-block bg-slate-100 text-slate-700 text-[10px] px-1.5 py-0.2 rounded"
                              >
                                {s}
                              </span>
                            ))}
                          </div>
                        ) : null}
                        {enc.symptomNotes && (
                          <div className="text-[11px] text-slate-500 truncate" title={enc.symptomNotes}>
                            {enc.symptomNotes}
                          </div>
                        )}
                      </td>

                      {/* Triage */}
                      <td className="px-4 py-3">{getTriageBadge(enc.triagePriority)}</td>

                      {/* Clinician */}
                      <td className="px-4 py-3 text-slate-700">
                        <div className="font-medium">{enc.recordedByName}</div>
                        <div className="text-[10px] text-slate-500 uppercase">
                          {enc.recordedByRole}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center space-x-1">
                          {pat && (
                            <>
                              <button
                                onClick={() => onSelectPatient(pat)}
                                className="px-2 py-1 text-slate-600 hover:text-teal-700 hover:bg-teal-50 rounded text-[11px] font-medium transition-colors"
                              >
                                Timeline
                              </button>
                              <button
                                onClick={() => onReferPatient(pat)}
                                className="px-2 py-1 text-teal-700 hover:bg-teal-50 rounded text-[11px] font-semibold transition-colors"
                              >
                                Refer &rarr;
                              </button>
                            </>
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

      {/* Record Consultation & Vitals Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-lg border border-slate-200 max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in duration-150">
            {/* Modal Header */}
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Record Clinical Consultation &amp; Vitals
                </h3>
                <p className="text-xs text-slate-500">
                  Calculates automated clinical triage based on entered biometrics
                </p>
              </div>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  if (onCloseModalDefault) onCloseModalDefault();
                }}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
              {/* Patient Selector */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">
                  Select Patient <span className="text-rose-500">*</span>
                </label>
                <select
                  value={selectedPatientId}
                  onChange={(e) => setSelectedPatientId(e.target.value)}
                  className={`w-full px-3 py-2 bg-slate-50 border rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 font-medium ${
                    formErrors.patient ? 'border-rose-400 bg-rose-50/50' : 'border-slate-300'
                  }`}
                >
                  <option value="">-- Choose Patient --</option>
                  {patients.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.age} Yrs &bull; {p.village} &bull; {p.abhaId || p.id})
                    </option>
                  ))}
                </select>
                {formErrors.patient && (
                  <span className="text-[10px] text-rose-600">{formErrors.patient}</span>
                )}
              </div>

              {/* Vitals Grid */}
              <div className="space-y-2">
                <span className="font-bold text-slate-900 block">Biometric Vitals:</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {/* BP Systolic */}
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-600">Systolic (mmHg)</label>
                    <input
                      type="number"
                      placeholder="120"
                      value={vitals.bpSystolic || ''}
                      onChange={(e) =>
                        setVitals({
                          ...vitals,
                          bpSystolic: e.target.value ? Number(e.target.value) : undefined
                        })
                      }
                      className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 text-xs"
                    />
                  </div>

                  {/* BP Diastolic */}
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-600">Diastolic (mmHg)</label>
                    <input
                      type="number"
                      placeholder="80"
                      value={vitals.bpDiastolic || ''}
                      onChange={(e) =>
                        setVitals({
                          ...vitals,
                          bpDiastolic: e.target.value ? Number(e.target.value) : undefined
                        })
                      }
                      className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 text-xs"
                    />
                  </div>

                  {/* Heart Rate / Pulse */}
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-600">Pulse (bpm)</label>
                    <input
                      type="number"
                      placeholder="78"
                      value={vitals.pulse || ''}
                      onChange={(e) =>
                        setVitals({
                          ...vitals,
                          pulse: e.target.value ? Number(e.target.value) : undefined
                        })
                      }
                      className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 text-xs"
                    />
                  </div>

                  {/* SpO2 */}
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-600">SpO2 (%)</label>
                    <input
                      type="number"
                      placeholder="98"
                      value={vitals.spO2 || ''}
                      onChange={(e) =>
                        setVitals({
                          ...vitals,
                          spO2: e.target.value ? Number(e.target.value) : undefined
                        })
                      }
                      className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 text-xs"
                    />
                  </div>

                  {/* Temperature */}
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-600">Temp (°F)</label>
                    <input
                      type="number"
                      step="0.1"
                      placeholder="98.6"
                      value={vitals.temperature || ''}
                      onChange={(e) =>
                        setVitals({
                          ...vitals,
                          temperature: e.target.value ? Number(e.target.value) : undefined
                        })
                      }
                      className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 text-xs"
                    />
                  </div>

                  {/* Weight */}
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-600">Weight (kg)</label>
                    <input
                      type="number"
                      step="0.5"
                      placeholder="58"
                      value={vitals.weight || ''}
                      onChange={(e) =>
                        setVitals({
                          ...vitals,
                          weight: e.target.value ? Number(e.target.value) : undefined
                        })
                      }
                      className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 text-xs"
                    />
                  </div>

                  {/* Blood Sugar */}
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-600">Sugar (mg/dL)</label>
                    <input
                      type="number"
                      placeholder="Optional"
                      value={vitals.bloodSugar || ''}
                      onChange={(e) =>
                        setVitals({
                          ...vitals,
                          bloodSugar: e.target.value ? Number(e.target.value) : undefined
                        })
                      }
                      className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Dynamic Live Triage Alert Box */}
              <div
                className={`p-3 rounded-lg border flex items-start space-x-2.5 ${
                  calculatedTriage.priority === 'emergency'
                    ? 'bg-rose-50 border-rose-300 text-rose-900'
                    : calculatedTriage.priority === 'high'
                    ? 'bg-amber-50 border-amber-300 text-amber-900'
                    : calculatedTriage.priority === 'medium'
                    ? 'bg-blue-50 border-blue-200 text-blue-900'
                    : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              >
                <div className="shrink-0 mt-0.5">
                  {calculatedTriage.priority === 'emergency' || calculatedTriage.priority === 'high' ? (
                    <AlertCircle className="w-4 h-4 text-rose-600" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  )}
                </div>
                <div className="text-xs flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold">
                      Automated Triage: {calculatedTriage.priority.toUpperCase()}
                    </span>
                    <span className="text-[10px] uppercase font-semibold">
                      {calculatedTriage.recommendedAction}
                    </span>
                  </div>
                  <p className="text-[11px] mt-0.5 opacity-90">{calculatedTriage.reasons.join(' • ')}</p>
                </div>
              </div>

              {/* Symptoms Checklist Chips */}
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700">Observed Symptoms / Triggers:</label>
                <div className="flex flex-wrap gap-1.5">
                  {commonSymptomChips.map(chip => {
                    const isSelected = selectedSymptoms.includes(chip);
                    return (
                      <button
                        type="button"
                        key={chip}
                        onClick={() => toggleSymptom(chip)}
                        className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer border ${
                          isSelected
                            ? 'bg-teal-600 text-white border-teal-600'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {chip}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Clinical Notes */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Clinical Examination &amp; Notes:</label>
                <textarea
                  rows={2}
                  placeholder="Patient complaints, physical exam findings, or specific symptoms..."
                  value={symptomNotes}
                  onChange={(e) => setSymptomNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>

              {/* Facility & Action Taken */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Facility</label>
                  <input
                    type="text"
                    value={facilityName}
                    onChange={(e) => setFacilityName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Action / Care Prescribed</label>
                  <input
                    type="text"
                    placeholder="e.g. Tab Amoxicillin 500mg, Paracetamol, Oral rehydration..."
                    value={actionTaken}
                    onChange={(e) => setActionTaken(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>
              </div>

              {/* Live Clinical Drug & Hemodynamic Warnings */}
              {consultationWarnings.length > 0 && (
                <div className="bg-rose-50 border border-rose-200 rounded-lg p-3 text-xs space-y-1.5 animate-in fade-in duration-150">
                  <div className="flex items-center space-x-1.5 font-bold text-rose-700">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>Clinical Alert for Prescribed Medication:</span>
                  </div>
                  {consultationWarnings.map((w, i) => (
                    <div key={i} className="text-rose-900 text-[11px] pl-5 space-y-0.5">
                      <span className="font-bold">{w.title}:</span> {w.description}
                      <div className="text-teal-900 font-semibold">
                        Alternative: {w.recommendation}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Modal Footer */}
              <div className="pt-3 border-t border-slate-200 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    if (onCloseModalDefault) onCloseModalDefault();
                  }}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors cursor-pointer shadow-2xs"
                >
                  Record Consultation &amp; Save Vitals
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
