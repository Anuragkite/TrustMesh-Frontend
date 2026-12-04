import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { contractService } from '../services/contractService';
import { talentService } from '../services/talentService';
import { profileService } from '../services/profileService';
import { proposalService } from '../services/proposalService';
import ContractCard from '../components/dashboard/ContractCard';
import ProfileBanner from '../components/dashboard/ProfileBanner';
import CreateContractModal from '../components/dashboard/CreateContractModal';
import ProposeContractModal from '../components/talent/ProposeContractModal';
import {
  Clock,
  AlertCircle,
  Plus,
  Users,
  Search,
  CheckCircle2,
  Building,
  ShieldAlert,
  ArrowRight,
  Copy,
  Check,
  TrendingUp,
  Sparkles,
  Send,
  Calendar,
  DollarSign,
  FileText,
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function DashboardPage() {
  const { role, profile, fetchProfile } = useAuthStore();
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [prefilledProposal, setPrefilledProposal] = useState(null);
  const [availableFreelancers, setAvailableFreelancers] = useState([]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [cRes, fRes] = await Promise.all([
        contractService.getAll({ page: 0, size: 50 }).catch(() => ({ data: [] })),
        talentService.getFreelancers().catch(() => ({ data: [] })),
      ]);
      setContracts(cRes.data?.content || cRes.data || []);
      setAvailableFreelancers(fRes.data?.content || fRes.data || []);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
    fetchDashboardData();
  }, []);

  const handleOpenModifyModal = (proposal) => {
    setPrefilledProposal(proposal);
    setShowCreateModal(true);
  };

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Top Profile & Identity Banner */}
      <ProfileBanner
        profile={profile}
        role={role}
        onOpenCreateModal={() => {
          setPrefilledProposal(null);
          setShowCreateModal(true);
        }}
      />

      {loading ? (
        <div className="bg-white rounded-2xl p-12 text-center text-slate-500 border border-slate-200">
          <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm font-medium">Synchronizing contracts and verifiable ledger...</p>
        </div>
      ) : role === 'CLIENT' ? (
        <ClientDashboard
          contracts={contracts}
          freelancers={availableFreelancers}
          clientTmCode={profile?.tmCode}
          onRefresh={fetchDashboardData}
        />
      ) : (
        <FreelancerDashboard
          contracts={contracts}
          onOpenCreateModal={() => {
            setPrefilledProposal(null);
            setShowCreateModal(true);
          }}
          onOpenModifyModal={handleOpenModifyModal}
          onRefresh={fetchDashboardData}
        />
      )}

      {/* Contract & Milestone Creation Modal for Freelancer */}
      {showCreateModal && (
        <CreateContractModal
          onClose={() => {
            setShowCreateModal(false);
            setPrefilledProposal(null);
          }}
          onCreated={() => {
            setShowCreateModal(false);
            setPrefilledProposal(null);
            fetchDashboardData();
          }}
          prefilledProposal={prefilledProposal}
        />
      )}
    </div>
  );
}

