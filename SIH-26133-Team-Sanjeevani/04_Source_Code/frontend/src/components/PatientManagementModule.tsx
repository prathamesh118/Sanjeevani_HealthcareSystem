import React, { useState } from 'react';
import { useHealth } from '../context/HealthContext';
import { Patient, Language } from '../types';
import {
  Search,
  UserPlus,
  Filter,
  ShieldCheck,
  Stethoscope,
  ArrowLeftRight,
  Eye,
  Phone,
  MapPin,
  Check,
  X,
  AlertCircle,
  BarChart3,
  Users
} from 'lucide-react';
import { PatientStatisticsAnalytics } from './PatientStatisticsAnalytics';

interface PatientManagementModuleProps {
  onSelectPatient: (patient: Patient) => void;
  onRecordVitals: (patient: Patient) => void;
  onReferPatient: (patient: Patient) => void;
  showRegisterModalDefault?: boolean;
  onCloseRegisterModalDefault?: () => void;
}

export const PatientManagementModule: React.FC<PatientManagementModuleProps> = ({
  onSelectPatient,
  onRecordVitals,
  onReferPatient,
  showRegisterModalDefault = false,
  onCloseRegisterModalDefault
}) => {
  const { patients, addPatient, togglePatientConsent } = useHealth();

  const [activeTab, setActiveTab] = useState<'roster' | 'analytics'>('roster');
  const [searchQuery, setSearchQuery] = useState('');
  const [villageFilter, setVillageFilter] = useState('all');
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(showRegisterModalDefault);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: 'Female' as 'Female' | 'Male' | 'Other',
    phone: '',
    village: '',
    language: 'hi' as Language,
    linkedAshaName: 'Sunita Bai',
    linkedAshaPhone: '+91 98230 11223',
    bloodGroup: 'B+',
    chronicConditions: '',
    medicalHistory: '',
    hasGivenDigitalConsent: true
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Unique villages for filter
  const uniqueVillages = Array.from(new Set(patients.map(p => p.village))).filter(Boolean);

  const filteredPatients = patients.filter(patient => {
    const matchesSearch =
      patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (patient.abhaId && patient.abhaId.toLowerCase().includes(searchQuery.toLowerCase())) ||
      patient.phone.includes(searchQuery) ||
      patient.village.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesVillage = villageFilter === 'all' || patient.village === villageFilter;

    return matchesSearch && matchesVillage;
  });

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.name.trim()) errors.name = 'Patient name is required';
    if (!formData.age || isNaN(Number(formData.age)) || Number(formData.age) <= 0 || Number(formData.age) > 120) {
      errors.age = 'Please enter a valid age (1 - 120)';
    }
    if (!formData.phone.trim() || formData.phone.length < 10) {
      errors.phone = 'Valid phone number is required (min 10 digits)';
    }
    if (!formData.village.trim()) errors.village = 'Village / Location is required';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const conditions = formData.chronicConditions
      .split(',')
      .map(c => c.trim())
      .filter(Boolean);

    addPatient({
      name: formData.name.trim(),
      age: Number(formData.age),
      gender: formData.gender,
      phone: formData.phone.trim(),
      village: formData.village.trim(),
      language: formData.language,
      linkedAshaName: formData.linkedAshaName.trim(),
      linkedAshaPhone: formData.linkedAshaPhone.trim(),
      bloodGroup: formData.bloodGroup,
      chronicConditions: conditions.length > 0 ? conditions : undefined,
      medicalHistory: formData.medicalHistory.trim(),
      hasGivenDigitalConsent: formData.hasGivenDigitalConsent
    });

    setIsRegisterModalOpen(false);
    if (onCloseRegisterModalDefault) onCloseRegisterModalDefault();

    // Reset Form
    setFormData({
      name: '',
      age: '',
      gender: 'Female',
      phone: '',
      village: '',
      language: 'hi',
      linkedAshaName: 'Sunita Bai',
      linkedAshaPhone: '+91 98230 11223',
      bloodGroup: 'B+',
      chronicConditions: '',
      medicalHistory: '',
      hasGivenDigitalConsent: true
    });
    setFormErrors({});
  };

  return (
    <div className="space-y-4">
      {/* View Mode Toggle: Directory vs Dynamic Statistical Analytics */}
      <div className="bg-white p-2.5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-1.5 p-1 bg-slate-100 rounded-xl">
          <button
            type="button"
            onClick={() => setActiveTab('roster')}
            className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'roster'
                ? 'bg-white text-teal-800 shadow-2xs font-extrabold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Patient Directory ({patients.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('analytics')}
            className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'analytics'
                ? 'bg-teal-700 text-white shadow-2xs font-extrabold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5 text-amber-400" />
            <span>Dynamic Statistical Analysis</span>
            <span className="text-[9px] bg-amber-400 text-slate-900 px-1.5 py-0.2 rounded-full font-black">
              LIVE
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setIsRegisterModalOpen(true)}
          className="inline-flex items-center justify-center space-x-1.5 px-3.5 py-2 text-xs font-bold text-white bg-teal-700 hover:bg-teal-800 rounded-xl transition-all cursor-pointer shadow-2xs"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>Register New Patient</span>
        </button>
      </div>

      {/* Mode 1: Dynamic Statistical Analytics */}
      {activeTab === 'analytics' && (
        <PatientStatisticsAnalytics
          onSelectPatient={onSelectPatient}
          onRecordVitals={onRecordVitals}
          onReferPatient={onReferPatient}
        />
      )}

      {/* Mode 2: Standard Patient Directory Table */}
      {activeTab === 'roster' && (
        <>
          {/* Search & Actions Bar */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex flex-1 items-center gap-2">
              {/* Search Input */}
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search by name, ABHA ID, phone, or village..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 focus:bg-white transition-colors"
                />
              </div>

              {/* Village Filter */}
              <div className="flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-slate-400 hidden sm:inline" />
                <select
                  value={villageFilter}
                  onChange={(e) => setVillageFilter(e.target.value)}
                  className="text-xs bg-slate-50 border border-slate-300 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-teal-500 cursor-pointer"
                >
                  <option value="all">All Villages</option>
                  {uniqueVillages.map(v => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

      {/* Patient Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Patient Registry ({filteredPatients.length})
            </h3>
            <p className="text-xs text-slate-500">Citizen records with ABHA continuity keys</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold">
              <tr>
                <th className="px-4 py-3">Patient Name & ABHA</th>
                <th className="px-4 py-3">Age / Gender</th>
                <th className="px-4 py-3">Village & Contact</th>
                <th className="px-4 py-3">Assigned ASHA</th>
                <th className="px-4 py-3">Recent Vitals</th>
                <th className="px-4 py-3">Consent</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPatients.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    No matching patient records found.
                  </td>
                </tr>
              ) : (
                filteredPatients.map(patient => (
                  <tr key={patient.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* Patient Name */}
                    <td className="px-4 py-3">
                      <div className="flex items-center space-x-2.5">
                        <div
                          className={`w-7 h-7 rounded-lg ${
                            patient.avatarColor || 'bg-teal-600'
                          } text-white font-bold text-xs flex items-center justify-center shrink-0`}
                        >
                          {patient.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900">{patient.name}</div>
                          <div className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
                            <ShieldCheck className="w-3 h-3 text-teal-600" />
                            {patient.abhaId || 'ABHA-NOT-LINKED'}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Age / Gender */}
                    <td className="px-4 py-3 text-slate-700">
                      <span>{patient.age} Yrs</span> &bull;{' '}
                      <span className="capitalize">{patient.gender}</span>
                      {patient.bloodGroup && (
                        <span className="ml-1 text-[10px] text-slate-500">
                          ({patient.bloodGroup})
                        </span>
                      )}
                    </td>

                    {/* Village & Phone */}
                    <td className="px-4 py-3 text-slate-700">
                      <div className="flex items-center space-x-1">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        <span>{patient.village}</span>
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        {patient.phone}
                      </div>
                    </td>

                    {/* Assigned ASHA */}
                    <td className="px-4 py-3 text-slate-700">
                      <div className="font-medium">{patient.linkedAshaName}</div>
                      <div className="text-[10px] text-slate-500">Field Worker</div>
                    </td>

                    {/* Recent Vitals */}
                    <td className="px-4 py-3 text-slate-700">
                      {patient.lastVitals ? (
                        <div>
                          <span className="font-semibold text-slate-900">
                            {patient.lastVitals.bpSystolic}/{patient.lastVitals.bpDiastolic}
                          </span>{' '}
                          <span className="text-[10px] text-slate-500">mmHg</span>
                          <div className="text-[10px] text-slate-500">
                            SpO2: {patient.lastVitals.spO2}% &bull; Pulse: {patient.lastVitals.pulse}
                          </div>
                        </div>
                      ) : (
                        <span className="text-slate-400">None logged</span>
                      )}
                    </td>

                    {/* Consent */}
                    <td className="px-4 py-3">
                      <button
                        onClick={() => togglePatientConsent(patient.id)}
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold transition-colors cursor-pointer ${
                          patient.hasGivenDigitalConsent
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                        title="Click to toggle consent status"
                      >
                        {patient.hasGivenDigitalConsent ? 'Granted' : 'Pending'}
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center space-x-1">
                        <button
                          onClick={() => onSelectPatient(patient)}
                          className="p-1.5 text-slate-600 hover:text-teal-700 hover:bg-teal-50 rounded-md transition-colors"
                          title="View Complete Health Journey Timeline"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onRecordVitals(patient)}
                          className="p-1.5 text-slate-600 hover:text-teal-700 hover:bg-teal-50 rounded-md transition-colors"
                          title="Record Vitals & Clinical Examination"
                        >
                          <Stethoscope className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onReferPatient(patient)}
                          className="p-1.5 text-slate-600 hover:text-teal-700 hover:bg-teal-50 rounded-md transition-colors"
                          title="Create Clinical Referral"
                        >
                          <ArrowLeftRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      </>
      )}

      {/* Register Patient Modal */}
      {isRegisterModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-lg border border-slate-200 max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in duration-150">
            {/* Modal Header */}
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Register New Citizen Patient
                </h3>
                <p className="text-xs text-slate-500">
                  Enrolls citizen and generates ABDM compliant health identifier
                </p>
              </div>
              <button
                onClick={() => {
                  setIsRegisterModalOpen(false);
                  if (onCloseRegisterModalDefault) onCloseRegisterModalDefault();
                }}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleRegisterSubmit} className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
              {/* Full Name & Age */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2 space-y-1">
                  <label className="font-semibold text-slate-700">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Meena Patil"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className={`w-full px-3 py-2 bg-slate-50 border rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 ${
                      formErrors.name ? 'border-rose-400 bg-rose-50/50' : 'border-slate-300'
                    }`}
                  />
                  {formErrors.name && (
                    <span className="text-[10px] text-rose-600">{formErrors.name}</span>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">
                    Age (Years) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 28"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    className={`w-full px-3 py-2 bg-slate-50 border rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 ${
                      formErrors.age ? 'border-rose-400 bg-rose-50/50' : 'border-slate-300'
                    }`}
                  />
                  {formErrors.age && (
                    <span className="text-[10px] text-rose-600">{formErrors.age}</span>
                  )}
                </div>
              </div>

              {/* Gender, Blood Group, Language */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Gender</label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Blood Group</label>
                  <select
                    value={formData.bloodGroup}
                    onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500"
                  >
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Language</label>
                  <select
                    value={formData.language}
                    onChange={(e) => setFormData({ ...formData, language: e.target.value as Language })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500"
                  >
                    <option value="hi">Hindi (हिन्दी)</option>
                    <option value="mr">Marathi (मराठी)</option>
                    <option value="en">English</option>
                  </select>
                </div>
              </div>

              {/* Contact & Village */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">
                    Mobile Number <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    placeholder="+91 98220 12345"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className={`w-full px-3 py-2 bg-slate-50 border rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 ${
                      formErrors.phone ? 'border-rose-400 bg-rose-50/50' : 'border-slate-300'
                    }`}
                  />
                  {formErrors.phone && (
                    <span className="text-[10px] text-rose-600">{formErrors.phone}</span>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">
                    Village / Town <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Rampur, Chandur"
                    value={formData.village}
                    onChange={(e) => setFormData({ ...formData, village: e.target.value })}
                    className={`w-full px-3 py-2 bg-slate-50 border rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 ${
                      formErrors.village ? 'border-rose-400 bg-rose-50/50' : 'border-slate-300'
                    }`}
                  />
                  {formErrors.village && (
                    <span className="text-[10px] text-rose-600">{formErrors.village}</span>
                  )}
                </div>
              </div>

              {/* Linked ASHA */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Assigned ASHA Worker</label>
                  <input
                    type="text"
                    value={formData.linkedAshaName}
                    onChange={(e) => setFormData({ ...formData, linkedAshaName: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Chronic Conditions (if any)</label>
                  <input
                    type="text"
                    placeholder="e.g. Hypertension, Diabetes, ANC 28w"
                    value={formData.chronicConditions}
                    onChange={(e) => setFormData({ ...formData, chronicConditions: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>
              </div>

              {/* Medical History */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Known Medical History / Notes</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Previous pregnancy complications, allergies, or chronic medications..."
                  value={formData.medicalHistory}
                  onChange={(e) => setFormData({ ...formData, medicalHistory: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>

              {/* Digital Health Consent Toggle */}
              <div className="flex items-center space-x-2 pt-1">
                <input
                  type="checkbox"
                  id="consentCheckbox"
                  checked={formData.hasGivenDigitalConsent}
                  onChange={(e) => setFormData({ ...formData, hasGivenDigitalConsent: e.target.checked })}
                  className="w-4 h-4 text-teal-600 rounded border-slate-300 focus:ring-teal-500 cursor-pointer"
                />
                <label htmlFor="consentCheckbox" className="font-medium text-slate-700 cursor-pointer select-none">
                  Patient granted digital health consent under ABDM guidelines
                </label>
              </div>

              {/* Modal Footer */}
              <div className="pt-3 border-t border-slate-200 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsRegisterModalOpen(false);
                    if (onCloseRegisterModalDefault) onCloseRegisterModalDefault();
                  }}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors cursor-pointer shadow-2xs"
                >
                  Save &amp; Generate Patient Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
