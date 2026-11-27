import React, { useState, useMemo } from 'react';
import { useHealth } from '../context/HealthContext';
import { Patient } from '../types';
import {
  Activity,
  Heart,
  Droplet,
  Users,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Filter,
  Download,
  Building2,
  ShieldCheck,
  MapPin,
  Calendar,
  Sparkles,
  PieChart,
  BarChart3,
  Baby,
  RefreshCw,
  Search,
  Eye,
  Stethoscope
} from 'lucide-react';

interface PatientStatisticsAnalyticsProps {
  onSelectPatient?: (patient: Patient) => void;
  onRecordVitals?: (patient: Patient) => void;
  onReferPatient?: (patient: Patient) => void;
}

export const PatientStatisticsAnalytics: React.FC<PatientStatisticsAnalyticsProps> = ({
  onSelectPatient,
  onRecordVitals,
  onReferPatient
}) => {
  const { patients } = useHealth();

  // Interactive Filter States
  const [selectedVillage, setSelectedVillage] = useState<string>('all');
  const [selectedGender, setSelectedGender] = useState<string>('all');
  const [selectedAgeCohort, setSelectedAgeCohort] = useState<string>('all');
  const [selectedRiskFilter, setSelectedRiskFilter] = useState<string>('all');
  const [searchFilter, setSearchFilter] = useState<string>('');

  // Extract unique villages
  const uniqueVillages = useMemo(() => {
    return Array.from(new Set(patients.map((p) => p.village))).filter(Boolean);
  }, [patients]);

  // Dynamically Filtered Patients
  const filteredPatients = useMemo(() => {
    return patients.filter((p) => {
      // Village
      if (selectedVillage !== 'all' && p.village !== selectedVillage) return false;

      // Gender
      if (selectedGender !== 'all' && p.gender !== selectedGender) return false;

      // Age Cohort
      if (selectedAgeCohort === 'child' && p.age >= 18) return false;
      if (selectedAgeCohort === 'young' && (p.age < 18 || p.age > 35)) return false;
      if (selectedAgeCohort === 'middle' && (p.age < 36 || p.age > 55)) return false;
      if (selectedAgeCohort === 'senior' && p.age < 56) return false;

      // Clinical Risk Filter
      if (selectedRiskFilter === 'htn') {
        const sys = p.lastVitals?.bpSystolic || 0;
        const dia = p.lastVitals?.bpDiastolic || 0;
        if (sys < 140 && dia < 90) return false;
      }
      if (selectedRiskFilter === 'anemia') {
        const hb = p.lastVitals?.hemoglobin;
        if (!hb || hb >= 11.0) return false;
      }
      if (selectedRiskFilter === 'sugar') {
        const sugar = p.lastVitals?.bloodSugar;
        if (!sugar || sugar < 140) return false;
      }
      if (selectedRiskFilter === 'maternal') {
        const isMaternal =
          (p.chronicConditions?.some((c) => c.toLowerCase().includes('anc') || c.toLowerCase().includes('pregnancy') || c.toLowerCase().includes('gestational'))) ||
          p.medicalHistory.toLowerCase().includes('gravida') ||
          p.medicalHistory.toLowerCase().includes('weeks');
        if (!isMaternal) return false;
      }

      // Search Filter
      if (searchFilter.trim()) {
        const q = searchFilter.toLowerCase();
        const matchesName = p.name.toLowerCase().includes(q);
        const matchesAbha = p.abhaId?.toLowerCase().includes(q);
        const matchesVillage = p.village.toLowerCase().includes(q);
        const matchesCond = p.chronicConditions?.some((c) => c.toLowerCase().includes(q));
        if (!matchesName && !matchesAbha && !matchesVillage && !matchesCond) return false;
      }

      return true;
    });
  }, [patients, selectedVillage, selectedGender, selectedAgeCohort, selectedRiskFilter, searchFilter]);

  // ==========================================
  // DYNAMIC STATISTICAL CALCULATIONS
  // ==========================================
  const totalScreened = filteredPatients.length;

  // 1. Blood Pressure & Cardiovascular Risk (AHA / ICMR Standards)
  const bpStats = useMemo(() => {
    let normal = 0; // < 120 and < 80
    let preHtn = 0; // 120-139 or 80-89
    let stage1 = 0; // 140-159 or 90-99
    let stage2 = 0; // >= 160 or >= 100
    let totalSys = 0;
    let totalDia = 0;
    let countWithBp = 0;

    filteredPatients.forEach((p) => {
      if (p.lastVitals?.bpSystolic && p.lastVitals?.bpDiastolic) {
        const sys = p.lastVitals.bpSystolic;
        const dia = p.lastVitals.bpDiastolic;
        totalSys += sys;
        totalDia += dia;
        countWithBp++;

        if (sys >= 160 || dia >= 100) {
          stage2++;
        } else if (sys >= 140 || dia >= 90) {
          stage1++;
        } else if (sys >= 120 || dia >= 80) {
          preHtn++;
        } else {
          normal++;
        }
      }
    });

    const avgSys = countWithBp > 0 ? Math.round(totalSys / countWithBp) : 0;
    const avgDia = countWithBp > 0 ? Math.round(totalDia / countWithBp) : 0;
    const totalHtn = stage1 + stage2;
    const htnRate = countWithBp > 0 ? Math.round((totalHtn / countWithBp) * 100) : 0;

    return {
      normal,
      preHtn,
      stage1,
      stage2,
      countWithBp,
      avgSys,
      avgDia,
      totalHtn,
      htnRate
    };
  }, [filteredPatients]);

  // 2. Hemoglobin & Anemia Severity (WHO / Anemia Mukt Bharat Standards)
  const hbStats = useMemo(() => {
    let severe = 0; // < 7.0 g/dL
    let moderate = 0; // 7.0 - 9.9
    let mild = 0; // 10.0 - 11.9
    let normal = 0; // >= 12.0
    let totalHb = 0;
    let countWithHb = 0;

    filteredPatients.forEach((p) => {
      if (p.lastVitals?.hemoglobin !== undefined) {
        const hb = p.lastVitals.hemoglobin;
        totalHb += hb;
        countWithHb++;

        if (hb < 7.0) {
          severe++;
        } else if (hb < 10.0) {
          moderate++;
        } else if (hb < 12.0) {
          mild++;
        } else {
          normal++;
        }
      }
    });

    const avgHb = countWithHb > 0 ? (totalHb / countWithHb).toFixed(1) : '0';
    const totalAnemic = severe + moderate + mild;
    const anemiaRate = countWithHb > 0 ? Math.round((totalAnemic / countWithHb) * 100) : 0;

    return {
      severe,
      moderate,
      mild,
      normal,
      countWithHb,
      avgHb,
      totalAnemic,
      anemiaRate
    };
  }, [filteredPatients]);

  // 3. Blood Glucose & Diabetes Control
  const sugarStats = useMemo(() => {
    let normal = 0; // < 140 mg/dL
    let elevated = 0; // 140 - 199
    let diabetic = 0; // >= 200
    let totalSugar = 0;
    let countWithSugar = 0;

    filteredPatients.forEach((p) => {
      if (p.lastVitals?.bloodSugar !== undefined) {
        const s = p.lastVitals.bloodSugar;
        totalSugar += s;
        countWithSugar++;

        if (s >= 200) {
          diabetic++;
        } else if (s >= 140) {
          elevated++;
        } else {
          normal++;
        }
      }
    });

    const avgSugar = countWithSugar > 0 ? Math.round(totalSugar / countWithSugar) : 0;
    const hyperglycemiaRate = countWithSugar > 0 ? Math.round(((diabetic + elevated) / countWithSugar) * 100) : 0;

    return {
      normal,
      elevated,
      diabetic,
      countWithSugar,
      avgSugar,
      hyperglycemiaRate
    };
  }, [filteredPatients]);

  // 4. Age & Demographics Pyramid
  const demographicStats = useMemo(() => {
    let femaleCount = 0;
    let maleCount = 0;
    let childCount = 0; // 0 - 17
    let youngCount = 0; // 18 - 35
    let middleCount = 0; // 36 - 55
    let seniorCount = 0; // 56+
    let totalAge = 0;
    let consentCount = 0;

    filteredPatients.forEach((p) => {
      totalAge += p.age;
      if (p.gender === 'Female') femaleCount++;
      else if (p.gender === 'Male') maleCount++;

      if (p.age < 18) childCount++;
      else if (p.age <= 35) youngCount++;
      else if (p.age <= 55) middleCount++;
      else seniorCount++;

      if (p.hasGivenDigitalConsent) consentCount++;
    });

    const avgAge = filteredPatients.length > 0 ? Math.round(totalAge / filteredPatients.length) : 0;
    const consentRate = filteredPatients.length > 0 ? Math.round((consentCount / filteredPatients.length) * 100) : 0;

    return {
      femaleCount,
      maleCount,
      childCount,
      youngCount,
      middleCount,
      seniorCount,
      avgAge,
      consentCount,
      consentRate
    };
  }, [filteredPatients]);

  // 5. Maternal & ANC High-Risk Cohort
  const maternalStats = useMemo(() => {
    const maternalPatients = filteredPatients.filter(
      (p) =>
        (p.chronicConditions?.some((c) =>
          c.toLowerCase().includes('anc') || c.toLowerCase().includes('pregnancy') || c.toLowerCase().includes('gestational')
        )) ||
        p.medicalHistory.toLowerCase().includes('gravida') ||
        p.medicalHistory.toLowerCase().includes('weeks')
    );

    const highRiskMaternal = maternalPatients.filter((p) => {
      const sys = p.lastVitals?.bpSystolic || 0;
      const hb = p.lastVitals?.hemoglobin;
      const sugar = p.lastVitals?.bloodSugar;
      return sys >= 140 || (hb && hb < 10.0) || (sugar && sugar >= 140);
    });

    return {
      totalMaternal: maternalPatients.length,
      highRiskMaternal: highRiskMaternal.length,
      highRiskRate:
        maternalPatients.length > 0 ? Math.round((highRiskMaternal.length / maternalPatients.length) * 100) : 0
    };
  }, [filteredPatients]);

  // 6. Village Epidemiological Comparison Matrix
  const villageMatrix = useMemo(() => {
    const map: Record<
      string,
      {
        total: number;
        htnCount: number;
        anemiaCount: number;
        highRiskCount: number;
      }
    > = {};

    patients.forEach((p) => {
      const v = p.village || 'Other';
      if (!map[v]) {
        map[v] = { total: 0, htnCount: 0, anemiaCount: 0, highRiskCount: 0 };
      }
      map[v].total++;

      const sys = p.lastVitals?.bpSystolic || 0;
      const dia = p.lastVitals?.bpDiastolic || 0;
      if (sys >= 140 || dia >= 90) map[v].htnCount++;

      const hb = p.lastVitals?.hemoglobin;
      if (hb && hb < 11.0) map[v].anemiaCount++;

      if (sys >= 160 || dia >= 100 || (hb && hb < 8.0) || (p.lastVitals?.spO2 && p.lastVitals.spO2 < 94)) {
        map[v].highRiskCount++;
      }
    });

    return Object.entries(map).map(([village, stats]) => ({
      village,
      ...stats,
      htnPct: Math.round((stats.htnCount / stats.total) * 100),
      anemiaPct: Math.round((stats.anemiaCount / stats.total) * 100)
    }));
  }, [patients]);

  // 7. Blood Group Distribution
  const bloodGroupStats = useMemo(() => {
    const counts: Record<string, number> = {};
    filteredPatients.forEach((p) => {
      const bg = p.bloodGroup || 'Unknown';
      counts[bg] = (counts[bg] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [filteredPatients]);

  // 8. Automated Clinical Algorithmic Insights
  const dynamicClinicalInsights = useMemo(() => {
    const insights: Array<{ title: string; desc: string; type: 'critical' | 'warning' | 'info' | 'success' }> = [];

    if (bpStats.htnRate >= 35) {
      insights.push({
        type: 'critical',
        title: `High Cardiovascular Risk Alert (${bpStats.htnRate}% HTN Prevalence)`,
        desc: `${bpStats.totalHtn} of ${bpStats.countWithBp} screened patients present with Stage-1 or Stage-2 Hypertension (mean BP ${bpStats.avgSys}/${bpStats.avgDia} mmHg). Immediate pharmacological titration and low-salt village counseling recommended.`
      });
    }

    if (hbStats.anemiaRate >= 40) {
      insights.push({
        type: 'warning',
        title: `Widespread Anemia Detected (${hbStats.anemiaRate}% Prevalence)`,
        desc: `${hbStats.totalAnemic} screened individuals exhibit sub-normal Hemoglobin (< 11.0 g/dL), including ${hbStats.severe} severe cases (< 7.0 g/dL). Recommend mobilizing ASHA workers for Anemia Mukt Bharat red IFA and IV Iron Sucrose camps.`
      });
    }

    if (maternalStats.highRiskRate >= 50 && maternalStats.totalMaternal > 0) {
      insights.push({
        type: 'critical',
        title: `Maternal Vulnerability: ${maternalStats.highRiskRate}% High-Risk ANC Rate`,
        desc: `${maternalStats.highRiskMaternal} out of ${maternalStats.totalMaternal} registered pregnant mothers have identified risk indicators (Gestational HTN, Preeclampsia, or Severe Anemia). Ensure 108 emergency transport preparedness.`
      });
    }

    if (demographicStats.consentRate >= 80) {
      insights.push({
        type: 'success',
        title: `Robust ABDM Compliance (${demographicStats.consentRate}% Digital Consent)`,
        desc: `${demographicStats.consentCount} of ${totalScreened} patients have authenticated digital consent for longitudinal health record exchange across the 4-tier continuum.`
      });
    }

    if (sugarStats.hyperglycemiaRate >= 25 && sugarStats.countWithSugar > 0) {
      insights.push({
        type: 'info',
        title: `Elevated NCD Glycemic Burden (${sugarStats.hyperglycemiaRate}%)`,
        desc: `${sugarStats.diabetic + sugarStats.elevated} patients have random blood glucose >= 140 mg/dL (mean ${sugarStats.avgSugar} mg/dL). Lifestyle intervention and Metformin adherence follow-ups required.`
      });
    }

    return insights;
  }, [bpStats, hbStats, maternalStats, demographicStats, sugarStats, totalScreened]);

  // Export Analytics to CSV
  const handleExportAnalyticsCSV = () => {
    const headers = ['PatientID', 'Name', 'Age', 'Gender', 'Village', 'BloodGroup', 'BP_Systolic', 'BP_Diastolic', 'Hemoglobin_g_dL', 'Sugar_mg_dL', 'SpO2_pct', 'DigitalConsent'];
    const rows = filteredPatients.map((p) => [
      p.id,
      `"${p.name}"`,
      p.age,
      p.gender,
      `"${p.village}"`,
      p.bloodGroup || 'N/A',
      p.lastVitals?.bpSystolic || 'N/A',
      p.lastVitals?.bpDiastolic || 'N/A',
      p.lastVitals?.hemoglobin || 'N/A',
      p.lastVitals?.bloodSugar || 'N/A',
      p.lastVitals?.spO2 || 'N/A',
      p.hasGivenDigitalConsent ? 'Yes' : 'No'
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `sanjeevani_patient_statistical_analysis_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleResetFilters = () => {
    setSelectedVillage('all');
    setSelectedGender('all');
    setSelectedAgeCohort('all');
    setSelectedRiskFilter('all');
    setSearchFilter('');
  };

  return (
    <div className="space-y-6">
      {/* Executive Title & Actions Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-2 rounded-xl bg-teal-50 text-teal-700 border border-teal-100">
              <BarChart3 className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
                Dynamic Patient Population &amp; Epidemiological Analytics
              </h2>
              <p className="text-xs text-slate-500">
                Real-time biometrics, stratified NCD prevalence, maternal risks, and geographic disease burden
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={handleResetFilters}
            className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors cursor-pointer"
            title="Reset active filters"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
            <span>Reset Filters</span>
          </button>

          <button
            type="button"
            onClick={handleExportAnalyticsCSV}
            className="flex items-center space-x-1.5 px-3.5 py-1.5 text-xs font-bold text-white bg-teal-700 hover:bg-teal-800 rounded-xl transition-all shadow-2xs cursor-pointer"
            title="Export filtered statistical dataset to CSV"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Statistical Dataset</span>
          </button>
        </div>
      </div>

      {/* Interactive Dynamic Filter Controls */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider px-1">
          <span className="flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-teal-600" />
            <span>Multi-Dimensional Cohort Filters</span>
          </span>
          <span className="text-[11px] font-semibold text-teal-800 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
            Showing {totalScreened} of {patients.length} Registered Patients
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {/* Village Filter */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
              Village Sector
            </label>
            <select
              value={selectedVillage}
              onChange={(e) => setSelectedVillage(e.target.value)}
              className="w-full text-xs font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-500 cursor-pointer"
            >
              <option value="all">All Villages ({patients.length})</option>
              {uniqueVillages.map((v) => (
                <option key={v} value={v}>
                  {v} ({patients.filter((p) => p.village === v).length})
                </option>
              ))}
            </select>
          </div>

          {/* Gender Filter */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
              Gender Demographics
            </label>
            <select
              value={selectedGender}
              onChange={(e) => setSelectedGender(e.target.value)}
              className="w-full text-xs font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-500 cursor-pointer"
            >
              <option value="all">All Genders</option>
              <option value="Female">Female ({patients.filter((p) => p.gender === 'Female').length})</option>
              <option value="Male">Male ({patients.filter((p) => p.gender === 'Male').length})</option>
            </select>
          </div>

          {/* Age Cohort */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
              Age Demographic Cohort
            </label>
            <select
              value={selectedAgeCohort}
              onChange={(e) => setSelectedAgeCohort(e.target.value)}
              className="w-full text-xs font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-500 cursor-pointer"
            >
              <option value="all">All Age Groups</option>
              <option value="child">Pediatric (&lt; 18 yrs)</option>
              <option value="young">Young Adults (18 - 35 yrs)</option>
              <option value="middle">Middle-Aged (36 - 55 yrs)</option>
              <option value="senior">Geriatric (56+ yrs)</option>
            </select>
          </div>

          {/* Risk Factor */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
              Clinical Risk Stratification
            </label>
            <select
              value={selectedRiskFilter}
              onChange={(e) => setSelectedRiskFilter(e.target.value)}
              className="w-full text-xs font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-500 cursor-pointer"
            >
              <option value="all">All Clinical Categories</option>
              <option value="htn">Hypertension (BP &ge; 140/90)</option>
              <option value="anemia">Anemia (Hb &lt; 11.0 g/dL)</option>
              <option value="sugar">Hyperglycemia (Sugar &ge; 140)</option>
              <option value="maternal">Antenatal Care (ANC / Maternal)</option>
            </select>
          </div>

          {/* Search Box */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
              Instant Patient Search
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search name, ABHA..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                className="w-full text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-2 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Top 6 Dynamic Key Metrics Hero Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Metric 1: Sample Cohort */}
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider">Cohort Size</span>
            <Users className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 leading-tight">
            {totalScreened}
          </div>
          <div className="text-[10px] text-slate-500 mt-1">
            {demographicStats.femaleCount} F &bull; {demographicStats.maleCount} M
          </div>
        </div>

        {/* Metric 2: Hypertension Burden */}
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider">HTN Prevalence</span>
            <Activity className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-black text-rose-700 leading-tight">
            {bpStats.htnRate}%
          </div>
          <div className="text-[10px] text-slate-500 mt-1">
            {bpStats.totalHtn} of {bpStats.countWithBp} screened
          </div>
        </div>

        {/* Metric 3: Anemia Prevalence */}
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider">Anemia Rate</span>
            <Droplet className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-amber-700 leading-tight">
            {hbStats.anemiaRate}%
          </div>
          <div className="text-[10px] text-slate-500 mt-1">
            {hbStats.severe} Severe (&lt;7.0 g/dL)
          </div>
        </div>

        {/* Metric 4: High-Risk Maternal */}
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider">Maternal Risk</span>
            <Baby className="w-4 h-4 text-pink-600" />
          </div>
          <div className="text-2xl font-black text-pink-700 leading-tight">
            {maternalStats.highRiskRate}%
          </div>
          <div className="text-[10px] text-slate-500 mt-1">
            {maternalStats.highRiskMaternal} High-Risk of {maternalStats.totalMaternal}
          </div>
        </div>

        {/* Metric 5: Average Age */}
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider">Mean Cohort Age</span>
            <Calendar className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 leading-tight">
            {demographicStats.avgAge} <span className="text-xs font-semibold text-slate-400">yrs</span>
          </div>
          <div className="text-[10px] text-slate-500 mt-1">
            {demographicStats.childCount} Child &bull; {demographicStats.seniorCount} Geriatric
          </div>
        </div>

        {/* Metric 6: ABDM Consent Compliance */}
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider">ABDM Consent</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-700 leading-tight">
            {demographicStats.consentRate}%
          </div>
          <div className="text-[10px] text-slate-500 mt-1">
            {demographicStats.consentCount} Digitally linked
          </div>
        </div>
      </div>

      {/* Algorithmic Clinical Insights Box */}
      {dynamicClinicalInsights.length > 0 && (
        <div className="bg-gradient-to-br from-slate-900 to-teal-950 text-white rounded-2xl p-4 sm:p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-teal-800/60 pb-2">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
              <h3 className="text-xs sm:text-sm font-extrabold tracking-wide uppercase text-teal-300">
                Automated Clinical Epidemiological Findings
              </h3>
            </div>
            <span className="text-[10px] text-slate-400 font-semibold">
              Live Algorithmic Telemetry
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {dynamicClinicalInsights.map((item, idx) => (
              <div
                key={idx}
                className="bg-white/5 border border-white/10 rounded-xl p-3 space-y-1 hover:bg-white/10 transition-colors"
              >
                <div className="flex items-center space-x-1.5 text-xs font-bold text-amber-300">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.title}</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Primary Analytical Charts Grid (2 columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Blood Pressure Stratification */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Blood Pressure &amp; Cardiovascular Stratification
              </h3>
              <p className="text-[11px] text-slate-500">
                ICMR / AHA staging of screened population
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs font-black text-slate-900">
                Mean: {bpStats.avgSys}/{bpStats.avgDia}
              </span>
              <span className="text-[10px] text-slate-400 block">mmHg</span>
            </div>
          </div>

          <div className="space-y-3">
            {[
              {
                label: 'Stage-2 Hypertension & Crisis (>=160 / >=100)',
                count: bpStats.stage2,
                color: 'bg-rose-600',
                textCol: 'text-rose-700'
              },
              {
                label: 'Stage-1 Hypertension (140-159 / 90-99)',
                count: bpStats.stage1,
                color: 'bg-amber-500',
                textCol: 'text-amber-800'
              },
              {
                label: 'Pre-Hypertension / Elevated (120-139 / 80-89)',
                count: bpStats.preHtn,
                color: 'bg-blue-500',
                textCol: 'text-blue-700'
              },
              {
                label: 'Optimal Blood Pressure (<120 / <80)',
                count: bpStats.normal,
                color: 'bg-emerald-500',
                textCol: 'text-emerald-700'
              }
            ].map((b) => {
              const pct = bpStats.countWithBp > 0 ? Math.round((b.count / bpStats.countWithBp) * 100) : 0;
              return (
                <div key={b.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 truncate">{b.label}</span>
                    <span className={`font-black ${b.textCol} shrink-0 ml-2`}>
                      {b.count} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div
                      className={`${b.color} h-full rounded-full transition-all duration-300`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chart 2: Hemoglobin & Anemia Severity */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Hemoglobin &amp; Anemia Severity (Anemia Mukt Bharat)
              </h3>
              <p className="text-[11px] text-slate-500">
                Stratified digital hemoglobin distribution
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs font-black text-slate-900">
                Mean Hb: {hbStats.avgHb}
              </span>
              <span className="text-[10px] text-slate-400 block">g/dL</span>
            </div>
          </div>

          <div className="space-y-3">
            {[
              {
                label: 'Severe Anemia (< 7.0 g/dL - Urgent IV Iron)',
                count: hbStats.severe,
                color: 'bg-red-700',
                textCol: 'text-red-800'
              },
              {
                label: 'Moderate Anemia (7.0 - 9.9 g/dL)',
                count: hbStats.moderate,
                color: 'bg-rose-500',
                textCol: 'text-rose-700'
              },
              {
                label: 'Mild Anemia (10.0 - 11.9 g/dL)',
                count: hbStats.mild,
                color: 'bg-amber-500',
                textCol: 'text-amber-800'
              },
              {
                label: 'Normal Hemoglobin (>= 12.0 g/dL)',
                count: hbStats.normal,
                color: 'bg-emerald-600',
                textCol: 'text-emerald-700'
              }
            ].map((b) => {
              const pct = hbStats.countWithHb > 0 ? Math.round((b.count / hbStats.countWithHb) * 100) : 0;
              return (
                <div key={b.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 truncate">{b.label}</span>
                    <span className={`font-black ${b.textCol} shrink-0 ml-2`}>
                      {b.count} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div
                      className={`${b.color} h-full rounded-full transition-all duration-300`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Secondary Analytical Grid (3 Columns) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Card A: Glycemic Diabetes Control */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 space-y-3">
          <div className="border-b border-slate-100 pb-2 flex items-center justify-between">
            <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wide">
              Blood Sugar &amp; Diabetes Control
            </h4>
            <span className="text-[10px] font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded-full">
              Avg: {sugarStats.avgSugar} mg/dL
            </span>
          </div>

          <div className="space-y-2.5 pt-1">
            {[
              { label: 'Hyperglycemia (>=200 mg/dL)', count: sugarStats.diabetic, color: 'bg-rose-500' },
              { label: 'Elevated / Impaired (140-199 mg/dL)', count: sugarStats.elevated, color: 'bg-amber-500' },
              { label: 'Normal Fasting / RBS (<140 mg/dL)', count: sugarStats.normal, color: 'bg-emerald-500' }
            ].map((item) => {
              const pct = sugarStats.countWithSugar > 0 ? Math.round((item.count / sugarStats.countWithSugar) * 100) : 0;
              return (
                <div key={item.label} className="text-xs">
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-600 truncate">{item.label}</span>
                    <span className="font-bold text-slate-900">{item.count} ({pct}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className={`${item.color} h-full rounded-full`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Card B: Age Distribution Cohorts */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 space-y-3">
          <div className="border-b border-slate-100 pb-2 flex items-center justify-between">
            <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wide">
              Age Cohort Distribution
            </h4>
            <span className="text-[10px] font-bold text-indigo-800 bg-indigo-50 px-2 py-0.5 rounded-full">
              Mean: {demographicStats.avgAge} yrs
            </span>
          </div>

          <div className="space-y-2.5 pt-1">
            {[
              { label: 'Pediatric (0 - 17 years)', count: demographicStats.childCount, color: 'bg-sky-500' },
              { label: 'Young Adults (18 - 35 years)', count: demographicStats.youngCount, color: 'bg-teal-500' },
              { label: 'Middle-Aged (36 - 55 years)', count: demographicStats.middleCount, color: 'bg-indigo-500' },
              { label: 'Senior Citizens (56+ years)', count: demographicStats.seniorCount, color: 'bg-purple-600' }
            ].map((item) => {
              const pct = totalScreened > 0 ? Math.round((item.count / totalScreened) * 100) : 0;
              return (
                <div key={item.label} className="text-xs">
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-600">{item.label}</span>
                    <span className="font-bold text-slate-900">{item.count} ({pct}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className={`${item.color} h-full rounded-full`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Card C: Blood Group Inventory & Compatibility */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 space-y-3">
          <div className="border-b border-slate-100 pb-2 flex items-center justify-between">
            <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wide">
              Blood Group Distribution
            </h4>
            <span className="text-[10px] font-bold text-rose-800 bg-rose-50 px-2 py-0.5 rounded-full">
              {bloodGroupStats.length} Blood Types
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2 pt-1 text-center">
            {bloodGroupStats.map(([bg, count]) => (
              <div key={bg} className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-xs font-black text-rose-700">{bg}</div>
                <div className="text-sm font-extrabold text-slate-900 mt-0.5">{count}</div>
                <div className="text-[9px] text-slate-400">
                  {totalScreened > 0 ? Math.round((count / totalScreened) * 100) : 0}%
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Village Epidemiological Hotspot Cross-Tabulation */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-teal-600" />
              <span>Village Sector Epidemiological Hotspot Analysis</span>
            </h3>
            <p className="text-xs text-slate-500">
              Cross-tabulated NCD hypertension, nutritional anemia, and high-risk case load per village hamlet
            </p>
          </div>
          <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
            {villageMatrix.length} Village Sectors Monitored
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-4 py-3">Village Hamlet</th>
                <th className="px-4 py-3">Screened Pop.</th>
                <th className="px-4 py-3">Hypertension Prevalence</th>
                <th className="px-4 py-3">Anemia Prevalence</th>
                <th className="px-4 py-3">High-Risk Red Flags</th>
                <th className="px-4 py-3">Clinical Action Recommended</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {villageMatrix.map((vm) => (
                <tr key={vm.village} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-4 py-3 font-bold text-slate-900 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-teal-600" />
                    <span>{vm.village}</span>
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-700">
                    {vm.total} patients
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-16 bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${vm.htnPct >= 40 ? 'bg-rose-500' : 'bg-amber-500'}`}
                          style={{ width: `${Math.min(100, vm.htnPct)}%` }}
                        />
                      </div>
                      <span className="font-bold text-slate-800">{vm.htnPct}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-16 bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${vm.anemiaPct >= 40 ? 'bg-rose-600' : 'bg-teal-500'}`}
                          style={{ width: `${Math.min(100, vm.anemiaPct)}%` }}
                        />
                      </div>
                      <span className="font-bold text-slate-800">{vm.anemiaPct}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {vm.highRiskCount > 0 ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-50 text-rose-700 border border-rose-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                        {vm.highRiskCount} Urgent
                      </span>
                    ) : (
                      <span className="text-[10px] text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        Stable
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-[11px] text-slate-600">
                    {vm.htnPct >= 40
                      ? 'Deploy Digital BP Cuffs & Salt Reduction Camps'
                      : vm.anemiaPct >= 40
                      ? 'Organize Anemia Mukt Bharat IFA Distribution'
                      : 'Maintain Routine Doorstep Follow-ups'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Patient Cohort Drill-Down Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              Matching Cohort Directory ({filteredPatients.length} Patients)
            </h3>
            <p className="text-xs text-slate-500">
              Filtered records matching active demographic &amp; biometrics criteria
            </p>
          </div>
          <span className="text-[11px] font-bold text-teal-800 bg-teal-50 border border-teal-200 px-2.5 py-1 rounded-full">
            Real-time Database Sync
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-4 py-3">Patient Name &amp; ABHA</th>
                <th className="px-4 py-3">Age / Gender</th>
                <th className="px-4 py-3">Village</th>
                <th className="px-4 py-3">Latest Vitals</th>
                <th className="px-4 py-3">Chronic Conditions</th>
                <th className="px-4 py-3">ABDM Consent</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPatients.map((p) => {
                const sys = p.lastVitals?.bpSystolic;
                const dia = p.lastVitals?.bpDiastolic;
                const isHighBp = sys && (sys >= 140 || (dia && dia >= 90));
                const isLowHb = p.lastVitals?.hemoglobin && p.lastVitals.hemoglobin < 11.0;

                return (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900">{p.name}</div>
                      <div className="text-[10px] text-slate-500 font-mono">{p.abhaId || 'ABHA Unlinked'}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {p.age} yrs &bull; {p.gender}
                    </td>
                    <td className="px-4 py-3 text-slate-700 font-medium">
                      {p.village}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {sys && dia && (
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${
                              isHighBp ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-slate-50 text-slate-700 border-slate-200'
                            }`}
                          >
                            BP: {sys}/{dia}
                          </span>
                        )}
                        {p.lastVitals?.hemoglobin !== undefined && (
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${
                              isLowHb ? 'bg-amber-50 text-amber-800 border-amber-200' : 'bg-slate-50 text-slate-700 border-slate-200'
                            }`}
                          >
                            Hb: {p.lastVitals.hemoglobin}
                          </span>
                        )}
                        {p.lastVitals?.bloodSugar !== undefined && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                            BS: {p.lastVitals.bloodSugar}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 max-w-xs truncate text-[11px] text-slate-600" title={p.chronicConditions?.join(', ') || p.medicalHistory}>
                      {p.chronicConditions?.join(', ') || p.medicalHistory}
                    </td>
                    <td className="px-4 py-3">
                      {p.hasGivenDigitalConsent ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>Consent Active</span>
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-400 font-medium">Pending</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onSelectPatient?.(p)}
                        className="inline-flex items-center space-x-1 px-2.5 py-1 text-xs font-bold text-teal-700 hover:text-white bg-teal-50 hover:bg-teal-700 border border-teal-200 rounded-lg transition-all cursor-pointer"
                        title="View Patient Longitudinal Timeline"
                      >
                        <Eye className="w-3 h-3" />
                        <span>Timeline</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
