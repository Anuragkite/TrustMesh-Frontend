import React from 'react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';

export default function ReputationCard({ data }) {
  if (!data) return null;

  const hasWarning = data.highAvgDelayWarning || data.disputeShareWarning || data.disputedContracts > 0;

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
      <div className="flex flex-wrap justify-between items-start gap-4 border-b pb-4">
        <div>
          <span className="text-xs font-mono bg-slate-100 px-2.5 py-1 rounded text-slate-700">
            {data.tmCode || 'VERIFIED ENTITY'}
          </span>
          <h3 className="text-xl font-bold mt-2">{data.clientName || data.name || 'Client Organization'}</h3>
          {data.companyName && <p className="text-sm text-slate-500">{data.companyName}</p>}
        </div>

        <div
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold ${
            hasWarning ? 'bg-amber-50 text-amber-800 border border-amber-200' : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
          }`}
        >
          {hasWarning ? <ShieldAlert className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
          {hasWarning ? 'ELEVATED RISK INDICATORS' : 'HIGH TRUST STANDING'}
        </div>
      </div>

      {/* Dynamic Metric Grid for all primitive fields returned by ReputationResponse */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {Object.entries(data).map(([key, val]) => {
          if (typeof val === 'object' && val !== null) return null;
          return (
            <div key={key} className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-[11px] uppercase font-semibold text-slate-400 block">
                {key.replace(/([A-Z])/g, ' $1')}
              </span>
              <span className="text-base font-bold text-slate-900 mt-0.5 block">
                {typeof val === 'boolean' ? (val ? 'YES ⚠️' : 'NO ✅') : String(val)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}