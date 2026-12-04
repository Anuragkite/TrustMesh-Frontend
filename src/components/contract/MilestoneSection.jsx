import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { milestoneInvoiceService } from '../../services/milestoneInvoiceService';
import { useAuthStore } from '../../store/useAuthStore';
import StatusBadge from '../common/StatusBadge';
import { CheckCircle2, Clock, FileText } from 'lucide-react';

export default function MilestoneSection({ contract, role, onUpdated }) {
  const [invoiceDates, setInvoiceDates] = useState({});
  const [loadingId, setLoadingId] = useState(null);
  const [fetchedMilestones, setFetchedMilestones] = useState(null);
  const milestoneCache = useAuthStore((s) => s.milestoneCache);

  const contractId = contract?.contractId || contract?.id;

  // Determine milestones from: 1) contract.milestones, 2) fetchedMilestones, 3) cached
  const contractMilestones = contract?.milestones && contract.milestones.length > 0
    ? contract.milestones
    : (fetchedMilestones && fetchedMilestones.length > 0
        ? fetchedMilestones
        : (contractId && milestoneCache[contractId] ? milestoneCache[contractId] : []));

  useEffect(() => {
    if (contractId && (!contract?.milestones || contract.milestones.length === 0)) {
      milestoneInvoiceService.getMilestonesByContract(contractId)
        .then((res) => {
          if (Array.isArray(res.data) && res.data.length > 0) {
            setFetchedMilestones(res.data);
          }
        })
        .catch(() => {
          // Gracefully fallback to cache
        });
    }
  }, [contractId, contract?.milestones]);

  const handleDateChange = (milestoneId, date) => {
    setInvoiceDates((prev) => ({ ...prev, [milestoneId]: date }));
  };

  const handleAction = async (milestoneId, actionFn, successMsg) => {
    setLoadingId(milestoneId);
    try {
      await actionFn();
      toast.success(successMsg);
      if (onUpdated) {
        onUpdated();
      }
    } catch (err) {
      const msg = err.response?.data?.detail || err.response?.data?.message || 'Action failed';
      toast.error(msg);
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Milestones & Deliverable Verification</h2>
          <p className="text-xs text-slate-500">Track task submissions, approvals, and invoice generation</p>
        </div>
        <span className="text-xs bg-slate-100 text-slate-700 font-mono font-semibold px-2.5 py-1 rounded-full">
          Contract #{contractId}
        </span>
      </div>

      {contractMilestones.length === 0 ? (
        <div className="p-8 border border-dashed border-slate-200 rounded-xl text-center text-sm text-slate-400">
          No milestones defined for this contract yet.
        </div>
      ) : (
        <div className="space-y-3">
          {contractMilestones.map((m, index) => {
            const defaultDue = m.dueDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
            const dueDate = invoiceDates[m.milestoneId] || defaultDue;
            const isLoading = loadingId === m.milestoneId;

            return (
              <div
                key={m.milestoneId || index}
                className="p-4 border border-slate-200 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-slate-300 transition bg-white"
              >
                {/* Milestone details */}
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md">
                      #{index + 1}
                    </span>
                    <span className="font-bold text-slate-900">{m.title}</span>
                  </div>
                  <div className="text-xs text-slate-500 flex items-center gap-3">
                    <span>Amount: <strong className="text-slate-900">${m.amount}</strong></span>
                    <span>•</span>
                    <span>Due: <strong>{m.dueDate || 'No date set'}</strong></span>
                    {m.milestoneId && (
                      <>
                        <span>•</span>
                        <span className="font-mono text-slate-400 text-[10px]">ID: {m.milestoneId}</span>
                      </>
                    )}
                  </div>
                </div>

                {/* State actions */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <StatusBadge value={m.status} />

                  {/* FREELANCER ACTIONS */}
                  {role === 'FREELANCER' && (
                    <>
                      {m.status === 'PENDING' && (
                        <button
                          disabled={isLoading}
                          onClick={() =>
                            handleAction(
                              m.milestoneId,
                              () => milestoneInvoiceService.submitMilestone(m.milestoneId),
                              `Milestone #${index + 1} submitted!`
                            )
                          }
                          className="text-xs px-3.5 py-1.5 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition disabled:opacity-50"
                        >
                          {isLoading ? 'Submitting...' : 'Submit Work'}
                        </button>
                      )}

                      {m.status === 'SUBMITTED' && (
                        <span className="text-xs text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1 rounded-lg font-medium flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> Awaiting Client Approval
                        </span>
                      )}

                      {/* FREELANCER GENERATES INVOICE UPON APPROVAL */}
                      {m.status === 'APPROVED' && (
                        <div className="flex items-center gap-2">
                          <input
                            type="date"
                            value={dueDate}
                            onChange={(e) => handleDateChange(m.milestoneId, e.target.value)}
                            className="text-xs border border-slate-300 rounded-lg px-2 py-1 bg-white focus:outline-none"
                            title="Invoice Due Date"
                          />
                          <button
                            disabled={isLoading}
                            onClick={() =>
                              handleAction(
                                m.milestoneId,
                                () => milestoneInvoiceService.createInvoice(m.milestoneId, dueDate),
                                `Invoice generated for milestone #${index + 1}!`
                              )
                            }
                            className="text-xs px-3.5 py-1.5 bg-slate-900 text-white font-semibold rounded-lg hover:bg-slate-800 transition disabled:opacity-50 flex items-center gap-1"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            {isLoading ? 'Generating...' : '+ Generate Invoice'}
                          </button>
                        </div>
                      )}
                    </>
                  )}

                  {/* CLIENT ACTIONS */}
                  {role === 'CLIENT' && (
                    <>
                      {m.status === 'PENDING' && (
                        <span className="text-xs text-slate-400 bg-slate-50 border border-slate-200 px-3 py-1 rounded-lg">
                          Awaiting Freelancer Submission
                        </span>
                      )}

                      {m.status === 'SUBMITTED' && (
                        <button
                          disabled={isLoading}
                          onClick={() =>
                            handleAction(
                              m.milestoneId,
                              () => milestoneInvoiceService.approveMilestone(m.milestoneId),
                              `Milestone #${index + 1} approved!`
                            )
                          }
                          className="text-xs px-3.5 py-1.5 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700 shadow-sm transition disabled:opacity-50 flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {isLoading ? 'Approving...' : 'Approve Submission'}
                        </button>
                      )}

                      {m.status === 'APPROVED' && (
                        <span className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-lg font-medium flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Approved • Awaiting Invoice
                        </span>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}