import React, { useState } from 'react';
import { useHealth } from '../context/HealthContext';
import {
  FileBarChart,
  Download,
  CheckCircle2,
  AlertTriangle,
  Clock,
  TrendingUp,
  Building2,
  ShieldCheck,
  Activity,
  Layers,
  ArrowUpRight,
  BarChart3,
  Users
} from 'lucide-react';
import { PatientStatisticsAnalytics } from './PatientStatisticsAnalytics';

export const ReportsModule: React.FC = () => {
  const [reportView, setReportView] = useState<'operational' | 'patient-analytics'>('operational');
  const {
    patients,
    encounters,
    referrals,
    followUps,
    facilities,
    auditLogs
  } = useHealth();

  // Metrics from real backend state
  const totalPatients = patients.length;
  const totalEncounters = encounters.length;
  const totalReferrals = referrals.length;
  const completedReferrals = referrals.filter(r => r.status === 'Completed').length;
  const referralResolutionRate = totalReferrals > 0
    ? Math.round((completedReferrals / totalReferrals) * 100)
    : 100;

  const totalFollowUps = followUps.length;
  const completedFollowUps = followUps.filter(f => f.status === 'completed').length;
  const followUpComplianceRate = totalFollowUps > 0
    ? Math.round((completedFollowUps / totalFollowUps) * 100)
    : 100;

  const emergencyCount = encounters.filter(e => e.triagePriority === 'emergency').length;
  const highCount = encounters.filter(e => e.triagePriority === 'high').length;
  const mediumCount = encounters.filter(e => e.triagePriority === 'medium').length;
  const lowCount = encounters.filter(e => e.triagePriority === 'low').length;

  // JSON Export Handler
  const handleExportJSON = () => {
    const reportPayload = {
      exportDate: new Date().toISOString(),
      summary: {
        totalPatients,
        totalEncounters,
        totalReferrals,
        referralResolutionRate: `${referralResolutionRate}%`,
        totalFollowUps,
        followUpComplianceRate: `${followUpComplianceRate}%`
      },
      patients,
      encounters,
      referrals,
      followUps,
      facilities,
      auditLogs
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(reportPayload, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `sanjeevani_clinical_report_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // CSV Export Handler
  const handleExportCSV = () => {
    const headers = ['ReferralID', 'PatientName', 'FromFacility', 'ToFacility', 'Urgency', 'Status', 'DateCreated'];
    const rows = referrals.map(r => [
      r.id,
      `"${r.patientName}"`,
      `"${r.fromFacility}"`,
      `"${r.toFacility}"`,
      r.urgency,
      r.status,
      `"${r.createdAt}"`
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", encodedUri);
    downloadAnchor.setAttribute("download", `sanjeevani_referrals_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-6">
      {/* Top Section View Mode Switcher */}
      <div className="bg-white p-2.5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-1.5 p-1 bg-slate-100 rounded-xl">
          <button
            type="button"
            onClick={() => setReportView('operational')}
            className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              reportView === 'operational'
                ? 'bg-white text-teal-800 shadow-2xs font-extrabold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileBarChart className="w-3.5 h-3.5" />
            <span>District Operational &amp; Continuum Reports</span>
          </button>

          <button
            type="button"
            onClick={() => setReportView('patient-analytics')}
            className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              reportView === 'patient-analytics'
                ? 'bg-teal-700 text-white shadow-2xs font-extrabold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5 text-amber-400" />
            <span>Dynamic Patient Population Analytics</span>
            <span className="text-[9px] bg-amber-400 text-slate-900 px-1.5 py-0.2 rounded-full font-black">
              LIVE
            </span>
          </button>
        </div>

        {reportView === 'operational' && (
          <div className="flex items-center space-x-2">
            <button
              onClick={handleExportCSV}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={handleExportJSON}
              className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors cursor-pointer shadow-2xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Full JSON</span>
            </button>
          </div>
        )}
      </div>

      {/* Mode 1: Dynamic Patient Population Statistics */}
      {reportView === 'patient-analytics' && (
        <PatientStatisticsAnalytics />
      )}

      {/* Mode 2: District Healthcare Operational & Continuum Reports */}
      {reportView === 'operational' && (
        <>
          {/* Top Banner */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                District Healthcare Operational &amp; Clinical Analytics
              </h2>
              <p className="text-xs text-slate-500">
                Aggregated metrics across Sub-centres, PHCs, Rural Hospitals, and District Facilities
              </p>
            </div>
          </div>

      {/* KPI Performance Highlights Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
            Referral Resolution Rate
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-slate-900">
              {referralResolutionRate}%
            </span>
            <span className="text-xs font-medium text-emerald-700">
              {completedReferrals} of {totalReferrals}
            </span>
          </div>
          <div className="mt-2 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-emerald-600 h-full rounded-full transition-all"
              style={{ width: `${referralResolutionRate}%` }}
            />
          </div>
          <div className="mt-2 text-[11px] text-slate-500">Closed continuity loops</div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
            Follow-Up Compliance
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-slate-900">
              {followUpComplianceRate}%
            </span>
            <span className="text-xs font-medium text-teal-700">
              {completedFollowUps} of {totalFollowUps}
            </span>
          </div>
          <div className="mt-2 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-teal-600 h-full rounded-full transition-all"
              style={{ width: `${followUpComplianceRate}%` }}
            />
          </div>
          <div className="mt-2 text-[11px] text-slate-500">Field visit completion</div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
            High-Risk Case Volume
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-slate-900">
              {emergencyCount + highCount}
            </span>
            <span className="text-xs font-medium text-rose-700">
              {emergencyCount} Emergency
            </span>
          </div>
          <div className="mt-2 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-rose-500 h-full rounded-full transition-all"
              style={{
                width: `${
                  totalEncounters > 0
                    ? Math.round(((emergencyCount + highCount) / totalEncounters) * 100)
                    : 0
                }%`
              }}
            />
          </div>
          <div className="mt-2 text-[11px] text-slate-500">Critical triage detections</div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
            Connected Facilities
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-slate-900">
              {facilities.length}
            </span>
            <span className="text-xs font-medium text-sky-700">
              4 Tier Grid
            </span>
          </div>
          <div className="mt-2 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div className="bg-sky-500 h-full w-full rounded-full" />
          </div>
          <div className="mt-2 text-[11px] text-slate-500">Active health centers</div>
        </div>
      </div>

      {/* Two Column Grid: Triage Breakdown & Referral Status Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Triage Urgency Distribution Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200">
            <h3 className="text-sm font-bold text-slate-900">
              Clinical Triage Priority Distribution
            </h3>
            <p className="text-xs text-slate-500">
              Categorization based on automated biometric thresholds
            </p>
          </div>

          <div className="p-4 space-y-3">
            {[
              {
                label: 'Emergency (Immediate Action)',
                count: emergencyCount,
                color: 'bg-rose-500',
                badgeColor: 'bg-rose-50 text-rose-700 border-rose-200'
              },
              {
                label: 'High Priority (Within 24 Hours)',
                count: highCount,
                color: 'bg-amber-500',
                badgeColor: 'bg-amber-50 text-amber-800 border-amber-200'
              },
              {
                label: 'Medium Priority (Next OPD Slot)',
                count: mediumCount,
                color: 'bg-blue-500',
                badgeColor: 'bg-blue-50 text-blue-700 border-blue-200'
              },
              {
                label: 'Routine / Low Priority',
                count: lowCount,
                color: 'bg-slate-400',
                badgeColor: 'bg-slate-50 text-slate-700 border-slate-200'
              }
            ].map(item => {
              const pct = totalEncounters > 0 ? Math.round((item.count / totalEncounters) * 100) : 0;

              return (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">{item.label}</span>
                    <span className="font-bold text-slate-900">
                      {item.count} cases ({pct}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className={`${item.color} h-full rounded-full transition-all`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Facility Network Activity Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200">
            <h3 className="text-sm font-bold text-slate-900">
              Connected Healthcare Facilities Network
            </h3>
            <p className="text-xs text-slate-500">
              Capacity and operational tier across the health continuum
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold">
                <tr>
                  <th className="px-3.5 py-2.5">Facility Name</th>
                  <th className="px-3.5 py-2.5">Level / Tier</th>
                  <th className="px-3.5 py-2.5">Staff</th>
                  <th className="px-3.5 py-2.5">Contact Person</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {facilities.map(fac => (
                  <tr key={fac.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-3.5 py-2.5 font-medium text-slate-900">
                      {fac.name}
                      <div className="text-[10px] text-slate-500">{fac.block}, {fac.district}</div>
                    </td>
                    <td className="px-3.5 py-2.5">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                        {fac.type}
                      </span>
                    </td>
                    <td className="px-3.5 py-2.5 text-slate-700 font-medium">
                      {fac.activeStaffCount} Active
                    </td>
                    <td className="px-3.5 py-2.5 text-slate-600">
                      <div>{fac.contactPerson}</div>
                      <div className="text-[10px] text-slate-500 font-mono">{fac.phone}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* System Audit Trail Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Recent Clinical &amp; Administrative Audit Trail ({auditLogs.length})
            </h3>
            <p className="text-xs text-slate-500">
              Immutable digital log for governance, accountability, and consent verification
            </p>
          </div>
          <span className="text-[11px] font-semibold text-slate-500">
            Real-time capture
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Actor / Staff</th>
                <th className="px-4 py-3">Action Recorded</th>
                <th className="px-4 py-3">Facility</th>
                <th className="px-4 py-3">Details / Target</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {auditLogs.slice(0, 8).map(log => (
                <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-4 py-3 text-slate-500 font-mono text-[11px]">
                    {log.timestamp}
                  </td>
                  <td className="px-4 py-3 text-slate-900 font-medium">
                    {log.actorName}
                    <div className="text-[10px] text-slate-500 uppercase">
                      {log.actorRole}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-800 font-semibold">
                    {log.action}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {log.facility}
                  </td>
                  <td className="px-4 py-3 text-slate-600 max-w-xs truncate" title={log.details}>
                    {log.details}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      </>
      )}
    </div>
  );
};
