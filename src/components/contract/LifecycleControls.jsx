import React from 'react';
import toast from 'react-hot-toast';
import { contractService } from '../../services/contractService';

export default function LifecycleControls({ contract, role, onUpdated }) {
  const id = contract.contractId;

  const exec = async (fn, msg) => {
    try {
      await fn();
      toast.success(msg);
      onUpdated();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Operation not permitted or failed');
    }
  };

  return (
    <div className="grid md:grid-cols-3 gap-4 pt-4 border-t border-slate-100 text-xs">
      {/* Testing Status */}
      <div className="p-3.5 bg-slate-50 rounded-xl space-y-2">
        <span className="font-bold uppercase text-slate-500 block">
          Testing Pipeline: <span className="text-slate-900">{contract.testingStatus}</span>
        </span>
        <div className="flex flex-wrap gap-1.5">
          {['PENDING', 'SUCCESS', 'FAILED'].map((st) => (
            <button
              key={st}
              onClick={() => exec(() => contractService.updateTestingStatus(id, st), `Testing set to ${st}`)}
              className={`px-2.5 py-1 rounded border font-medium transition ${
                contract.testingStatus === st ? 'bg-slate-900 text-white' : 'bg-white hover:bg-slate-100'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Production Status */}
      <div className="p-3.5 bg-slate-50 rounded-xl space-y-2">
        <span className="font-bold uppercase text-slate-500 block">
          Production Deployment: <span className="text-slate-900">{contract.productionStatus}</span>
        </span>
        <div className="flex flex-wrap gap-1.5">
          {['PENDING', 'SUCCESS', 'FAILED'].map((st) => (
            <button
              key={st}
              onClick={() => exec(() => contractService.updateProductionStatus(id, st), `Production set to ${st}`)}
              className={`px-2.5 py-1 rounded border font-medium transition ${
                contract.productionStatus === st ? 'bg-slate-900 text-white' : 'bg-white hover:bg-slate-100'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Outcome & Cancel */}
      <div className="p-3.5 bg-slate-50 rounded-xl space-y-2">
        <span className="font-bold uppercase text-slate-500 block">
          Contract Outcome: <span className="text-slate-900">{contract.outcomeStatus}</span>
        </span>
        <div className="flex flex-wrap gap-1.5">
          {role === 'FREELANCER' && (
            <button
              onClick={() => exec(() => contractService.submitOutcome(id), 'Outcome submitted!')}
              className="px-2.5 py-1 bg-indigo-600 text-white rounded font-medium hover:bg-indigo-700"
            >
              Submit Outcome
            </button>
          )}
          {role === 'CLIENT' && (
            <button
              onClick={() => exec(() => contractService.confirmOutcome(id), 'Outcome confirmed!')}
              className="px-2.5 py-1 bg-emerald-600 text-white rounded font-medium hover:bg-emerald-700"
            >
              Confirm Outcome
            </button>
          )}
          <button
            onClick={() => exec(() => contractService.disputeOutcome(id), 'Dispute raised!')}
            className="px-2.5 py-1 bg-amber-600 text-white rounded font-medium hover:bg-amber-700"
          >
            Dispute
          </button>
          <button
            onClick={() => exec(() => contractService.cancel(id), 'Contract cancelled')}
            className="px-2.5 py-1 bg-red-600 text-white rounded font-medium hover:bg-red-700"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}