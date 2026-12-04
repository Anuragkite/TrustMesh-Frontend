import React, { useState } from 'react';
import { Copy, Check, Plus, Shield, Building2, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProfileBanner({ profile, role, onOpenCreateModal }) {
  const [copied, setCopied] = useState(false);

  const copyTmCode = () => {
    if (profile?.tmCode) {
      navigator.clipboard.writeText(profile.tmCode);
      setCopied(true);
      toast.success(`Copied TM-Code: ${profile.tmCode}`);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const displayName = profile?.name || (role === 'CLIENT' ? 'Client Workspace' : 'Freelancer Workspace');
  const displayEmail = profile?.email || '';

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap justify-between items-center gap-6">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
            role === 'CLIENT' ? 'bg-indigo-50 text-indigo-700' : 'bg-emerald-50 text-emerald-700'
          }`}>
            {role === 'CLIENT' ? 'Client Organization' : 'Verified Freelancer'}
          </span>
          <span className="flex items-center gap-1 text-[11px] text-slate-400 font-medium">
            <Shield className="w-3.5 h-3.5 text-indigo-500" /> Identity Protected
          </span>
        </div>

        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{displayName}</h1>
        {displayEmail && <p className="text-xs text-slate-500">{displayEmail}</p>}

        {profile?.companyName && (
          <p className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 pt-0.5">
            <Building2 className="w-3.5 h-3.5 text-slate-400" /> {profile.companyName}
          </p>
        )}

        {profile?.skills && (
          <div className="flex flex-wrap gap-1.5 pt-1.5">
            {profile.skills.split(',').map((s, i) => (
              <span key={i} className="text-[11px] bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-md font-medium">
                {s.trim()}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-3">
        {/* If Client has TM-Code, show prominent banner */}
        {role === 'CLIENT' && profile?.tmCode && (
          <div className="bg-gradient-to-r from-slate-950 to-indigo-950 text-white p-4 rounded-xl flex items-center gap-4 shadow-sm border border-slate-800">
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-300 block">
                Your Client TrustMesh Code
              </span>
              <span className="text-xl font-mono font-extrabold text-white tracking-wider">{profile.tmCode}</span>
              <span className="block text-[11px] text-slate-400 mt-0.5">
                Share with freelancers to initiate milestones & contracts
              </span>
            </div>
            <button
              onClick={copyTmCode}
              className="p-2.5 bg-slate-800 hover:bg-slate-700 active:scale-95 text-white rounded-lg transition shadow-xs"
              title="Copy Client TM-Code"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-slate-200" />}
            </button>
          </div>
        )}

        {/* If Freelancer, provide the "Initiate Verifiable Contract" button */}
        {role === 'FREELANCER' && (
          <button
            onClick={onOpenCreateModal}
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white text-xs font-bold px-4 py-3 rounded-xl shadow-sm transition"
          >
            <Plus className="w-4 h-4" /> Initiate Contract with Client TM-Code
          </button>
        )}
      </div>
    </div>
  );
}