// =========================================================================
// CLIENT VIEW: Multi-Freelancer Management & Action Center
// =========================================================================
function ClientDashboard({ contracts, freelancers, clientTmCode, onRefresh }) {
  const [copiedCode, setCopiedCode] = useState(false);
  const [selectedFreelancerForProposal, setSelectedFreelancerForProposal] = useState(null);
  const [proposals, setProposals] = useState([]);

  useEffect(() => {
    setProposals(proposalService.getForClient(clientTmCode));
  }, [clientTmCode]);

  const activeContracts = contracts.filter(
    (c) => c.status === 'ACTIVE' || c.status === 'PENDING' || c.status === 'CREATED'
  );

  const copyTmCode = () => {
    if (clientTmCode) {
      navigator.clipboard.writeText(clientTmCode);
      setCopiedCode(true);
      toast.success(`Copied TM-Code: ${clientTmCode}`);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const pendingProposals = proposals.filter((p) => p.status === 'PENDING_FREELANCER_ACCEPTANCE');

  return (
    <div className="space-y-8">
      {/* STATS OVERVIEW CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium block">Active Projects</span>
          <span className="text-2xl font-extrabold text-slate-900 mt-1 block">{activeContracts.length}</span>
          <span className="text-[11px] text-indigo-600 font-medium">Ongoing verified work</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium block">Total Value</span>
          <span className="text-2xl font-extrabold text-slate-900 mt-1 block">
            ${activeContracts.reduce((acc, c) => acc + (Number(c.totalAmount) || 0), 0)}
          </span>
          <span className="text-[11px] text-emerald-600 font-medium">Committed Escrow</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium block">Hired Talent</span>
          <span className="text-2xl font-extrabold text-slate-900 mt-1 block">
            {new Set(activeContracts.map((c) => c.freelancerName || c.contractId)).size}
          </span>
          <span className="text-[11px] text-slate-500 font-medium">Distinct Freelancers</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium block">Client TM-Code</span>
          <span className="text-base font-mono font-bold text-indigo-600 mt-2 block truncate">
            {clientTmCode || 'Not Assigned'}
          </span>
          {clientTmCode && (
            <button
              onClick={copyTmCode}
              className="text-[11px] text-slate-600 hover:text-indigo-600 flex items-center gap-1 mt-0.5"
            >
              <Copy className="w-3 h-3" /> Copy Code
            </button>
          )}
        </div>
      </div>

      {/* CLIENT OUTBOX: PENDING PROPOSALS SENT TO FREELANCERS */}
      {pendingProposals.length > 0 && (
        <div className="bg-indigo-50/70 border border-indigo-100 rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-indigo-950 flex items-center gap-1.5">
              <Send className="w-4 h-4 text-indigo-600" /> Contract Proposals Sent to Freelancers ({pendingProposals.length})
            </h3>
            <span className="text-[11px] bg-indigo-100 text-indigo-800 px-2.5 py-0.5 rounded-full font-bold">
              Awaiting Freelancer Acceptance
            </span>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {pendingProposals.map((p) => (
              <div key={p.id} className="bg-white p-4 rounded-2xl border border-indigo-200/80 shadow-xs space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider block">
                      Target Freelancer: {p.freelancerName || 'Developer'}
                    </span>
                    <h4 className="font-bold text-slate-900 text-sm mt-0.5">{p.title}</h4>
                  </div>
                  <span className="text-xs font-bold text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg">
                    ${p.totalAmount}
                  </span>
                </div>
                <p className="text-xs text-slate-500 line-clamp-1">{p.description}</p>
                <div className="pt-2 border-t border-slate-100 flex justify-between items-center text-[11px] text-slate-400">
                  <span>{p.milestones?.length || 0} Proposed Milestones</span>
                  <span className="text-amber-600 font-semibold">Pending Review</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-6">
        {/* CONTRACTS / HIRED TALENT LIST */}
        <div className="md:col-span-2 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold flex items-center gap-2 text-slate-900">
              <Clock className="w-5 h-5 text-indigo-600" /> Active Projects & Freelancers
            </h2>
            <Link
              to="/talent"
              className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
            >
              Browse Talent Hub <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {activeContracts.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4 shadow-xs">
              <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto">
                <Users className="w-6 h-6" />
              </div>
              <div className="max-w-md mx-auto space-y-1">
                <h3 className="font-bold text-slate-900">No active projects yet</h3>
                <p className="text-xs text-slate-500">
                  Connect with a freelancer below to propose a project and set up verifiable escrow milestones.
                </p>
              </div>

              {clientTmCode && (
                <div className="inline-flex items-center gap-2 bg-slate-900 text-white text-xs px-4 py-2.5 rounded-xl font-mono">
                  <span>Your Code: {clientTmCode}</span>
                  <button onClick={copyTmCode} className="p-1 hover:text-indigo-300">
                    {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3.5">
              {activeContracts.map((contract) => (
                <ContractCard
                  key={contract.contractId || contract.id}
                  contract={contract}
                  role="CLIENT"
                />
              ))}
            </div>
          )}
        </div>

        {/* ACTION CENTER */}
        <div className="space-y-6">
          <h2 className="text-lg font-bold flex items-center gap-2 text-slate-900">
            <AlertCircle className="w-5 h-5 text-amber-500" /> Client Action Center
          </h2>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Workflow Guide
            </h3>
            <div className="space-y-2.5 text-xs text-slate-600">
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center shrink-0 text-[10px]">
                  1
                </span>
                <span>Click <strong>Propose Contract</strong> on a freelancer to submit scope and milestones.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center shrink-0 text-[10px]">
                  2
                </span>
                <span>The freelancer reviews, accepts, and activates the contract on the verified ledger.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center shrink-0 text-[10px]">
                  3
                </span>
                <span>Review and <strong>Approve Milestones</strong> as deliverables are completed.</span>
              </div>
            </div>
          </div>

          {/* Quick Client TM-Code Sharing Box */}
          {clientTmCode && (
            <div className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white rounded-2xl p-5 space-y-3 shadow-sm">
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">
                  Client Identifier
                </span>
                <h4 className="font-bold text-sm">Your TrustMesh Code</h4>
                <p className="text-xs text-slate-300">
                  This code anchors your identity across all agreements and milestone escrows.
                </p>
              </div>

              <div className="flex items-center justify-between bg-slate-950/70 p-3 rounded-xl border border-indigo-500/30">
                <span className="font-mono font-extrabold text-sm text-indigo-300 tracking-wider">
                  {clientTmCode}
                </span>
                <button
                  onClick={copyTmCode}
                  className="p-1.5 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-white transition text-xs font-semibold flex items-center gap-1"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCode ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* DISCOVER & HIRE FREELANCERS ROW */}
      <div className="pt-4 border-t border-slate-200 space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-600" /> Vetted Freelancer Network
            </h2>
            <p className="text-xs text-slate-500">
              Developers with verified on-chain credentials ready for hire (e.g. Dilshad, Priya Nair)
            </p>
          </div>
          <Link
            to="/talent"
            className="text-xs font-bold text-indigo-600 hover:text-indigo-800"
          >
            View All ({freelancers.length}) &rarr;
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {freelancers.slice(0, 3).map((f) => {
            const skillsList = Array.isArray(f.skills)
              ? f.skills
              : (f.skills || '').split(',').map((s) => s.trim()).filter(Boolean);

            return (
              <div
                key={f.freelancerId || f.id}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between hover:border-indigo-300 hover:shadow-sm transition"
              >
                <div className="space-y-2.5">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-slate-900">{f.name}</h3>
                      <p className="text-xs text-indigo-600 font-medium">{f.title || 'Full Stack Engineer'}</p>
                    </div>
                    <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-100">
                      {f.jobSuccessScore || 99}% Success
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {skillsList.slice(0, 3).map((s, idx) => (
                      <span key={idx} className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-400">
                    {f.verifiedContracts ? `${f.verifiedContracts} contracts` : '100% On-Time'}
                  </span>
                  <button
                    onClick={() => setSelectedFreelancerForProposal(f)}
                    className="text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 rounded-xl transition shadow-xs flex items-center gap-1"
                  >
                    <Send className="w-3 h-3" /> Propose Contract
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Propose Contract Modal for Client */}
      {selectedFreelancerForProposal && (
        <ProposeContractModal
          freelancer={selectedFreelancerForProposal}
          onClose={() => setSelectedFreelancerForProposal(null)}
          onProposed={() => {
            setSelectedFreelancerForProposal(null);
            setProposals(proposalService.getForClient(clientTmCode));
          }}
        />
      )}
    </div>
  );
}

// =========================================================================
// FREELANCER VIEW: Multi-Client Portfolio & Milestone Controls
// =========================================================================
function FreelancerDashboard({ contracts, onOpenCreateModal, onOpenModifyModal, onRefresh }) {
  const [clientFilter, setClientFilter] = useState('ALL');
  const [lookupTmInput, setLookupTmInput] = useState('');
  const [lookupResult, setLookupResult] = useState(null);
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [pendingProposals, setPendingProposals] = useState([]);

  useEffect(() => {
    // Load incoming proposals for this freelancer
    const all = proposalService.getAll();
    setPendingProposals(all.filter((p) => p.status === 'PENDING_FREELANCER_ACCEPTANCE'));
  }, []);

  const handleAcceptProposal = async (proposal) => {
    try {
      toast.loading('Accepting proposal and activating contract on backend...');
      const res = await contractService.create({
        clientTmCode: proposal.clientTmCode,
        title: proposal.title,
        description: proposal.description,
        totalAmount: proposal.totalAmount,
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
        milestones: proposal.milestones.map((m) => ({
          title: m.title,
          dueDate: m.dueDate,
          amount: Number(m.amount),
        })),
      });

      proposalService.updateStatus(proposal.id, 'ACCEPTED', res.data?.contractId);
      setPendingProposals((prev) => prev.filter((p) => p.id !== proposal.id));
      toast.dismiss();
      toast.success('Contract launched successfully! Milestones are now live.');
      onRefresh();
    } catch (err) {
      toast.dismiss();
      toast.error(err.response?.data?.detail || err.response?.data?.message || 'Failed to activate contract');
    }
  };

  const handleDeclineProposal = (id) => {
    proposalService.updateStatus(id, 'DECLINED');
    setPendingProposals((prev) => prev.filter((p) => p.id !== id));
    toast.success('Proposal declined');
  };

  // Extract distinct clients across all contracts for Multi-Client support!
  const clientSet = new Map();
  contracts.forEach((c) => {
    const key = c.clientTmCode || c.clientName || 'Default Client';
    if (!clientSet.has(key)) {
      clientSet.set(key, {
        tmCode: c.clientTmCode,
        name: c.clientName || 'Client Partner',
        count: 1,
      });
    } else {
      clientSet.get(key).count += 1;
    }
  });

  const distinctClients = Array.from(clientSet.values());

  const filteredContracts = contracts.filter((c) => {
    if (clientFilter === 'ALL') return true;
    return c.clientTmCode === clientFilter || c.clientName === clientFilter;
  });

  const handleLookup = async (e) => {
    e.preventDefault();
    const code = lookupTmInput.trim().toUpperCase();
    if (!code) return;
    setIsLookingUp(true);
    try {
      const res = await profileService.lookupClientByTmCode(code);
      setLookupResult(res.data);
      toast.success('Client reputation record verified!');
    } catch (err) {
      setLookupResult(null);
      toast.error('Client not found with this TM-Code');
    } finally {
      setIsLookingUp(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* FREELANCER STATS BAR */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium block">Multi-Client Portfolio</span>
          <span className="text-2xl font-extrabold text-slate-900 mt-1 block">
            {distinctClients.length} {distinctClients.length === 1 ? 'Client' : 'Clients'}
          </span>
          <span className="text-[11px] text-indigo-600 font-medium">Distinct organizations</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium block">Active Contracts</span>
          <span className="text-2xl font-extrabold text-slate-900 mt-1 block">
            {contracts.filter((c) => c.status === 'ACTIVE').length}
          </span>
          <span className="text-[11px] text-emerald-600 font-medium">In deliverable progress</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium block">Total Value</span>
          <span className="text-2xl font-extrabold text-slate-900 mt-1 block">
            ${contracts.reduce((acc, c) => acc + (Number(c.totalAmount) || 0), 0)}
          </span>
          <span className="text-[11px] text-slate-500 font-medium">Verifiable contract value</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium block">Success Score</span>
          <span className="text-2xl font-extrabold text-emerald-600 mt-1 block">100%</span>
          <span className="text-[11px] text-emerald-700 font-medium">Zero disputes</span>
        </div>
      </div>

      {/* INCOMING CLIENT CONTRACT PROPOSALS */}
      {pendingProposals.length > 0 && (
        <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              <h3 className="font-bold text-base">Incoming Client Contract Proposals ({pendingProposals.length})</h3>
            </div>
            <span className="text-[11px] bg-indigo-500/30 text-indigo-300 px-3 py-1 rounded-full font-bold">
              Action Required
            </span>
          </div>

          <div className="space-y-3">
            {pendingProposals.map((prop) => (
              <div
                key={prop.id}
                className="bg-slate-950/80 border border-indigo-500/30 p-5 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-indigo-400">{prop.clientTmCode}</span>
                    <span className="text-xs text-slate-400">• {prop.clientName || 'Client'}</span>
                  </div>
                  <h4 className="font-bold text-base text-white">{prop.title}</h4>
                  <p className="text-xs text-slate-300 max-w-xl">{prop.description}</p>
                  <div className="text-xs text-indigo-300 pt-1 flex items-center gap-3">
                    <span>Budget: <strong>${prop.totalAmount}</strong></span>
                    <span>•</span>
                    <span>{prop.milestones?.length || 0} Verifiable Milestones</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                  <button
                    onClick={() => handleAcceptProposal(prop)}
                    className="flex-1 md:flex-initial px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <Check className="w-3.5 h-3.5" /> Accept & Launch Contract
                  </button>
                  <button
                    onClick={() => onOpenModifyModal(prop)}
                    className="flex-1 md:flex-initial px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition"
                  >
                    Modify Milestones
                  </button>
                  <button
                    onClick={() => handleDeclineProposal(prop.id)}
                    className="p-2 text-slate-400 hover:text-red-400 transition"
                    title="Decline"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-6">
        {/* CONTRACTS PORTFOLIO */}
        <div className="md:col-span-2 space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Clock className="w-5 h-5 text-indigo-600" /> Client Contracts & Milestones
              </h2>
              <p className="text-xs text-slate-500">
                Track deliverables across your multiple client relationships
              </p>
            </div>

            <button
              onClick={onOpenCreateModal}
              className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition shadow-xs"
            >
              <Plus className="w-4 h-4" /> New Contract
            </button>
          </div>

          {/* MULTI-CLIENT FILTER CHIPS */}
          {distinctClients.length > 1 && (
            <div className="flex flex-wrap items-center gap-2 pt-1 pb-1">
              <button
                onClick={() => setClientFilter('ALL')}
                className={`text-xs px-3 py-1 rounded-lg font-semibold transition ${
                  clientFilter === 'ALL'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                All Clients ({contracts.length})
              </button>
              {distinctClients.map((client, idx) => (
                <button
                  key={idx}
                  onClick={() => setClientFilter(client.tmCode || client.name)}
                  className={`text-xs px-3 py-1 rounded-lg font-semibold transition flex items-center gap-1.5 ${
                    clientFilter === (client.tmCode || client.name)
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <Building className="w-3 h-3 text-indigo-500" />
                  <span>{client.name}</span>
                  <span className="text-[10px] opacity-75">({client.count})</span>
                </button>
              ))}
            </div>
          )}

          {filteredContracts.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3 shadow-xs">
              <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900">No active contracts found</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Obtain your client's TrustMesh code (e.g. TM-64045595) to initiate a contract, or accept incoming proposals above.
              </p>
              <button
                onClick={onOpenCreateModal}
                className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition"
              >
                <Plus className="w-4 h-4" /> Initiate Contract & Set Milestones
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              {filteredContracts.map((contract) => (
                <ContractCard
                  key={contract.contractId || contract.id}
                  contract={contract}
                  role="FREELANCER"
                />
              ))}
            </div>
          )}
        </div>

        {/* SIDEBAR: CLIENT REPUTATION INSPECTOR */}
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
            <div>
              <h3 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
                <Search className="w-4 h-4 text-indigo-600" /> Client Reputation Inspector
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Inspect payment reliability and dispute history before accepting contracts.
              </p>
            </div>

            <form onSubmit={handleLookup} className="space-y-2">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Enter TM-Code (e.g. TM-64045595)"
                  value={lookupTmInput}
                  onChange={(e) => setLookupTmInput(e.target.value.toUpperCase())}
                  className="w-full p-2.5 border border-slate-300 rounded-xl text-xs font-mono tracking-wider focus:outline-none focus:border-indigo-600"
                />
              </div>
              <button
                type="submit"
                disabled={isLookingUp || !lookupTmInput.trim()}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2 rounded-xl transition disabled:opacity-50"
              >
                {isLookingUp ? 'Inspecting...' : 'Verify Client Track Record'}
              </button>
            </form>

            {lookupResult && (
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-slate-900">{lookupResult.clientName}</h4>
                    {lookupResult.companyName && (
                      <p className="text-[11px] text-slate-500">{lookupResult.companyName}</p>
                    )}
                  </div>
                  <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                    lookupResult.riskLevel === 'LOW_RISK' ? 'bg-emerald-100 text-emerald-800' :
                    lookupResult.riskLevel === 'HIGH_RISK' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {lookupResult.riskLevel}
                  </span>
                </div>

                <div className="pt-2 border-t border-slate-200 grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-slate-400 block">On-Time Payment:</span>
                    <strong className="text-slate-800">
                      {lookupResult.onTimePaymentRate != null ? `${lookupResult.onTimePaymentRate}%` : '100%'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Verified Completed:</span>
                    <strong className="text-slate-800">{lookupResult.verifiedContracts ?? 0} contracts</strong>
                  </div>
                </div>

                <button
                  onClick={() => {
                    onOpenCreateModal();
                  }}
                  className="w-full mt-2 text-xs font-bold text-indigo-600 hover:text-indigo-800 text-center block pt-1"
                >
                  Create contract with this client &rarr;
                </button>
              </div>
            )}
          </div>

          {/* Quick Guidance Card */}
          <div className="bg-indigo-50/70 border border-indigo-100 rounded-2xl p-5 space-y-2 text-xs">
            <h4 className="font-bold text-indigo-950 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-indigo-600" /> Milestone Best Practices
            </h4>
            <p className="text-indigo-900 leading-relaxed">
              Break contracts into discrete deliverables with clear acceptance criteria. Upon client approval, you can instantly generate official invoices and upload payment receipts.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}