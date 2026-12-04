import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, ArrowRight, User, Building, ShieldCheck } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';

export default function ContractCard({ contract, role }) {
  const navigate = useNavigate();
  const targetId = contract.contractId || contract.id;

  const partnerLabel = role === 'CLIENT'
    ? (contract.freelancerName ? `Freelancer: ${contract.freelancerName}` : 'Assigned Freelancer')
    : (contract.clientName ? `Client: ${contract.clientName}` : 'Assigned Client');

  return (
    <div
      onClick={() => navigate(`/contracts/${targetId}`)}
      className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md hover:border-indigo-300 transition cursor-pointer flex flex-col justify-between group"
    >
      <div>
        <div className="flex justify-between items-start gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-slate-400">#{targetId}</span>
              {contract.clientTmCode && (
                <span className="text-[10px] font-mono font-bold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded">
                  {contract.clientTmCode}
                </span>
              )}
            </div>
            <h3 className="font-bold text-base sm:text-lg text-slate-900 group-hover:text-indigo-600 transition mt-0.5">
              {contract.title || 'Untitled Verifiable Project'}
            </h3>
          </div>
          <StatusBadge value={contract.status} />
        </div>

        {/* Partner Info */}
        <div className="flex items-center gap-1.5 text-xs text-slate-600 mt-2 font-medium">
          {role === 'CLIENT' ? (
            <User className="w-3.5 h-3.5 text-indigo-500" />
          ) : (
            <Building className="w-3.5 h-3.5 text-indigo-500" />
          )}
          <span>{partnerLabel}</span>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1">
          <Calendar className="w-3.5 h-3.5" />
          <span>{contract.startDate || 'TBD'} &rarr; {contract.endDate || 'TBD'}</span>
        </div>
      </div>

      <div className="mt-4 pt-3.5 border-t border-slate-100 space-y-2.5">
        <div className="flex flex-wrap gap-1.5">
          <StatusBadge label="Test" value={contract.testingStatus} />
          <StatusBadge label="Prod" value={contract.productionStatus} />
          <StatusBadge label="Outcome" value={contract.outcomeStatus} />
        </div>

        <div className="flex justify-between items-center pt-1">
          <span className="text-lg font-bold text-slate-900">${contract.totalAmount || 0}</span>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 group-hover:translate-x-0.5 transition">
            Review Milestones <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </div>
  );
}