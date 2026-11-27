import React, { useState } from 'react';
import { useHealth } from '../context/HealthContext';
import { MedicineItem, MedicineDispenseRecord, Patient } from '../types';
import { checkDrugSafety, ESSENTIAL_DRUGS_DB } from '../utils/drugSafety';
import {
  Pill,
  Search,
  Filter,
  Plus,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  Package,
  Layers,
  ShieldCheck,
  ShieldAlert,
  ArrowRight,
  X,
  History,
  Building2,
  Calendar,
  User,
  HeartPulse,
  TrendingDown
} from 'lucide-react';

interface PharmacyModuleProps {
  onSelectPatient?: (patient: Patient) => void;
}

export const PharmacyModule: React.FC<PharmacyModuleProps> = ({ onSelectPatient }) => {
  const {
    medicines,
    dispenseRecords,
    patients,
    dispenseMedicine,
    updateMedicineStock,
    addMedicine,
    currentUser
  } = useHealth();

  const [activeTab, setActiveTab] = useState<'inventory' | 'safety' | 'history'>('inventory');
  const [searchQuery, setSearchQuery] = useState('');
  const [facilityFilter, setFacilityFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);

  // Modal States
  const [dispenseModalOpen, setDispenseModalOpen] = useState(false);
  const [restockModalOpen, setRestockModalOpen] = useState(false);
  const [addMedModalOpen, setAddMedModalOpen] = useState(false);
  const [selectedMedForAction, setSelectedMedForAction] = useState<MedicineItem | null>(null);

  // Dispense Form State
  const [dispensePatientId, setDispensePatientId] = useState(patients[0]?.id || '');
  const [dispenseMedId, setDispenseMedId] = useState(medicines[0]?.id || '');
  const [dispenseQuantity, setDispenseQuantity] = useState(10);
  const [dispenseInstructions, setDispenseInstructions] = useState('1 tablet daily after food with water');

  // Restock Form State
  const [restockAmount, setRestockAmount] = useState(100);

  // Add Med Form State
  const [newMedName, setNewMedName] = useState('');
  const [newMedStrength, setNewMedStrength] = useState('');
  const [newMedForm, setNewMedForm] = useState<MedicineItem['form']>('Tablet');
  const [newMedCategory, setNewMedCategory] = useState<MedicineItem['category']>('Antibiotics');
  const [newMedStock, setNewMedStock] = useState(200);
  const [newMedMinThreshold, setNewMedMinThreshold] = useState(50);
  const [newMedBatch, setNewMedBatch] = useState('BATCH-2026-N1');
  const [newMedExpiry, setNewMedExpiry] = useState('2027-12-31');
  const [newMedUnitCost, setNewMedUnitCost] = useState(3.5);

  // Safety Checker Tab State
  const [safetySelectedPatientId, setSafetySelectedPatientId] = useState<string>('pat-101');
  const [safetySelectedMeds, setSafetySelectedMeds] = useState<string[]>([
    'Amoxicillin 500mg',
    'Amlodipine 5mg'
  ]);
  const [customMedInput, setCustomMedInput] = useState('');

  // Metrics
  const totalFormularyCount = medicines.length;
  const lowStockMedicines = medicines.filter(m => m.currentStock <= m.minThreshold);
  const totalUnitsInStock = medicines.reduce((sum, m) => sum + m.currentStock, 0);
  const totalDispensedCount = dispenseRecords.length;

  // Filtered medicines
  const filteredMedicines = medicines.filter(m => {
    const matchesSearch =
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.batchNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.category.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesFacility =
      facilityFilter === 'all' || m.facilityName.toLowerCase().includes(facilityFilter.toLowerCase());

    const matchesCategory =
      categoryFilter === 'all' || m.category === categoryFilter;

    const matchesLowStock = !showLowStockOnly || m.currentStock <= m.minThreshold;

    return matchesSearch && matchesFacility && matchesCategory && matchesLowStock;
  });

  const categories = [
    'All',
    'Antibiotics',
    'Cardiovascular',
    'Diabetes',
    'Analgesics',
    'Maternal & Child',
    'Respiratory',
    'Emergency Care'
  ];

  // Helper for quick dispense modal opening
  const openDispenseFor = (med: MedicineItem) => {
    setSelectedMedForAction(med);
    setDispenseMedId(med.id);
    setDispenseModalOpen(true);
  };

  const openRestockFor = (med: MedicineItem) => {
    setSelectedMedForAction(med);
    setRestockModalOpen(true);
  };

  const handleDispenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const success = dispenseMedicine({
      medicineId: dispenseMedId,
      patientId: dispensePatientId,
      quantity: Number(dispenseQuantity),
      instructions: dispenseInstructions
    });
    if (success) {
      setDispenseModalOpen(false);
    }
  };

  const handleRestockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMedForAction) return;
    updateMedicineStock(selectedMedForAction.id, selectedMedForAction.currentStock + Number(restockAmount));
    setRestockModalOpen(false);
  };

  const handleAddMedSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMedName.trim()) return;

    addMedicine({
      code: `EDL-${(medicines.length + 1).toString().padStart(3, '0')}`,
      name: newMedName.trim(),
      strength: newMedStrength.trim() || '500mg',
      form: newMedForm,
      category: newMedCategory,
      facilityId: 'fac-2',
      facilityName: currentUser?.facility || 'Chandur Primary Health Centre (PHC)',
      batchNumber: newMedBatch,
      currentStock: Number(newMedStock),
      minThreshold: Number(newMedMinThreshold),
      unit: newMedForm === 'Tablet' ? 'Tablets' : newMedForm === 'Inhaler' ? 'Canisters' : newMedForm === 'Injection' ? 'Vials' : 'Units',
      expiryDate: newMedExpiry,
      isEssential: true,
      unitCostINR: Number(newMedUnitCost)
    });

    setAddMedModalOpen(false);
    setNewMedName('');
    setNewMedStrength('');
  };

  // Safety checker computed warnings
  const selectedSafetyPatient = patients.find(p => p.id === safetySelectedPatientId);
  const safetyWarnings = checkDrugSafety(
    safetySelectedMeds,
    selectedSafetyPatient,
    selectedSafetyPatient?.lastVitals
  );

  const toggleSafetyMed = (medName: string) => {
    setSafetySelectedMeds(prev =>
      prev.includes(medName) ? prev.filter(m => m !== medName) : [...prev, medName]
    );
  };

  const handleAddCustomSafetyMed = (e: React.FormEvent) => {
    e.preventDefault();
    if (customMedInput.trim() && !safetySelectedMeds.includes(customMedInput.trim())) {
      setSafetySelectedMeds(prev => [...prev, customMedInput.trim()]);
      setCustomMedInput('');
    }
  };

  // Live safety alert for the dispense modal
  const dispenseTargetPatient = patients.find(p => p.id === dispensePatientId);
  const dispenseTargetMed = medicines.find(m => m.id === dispenseMedId);
  const dispenseLiveWarnings = dispenseTargetMed
    ? checkDrugSafety([dispenseTargetMed.name], dispenseTargetPatient, dispenseTargetPatient?.lastVitals)
    : [];

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="p-2 rounded-lg bg-teal-50 text-teal-700">
                <Pill className="w-5 h-5" />
              </span>
              <h2 className="text-xl font-bold text-slate-900">
                Essential Drug Formulary & Pharmacy Management
              </h2>
            </div>
            <p className="text-sm text-slate-500 mt-1">
              Multi-tier inventory tracking, low-stock supply alerts, and real-time clinical drug safety verification.
            </p>
          </div>

          <div className="flex items-center space-x-2.5">
            <button
              onClick={() => {
                setSelectedMedForAction(medicines[0] || null);
                setDispenseModalOpen(true);
              }}
              className="inline-flex items-center space-x-2 px-3.5 py-2 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-700 text-white transition-colors shadow-2xs cursor-pointer"
            >
              <Package className="w-4 h-4" />
              <span>Dispense Medicine</span>
            </button>

            <button
              onClick={() => setAddMedModalOpen(true)}
              className="inline-flex items-center space-x-2 px-3.5 py-2 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-900 text-white transition-colors shadow-2xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Drug to Formulary</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center space-x-2 border-b border-slate-200 mt-5 pt-1">
          <button
            onClick={() => setActiveTab('inventory')}
            className={`pb-2.5 px-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer flex items-center space-x-2 ${
              activeTab === 'inventory'
                ? 'border-teal-600 text-teal-800'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Stock Inventory ({medicines.length})</span>
            {lowStockMedicines.length > 0 && (
              <span className="ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                {lowStockMedicines.length} low
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('safety')}
            className={`pb-2.5 px-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer flex items-center space-x-2 ${
              activeTab === 'safety'
                ? 'border-teal-600 text-teal-800'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Clinical Drug Safety Checker</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
              Live Engine
            </span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`pb-2.5 px-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer flex items-center space-x-2 ${
              activeTab === 'history'
                ? 'border-teal-600 text-teal-800'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Dispensation History ({dispenseRecords.length})</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
            <Pill className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900">{totalFormularyCount}</div>
            <div className="text-xs text-slate-500 font-medium">Formulary Drugs</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-lg bg-rose-50 text-rose-700 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-bold text-rose-700">{lowStockMedicines.length}</div>
            <div className="text-xs text-slate-500 font-medium">Low Stock Alerts</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900">{totalUnitsInStock.toLocaleString()}</div>
            <div className="text-xs text-slate-500 font-medium">Total Units Available</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900">{totalDispensedCount}</div>
            <div className="text-xs text-slate-500 font-medium">Dispensed Records</div>
          </div>
        </div>
      </div>

      {/* TAB 1: STOCK INVENTORY */}
      {activeTab === 'inventory' && (
        <div className="space-y-4">
          {/* Filters Bar */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search drug name, batch number, or code..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 focus:bg-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={facilityFilter}
                onChange={e => setFacilityFilter(e.target.value)}
                className="text-xs bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-2 text-slate-700 focus:outline-none focus:ring-1 focus:ring-teal-500"
              >
                <option value="all">All Facilities</option>
                <option value="Rampur">Rampur Sub-centre</option>
                <option value="Chandur">Chandur PHC</option>
                <option value="Igatpuri">Igatpuri RH</option>
                <option value="Nashik">Nashik Civil Hospital</option>
              </select>

              <select
                value={categoryFilter}
                onChange={e => setCategoryFilter(e.target.value)}
                className="text-xs bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-2 text-slate-700 focus:outline-none focus:ring-1 focus:ring-teal-500"
              >
                {categories.map(c => (
                  <option key={c} value={c === 'All' ? 'all' : c}>
                    {c}
                  </option>
                ))}
              </select>

              <button
                onClick={() => setShowLowStockOnly(!showLowStockOnly)}
                className={`text-xs px-3 py-2 rounded-lg font-medium transition-colors border cursor-pointer ${
                  showLowStockOnly
                    ? 'bg-rose-50 text-rose-700 border-rose-300 font-bold'
                    : 'bg-slate-50 text-slate-600 border-slate-300 hover:bg-slate-100'
                }`}
              >
                {showLowStockOnly ? '✓ Showing Low Stock' : 'Show Low Stock Only'}
              </button>
            </div>
          </div>

          {/* Medicines Table */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 text-[11px] uppercase tracking-wider font-semibold">
                  <tr>
                    <th className="py-3 px-4">Medicine & Form</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Facility Node</th>
                    <th className="py-3 px-4">Batch / Expiry</th>
                    <th className="py-3 px-4">Stock vs Min</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredMedicines.map(med => {
                    const isLowStock = med.currentStock <= med.minThreshold;
                    const stockRatio = Math.min(100, Math.round((med.currentStock / (med.minThreshold * 2.5)) * 100));

                    return (
                      <tr key={med.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900">{med.name}</div>
                          <div className="text-[11px] text-slate-500 flex items-center space-x-1.5 mt-0.5">
                            <span className="font-mono text-teal-700 font-semibold">{med.code}</span>
                            <span>&bull;</span>
                            <span>{med.form}</span>
                            <span>&bull;</span>
                            <span>₹{med.unitCostINR}/unit</span>
                          </div>
                        </td>

                        <td className="py-3 px-4">
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700">
                            {med.category}
                          </span>
                        </td>

                        <td className="py-3 px-4 text-xs text-slate-600">
                          <div className="flex items-center space-x-1.5">
                            <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="truncate max-w-[180px]">{med.facilityName}</span>
                          </div>
                        </td>

                        <td className="py-3 px-4 text-xs">
                          <div className="font-mono text-slate-700">{med.batchNumber}</div>
                          <div className="text-[11px] text-slate-400 flex items-center space-x-1 mt-0.5">
                            <Calendar className="w-3 h-3" />
                            <span>Exp: {med.expiryDate}</span>
                          </div>
                        </td>

                        <td className="py-3 px-4 min-w-[140px]">
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className={`font-bold ${isLowStock ? 'text-rose-600' : 'text-slate-900'}`}>
                              {med.currentStock} {med.unit}
                            </span>
                            <span className="text-[10px] text-slate-400">Min: {med.minThreshold}</span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                            <div
                              className={`h-1.5 rounded-full ${
                                isLowStock
                                  ? 'bg-rose-500'
                                  : stockRatio < 50
                                  ? 'bg-amber-500'
                                  : 'bg-emerald-500'
                              }`}
                              style={{ width: `${stockRatio}%` }}
                            />
                          </div>
                          {isLowStock && (
                            <span className="inline-flex items-center space-x-1 text-[10px] font-bold text-rose-600 mt-1">
                              <AlertCircle className="w-3 h-3 text-rose-500 inline" />
                              <span>Critical Stock Deficit</span>
                            </span>
                          )}
                        </td>

                        <td className="py-3 px-4 text-right space-x-2">
                          <button
                            onClick={() => openDispenseFor(med)}
                            className="px-2.5 py-1 text-xs font-semibold rounded bg-teal-50 text-teal-700 hover:bg-teal-100 border border-teal-200 transition-colors cursor-pointer"
                          >
                            Dispense
                          </button>
                          <button
                            onClick={() => openRestockFor(med)}
                            className="px-2.5 py-1 text-xs font-semibold rounded bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
                          >
                            Restock
                          </button>
                        </td>
                      </tr>
                    );
                  })}

                  {filteredMedicines.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-8 text-slate-400">
                        No medicines match the selected search and filter criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CLINICAL DRUG SAFETY CHECKER */}
      {activeTab === 'safety' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Input Selection Column */}
          <div className="space-y-5 bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
            <div>
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-5 h-5 text-teal-600" />
                <h3 className="text-base font-bold text-slate-900">Safety Check Parameters</h3>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Cross-reference multiple drugs against patient clinical history, allergies, pregnancy, and vitals.
              </p>
            </div>

            {/* Select Patient */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Target Patient Profile:
              </label>
              <select
                value={safetySelectedPatientId}
                onChange={e => setSafetySelectedPatientId(e.target.value)}
                className="w-full text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-teal-500 cursor-pointer"
              >
                {patients.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.age}y, {p.gender}) — {p.chronicConditions?.join(', ') || 'No chronic condition'}
                  </option>
                ))}
              </select>
            </div>

            {/* Patient Clinical Summary Box */}
            {selectedSafetyPatient && (
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs space-y-1.5">
                <div className="font-semibold text-slate-800 flex items-center justify-between">
                  <span>{selectedSafetyPatient.name}</span>
                  <span className="text-[11px] font-mono text-teal-700">{selectedSafetyPatient.abhaId}</span>
                </div>
                <div className="text-slate-600">
                  <span className="font-medium text-slate-500">Documented Allergies: </span>
                  <span className="font-bold text-rose-600">
                    {selectedSafetyPatient.allergies?.join(', ') || 'None recorded'}
                  </span>
                </div>
                <div className="text-slate-600">
                  <span className="font-medium text-slate-500">Conditions: </span>
                  <span>{selectedSafetyPatient.chronicConditions?.join(' • ') || 'None'}</span>
                </div>
                {selectedSafetyPatient.lastVitals && (
                  <div className="text-slate-600 text-[11px]">
                    <span className="font-medium text-slate-500">Last Vitals: </span>
                    <span>
                      BP {selectedSafetyPatient.lastVitals.bpSystolic}/{selectedSafetyPatient.lastVitals.bpDiastolic} mmHg &bull; Pulse {selectedSafetyPatient.lastVitals.pulse} bpm &bull; SpO2 {selectedSafetyPatient.lastVitals.spO2}%
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Selected Prescriptions to Cross-Check */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Medications to Verify ({safetySelectedMeds.length}):
              </label>

              <div className="flex flex-wrap gap-1.5 mb-3">
                {safetySelectedMeds.map(med => (
                  <span
                    key={med}
                    className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-teal-50 text-teal-800 border border-teal-200"
                  >
                    <span>{med}</span>
                    <button
                      onClick={() => toggleSafetyMed(med)}
                      className="hover:text-rose-600 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>

              {/* Quick Drug Add Chips */}
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Quick Add Commonly Interacting Drugs:
              </div>
              <div className="flex flex-wrap gap-1 mb-3">
                {Object.keys(ESSENTIAL_DRUGS_DB).slice(0, 8).map(name => {
                  const isSelected = safetySelectedMeds.includes(name);
                  return (
                    <button
                      key={name}
                      type="button"
                      onClick={() => toggleSafetyMed(name)}
                      className={`text-[11px] px-2 py-0.5 rounded border transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-teal-600 text-white border-teal-700 font-bold'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {name}
                    </button>
                  );
                })}
              </div>

              {/* Custom Add Input */}
              <form onSubmit={handleAddCustomSafetyMed} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Or type medicine name..."
                  value={customMedInput}
                  onChange={e => setCustomMedInput(e.target.value)}
                  className="flex-1 text-xs bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-teal-600 text-white hover:bg-teal-700 cursor-pointer"
                >
                  Add
                </button>
              </form>
            </div>
          </div>

          {/* Right: Warnings & Clinical Explanations */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  {safetyWarnings.length > 0 ? (
                    <ShieldAlert className="w-5 h-5 text-rose-600" />
                  ) : (
                    <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  )}
                  <h3 className="text-base font-bold text-slate-900">
                    Live Safety Verification Results ({safetyWarnings.length} Flags)
                  </h3>
                </div>

                <span
                  className={`text-xs px-2.5 py-1 rounded-full font-bold ${
                    safetyWarnings.length === 0
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : safetyWarnings.some(w => w.severity === 'critical')
                      ? 'bg-rose-50 text-rose-700 border border-rose-200 animate-pulse'
                      : 'bg-amber-50 text-amber-800 border border-amber-200'
                  }`}
                >
                  {safetyWarnings.length === 0
                    ? 'Safe Regimen Confirmed'
                    : `${safetyWarnings.filter(w => w.severity === 'critical').length} Critical Risk(s)`}
                </span>
              </div>

              {safetyWarnings.length === 0 ? (
                <div className="text-center py-12 bg-emerald-50/40 rounded-xl border border-emerald-100 p-6 space-y-2">
                  <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
                  <div className="text-sm font-bold text-emerald-900">
                    No Contraindications or Critical Interactions Detected
                  </div>
                  <p className="text-xs text-emerald-700 max-w-md mx-auto">
                    The chosen medications do not conflict with {selectedSafetyPatient?.name}&apos;s documented allergies, active pregnancy status, chronic conditions, or with one another.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {safetyWarnings.map((warning, idx) => {
                    const isCritical = warning.severity === 'critical';
                    return (
                      <div
                        key={idx}
                        className={`rounded-xl border p-4 transition-all ${
                          isCritical
                            ? 'bg-rose-50/70 border-rose-200 text-rose-900'
                            : 'bg-amber-50/70 border-amber-200 text-amber-900'
                        }`}
                      >
                        <div className="flex items-start space-x-3">
                          <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${
                            isCritical ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-800'
                          }`}>
                            {isCritical ? <AlertCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <h4 className="text-sm font-bold truncate">{warning.title}</h4>
                              <span className={`text-[10px] uppercase font-extrabold px-2 py-0.5 rounded-full ${
                                isCritical ? 'bg-rose-200 text-rose-800' : 'bg-amber-200 text-amber-800'
                              }`}>
                                {warning.severity}
                              </span>
                            </div>

                            <p className="text-xs mt-1 leading-relaxed opacity-90">
                              {warning.description}
                            </p>

                            <div className="mt-3 pt-3 border-t border-slate-200/60 bg-white/60 p-2.5 rounded-lg text-xs space-y-1">
                              <div className="font-bold text-slate-800 flex items-center space-x-1.5">
                                <ArrowRight className="w-3.5 h-3.5 text-teal-600" />
                                <span>Clinical Action & Safe Alternative:</span>
                              </div>
                              <p className="text-slate-700 pl-5 text-[11px]">
                                {warning.recommendation}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: DISPENSATION LOG */}
      {activeTab === 'history' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Recent Medicine Dispense Logs</h3>
              <p className="text-xs text-slate-500">Every pharmacy disbursement is logged for ABDM clinical audit and inventory tracking.</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
              Total {dispenseRecords.length} records
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 text-[11px] uppercase tracking-wider font-semibold">
                <tr>
                  <th className="py-3 px-4">Date / Time</th>
                  <th className="py-3 px-4">Patient</th>
                  <th className="py-3 px-4">Medicine & Strength</th>
                  <th className="py-3 px-4">Quantity</th>
                  <th className="py-3 px-4">Dosage / Instructions</th>
                  <th className="py-3 px-4">Dispensed By & Node</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {dispenseRecords.map(rec => (
                  <tr key={rec.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-mono text-xs text-slate-600 whitespace-nowrap">
                      {rec.dispensedDate}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      {rec.patientName}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-teal-800">{rec.medicineName}</div>
                      <div className="text-[11px] text-slate-500">{rec.strength}</div>
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {rec.quantity} units
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 max-w-xs truncate">
                      {rec.instructions}
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <div className="font-semibold text-slate-800">{rec.dispensedBy}</div>
                      <div className="text-[11px] text-slate-400">{rec.facilityName}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL 1: DISPENSE MEDICINE */}
      {dispenseModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-lg w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2">
                <span className="p-1.5 rounded-lg bg-teal-50 text-teal-700">
                  <Package className="w-5 h-5" />
                </span>
                <h3 className="text-base font-bold text-slate-900">Dispense Medicine to Patient</h3>
              </div>
              <button
                onClick={() => setDispenseModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleDispenseSubmit} className="space-y-4">
              {/* Patient Selection */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Recipient Patient *
                </label>
                <select
                  value={dispensePatientId}
                  onChange={e => setDispensePatientId(e.target.value)}
                  className="w-full text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-teal-500 cursor-pointer"
                  required
                >
                  {patients.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.gender}, {p.age}y) &bull; Allergies: {p.allergies?.join(', ') || 'None'}
                    </option>
                  ))}
                </select>
              </div>

              {/* Medicine Selection */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Select Medicine *
                </label>
                <select
                  value={dispenseMedId}
                  onChange={e => setDispenseMedId(e.target.value)}
                  className="w-full text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-teal-500 cursor-pointer"
                  required
                >
                  {medicines.map(m => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.strength}) &bull; In Stock: {m.currentStock} {m.unit}
                    </option>
                  ))}
                </select>
              </div>

              {/* LIVE SAFETY WARNING BANNER */}
              {dispenseLiveWarnings.length > 0 && (
                <div className="bg-rose-50 border border-rose-200 rounded-lg p-3 text-xs space-y-1.5 animate-in fade-in duration-150">
                  <div className="flex items-center space-x-1.5 font-bold text-rose-700">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>Clinical Alert For This Patient:</span>
                  </div>
                  {dispenseLiveWarnings.map((w, i) => (
                    <div key={i} className="text-rose-800 text-[11px] pl-5">
                      <strong>{w.title}:</strong> {w.description}
                      <div className="text-teal-900 font-semibold mt-0.5">
                        Tip: {w.recommendation}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Quantity */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Quantity to Dispense *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max={dispenseTargetMed?.currentStock || 100}
                    value={dispenseQuantity}
                    onChange={e => setDispenseQuantity(Number(e.target.value))}
                    className="w-full text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-teal-500"
                    required
                  />
                  <div className="text-[10px] text-slate-400 mt-1">
                    Available: {dispenseTargetMed?.currentStock || 0} {dispenseTargetMed?.unit}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Dispensing Facility
                  </label>
                  <input
                    type="text"
                    disabled
                    value={currentUser?.facility || 'Chandur PHC'}
                    className="w-full text-xs sm:text-sm bg-slate-100 border border-slate-300 rounded-lg p-2.5 text-slate-600"
                  />
                </div>
              </div>

              {/* Instructions */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Dosage & Administration Instructions
                </label>
                <textarea
                  rows={2}
                  value={dispenseInstructions}
                  onChange={e => setDispenseInstructions(e.target.value)}
                  className="w-full text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  placeholder="e.g., 1 tablet twice daily after meals for 5 days..."
                />
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setDispenseModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-700 text-white cursor-pointer shadow-2xs"
                >
                  Confirm & Deduct Stock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: QUICK RESTOCK */}
      {restockModalOpen && selectedMedForAction && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-sm w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">Restock Medicine</h3>
              <button
                onClick={() => setRestockModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRestockSubmit} className="space-y-4">
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs space-y-1">
                <div className="font-bold text-slate-900">{selectedMedForAction.name}</div>
                <div className="text-slate-500">
                  Current Stock: <strong className="text-slate-800">{selectedMedForAction.currentStock} {selectedMedForAction.unit}</strong>
                </div>
                <div className="text-slate-500">
                  Min Threshold: {selectedMedForAction.minThreshold} {selectedMedForAction.unit}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Quantity Received to Add ({selectedMedForAction.unit}) *
                </label>
                <input
                  type="number"
                  min="1"
                  value={restockAmount}
                  onChange={e => setRestockAmount(Number(e.target.value))}
                  className="w-full text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  required
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setRestockModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-700 text-white cursor-pointer shadow-2xs"
                >
                  Add to Inventory
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: ADD NEW FORMULARY MEDICINE */}
      {addMedModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">Add Drug to Facility Formulary</h3>
              <button
                onClick={() => setAddMedModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddMedSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Medicine Name & Strength *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Cefixime 200mg"
                  value={newMedName}
                  onChange={e => setNewMedName(e.target.value)}
                  className="w-full text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Form</label>
                  <select
                    value={newMedForm}
                    onChange={e => setNewMedForm(e.target.value as any)}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  >
                    <option value="Tablet">Tablet</option>
                    <option value="Syrup">Syrup</option>
                    <option value="Injection">Injection</option>
                    <option value="Inhaler">Inhaler</option>
                    <option value="Packet">Packet</option>
                    <option value="Ointment">Ointment</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={newMedCategory}
                    onChange={e => setNewMedCategory(e.target.value as any)}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  >
                    <option value="Antibiotics">Antibiotics</option>
                    <option value="Cardiovascular">Cardiovascular</option>
                    <option value="Diabetes">Diabetes</option>
                    <option value="Analgesics">Analgesics</option>
                    <option value="Maternal & Child">Maternal & Child</option>
                    <option value="Respiratory">Respiratory</option>
                    <option value="Emergency Care">Emergency Care</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Initial Stock</label>
                  <input
                    type="number"
                    value={newMedStock}
                    onChange={e => setNewMedStock(Number(e.target.value))}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Min Threshold</label>
                  <input
                    type="number"
                    value={newMedMinThreshold}
                    onChange={e => setNewMedMinThreshold(Number(e.target.value))}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Batch Number</label>
                  <input
                    type="text"
                    value={newMedBatch}
                    onChange={e => setNewMedBatch(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Expiry Date</label>
                  <input
                    type="date"
                    value={newMedExpiry}
                    onChange={e => setNewMedExpiry(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setAddMedModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-black text-white cursor-pointer shadow-2xs"
                >
                  Save Drug
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
