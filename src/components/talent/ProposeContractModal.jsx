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
    <div className="fixed inset-0 bg-[#1C241E]/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white border border-[#DEDCD3] rounded-2xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl my-8 space-y-6">
        {/* Modal Header */}
        <div className="flex justify-between items-start border-b border-[#DEDCD3] pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 bg-[#E7E9DF] text-[#254638] border border-[#DEDCD3] px-3 py-1 rounded-full text-xs font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5" /> Client Contract Proposal
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#292D27]">
              Propose Contract to {freelancer?.name || 'Freelancer'}
            </h2>
            <p className="text-xs text-[#535A50] mt-1">
              Specify your project scope and milestones. {freelancer?.name} will review and accept to initiate the verifiable contract.
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-[#92968D] hover:text-[#292D27] font-bold text-xl p-1 transition-colors"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 text-xs">
          {/* Client TM-Code & Freelancer Info Bar */}
          <div className="grid sm:grid-cols-2 gap-3 p-3.5 bg-[#F8F7F2] rounded-xl border border-[#DEDCD3]">
            <div>
              <span className="text-[10px] uppercase font-bold text-[#92968D] block">Your Client TM-Code</span>
              <span className="font-mono font-bold text-[#254638] text-sm">{clientTmCode}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-[#92968D] block">Target Freelancer</span>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="font-bold text-[#292D27]">{freelancer?.name}</span>
                <ShieldCheck className="w-4 h-4 text-[#254638]" />
              </div>
            </div>
          </div>

          {/* Project Title & Budget */}
          <div className="grid sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 space-y-1">
              <label className="font-bold text-[#535A50] block uppercase tracking-wider text-[10px]">
                Contract / Project Title
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Spring Boot Microservice API & Escrow Backend"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full p-2.5 bg-white border border-[#DEDCD3] rounded-md text-xs text-[#292D27] placeholder:text-[#92968D] focus:border-[#64806B] focus:ring-2 focus:ring-[#254638]/10 outline-none transition-colors"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-[#535A50] block uppercase tracking-wider text-[10px]">
                Total Escrow Budget ($)
              </label>
              <div className="relative">
                <DollarSign className="w-3.5 h-3.5 text-[#92968D] absolute left-2.5 top-3" />
                <input
                  type="number"
                  required
                  min={1}
                  value={totalAmount}
                  onChange={(e) => setTotalAmount(e.target.value)}
                  className="w-full pl-7 pr-3 py-2.5 bg-white border border-[#DEDCD3] rounded-md text-xs font-bold text-[#292D27] focus:border-[#64806B] focus:ring-2 focus:ring-[#254638]/10 outline-none transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label className="font-bold text-[#535A50] block uppercase tracking-wider text-[10px]">
              Scope & Deliverables
            </label>
            <textarea
              rows={2}
              placeholder="Outline specific objectives, tech requirements (e.g. Spring Boot, REST APIs), and deliverables..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-2.5 bg-white border border-[#DEDCD3] rounded-md text-xs text-[#292D27] placeholder:text-[#92968D] focus:border-[#64806B] focus:ring-2 focus:ring-[#254638]/10 outline-none transition-colors"
            />
          </div>

          {/* Milestones Builder */}
          <div className="space-y-3 pt-2 border-t border-[#DEDCD3]">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-bold text-[#292D27] text-sm">Proposed Verifiable Milestones</h3>
                <span className="text-[11px] text-[#535A50]">
                  Total allocated: <strong className={milestonesTotal === Number(totalAmount) ? 'text-[#254638]' : 'text-amber-700'}>${milestonesTotal}</strong> of ${totalAmount}
                </span>
              </div>
              <button
                type="button"
                onClick={addMilestone}
                className="px-3 py-1.5 bg-[#E7E9DF] text-[#254638] border border-[#DEDCD3] rounded-md text-xs font-bold hover:bg-[#DCE0D2] flex items-center gap-1 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" /> Add Milestone
              </button>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {milestones.map((m, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-[#F8F7F2] rounded-xl border border-[#DEDCD3] grid sm:grid-cols-12 gap-2 items-center"
                >
                  <div className="sm:col-span-6">
                    <input
                      type="text"
                      required
                      placeholder="Milestone deliverable title"
                      value={m.title}
                      onChange={(e) => updateMilestone(idx, 'title', e.target.value)}
                      className="w-full p-2 border border-[#DEDCD3] rounded-md text-xs text-[#292D27] bg-white focus:border-[#64806B] outline-none"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <input
                      type="date"
                      required
                      value={m.dueDate}
                      onChange={(e) => updateMilestone(idx, 'dueDate', e.target.value)}
                      className="w-full p-2 border border-[#DEDCD3] rounded-md text-xs text-[#292D27] bg-white focus:border-[#64806B] outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <div className="relative">
                      <span className="absolute left-2 top-2 text-[#92968D] font-bold">$</span>
                      <input
                        type="number"
                        required
                        min={1}
                        value={m.amount}
                        onChange={(e) => updateMilestone(idx, 'amount', e.target.value)}
                        className="w-full pl-5 pr-2 py-2 border border-[#DEDCD3] rounded-md text-xs font-bold text-[#292D27] bg-white focus:border-[#64806B] outline-none"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-1 text-center">
                    <button
                      type="button"
                      onClick={() => removeMilestone(idx)}
                      className="text-[#92968D] hover:text-red-600 p-1 transition-colors"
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
          <div className="flex items-center justify-between pt-4 border-t border-[#DEDCD3]">
            <span className="text-[11px] text-[#535A50]">
              Contract is activated once {freelancer?.name} accepts.
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-[#DEDCD3] text-[#254638] bg-white rounded-md font-bold hover:bg-[#E7E9DF] transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-[#254638] text-white rounded-md font-bold hover:bg-[#1C382C] transition-colors flex items-center gap-1.5 shadow-xs"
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
