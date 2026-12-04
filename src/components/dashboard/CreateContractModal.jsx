import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Plus, Trash2, X, Shield, CheckCircle, AlertTriangle, Building, Calendar, DollarSign } from 'lucide-react';
import { contractService } from '../../services/contractService';
import { profileService } from '../../services/profileService';
import { proposalService } from '../../services/proposalService';
import { useAuthStore } from '../../store/useAuthStore';

const today = new Date().toISOString().split('T')[0];
const nextMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
const nextTwoWeeks = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

export default function CreateContractModal({ onClose, onCreated, initialClientTmCode = '', prefilledProposal = null }) {
  const { cacheMilestones } = useAuthStore();
  
  const [clientTmCode, setClientTmCode] = useState(prefilledProposal?.clientTmCode || initialClientTmCode);
  const [clientLookup, setClientLookup] = useState(null);
  const [lookingUp, setLookingUp] = useState(false);
  const [lookupError, setLookupError] = useState('');

  const [title, setTitle] = useState(prefilledProposal?.title || '');
  const [description, setDescription] = useState(prefilledProposal?.description || '');
  const [totalAmount, setTotalAmount] = useState(prefilledProposal?.totalAmount || 1000);
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(nextMonth);
  const [submitting, setSubmitting] = useState(false);

  const [milestones, setMilestones] = useState(
    prefilledProposal?.milestones?.length > 0
      ? prefilledProposal.milestones
      : [
          { title: 'Phase 1: Architecture & Core API', dueDate: nextTwoWeeks, amount: 500 },
          { title: 'Phase 2: Frontend & Final Delivery', dueDate: nextMonth, amount: 500 },
        ]
  );

  // Live lookup client whenever TM-Code is 11 chars (e.g. TM-12345678)
  useEffect(() => {
    const trimmed = clientTmCode.trim().toUpperCase();
    if (/^TM-[0-9]{8}$/.test(trimmed)) {
      setLookingUp(true);
      setLookupError('');
      profileService.lookupClientByTmCode(trimmed)
        .then((res) => {
          setClientLookup(res.data);
          setLookupError('');
        })
        .catch((err) => {
          setClientLookup(null);
          setLookupError('Client not found with this TM-Code');
        })
        .finally(() => setLookingUp(false));
    } else {
      setClientLookup(null);
      if (trimmed.length >= 3 && !trimmed.startsWith('TM-')) {
        setLookupError('Code must start with TM- followed by 8 digits (e.g. TM-64045595)');
      } else {
        setLookupError('');
      }
    }
  }, [clientTmCode]);

  const addMilestone = () => {
    setMilestones([
      ...milestones,
      { title: `Phase ${milestones.length + 1} Deliverable`, dueDate: endDate, amount: 0 }
    ]);
  };

  const removeMilestone = (idx) => {
    if (milestones.length <= 1) return toast.error('A contract must have at least one milestone');
    setMilestones(milestones.filter((_, i) => i !== idx));
  };

  const updateMilestone = (idx, field, val) => {
    const copy = [...milestones];
    copy[idx][field] = field === 'amount' ? (Number(val) || 0) : val;
    setMilestones(copy);
  };

  const milestoneSum = milestones.reduce((acc, m) => acc + (Number(m.amount) || 0), 0);
  const isSumMatching = Math.abs(milestoneSum - Number(totalAmount)) < 0.01;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanCode = clientTmCode.trim().toUpperCase();

    if (!/^TM-[0-9]{8}$/.test(cleanCode)) {
      return toast.error('Please enter a valid Client TM-Code (format: TM-XXXXXXXX with 8 digits)');
    }

    if (!isSumMatching) {
      return toast.error(`Sum of milestones ($${milestoneSum}) must equal Total Amount ($${totalAmount})`);
    }

    if (startDate > endDate) {
      return toast.error('End date cannot be earlier than Start date');
    }

    // Validate milestone dates fall within contract dates
    for (const m of milestones) {
      if (m.dueDate < startDate || m.dueDate > endDate) {
        return toast.error(`Milestone "${m.title}" due date (${m.dueDate}) must fall between Start (${startDate}) and End (${endDate})`);
      }
      if (!m.title.trim()) {
        return toast.error('All milestones must have a title');
      }
      if (Number(m.amount) <= 0) {
        return toast.error(`Milestone "${m.title}" must have an amount greater than 0`);
      }
    }

    setSubmitting(true);
    try {
      const payload = {
        clientTmCode: cleanCode,
        title: title.trim(),
        description: description.trim(),
        totalAmount: Number(totalAmount),
        startDate,
        endDate,
        milestones: milestones.map((m) => ({
          title: m.title.trim(),
          dueDate: m.dueDate,
          amount: Number(m.amount),
        })),
      };

      const res = await contractService.create(payload);
      const createdContract = res.data;

      // Cache milestones locally as well
      if (createdContract?.contractId) {
        const msToCache = createdContract.milestones || milestones.map((m, idx) => ({
          milestoneId: idx + 1,
          ...m,
          status: 'PENDING',
        }));
        cacheMilestones(createdContract.contractId, msToCache);
      }

      // Update proposal status if contract originated from a proposal
      if (prefilledProposal?.id) {
        proposalService.updateStatus(prefilledProposal.id, 'ACCEPTED', createdContract?.contractId);
      }

      toast.success('Verifiable Contract & Milestones created successfully!');
      if (onCreated) onCreated(createdContract);
      onClose();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.detail || err.response?.data?.message || 'Failed to create contract');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-6 max-h-[92vh] overflow-y-auto shadow-2xl space-y-5">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Initiate Verifiable Contract & Milestones</h2>
            <p className="text-xs text-slate-500">
              Create a cryptographic agreement linked to the client's TrustMesh identity.
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          {/* CLIENT TM-CODE & LIVE REPUTATION CHECK */}
          <div className="space-y-2">
            <label className="block font-bold text-xs uppercase tracking-wider text-slate-700">
              Client TrustMesh Code (TM-Code) *
            </label>
            <div className="relative">
              <input
                type="text"
                required
                placeholder="e.g. TM-64045595"
                value={clientTmCode}
                onChange={(e) => setClientTmCode(e.target.value.toUpperCase())}
                className="w-full p-3 border border-slate-300 rounded-xl font-mono text-sm tracking-wide bg-slate-50 focus:bg-white focus:border-indigo-600 focus:outline-none transition uppercase"
              />
              {lookingUp && (
                <span className="absolute right-3 top-3 text-xs text-indigo-600 font-medium animate-pulse">
                  Verifying...
                </span>
              )}
            </div>
            
            {lookupError && (
              <p className="text-xs text-amber-600 flex items-center gap-1 font-medium">
                <AlertTriangle className="w-3.5 h-3.5" /> {lookupError}
              </p>
            )}

            {/* LIVE CLIENT REPUTATION PREVIEW */}
            {clientLookup && (
              <div className="p-3.5 bg-indigo-50/70 border border-indigo-200 rounded-xl text-xs space-y-1.5 animate-in fade-in duration-200">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Building className="w-4 h-4 text-indigo-600" />
                    <span className="font-bold text-indigo-950 text-sm">{clientLookup.clientName}</span>
                    {clientLookup.companyName && (
                      <span className="text-indigo-700">({clientLookup.companyName})</span>
                    )}
                  </div>
                  <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] uppercase ${
                    clientLookup.riskLevel === 'LOW_RISK' ? 'bg-emerald-100 text-emerald-800' :
                    clientLookup.riskLevel === 'MEDIUM_RISK' ? 'bg-amber-100 text-amber-800' :
                    clientLookup.riskLevel === 'HIGH_RISK' ? 'bg-rose-100 text-rose-800' :
                    'bg-slate-200 text-slate-700'
                  }`}>
                    {clientLookup.riskLevel?.replace('_', ' ')}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-slate-600 text-[11px] pt-1">
                  <span>Verified Contracts: <strong>{clientLookup.verifiedContracts ?? 0}</strong></span>
                  <span>•</span>
                  <span>On-Time Payment: <strong>{clientLookup.onTimePaymentRate != null ? `${clientLookup.onTimePaymentRate}%` : 'N/A'}</strong></span>
                  <span>•</span>
                  <span>Avg Delay: <strong>{clientLookup.avgPaymentDelayDays ?? 0} days</strong></span>
                </div>
              </div>
            )}
          </div>

          {/* PROJECT TITLE & TOTAL */}
          <div className="grid sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-bold text-xs uppercase tracking-wider text-slate-600 mb-1">
                Project Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Full-Stack SaaS MVP & API"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-xl focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-xs uppercase tracking-wider text-slate-600 mb-1">
                Total Value ($) *
              </label>
              <div className="relative">
                <DollarSign className="w-4 h-4 text-slate-400 absolute left-2.5 top-3" />
                <input
                  type="number"
                  required
                  min="1"
                  step="0.01"
                  value={totalAmount}
                  onChange={(e) => setTotalAmount(e.target.value)}
                  className="w-full pl-8 pr-3 py-2.5 border border-slate-300 rounded-xl font-bold focus:border-indigo-600 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* SCOPE DESCRIPTION */}
          <div>
            <label className="block font-bold text-xs uppercase tracking-wider text-slate-600 mb-1">
              Scope of Work & Acceptance Criteria
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detail the deliverables, technical architecture, and verification requirements..."
              className="w-full p-2.5 border border-slate-300 rounded-xl focus:border-indigo-600 focus:outline-none"
            />
          </div>

          {/* DATES */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-xs uppercase tracking-wider text-slate-600 mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" /> Start Date
              </label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block font-bold text-xs uppercase tracking-wider text-slate-600 mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" /> End Date
              </label>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-xl text-xs"
              />
            </div>
          </div>

          {/* VERIFIABLE MILESTONES BREAKDOWN */}
          <div className="pt-3 border-t border-slate-100 space-y-3">
            <div className="flex justify-between items-center">
              <div>
                <span className="font-bold text-xs uppercase tracking-wider text-slate-700 block">
                  Verifiable Milestones Breakdown
                </span>
                <span className="text-[11px] text-slate-500">
                  Each milestone will be independently submitted, client-approved, and invoiced.
                </span>
              </div>
              <button
                type="button"
                onClick={addMilestone}
                className="inline-flex items-center gap-1 text-xs font-bold bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition"
              >
                <Plus className="w-3.5 h-3.5" /> Add Milestone
              </button>
            </div>

            <div className="space-y-2.5 max-h-52 overflow-y-auto pr-1">
              {milestones.map((m, idx) => (
                <div key={idx} className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl grid grid-cols-12 gap-2 items-center text-xs">
                  <div className="col-span-5">
                    <input
                      type="text"
                      required
                      placeholder={`Milestone #${idx + 1} Title`}
                      value={m.title}
                      onChange={(e) => updateMilestone(idx, 'title', e.target.value)}
                      className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                    />
                  </div>
                  <div className="col-span-4">
                    <input
                      type="date"
                      required
                      value={m.dueDate}
                      onChange={(e) => updateMilestone(idx, 'dueDate', e.target.value)}
                      className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                    />
                  </div>
                  <div className="col-span-2">
                    <input
                      type="number"
                      required
                      min="1"
                      placeholder="$"
                      value={m.amount}
                      onChange={(e) => updateMilestone(idx, 'amount', e.target.value)}
                      className="w-full p-2 border border-slate-300 rounded-lg bg-white font-bold"
                    />
                  </div>
                  <div className="col-span-1 flex justify-center">
                    {milestones.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeMilestone(idx)}
                        className="text-slate-400 hover:text-rose-600 transition"
                        title="Remove Milestone"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Sum validation bar */}
            <div className={`p-2.5 rounded-xl text-xs flex justify-between items-center font-medium ${
              isSumMatching ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
            }`}>
              <div className="flex items-center gap-1.5">
                {isSumMatching ? <CheckCircle className="w-4 h-4 text-emerald-600" /> : <AlertTriangle className="w-4 h-4 text-rose-600" />}
                <span>
                  Milestone Total: <strong>${milestoneSum}</strong> / Contract Total: <strong>${totalAmount}</strong>
                </span>
              </div>
              <span>
                {isSumMatching ? 'Perfect match' : `Difference: $${Math.abs(milestoneSum - Number(totalAmount))}`}
              </span>
            </div>
          </div>

          {/* ACTIONS */}
          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl font-semibold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || !isSumMatching}
              className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 disabled:opacity-50 transition shadow-sm"
            >
              {submitting ? 'Creating Contract...' : 'Create Contract & Set Milestones'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}