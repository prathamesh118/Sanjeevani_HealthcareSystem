import React, { useState } from 'react';
import { useHealth } from '../context/HealthContext';
import { EmergencyDispatch, HospitalBedCapacity, Patient } from '../types';
import {
  Siren,
  Phone,
  Clock,
  MapPin,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Building2,
  HeartPulse,
  Activity,
  Plus,
  ArrowRight,
  X,
  Droplet,
  Bed,
  Compass,
  Navigation
} from 'lucide-react';

interface EmergencyModuleProps {
  onSelectPatient?: (patient: Patient) => void;
}

export const EmergencyModule: React.FC<EmergencyModuleProps> = ({ onSelectPatient }) => {
  const {
    emergencyDispatches,
    bedCapacities,
    patients,
    dispatchEmergencyAmbulance,
    updateDispatchStatus,
    updateBedCapacity,
    currentUser
  } = useHealth();

  const [activeTab, setActiveTab] = useState<'dispatches' | 'beds'>('dispatches');
  const [statusFilter, setStatusFilter] = useState('all');
  const [facilityFilter, setFacilityFilter] = useState('all');

  // Modal States
  const [dispatchModalOpen, setDispatchModalOpen] = useState(false);
  const [bedUpdateModalOpen, setBedUpdateModalOpen] = useState(false);
  const [selectedFacilityForBeds, setSelectedFacilityForBeds] = useState<HospitalBedCapacity | null>(null);

  // New Dispatch Form State
  const [selectedPatientId, setSelectedPatientId] = useState(patients[0]?.id || '');
  const [manualPatientName, setManualPatientName] = useState('');
  const [patientAge, setPatientAge] = useState(26);
  const [patientGender, setPatientGender] = useState('Female');
  const [pickupLocation, setPickupLocation] = useState('Rampur Health Sub-centre');
  const [destinationFacility, setDestinationFacility] = useState('Igatpuri Rural / Community Hospital (CHC)');
  const [ambulanceNumber, setAmbulanceNumber] = useState('MH-15-EM-7781 (108 ALS)');
  const [driverName, setDriverName] = useState('Ganesh Shinde');
  const [driverPhone, setDriverPhone] = useState('+91 98221 10801');
  const [triagePriority, setTriagePriority] = useState<'Red (Critical)' | 'Yellow (Urgent)'>('Red (Critical)');
  const [triageReason, setTriageReason] = useState('Severe Pre-eclampsia in 28-week ANC with elevated BP 165/102 mmHg');
  const [etaMinutes, setEtaMinutes] = useState(15);
  const [assignedBedType, setAssignedBedType] = useState<'ICU' | 'Oxygen Bed' | 'Ventilator' | 'Trauma Ward'>('ICU');
  const [assignedBedNumber, setAssignedBedNumber] = useState('ICU-Bed-04');
  const [vitalsSummary, setVitalsSummary] = useState('BP: 165/102 mmHg | SpO2: 97% | Pulse: 88 bpm');

  // Bed Update Form State
  const [editOccupiedBeds, setEditOccupiedBeds] = useState(0);
  const [editIcuAvailable, setEditIcuAvailable] = useState(0);
  const [editOxygenAvailable, setEditOxygenAvailable] = useState(0);
  const [editVentilatorAvailable, setEditVentilatorAvailable] = useState(0);

  // KPIs
  const activeDispatches = emergencyDispatches.filter(d => d.status !== 'Arrived at Emergency');
  const totalIcuAvailable = bedCapacities.reduce((sum, b) => sum + b.icuAvailable, 0);
  const totalOxygenAvailable = bedCapacities.reduce((sum, b) => sum + b.oxygenAvailable, 0);
  const totalVentilatorsAvailable = bedCapacities.reduce((sum, b) => sum + b.ventilatorAvailable, 0);
  const totalBloodUnits = bedCapacities.reduce(
    (sum, b) => sum + b.bloodBankUnits.reduce((bSum, u) => bSum + u.units, 0),
    0
  );

  const filteredDispatches = emergencyDispatches.filter(d => {
    const matchesStatus = statusFilter === 'all' || d.status === statusFilter;
    const matchesFacility =
      facilityFilter === 'all' || d.destinationFacility.toLowerCase().includes(facilityFilter.toLowerCase());
    return matchesStatus && matchesFacility;
  });

  const handlePatientSelectChange = (patId: string) => {
    setSelectedPatientId(patId);
    const pat = patients.find(p => p.id === patId);
    if (pat) {
      setManualPatientName(pat.name);
      setPatientAge(pat.age);
      setPatientGender(pat.gender);
      setPickupLocation(pat.village ? `${pat.village} Cluster` : 'Sub-centre');
      if (pat.lastVitals) {
        setVitalsSummary(
          `BP: ${pat.lastVitals.bpSystolic || '?'}/${pat.lastVitals.bpDiastolic || '?'} | SpO2: ${pat.lastVitals.spO2 || '?'}% | Pulse: ${pat.lastVitals.pulse || '?'} bpm`
        );
      }
    }
  };

  const handleDispatchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const pat = patients.find(p => p.id === selectedPatientId);
    const finalName = manualPatientName.trim() || pat?.name || 'Emergency Patient';

    dispatchEmergencyAmbulance({
      ambulanceNumber,
      driverName,
      driverPhone,
      patientId: selectedPatientId,
      patientName: finalName,
      patientAge: Number(patientAge),
      patientGender,
      pickupLocation,
      destinationFacility,
      priority: triagePriority,
      triageReason,
      etaMinutes: Number(etaMinutes),
      assignedBedType,
      assignedBedNumber,
      vitalsSummary
    });

    setDispatchModalOpen(false);
  };

  const advanceDispatchStatus = (dispatch: EmergencyDispatch) => {
    const statusFlow: EmergencyDispatch['status'][] = [
      'Dispatched',
      'En Route to Patient',
      'Patient Onboard',
      'En Route to Hospital',
      'Arrived at Emergency'
    ];
    const currentIndex = statusFlow.indexOf(dispatch.status);
    if (currentIndex < statusFlow.length - 1) {
      const nextStatus = statusFlow[currentIndex + 1];
      const nextEta = nextStatus === 'Arrived at Emergency' ? 0 : Math.max(0, dispatch.etaMinutes - 5);
      updateDispatchStatus(dispatch.id, nextStatus, nextEta);
    }
  };

  const openBedUpdateModal = (facility: HospitalBedCapacity) => {
    setSelectedFacilityForBeds(facility);
    setEditOccupiedBeds(facility.occupiedBeds);
    setEditIcuAvailable(facility.icuAvailable);
    setEditOxygenAvailable(facility.oxygenAvailable);
    setEditVentilatorAvailable(facility.ventilatorAvailable);
    setBedUpdateModalOpen(true);
  };

  const handleBedUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFacilityForBeds) return;
    updateBedCapacity(selectedFacilityForBeds.facilityId, {
      occupiedBeds: Number(editOccupiedBeds),
      icuAvailable: Number(editIcuAvailable),
      oxygenAvailable: Number(editOxygenAvailable),
      ventilatorAvailable: Number(editVentilatorAvailable)
    });
    setBedUpdateModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Header Banner */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="p-2 rounded-lg bg-rose-50 text-rose-700">
                <Siren className="w-5 h-5 animate-pulse" />
              </span>
              <h2 className="text-xl font-bold text-slate-900">
                108 Emergency Response & Critical Bed Tracking Command
              </h2>
            </div>
            <p className="text-sm text-slate-500 mt-1">
              Active ambulance telemetry, real-time ICU/Oxygen bed reservation, and multi-tier emergency coordination.
            </p>
          </div>

          <button
            onClick={() => {
              if (patients[0]) handlePatientSelectChange(patients[0].id);
              setDispatchModalOpen(true);
            }}
            className="inline-flex items-center space-x-2 px-4 py-2.5 text-xs font-bold rounded-lg bg-rose-600 hover:bg-rose-700 text-white transition-all shadow-md hover:shadow-rose-600/20 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Dispatch 108 Ambulance</span>
          </button>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center space-x-2 border-b border-slate-200 mt-5 pt-1">
          <button
            onClick={() => setActiveTab('dispatches')}
            className={`pb-2.5 px-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer flex items-center space-x-2 ${
              activeTab === 'dispatches'
                ? 'border-rose-600 text-rose-800'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>Active Ambulance Dispatches ({activeDispatches.length})</span>
            {activeDispatches.length > 0 && (
              <span className="ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 animate-pulse">
                LIVE
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('beds')}
            className={`pb-2.5 px-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer flex items-center space-x-2 ${
              activeTab === 'beds'
                ? 'border-rose-600 text-rose-800'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Bed className="w-4 h-4" />
            <span>Facility Bed & Blood Bank Capacity Matrix</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-lg bg-rose-50 text-rose-700 flex items-center justify-center shrink-0">
            <Siren className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="text-2xl font-bold text-rose-700">{activeDispatches.length}</div>
            <div className="text-xs text-slate-500 font-medium">108 Dispatches En Route</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
            <Bed className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900">{totalIcuAvailable}</div>
            <div className="text-xs text-slate-500 font-medium">ICU Beds Available</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900">{totalOxygenAvailable}</div>
            <div className="text-xs text-slate-500 font-medium">Oxygen Beds Available</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-lg bg-red-50 text-red-700 flex items-center justify-center shrink-0">
            <Droplet className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-bold text-red-800">{totalBloodUnits}</div>
            <div className="text-xs text-slate-500 font-medium">Blood Bank Units On Hand</div>
          </div>
        </div>
      </div>

      {/* TAB 1: 108 AMBULANCE DISPATCHES */}
      {activeTab === 'dispatches' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                className="text-xs bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-2 text-slate-700 focus:outline-none focus:ring-1 focus:ring-rose-500"
              >
                <option value="all">All Dispatches</option>
                <option value="Dispatched">Dispatched</option>
                <option value="En Route to Patient">En Route to Patient</option>
                <option value="Patient Onboard">Patient Onboard</option>
                <option value="En Route to Hospital">En Route to Hospital</option>
                <option value="Arrived at Emergency">Arrived at Emergency</option>
              </select>

              <select
                value={facilityFilter}
                onChange={e => setFacilityFilter(e.target.value)}
                className="text-xs bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-2 text-slate-700 focus:outline-none focus:ring-1 focus:ring-rose-500"
              >
                <option value="all">All Destination Hospitals</option>
                <option value="Chandur">Chandur PHC</option>
                <option value="Igatpuri">Igatpuri Rural Hospital</option>
                <option value="Nashik">Nashik Civil Hospital</option>
              </select>
            </div>

            <span className="text-xs text-slate-500">
              Showing {filteredDispatches.length} emergency ambulance runs
            </span>
          </div>

          {/* Dispatches Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredDispatches.map(dispatch => {
              const isCritical = dispatch.priority === 'Red (Critical)';
              const isCompleted = dispatch.status === 'Arrived at Emergency';

              const statusSteps: EmergencyDispatch['status'][] = [
                'Dispatched',
                'En Route to Patient',
                'Patient Onboard',
                'En Route to Hospital',
                'Arrived at Emergency'
              ];
              const currentStepIdx = statusSteps.indexOf(dispatch.status);

              return (
                <div
                  key={dispatch.id}
                  className={`bg-white rounded-xl border p-5 shadow-2xs space-y-4 transition-all ${
                    isCritical
                      ? 'border-rose-200 hover:border-rose-300'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                          isCritical
                            ? 'bg-rose-100 text-rose-800 border border-rose-200'
                            : 'bg-amber-100 text-amber-800 border border-amber-200'
                        }`}>
                          {dispatch.priority}
                        </span>
                        <span className="text-xs font-mono font-bold text-slate-600">
                          {dispatch.ambulanceNumber}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-slate-900 mt-1">
                        {dispatch.patientName} ({dispatch.patientAge}y, {dispatch.patientGender})
                      </h3>
                    </div>

                    <div className="text-right">
                      {!isCompleted ? (
                        <div className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 animate-pulse">
                          <Clock className="w-3.5 h-3.5" />
                          <span>ETA ~{dispatch.etaMinutes} min</span>
                        </div>
                      ) : (
                        <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Arrived at Hospital</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Route & Clinical Reason */}
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs space-y-2">
                    <div className="flex items-start space-x-2 text-slate-700">
                      <MapPin className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-slate-400">Pickup: </span>
                        <span className="font-semibold">{dispatch.pickupLocation}</span>
                        <span className="text-slate-400 mx-1.5">&rarr;</span>
                        <span className="text-slate-400">Dest: </span>
                        <span className="font-semibold text-teal-800">{dispatch.destinationFacility}</span>
                      </div>
                    </div>

                    <div className="text-slate-700 border-t border-slate-200/80 pt-2">
                      <span className="text-slate-400">Triage Reason: </span>
                      <span className="font-medium">{dispatch.triageReason}</span>
                    </div>

                    <div className="text-slate-600 font-mono text-[11px] bg-white p-1.5 rounded border border-slate-200">
                      Vitals: {dispatch.vitalsSummary}
                    </div>

                    {dispatch.assignedBedType && (
                      <div className="flex items-center space-x-2 text-[11px] font-semibold text-teal-800 bg-teal-50/70 p-1.5 rounded border border-teal-100">
                        <Bed className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                        <span>
                          Reserved: {dispatch.assignedBedType} ({dispatch.assignedBedNumber || 'Triage Ward'})
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Live Status Progress Stepper */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                      <span>Dispatch</span>
                      <span>En Route</span>
                      <span>Onboard</span>
                      <span>Transfer</span>
                      <span>Arrived</span>
                    </div>
                    <div className="grid grid-cols-5 gap-1">
                      {statusSteps.map((step, idx) => (
                        <div
                          key={step}
                          className={`h-2 rounded-full transition-all ${
                            idx <= currentStepIdx
                              ? isCompleted
                                ? 'bg-emerald-500'
                                : 'bg-rose-500'
                              : 'bg-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="text-right text-[11px] font-bold text-slate-700 mt-1">
                      Current Stage: <span className="text-rose-700">{dispatch.status}</span>
                    </div>
                  </div>

                  {/* Driver Contact & Action Buttons */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 gap-2">
                    <div className="flex items-center space-x-1.5 text-xs text-slate-600">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span>{dispatch.driverName}:</span>
                      <a
                        href={`tel:${dispatch.driverPhone}`}
                        className="font-mono text-teal-700 hover:underline"
                      >
                        {dispatch.driverPhone}
                      </a>
                    </div>

                    {!isCompleted && (
                      <button
                        onClick={() => advanceDispatchStatus(dispatch)}
                        className="px-3 py-1.5 text-xs font-bold rounded-lg bg-slate-900 hover:bg-black text-white transition-colors cursor-pointer flex items-center space-x-1"
                      >
                        <span>Next Step</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            {filteredDispatches.length === 0 && (
              <div className="col-span-2 text-center py-12 bg-white rounded-xl border border-slate-200 text-slate-400">
                No emergency dispatches match the selected filters.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: FACILITY BED & RESOURCE CAPACITY */}
      {activeTab === 'beds' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {bedCapacities.map(facility => {
              const occupancyRate = Math.round((facility.occupiedBeds / facility.totalBeds) * 100);
              const isHighOccupancy = occupancyRate > 85;

              return (
                <div
                  key={facility.facilityId}
                  className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-4"
                >
                  {/* Facility Card Header */}
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center space-x-1.5 text-xs font-semibold text-teal-700">
                        <Building2 className="w-3.5 h-3.5" />
                        <span>Node Center</span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 mt-0.5">
                        {facility.facilityName}
                      </h3>
                      <div className="text-[11px] text-slate-400">
                        Telemetry updated: {facility.lastUpdated}
                      </div>
                    </div>

                    <button
                      onClick={() => openBedUpdateModal(facility)}
                      className="px-2 py-1 text-xs font-semibold rounded bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                    >
                      Update
                    </button>
                  </div>

                  {/* Bed Occupancy Gauge */}
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700">Total Bed Occupancy:</span>
                      <span className="font-bold text-slate-900">
                        {facility.occupiedBeds} / {facility.totalBeds} Beds ({occupancyRate}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-2 rounded-full ${
                          isHighOccupancy ? 'bg-rose-500' : 'bg-teal-600'
                        }`}
                        style={{ width: `${occupancyRate}%` }}
                      />
                    </div>
                  </div>

                  {/* Critical Resources Grid */}
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                      <div className="text-xs text-slate-500 font-medium">ICU Beds</div>
                      <div className="text-lg font-bold text-slate-900 mt-0.5">
                        {facility.icuAvailable} <span className="text-xs font-normal text-slate-400">/ {facility.icuTotal}</span>
                      </div>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                      <div className="text-xs text-slate-500 font-medium">Oxygen Beds</div>
                      <div className="text-lg font-bold text-slate-900 mt-0.5">
                        {facility.oxygenAvailable} <span className="text-xs font-normal text-slate-400">/ {facility.oxygenTotal}</span>
                      </div>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                      <div className="text-xs text-slate-500 font-medium">Ventilators</div>
                      <div className="text-lg font-bold text-slate-900 mt-0.5">
                        {facility.ventilatorAvailable} <span className="text-xs font-normal text-slate-400">/ {facility.ventilatorTotal}</span>
                      </div>
                    </div>
                  </div>

                  {/* Blood Bank Availability Chips */}
                  {facility.bloodBankUnits.length > 0 ? (
                    <div>
                      <div className="text-[11px] font-semibold text-slate-500 flex items-center space-x-1 mb-2">
                        <Droplet className="w-3 h-3 text-red-600" />
                        <span>Blood Bank Units Available:</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {facility.bloodBankUnits.map(b => (
                          <span
                            key={b.group}
                            className={`text-xs px-2 py-0.5 rounded font-mono font-bold border ${
                              b.units < 5
                                ? 'bg-red-50 text-red-700 border-red-200 animate-pulse'
                                : 'bg-slate-50 text-slate-800 border-slate-200'
                            }`}
                          >
                            {b.group}: {b.units}u
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="text-[11px] text-slate-400 italic">
                      No blood bank on premises (Requisition from District Civil Hospital)
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODAL 1: DISPATCH 108 AMBULANCE */}
      {dispatchModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-lg w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2">
                <span className="p-1.5 rounded-lg bg-rose-50 text-rose-700">
                  <Siren className="w-5 h-5" />
                </span>
                <h3 className="text-base font-bold text-slate-900">Dispatch 108 Emergency Ambulance</h3>
              </div>
              <button
                onClick={() => setDispatchModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleDispatchSubmit} className="space-y-3.5">
              {/* Select Existing Patient */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Select Registered Patient
                </label>
                <select
                  value={selectedPatientId}
                  onChange={e => handlePatientSelectChange(e.target.value)}
                  className="w-full text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-rose-500 cursor-pointer"
                >
                  {patients.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.age}y, {p.gender}) — {p.village}
                    </option>
                  ))}
                </select>
              </div>

              {/* Patient Name / Age / Gender */}
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Patient Name</label>
                  <input
                    type="text"
                    value={manualPatientName}
                    onChange={e => setManualPatientName(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-rose-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Age</label>
                  <input
                    type="number"
                    value={patientAge}
                    onChange={e => setPatientAge(Number(e.target.value))}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-rose-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Gender</label>
                  <select
                    value={patientGender}
                    onChange={e => setPatientGender(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-rose-500"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              {/* Priority & Ambulance */}
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Triage Priority</label>
                  <select
                    value={triagePriority}
                    onChange={e => setTriagePriority(e.target.value as any)}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-rose-500 font-bold"
                  >
                    <option value="Red (Critical)">Red (Critical)</option>
                    <option value="Yellow (Urgent)">Yellow (Urgent)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Ambulance Unit</label>
                  <select
                    value={ambulanceNumber}
                    onChange={e => setAmbulanceNumber(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-rose-500"
                  >
                    <option value="MH-15-EM-7781 (108 ALS)">MH-15-EM-7781 (108 ALS)</option>
                    <option value="MH-15-BLS-4420 (108 BLS)">MH-15-BLS-4420 (108 BLS)</option>
                    <option value="MH-15-ALS-1099 (108 Cardiac)">MH-15-ALS-1099 (108 Cardiac)</option>
                  </select>
                </div>
              </div>

              {/* Pickup & Destination */}
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Pickup Location</label>
                  <input
                    type="text"
                    value={pickupLocation}
                    onChange={e => setPickupLocation(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-rose-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Destination Facility</label>
                  <select
                    value={destinationFacility}
                    onChange={e => setDestinationFacility(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-rose-500"
                  >
                    <option value="Chandur Primary Health Centre (PHC)">Chandur PHC</option>
                    <option value="Igatpuri Rural / Community Hospital (CHC)">Igatpuri Rural Hospital</option>
                    <option value="Nashik District Civil Hospital">Nashik District Civil Hospital</option>
                  </select>
                </div>
              </div>

              {/* Reserved Bed Type */}
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Reserve Bed Type</label>
                  <select
                    value={assignedBedType}
                    onChange={e => setAssignedBedType(e.target.value as any)}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-rose-500"
                  >
                    <option value="ICU">ICU Bed</option>
                    <option value="Oxygen Bed">Oxygen Bed</option>
                    <option value="Ventilator">Ventilator Bed</option>
                    <option value="Trauma Ward">Trauma Ward</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Estimated ETA (Mins)</label>
                  <input
                    type="number"
                    min="1"
                    value={etaMinutes}
                    onChange={e => setEtaMinutes(Number(e.target.value))}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-rose-500"
                    required
                  />
                </div>
              </div>

              {/* Clinical Summary & Reason */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Triage Reason / Clinical Summary
                </label>
                <textarea
                  rows={2}
                  value={triageReason}
                  onChange={e => setTriageReason(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-rose-500"
                  required
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setDispatchModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold rounded-lg bg-rose-600 hover:bg-rose-700 text-white cursor-pointer shadow-md"
                >
                  Dispatch Ambulance Now
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: UPDATE BED CAPACITY */}
      {bedUpdateModalOpen && selectedFacilityForBeds && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-sm w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Update Bed Telemetry: {selectedFacilityForBeds.facilityName}
              </h3>
              <button
                onClick={() => setBedUpdateModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleBedUpdateSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Occupied Beds (Total: {selectedFacilityForBeds.totalBeds})
                </label>
                <input
                  type="number"
                  min="0"
                  max={selectedFacilityForBeds.totalBeds}
                  value={editOccupiedBeds}
                  onChange={e => setEditOccupiedBeds(Number(e.target.value))}
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ICU Beds Available (Total: {selectedFacilityForBeds.icuTotal})
                </label>
                <input
                  type="number"
                  min="0"
                  max={selectedFacilityForBeds.icuTotal}
                  value={editIcuAvailable}
                  onChange={e => setEditIcuAvailable(Number(e.target.value))}
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Oxygen Beds Available (Total: {selectedFacilityForBeds.oxygenTotal})
                </label>
                <input
                  type="number"
                  min="0"
                  max={selectedFacilityForBeds.oxygenTotal}
                  value={editOxygenAvailable}
                  onChange={e => setEditOxygenAvailable(Number(e.target.value))}
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Ventilators Available (Total: {selectedFacilityForBeds.ventilatorTotal})
                </label>
                <input
                  type="number"
                  min="0"
                  max={selectedFacilityForBeds.ventilatorTotal}
                  value={editVentilatorAvailable}
                  onChange={e => setEditVentilatorAvailable(Number(e.target.value))}
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setBedUpdateModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-700 text-white cursor-pointer shadow-2xs"
                >
                  Save Telemetry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
