import React, { useState } from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { proposalService } from '../../services/proposalService';
import { ShieldCheck, Plus, Trash2, Send, Calendar, DollarSign, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProposeContractModal({ freelancer, onClose, onProposed }) {
  const { profile } = useAuthStore();
  const clientTmCode = profile?.tmCode || 'TM-CLIENT';

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [totalAmount, setTotalAmount] = useState(1200);

  // Default suggested milestones
  const [milestones, setMilestones] = useState([
    {
      title: 'Milestone 1: Architecture & API Schema Setup',
      dueDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      amount: 400,
    },
    {
      title: 'Milestone 2: Business Logic & Core Endpoints',
      dueDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
      amount: 500,
    },
    {
      title: 'Milestone 3: CI/CD Pipeline & Staging Verification',
      dueDate: new Date(Date.now() + 21 * 86400000).toISOString().split('T')[0],
      amount: 300,
    },
  ]);

  const addMilestone = () => {
    setMilestones([
      ...milestones,
      {
        title: `Milestone ${milestones.length + 1}: Final Deliverable`,
        dueDate: new Date(Date.now() + 28 * 86400000).toISOString().split('T')[0],
        amount: 200,
      },
    ]);
  };

  const removeMilestone = (index) => {
    if (milestones.length <= 1) {
      toast.error('At least one milestone is required');
      return;
    }
    setMilestones(milestones.filter((_, i) => i !== index));
  };

  const updateMilestone = (index, field, value) => {
    const updated = [...milestones];
    updated[index][field] = field === 'amount' ? Number(value) : value;
    setMilestones(updated);
  };

  const milestonesTotal = milestones.reduce((sum, m) => sum + (Number(m.amount) || 0), 0);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error('Please enter a contract / project title');
      return;
    }

    if (milestonesTotal !== Number(totalAmount)) {
      toast.error(`Milestone total ($${milestonesTotal}) must equal contract budget ($${totalAmount})`);
      return;
    }

    const proposal = proposalService.createProposal({
      freelancerId: freelancer.freelancerId || freelancer.id,
      freelancerName: freelancer.name,
      clientTmCode,
      clientName: profile?.name,
      companyName: profile?.companyName,
      title: title.trim(),
      description: description.trim(),
      totalAmount: Number(totalAmount),
      milestones,
    });

    toast.success(`Proposal sent to ${freelancer.name}! They will review milestones and accept to activate.`);
    if (onProposed) onProposed(proposal);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl my-8 space-y-6">
        {/* Modal Header */}
        <div className="flex justify-between items-start border-b border-slate-100 pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-xs font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5" /> Client Contract Proposal
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Propose Contract to {freelancer?.name || 'Freelancer'}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Specify your project scope and milestones. {freelancer?.name} will review and accept to initiate the verifiable contract.
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 font-bold text-xl p-1"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 text-xs">
          {/* Client TM-Code & Freelancer Info Bar */}
          <div className="grid sm:grid-cols-2 gap-3 p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Your Client TM-Code</span>
              <span className="font-mono font-bold text-indigo-700 text-sm">{clientTmCode}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Target Freelancer</span>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="font-bold text-slate-900">{freelancer?.name}</span>
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
              </div>
            </div>
          </div>

          {/* Project Title & Budget */}
          <div className="grid sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 space-y-1">
              <label className="font-bold text-slate-700 block uppercase tracking-wider text-[10px]">
                Contract / Project Title
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Spring Boot Microservice API & Escrow Backend"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-600 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700 block uppercase tracking-wider text-[10px]">
                Total Escrow Budget ($)
              </label>
              <div className="relative">
                <DollarSign className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3" />
                <input
                  type="number"
                  required
                  min={1}
                  value={totalAmount}
                  onChange={(e) => setTotalAmount(e.target.value)}
                  className="w-full pl-7 pr-3 py-2.5 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-indigo-600 outline-none"
                />
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label className="font-bold text-slate-700 block uppercase tracking-wider text-[10px]">
              Scope & Deliverables
            </label>
            <textarea
              rows={2}
              placeholder="Outline specific objectives, tech requirements (e.g. Spring Boot, REST APIs), and deliverables..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-2.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-600 outline-none"
            />
          </div>

          {/* Milestones Builder */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Proposed Verifiable Milestones</h3>
                <span className="text-[11px] text-slate-500">
                  Total allocated: <strong className={milestonesTotal === Number(totalAmount) ? 'text-emerald-600' : 'text-amber-600'}>${milestonesTotal}</strong> of ${totalAmount}
                </span>
              </div>
              <button
                type="button"
                onClick={addMilestone}
                className="px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-xl text-xs font-bold hover:bg-indigo-100 flex items-center gap-1 transition"
              >
                <Plus className="w-3.5 h-3.5" /> Add Milestone
              </button>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {milestones.map((m, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-slate-50 rounded-2xl border border-slate-200 grid sm:grid-cols-12 gap-2 items-center"
                >
                  <div className="sm:col-span-6">
                    <input
                      type="text"
                      required
                      placeholder="Milestone deliverable title"
                      value={m.title}
                      onChange={(e) => updateMilestone(idx, 'title', e.target.value)}
                      className="w-full p-2 border border-slate-300 rounded-lg text-xs bg-white"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <input
                      type="date"
                      required
                      value={m.dueDate}
                      onChange={(e) => updateMilestone(idx, 'dueDate', e.target.value)}
                      className="w-full p-2 border border-slate-300 rounded-lg text-xs bg-white"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <div className="relative">
                      <span className="absolute left-2 top-2 text-slate-400 font-bold">$</span>
                      <input
                        type="number"
                        required
                        min={1}
                        value={m.amount}
                        onChange={(e) => updateMilestone(idx, 'amount', e.target.value)}
                        className="w-full pl-5 pr-2 py-2 border border-slate-300 rounded-lg text-xs font-bold bg-white"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-1 text-center">
                    <button
                      type="button"
                      onClick={() => removeMilestone(idx)}
                      className="text-slate-400 hover:text-red-500 p-1"
                      title="Remove milestone"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Action Footer */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <span className="text-[11px] text-slate-500">
              Contract is activated once {freelancer?.name} accepts.
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl font-bold hover:bg-slate-50 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition flex items-center gap-1.5 shadow-xs"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send Proposal to {freelancer?.name}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
