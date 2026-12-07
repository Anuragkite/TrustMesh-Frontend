import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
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
  const [searchQuery, setSearchQuery] = useState('');
  const location = useLocation();
  useEffect(() => {
    if (loading) return;
    const id = location.hash.slice(1) || 'tm-overview';
    const target = document.getElementById(id);
    if (target) { target.scrollIntoView({ block: 'start' }); if (id === 'tm-search-field') target.focus({ preventScroll: true }); }
  }, [location.hash, loading]);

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
    <div className="tm-dashboard" id="tm-overview">
      <style>{dashboardStyles}</style>
      <header className="tm-topbar">
        <div className="tm-topbar-label"><span className="tm-brand-mark" aria-hidden="true">T</span><div><strong>My Tasks &amp; Projects</strong><small>{role === 'CLIENT' ? 'Client workspace' : 'Freelancer workspace'}</small></div></div>
        <div className="tm-search">
          <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
          <input
            type="search" id="tm-search-field"
            aria-label="Search projects, proposals or freelancers"
            placeholder="Search projects or milestones..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && <button type="button" onClick={() => setSearchQuery('')} aria-label="Clear search">×</button>}
        </div>
        <div className="tm-avatar-wrap">
          <DashboardAvatar person={profile} name={profile?.name || getProfileName(profile)} role={role} />
        </div>
      </header>
      <div className={`tm-body ${role !== 'CLIENT' ? 'tm-freelancer-body' : ''}`}>
        <div className="tm-greeting">
          <div>
            <p className="tm-date">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
            <h1>{getGreeting()}, {getProfileName(profile)}</h1>
            <p className="tm-intro">Manage your agreements, milestones and professional relationships.</p>
          </div>
          <Link className="tm-greeting-action" to={role === 'CLIENT' ? '/talent' : '/explore'}>{role === 'CLIENT' ? 'Find talent' : 'Client lookup'} <ArrowRight size={16} /></Link>
        </div>
        <nav className="tm-jump-links" aria-label="Workspace sections">
          <Link to="/dashboard#tm-projects">Projects</Link>
          <Link to="/dashboard#tm-milestones">Milestones</Link>
          <Link to="/dashboard#tm-workspace-details">Project records</Link>
          <Link to="/dashboard#tm-profile">Profile & identity</Link>
        </nav>
        <div className="tm-data-content">
          {loading ? (
            <div className="tm-empty-card text-[#626B60]">
              <div className="w-8 h-8 border-2 border-[#B49A67] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-sm font-medium">Synchronizing contracts and verifiable ledger...</p>
            </div>
          ) : role === 'CLIENT' ? (
            <ClientDashboard
              contracts={contracts}
              freelancers={availableFreelancers}
              clientTmCode={profile?.tmCode}
              searchQuery={searchQuery}
              onRefresh={fetchDashboardData}
            />
          ) : (
            <FreelancerDashboard
              contracts={contracts}
              searchQuery={searchQuery}
              profile={profile}
              onOpenCreateModal={() => {
                setPrefilledProposal(null);
                setShowCreateModal(true);
              }}
              onOpenModifyModal={handleOpenModifyModal}
              onRefresh={fetchDashboardData}
            />
          )}

        </div>
        {!loading && <div className="tm-supporting" id="tm-workspace-details">
          <div className="tm-editorial-heading"><span>WORKSPACE / RECORDS</span><h2>Relationships & project records</h2></div>
          <WorkspaceOverview contracts={contracts} profile={profile} role={role} searchQuery={searchQuery} />
        </div>}
        <section className="tm-profile-section" id="tm-profile" aria-label="Profile and identity">
          <ProfileBanner
            profile={profile}
            role={role}
            onOpenCreateModal={() => {
              setPrefilledProposal(null);
              setShowCreateModal(true);
            }}
          />
        </section>
      </div>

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
function ClientDashboard({ contracts, freelancers, clientTmCode, onRefresh, searchQuery }) {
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

  const visibleContracts = activeContracts.filter((c) => matchesSearch(c, searchQuery));
  const visibleProposals = pendingProposals.filter((p) => matchesSearch(p, searchQuery));
  const visibleFreelancers = freelancers.filter((f) => matchesSearch(f, searchQuery));

  return (
    <div className="tm-stack">
      {/* STATS OVERVIEW CARDS */}
      <div className="tm-stats">
        <div className="tm-stat">
          <span className="text-xs text-[#626B60] font-medium block">Active Projects</span>
          <span className="tm-stat-value">{activeContracts.length}</span>
          <span className="text-[11px] text-[#254638] font-medium">Ongoing verified work</span>
        </div>
        <div className="tm-stat">
          <span className="text-xs text-[#626B60] font-medium block">Total Value</span>
          <span className="tm-stat-value">
            ${activeContracts.reduce((acc, c) => acc + (Number(c.totalAmount) || 0), 0)}
          </span>
          <span className="text-[11px] text-[#376451] font-medium">Committed Escrow</span>
        </div>
        <div className="tm-stat">
          <span className="text-xs text-[#626B60] font-medium block">Hired Talent</span>
          <span className="tm-stat-value">
            {new Set(activeContracts.map((c) => c.freelancerName || c.contractId)).size}
          </span>
          <span className="text-[11px] text-[#626B60] font-medium">Distinct Freelancers</span>
        </div>
        <div className="tm-stat">
          <span className="text-xs text-[#626B60] font-medium block">Client TM-Code</span>
          <span className="text-base font-mono font-semibold text-[#254638] mt-2 block break-all">
            {clientTmCode || 'Not Assigned'}
          </span>
          {clientTmCode && (
            <button
              onClick={copyTmCode}
              className="text-[11px] text-[#535A50] hover:text-[#254638] flex items-center gap-1 mt-0.5"
            >
              <Copy className="w-3 h-3" /> Copy Code
            </button>
          )}
        </div>
      </div>

      {/* CLIENT OUTBOX: PENDING PROPOSALS SENT TO FREELANCERS */}
      <section id="tm-incoming-requests">
        {pendingProposals.length > 0 ? (
          <div className="tm-panel tm-inbox space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm text-[#292D27] flex items-center gap-1.5">
                <Send className="w-4 h-4 text-[#254638]" /> Contract Proposals Sent to Freelancers ({pendingProposals.length})
              </h3>
              <span className="text-[11px] bg-amber-50 text-amber-800 px-2.5 py-0.5 rounded-full font-semibold">
                Awaiting Freelancer Acceptance
              </span>
            </div>

            {visibleProposals.length === 0 && <p className="tm-empty">No proposals match your search.</p>}
            <div className="grid sm:grid-cols-2 gap-3">
              {visibleProposals.map((p) => (
                <div key={p.id} className="tm-list-row space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2">
                        <DashboardAvatar person={p.freelancer} imageUrl={p.freelancerAvatarUrl || p.freelancerProfileImageUrl || p.freelancerPhotoUrl} name={p.freelancerName || "Developer"} role="FREELANCER" size="sm" />
                        <span className="text-[10px] font-semibold text-[#254638] uppercase tracking-wider block">
                          Target Freelancer: {p.freelancerName || 'Developer'}
                        </span>
                      </div>
                      <h4 className="font-semibold text-[#292D27] text-sm mt-0.5">{p.title}</h4>
                    </div>
                    <span className="text-xs font-semibold text-[#292D27] bg-[#E7E9DF] px-2.5 py-1 rounded-lg">
                      ${p.totalAmount}
                    </span>
                  </div>
                  <p className="text-xs text-[#626B60] break-words">{p.description}</p>
                  <div className="pt-2 border-t border-[#DEDCD3] flex justify-between items-center text-[11px] text-[#626B60]">
                    <span>{p.milestones?.length || 0} Proposed Milestones</span>
                    <span className="text-amber-600 font-semibold">Pending Review</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : <p className="tm-empty">No pending outgoing contract requests.</p>}
      </section>

      <div className="tm-columns">
        {/* CONTRACTS / HIRED TALENT LIST */}
        <div className="tm-main-column space-y-4" id="tm-projects">
          <div className="flex justify-between items-center">
            <h2 className="tm-section-heading flex items-center gap-2 text-[#292D27]">
              <Clock className="w-5 h-5 text-[#254638]" /> Active Projects & Freelancers
            </h2>
            <Link
              to="/talent"
              className="text-xs font-semibold text-[#254638] hover:text-[#376451] flex items-center gap-1"
            >
              Browse Talent Hub <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {activeContracts.length > 0 && visibleContracts.length === 0 ? (
            <p className="tm-empty">No active projects match your search.</p>
          ) : activeContracts.length === 0 ? (
            <div className="tm-empty-card space-y-4">
              <div className="w-12 h-12 bg-[#E7E9DF] text-[#254638] rounded-lg flex items-center justify-center mx-auto">
                <Users className="w-6 h-6" />
              </div>
              <div className="max-w-md mx-auto space-y-1">
                <h3 className="font-semibold text-[#292D27]">No active projects yet</h3>
                <p className="text-xs text-[#626B60]">
                  Connect with a freelancer below to propose a project and set up verifiable escrow milestones.
                </p>
              </div>

              {clientTmCode && (
                <div className="inline-flex items-center gap-2 tm-code-box text-xs px-4 py-2.5 rounded-md font-mono">
                  <span>Your Code: {clientTmCode}</span>
                  <button onClick={copyTmCode} className="p-1 hover:text-[#376451]">
                    {copiedCode ? <Check className="w-3.5 h-3.5 text-[#376451]" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="tm-contract-list space-y-3.5">
              {visibleContracts.map((contract) => (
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
        <div className="tm-side-column">
          <h2 className="tm-section-heading flex items-center gap-2 text-[#292D27]">
            <AlertCircle className="w-5 h-5 text-amber-500" /> Client Action Center
          </h2>

          <div className="tm-panel space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#626B60]">
              Workflow Guide
            </h3>
            <div className="space-y-2.5 text-xs text-[#535A50]">
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-[#E7E9DF] text-[#376451] font-semibold flex items-center justify-center shrink-0 text-[10px]">
                  1
                </span>
                <span>Click <strong>Propose Contract</strong> on a freelancer to submit scope and milestones.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-[#E7E9DF] text-[#376451] font-semibold flex items-center justify-center shrink-0 text-[10px]">
                  2
                </span>
                <span>The freelancer reviews, accepts, and activates the contract on the verified ledger.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-[#E7E9DF] text-[#376451] font-semibold flex items-center justify-center shrink-0 text-[10px]">
                  3
                </span>
                <span>Review and <strong>Approve Milestones</strong> as deliverables are completed.</span>
              </div>
            </div>
          </div>

          {/* Quick Client TM-Code Sharing Box */}
          {clientTmCode && (
            <div className="tm-panel tm-identity space-y-3">
              <div className="space-y-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#376451]">
                  Client Identifier
                </span>
                <h4 className="font-semibold text-sm">Your TrustMesh Code</h4>
                <p className="text-xs text-[#535A50]">
                  This code anchors your identity across all agreements and milestone escrows.
                </p>
              </div>

              <div className="flex items-center justify-between tm-code-box">
                <span className="font-mono font-semibold text-sm text-[#376451] tracking-wider">
                  {clientTmCode}
                </span>
                <button
                  onClick={copyTmCode}
                  className="p-1.5 tm-primary transition text-xs font-semibold flex items-center gap-1"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5 text-white" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCode ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* DISCOVER & HIRE FREELANCERS ROW */}
      <div className="pt-4 border-t border-[#DEDCD3] space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="tm-section-heading text-[#292D27] flex items-center gap-2">
              <Users className="w-5 h-5 text-[#254638]" /> Vetted Freelancer Network
            </h2>
            <p className="text-xs text-[#626B60]">
              Discover freelancers and review their available on-chain credentials before hiring.
            </p>
          </div>
          <Link
            to="/talent"
            className="text-xs font-semibold text-[#254638] hover:text-[#376451]"
          >
            View All ({freelancers.length}) &rarr;
          </Link>
        </div>

        {visibleFreelancers.length === 0 && searchQuery && <p className="tm-empty">No freelancers match your search.</p>}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleFreelancers.slice(0, 3).map((f) => {
            const skillsList = Array.isArray(f.skills)
              ? f.skills
              : (f.skills || '').split(',').map((s) => s.trim()).filter(Boolean);

            return (
              <div
                key={f.freelancerId || f.id}
                className="tm-person-card flex flex-col justify-between transition"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap justify-between items-start gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <DashboardAvatar person={f} name={f.name} role="FREELANCER" />
                      <div className="min-w-0">
                        <h3 className="font-semibold text-[#292D27]">{f.name}</h3>
                        <p className="text-xs text-[#254638] font-medium">{f.title || 'Professional title unavailable'}</p>
                      </div>
                    </div>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${f.jobSuccessScore == null ? "bg-[#FAF9F5] text-[#535A50] border-[#DEDCD3]" : "bg-[#E7E9DF] text-[#376451] border-[#C8C5B9]"}`}>
                      {f.jobSuccessScore == null ? 'Success score unavailable' : formatRate(f.jobSuccessScore) + ' Success'}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {skillsList.slice(0, 3).map((s, idx) => (
                      <span key={idx} className="text-[10px] bg-[#E7E9DF] text-[#535A50] px-2 py-0.5 rounded font-medium">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[#DEDCD3] flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-[#626B60]">
                    {f.verifiedContracts != null ? `${f.verifiedContracts} contracts` : 'Verified contract count unavailable'}
                  </span>
                  <button
                    onClick={() => setSelectedFreelancerForProposal(f)}
                    className="text-xs font-semibold tm-primary px-3.5 py-1.5 rounded-md transition shadow-xs flex items-center gap-1"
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
function FreelancerDashboard({ contracts, onOpenCreateModal, onOpenModifyModal, onRefresh, searchQuery, profile }) {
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

  const visibleContracts = filteredContracts.filter((c) => matchesSearch(c, searchQuery));
  const visibleProposals = pendingProposals.filter((p) => matchesSearch(p, searchQuery));

  return (
    <div className="tm-stack">
      <div className="tm-workbar">
        <span>Freelancer overview</span>
        <button type="button" className="tm-primary" onClick={() => document.getElementById('tm-incoming-requests')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
          <Send className="w-3.5 h-3.5" /> View Contract Requests ({pendingProposals.length})
        </button>
      </div>
      {/* FREELANCER STATS BAR */}
      <div className="tm-stats">
        <div className="tm-stat">
          <span className="text-xs text-[#626B60] font-medium block">Multi-Client Portfolio</span>
          <span className="tm-stat-value">
            {distinctClients.length} {distinctClients.length === 1 ? 'Client' : 'Clients'}
          </span>
          <span className="text-[11px] text-[#254638] font-medium">Distinct organizations</span>
        </div>
        <div className="tm-stat">
          <span className="text-xs text-[#626B60] font-medium block">Active Contracts</span>
          <span className="tm-stat-value">
            {contracts.filter((c) => c.status === 'ACTIVE').length}
          </span>
          <span className="text-[11px] text-[#376451] font-medium">In deliverable progress</span>
        </div>
        <div className="tm-stat">
          <span className="text-xs text-[#626B60] font-medium block">Total Value</span>
          <span className="tm-stat-value">
            ${contracts.reduce((acc, c) => acc + (Number(c.totalAmount) || 0), 0)}
          </span>
          <span className="text-[11px] text-[#626B60] font-medium">Verifiable contract value</span>
        </div>
        <div className="tm-stat">
          <span className="text-xs text-[#626B60] font-medium block">Success Score</span>
          <span className="tm-stat-value">{formatRate(profile?.jobSuccessScore)}</span>
          <span className="text-[11px] text-[#535A50] font-medium">{profile?.disputeCount != null ? `${profile.disputeCount} disputes` : 'Dispute count unavailable'}</span>
        </div>
      </div>

      <div className="tm-columns">
        <main className="tm-main-column">
          {/* INCOMING CLIENT CONTRACT PROPOSALS */}
          <section id="tm-incoming-requests" className="tm-requests">
            {pendingProposals.length > 0 ? (
              <div className="tm-panel tm-inbox space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-[#254638]" />
                    <h3 className="font-semibold text-base">Incoming Client Contract Proposals ({pendingProposals.length})</h3>
                  </div>
                  <span className="text-[11px] bg-amber-50 text-amber-800 px-3 py-1 rounded-full font-semibold">
                    Action Required
                  </span>
                </div>

                <div className="space-y-3">
                  {visibleProposals.length === 0 && <p className="tm-empty">No incoming proposals match your search.</p>}
                  {visibleProposals.map((prop) => (
                    <div
                      key={prop.id}
                      className="tm-list-row flex flex-col justify-between items-start gap-3"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <DashboardAvatar person={prop.client} imageUrl={prop.clientAvatarUrl || prop.clientProfileImageUrl || prop.clientPhotoUrl} name={prop.clientName || "Client"} role="CLIENT" size="sm" />
                          <span className="font-mono text-xs font-semibold text-[#254638]">{prop.clientTmCode}</span>
                          <span className="text-xs text-[#626B60]">• {prop.clientName || 'Client'}</span>
                        </div>
                        <h4 className="font-semibold text-base text-[#292D27]">{prop.title}</h4>
                        <p className="text-xs text-[#535A50] max-w-xl">{prop.description}</p>
                        <div className="text-xs text-[#376451] pt-1 flex items-center gap-3">
                          <span>Budget: <strong>${prop.totalAmount}</strong></span>
                          <span>•</span>
                          <span>{prop.milestones?.length || 0} Verifiable Milestones</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                        <button
                          onClick={() => handleAcceptProposal(prop)}
                          className="flex-1 md:flex-initial px-4 py-2 tm-primary rounded-md text-xs font-semibold transition flex items-center justify-center gap-1.5 shadow-xs"
                        >
                          <Check className="w-3.5 h-3.5" /> Accept & Launch Contract
                        </button>
                        <button
                          onClick={() => onOpenModifyModal(prop)}
                          className="flex-1 md:flex-initial px-3.5 py-2 tm-secondary text-xs font-semibold transition"
                        >
                          Modify Milestones
                        </button>
                        <button
                          onClick={() => handleDeclineProposal(prop.id)}
                          className="p-2 text-[#626B60] hover:text-red-400 transition"
                          title="Decline"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="tm-panel">
                <h3 className="tm-section-heading">Incoming Client Contract Proposals (0)</h3>
                <p className="tm-empty">You're all caught up. New requests will appear here.</p>
              </div>
            )}
          </section>

          {/* CONTRACTS PORTFOLIO */}
          <section className="tm-contracts-section" id="tm-projects">
            <div className="flex flex-wrap justify-between items-center gap-3">
              <div>
                <h2 className="tm-section-heading text-[#292D27] flex items-center gap-2">
                  <Clock className="w-5 h-5 text-[#254638]" /> Client Contracts & Milestones
                </h2>
                <p className="text-xs text-[#626B60]">
                  Track deliverables across your multiple client relationships
                </p>
              </div>
            </div>

            {/* MULTI-CLIENT FILTER CHIPS */}
            {distinctClients.length > 1 && (
              <div className="flex flex-wrap items-center gap-2 pt-1 pb-1">
                <button
                  onClick={() => setClientFilter('ALL')}
                  className={`text-xs px-3 py-1 rounded-lg font-semibold transition ${clientFilter === 'ALL'
                    ? 'tm-selected-chip'
                    : 'bg-[#E7E9DF] text-[#535A50] hover:bg-slate-200'
                    }`}
                >
                  All Clients ({contracts.length})
                </button>
                {distinctClients.map((client, idx) => (
                  <button
                    key={idx}
                    onClick={() => setClientFilter(client.tmCode || client.name)}
                    className={`text-xs px-3 py-1 rounded-lg font-semibold transition flex items-center gap-1.5 ${clientFilter === (client.tmCode || client.name)
                      ? 'tm-selected-chip'
                      : 'bg-[#E7E9DF] text-[#535A50] hover:bg-slate-200'
                      }`}
                  >
                    <Building className="w-3 h-3 text-[#254638]" />
                    <span>{client.name}</span>
                    <span className="text-[10px] opacity-75">({client.count})</span>
                  </button>
                ))}
              </div>
            )}

            {filteredContracts.length > 0 && visibleContracts.length === 0 ? (
              <p className="tm-empty">No contracts match your search.</p>
            ) : filteredContracts.length === 0 ? (
              <div className="tm-empty-card space-y-3">
                <div className="w-12 h-12 bg-[#E7E9DF] text-[#254638] rounded-lg flex items-center justify-center mx-auto">
                  <Clock className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-[#292D27]">No active contracts found</h3>
                <p className="text-xs text-[#626B60] max-w-md mx-auto">
                  Obtain your client's TrustMesh code (e.g. TM-64045595) to initiate a contract, or accept incoming proposals above.
                </p>
                <button
                  onClick={onOpenCreateModal}
                  className="inline-flex items-center gap-2 tm-primary text-xs font-semibold px-4 py-2.5 rounded-md transition"
                >
                  <Plus className="w-4 h-4" /> Initiate Contract & Set Milestones
                </button>
              </div>
            ) : (
              <div className="tm-contract-list space-y-3.5">
                {visibleContracts.map((contract) => (
                  <ContractCard
                    key={contract.contractId || contract.id}
                    contract={contract}
                    role="FREELANCER"
                  />
                ))}
              </div>
            )}
          </section>
        </main>

        {/* SIDEBAR: CLIENT REPUTATION INSPECTOR */}
        <aside className="tm-side-column">
          <div className="tm-panel">
            <div className="tm-section-header">
              <h3 className="tm-section-heading">Personal reputation</h3>
              {profile?.riskLevel && <span className="tm-risk">{String(profile.riskLevel).replace(/_/g, ' ')}</span>}
            </div>
            <div className="tm-reputation-grid">
              <div>
                <span>On-Time Delivery</span>
                <strong>{formatRate(profile?.onTimeDeliveryRate)}</strong>
              </div>
              <div>
                <span>Verified Contracts</span>
                <strong>{profile?.verifiedContracts ?? '—'}</strong>
              </div>
            </div>
            {profile?.onTimeDeliveryRate == null || profile?.verifiedContracts == null ? (
              <p className="tm-note">A dash indicates a metric not provided by your profile.</p>
            ) : null}
          </div>
          <div className="tm-panel">
            <h3 className="tm-section-heading">Active projects</h3>
            {contracts.filter((c) => c.status === 'ACTIVE').length === 0 ? (
              <p className="tm-empty">No active projects yet.</p>
            ) : contracts.filter((c) => c.status === 'ACTIVE').map((c, index) => (
              <div className="tm-project-row" key={c.contractId || c.id || index}>
                <DashboardAvatar person={c.client} imageUrl={c.clientAvatarUrl || c.clientProfileImageUrl || c.clientPhotoUrl} name={c.clientName || c.clientTmCode || "Client Partner"} role="CLIENT" size="sm" />
                <div className="min-w-0">
                  <strong>{c.title || c.contractTitle || 'Contract'}</strong>
                  <p>{c.clientName || c.clientTmCode || 'Client Partner'}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="tm-panel space-y-4">
            <div>
              <h3 className="font-semibold text-[#292D27] flex items-center gap-2 text-sm">
                <Search className="w-4 h-4 text-[#254638]" /> Client Reputation Inspector
              </h3>
              <p className="text-xs text-[#626B60] mt-0.5">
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
                  className="w-full p-2.5 border border-[#C8C5B9] rounded-md text-xs font-mono tracking-wider focus:outline-none focus:border-[#B49A67]"
                />
              </div>
              <button
                type="submit"
                disabled={isLookingUp || !lookupTmInput.trim()}
                className="w-full tm-primary text-xs font-semibold py-2 rounded-md transition disabled:opacity-50"
              >
                {isLookingUp ? 'Inspecting...' : 'Verify Client Track Record'}
              </button>
            </form>

            {lookupResult && (
              <div className="p-3.5 bg-[#FAF9F5] border border-[#DEDCD3] rounded-md space-y-2 text-xs">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2"><DashboardAvatar person={lookupResult} name={lookupResult.clientName} role="CLIENT" size="sm" /><h4 className="font-semibold text-[#292D27]">{lookupResult.clientName}</h4></div>
                    {lookupResult.companyName && (
                      <p className="text-[11px] text-[#626B60]">{lookupResult.companyName}</p>
                    )}
                  </div>
                  <span className={`px-2 py-0.5 rounded-full font-semibold text-[10px] ${lookupResult.riskLevel === 'LOW_RISK' ? 'bg-emerald-100 text-emerald-800' :
                    lookupResult.riskLevel === 'HIGH_RISK' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                    {lookupResult.riskLevel}
                  </span>
                </div>

                <div className="pt-2 border-t border-[#DEDCD3] grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-[#626B60] block">On-Time Payment:</span>
                    <strong className="text-[#292D27]">
                      {formatRate(lookupResult.onTimePaymentRate)}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#626B60] block">Verified Completed:</span>
                    <strong className="text-[#292D27]">{lookupResult.verifiedContracts != null ? `${lookupResult.verifiedContracts} contracts` : '—'}</strong>
                  </div>
                </div>

                <button
                  onClick={() => {
                    onOpenCreateModal();
                  }}
                  className="w-full mt-2 text-xs font-semibold text-[#254638] hover:text-[#376451] text-center block pt-1"
                >
                  Create contract with this client &rarr;
                </button>
              </div>
            )}
          </div>

          {/* Quick Guidance Card */}
          <div className="tm-panel tm-guidance space-y-2 text-xs">
            <h4 className="font-semibold text-[#292D27] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#254638]" /> Milestone Best Practices
            </h4>
            <p className="text-[#535A50] leading-relaxed">
              Break contracts into discrete deliverables with clear acceptance criteria. Upon client approval, you can instantly generate official invoices and upload payment receipts.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function WorkspaceOverview({ contracts, profile, role, searchQuery }) {
  const isClient = role === 'CLIENT';
  const people = new Map();
  const selfName = profile?.name || profile?.fullName;
  if (selfName) people.set('self', { name: selfName, person: profile, label: isClient ? 'Client · You' : 'Freelancer · You', role });
  contracts.forEach(c => {
    const person = isClient ? c.freelancer : c.client;
    const name = isClient ? (c.freelancerName || person?.name) : (c.clientName || person?.name);
    const key = isClient ? (c.freelancerId || name) : (c.clientTmCode || c.clientId || name);
    if (key && name && !people.has(String(key))) people.set(String(key), {
      name, person, label: isClient ? 'Freelancer' : 'Client', role: isClient ? 'FREELANCER' : 'CLIENT',
      imageUrl: isClient ? (c.freelancerAvatarUrl || c.freelancerProfileImageUrl || c.freelancerPhotoUrl) : (c.clientAvatarUrl || c.clientProfileImageUrl || c.clientPhotoUrl)
    });
  });
  const active = contracts.filter(c => c.status === 'ACTIVE').length;
  const disputed = contracts.filter(c => c.status === 'DISPUTED').length;
  const pending = contracts.filter(c => ['PENDING', 'CREATED'].includes(c.status)).length;
  const completed = contracts.filter(c => c.status === 'COMPLETED').length;
  const milestones = contracts.flatMap(c => Array.isArray(c.milestones) ? c.milestones : []);
  const deadlineRows = milestones.filter(m => m?.dueDate && !['COMPLETED', 'APPROVED', 'PAID', 'CANCELLED', 'CANCELED', 'REJECTED'].includes(String(m.status || '').toUpperCase()))
    .map(m => ({ ...m, date: new Date(String(m.dueDate).length === 10 ? m.dueDate + 'T00:00:00' : m.dueDate) }))
    .filter(m => !Number.isNaN(m.date.getTime()) && m.date >= new Date(new Date().setHours(0, 0, 0, 0))).sort((a, b) => a.date - b.date);
  const formatDate = date => date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  const events = contracts.map(c => {
    const raw = c.updatedAt || c.createdAt || c.startDate;
    const date = raw ? new Date(String(raw).length === 10 ? raw + 'T00:00:00' : raw) : null;
    return { id: c.contractId || c.id, title: c.title || c.contractTitle || 'Contract', status: c.status, date, kind: c.updatedAt ? 'Record updated' : c.createdAt ? 'Record created' : 'Contract start date' };
  }).filter(e => e.date && !Number.isNaN(e.date.getTime())).sort((a, b) => b.date - a.date);
  return (
    <section className="tm-overview-layout" aria-label="Workspace overview">
      <div className="tm-overview-main">
        <section className="tm-overview-block">
          <h2>How we collaborate</h2>
          <p>Keep project scope, milestones and professional commitments together. Review contract terms, communicate expectations and use recorded evidence to support fair, accountable collaboration.</p>
        </section>
        <section className="tm-overview-block">
          <div className="tm-overview-heading"><h2>Project relationships</h2><Link to={isClient ? '/talent' : '/explore'}>{isClient ? 'Find talent' : 'Client lookup'} <ArrowRight className="w-3.5 h-3.5" /></Link></div>
          <div className="tm-people-grid">
            {Array.from(people.entries()).map(([key, person]) => (
              <div className="tm-person-row" key={key}>
                <DashboardAvatar person={person.person} imageUrl={person.imageUrl} name={person.name} role={person.role} />
                <div className="min-w-0"><strong>{person.name}</strong><p>{person.label}</p></div>
              </div>
            ))}
            {people.size === 0 && <p className="tm-empty">Your project partners will appear here when contracts are available.</p>}
          </div>
        </section>
        <section className="tm-overview-block">
          <h2>Key resources</h2>
          <div className="tm-resource-feature">
            <div className="tm-resource-art" aria-hidden="true"><ShieldAlert className="w-10 h-10" /><span>TrustMesh</span></div>
            <div><h3>Professional workspace guide</h3><p>Review your profile, contract terms and milestone evidence. Use the project workspace to manage your commitments with transparency.</p><Link to="/dashboard#tm-profile">View identity and profile <ArrowRight className="w-3.5 h-3.5" /></Link></div>
          </div>
          <div className="tm-resource-grid">
            <Link to="/dashboard#tm-projects"><FileText className="w-5 h-5" /><div><strong>Contract records</strong><small>View your projects</small></div></Link>
            <Link to={isClient ? '/talent' : '/explore'}><Users className="w-5 h-5" /><div><strong>{isClient ? 'Talent directory' : 'Client reputation'}</strong><small>Explore professional records</small></div></Link>
          </div>
        </section>
        <section className="tm-overview-block">
          <h2>Milestones</h2>
          <MilestoneOverview contracts={contracts.filter(c => matchesSearch(c, searchQuery))} />
          {contracts.filter(c => matchesSearch(c, searchQuery)).flatMap(c => (Array.isArray(c.milestones) ? c.milestones : []).filter(m => ['COMPLETED', 'APPROVED', 'PAID'].includes(String(m?.status || '').toUpperCase())).map((m, index) => (
            <div className="tm-deadline-row" key={`${c.contractId || c.id}-completed-${m.id || index}`}>
              <CheckCircle2 className="w-4 h-4 text-[#376451] shrink-0" />
              <div className="tm-deadline-name"><strong>{m.title || m.name || 'Milestone'}</strong><p>{c.title || c.contractTitle || 'Contract'} · {m.status}</p></div>
              {m.dueDate && <span className="tm-note">{m.dueDate}</span>}
            </div>
          )))}
        </section>
      </div>
      <aside className="tm-overview-rail">
        <div className="tm-overview-heading"><h2>Workspace status</h2><Link to="/dashboard#tm-projects">View projects</Link></div>
        <div className="tm-overview-status">
          <div className="tm-status-strip" style={{ background: disputed ? '#A6534C' : pending ? '#966A24' : active ? '#376451' : '#626B60' }} />
          <div className="tm-overview-status-body">
            <h3>{disputed ? 'Disputes require attention' : pending ? 'Pending contract actions' : active ? 'Active collaboration' : 'Workspace summary'}</h3>
            <p>Based on the contract records returned for this workspace.</p>
            <div className="tm-overview-counts">{[[active, 'Active'], [pending, 'Pending'], [completed, 'Completed'], [disputed, 'Disputed']].map(([count, label]) => <div key={label}><strong>{count}</strong><small>{label}</small></div>)}</div>
          </div>
        </div>
        <section className="tm-overview-block">
          <h2>Upcoming dates</h2>
          {deadlineRows.length ? <div className="tm-timeline-item"><Calendar className="w-5 h-5 text-[#376451]" /><div><strong>{deadlineRows[0].title || deadlineRows[0].name || 'Milestone'}</strong><p>{formatDate(deadlineRows[0].date)}</p></div></div> : <p className="tm-empty">No unfinished milestone dates available.</p>}
        </section>
        <section className="tm-overview-block">
          <h2>Contract record timeline</h2>
          <p className="tm-note">Dates from existing records, not a full activity log.</p>
          {events.length ? <div className="tm-timeline">{events.map((e, index) => <div className="tm-timeline-item" key={e.id || index}><span className="tm-timeline-dot" style={{ background: e.status === "DISPUTED" ? "#A6534C" : ["PENDING", "CREATED"].includes(e.status) ? "#966A24" : ["ACTIVE", "COMPLETED"].includes(e.status) ? "#376451" : "#626B60" }} /><div><strong>{e.title}</strong><p>{e.kind} · {formatDate(e.date)}</p><p>{e.status || 'Status unavailable'}</p></div></div>)}</div> : <p className="tm-empty">No dated contract records available.</p>}
        </section>
      </aside>
    </section>
  );
}

// User-supplied profile photographs only; initials are used when missing or unavailable.
function DashboardAvatar({ person, name, role, imageUrl, size = 'md' }) {
  const source = imageUrl || person?.avatarUrl || person?.profileImageUrl ||
    person?.profilePictureUrl || person?.photoUrl || null;
  const [failedSource, setFailedSource] = useState(null);
  const initials = String(name || person?.name || 'User').trim().split(/\s+/)
    .slice(0, 2).map(part => part.charAt(0).toUpperCase()).join('') || 'U';
  return (
    <span className={`tm-avatar tm-avatar-${size} ${role === 'CLIENT' ? 'tm-avatar-client' : 'tm-avatar-freelancer'}`} aria-label={name || 'User'}>
      {source && failedSource !== source ? (
        <img src={source} alt={name || 'User profile'} loading="lazy"
          referrerPolicy="no-referrer" onError={() => setFailedSource(source)} />
      ) : <span aria-hidden="true">{initials}</span>}
    </span>
  );
}

// Presentation helpers. They only read data already returned by the existing services.
function getProfileName(profile) {
  const name = profile?.firstName || profile?.name || profile?.fullName ||
    profile?.freelancerName || profile?.clientName || profile?.displayName;
  return typeof name === 'string' && name.trim() ? name.trim().split(/\s+/)[0] : 'there';
}

function formatRate(value) {
  if (value == null || value === '') return '—';
  if (typeof value === 'number' && Number.isFinite(value)) return value + '%';
  return String(value);
}

function getGreeting() {
  const hour = new Date().getHours();
  return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
}

function matchesSearch(item, query = '') {
  const value = query.trim().toLowerCase();
  if (!value) return true;
  const fields = [
    item.title, item.contractTitle, item.description, item.name,
    item.clientName, item.clientTmCode, item.freelancerName,
    item.status, item.skills, item.tmCode, item.contractId,
    ...(Array.isArray(item.milestones)
      ? item.milestones.map((milestone) => milestone?.title || milestone?.name)
      : []),
  ];
  return fields.some((field) => field != null && String(field).toLowerCase().includes(value));
}

function MilestoneOverview({ contracts }) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const nextDay = new Date(today);
  nextDay.setDate(nextDay.getDate() + 1);
  const terminalStatuses = new Set(['COMPLETED', 'APPROVED', 'PAID', 'CANCELLED', 'CANCELED', 'REJECTED']);
  const milestones = contracts
    .filter((contract) => contract.status === 'ACTIVE')
    .flatMap((contract, contractIndex) =>
      (Array.isArray(contract.milestones) ? contract.milestones : []).map((milestone, index) => ({
        ...milestone,
        project: contract.title || contract.contractTitle || 'Contract',
        rowId: `${contract.contractId || contract.id || contractIndex}-${milestone?.id || milestone?.milestoneId || index}`,
      }))
    )
    .filter((milestone) => milestone.dueDate && !terminalStatuses.has(String(milestone.status || '').toUpperCase()))
    .map((milestone) => {
      const raw = String(milestone.dueDate);
      const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw + 'T00:00:00' : raw);
      return { ...milestone, date };
    })
    .filter((milestone) => !Number.isNaN(milestone.date.getTime()))
    .sort((a, b) => a.date - b.date);

  const groups = [
    { label: 'Overdue / past due dates', rows: milestones.filter((m) => m.date < today), overdue: true },
    { label: 'Today', rows: milestones.filter((m) => m.date >= today && m.date < nextDay) },
    { label: 'Upcoming milestones', rows: milestones.filter((m) => m.date >= nextDay) },
  ];

  return (
    <section className="tm-deadlines" id="tm-milestones" aria-label="Milestone deadlines">
      {groups.map((group) => (
        <div className="tm-deadline-group" key={group.label}>
          <div className="tm-section-header">
            <h2 className={`tm-section-heading ${group.overdue && group.rows.length ? 'tm-overdue' : ''}`}>
              {group.label} <span className="tm-count">{group.rows.length}</span>
            </h2>
          </div>
          {group.rows.map((milestone) => (
            <div className="tm-deadline-row" key={milestone.rowId}>
              {group.overdue ? <AlertCircle className="tm-deadline-icon tm-overdue" /> : <Clock className="tm-deadline-icon" />}
              <div className="tm-deadline-name">
                <strong>{milestone.title || milestone.name || 'Milestone'}</strong>
                <p>
                  {milestone.project}
                  {milestone.amount != null && <> · ${milestone.amount}</>}
                  {milestone.status && <> · {milestone.status}</>}
                </p>
              </div>
              <time dateTime={String(milestone.dueDate)}>{milestone.date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</time>
            </div>
          ))}
          {group.rows.length === 0 && <p className="tm-empty tm-small">No matching milestone dates to show.</p>}
        </div>
      ))}
      {milestones.length === 0 && (
        <p className="tm-note">Milestone details and available actions remain in your contract cards below. This overview uses dates included in the dashboard response.</p>
      )}
    </section>
  );
}

// Self-contained, scoped styles: no new stylesheet or package required.
const dashboardStyles = `
  .tm-overview-layout { display:grid; grid-template-columns:minmax(0, 1.85fr) minmax(245px, 1fr); gap:32px; margin: 26px 0 36px; align-items:start; }
  .tm-overview-main { display:flex; flex-direction:column; gap:30px; min-width:0; }
  .tm-overview-block { min-width:0; }
  .tm-overview-block h2, .tm-overview-heading h2 { font-size:19px; font-weight:600; line-height:1.3; color:#254638; margin:0 0 12px; }
  .tm-overview-block p { color:#535A50; line-height:1.6; }
  .tm-overview-heading { display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; }
  .tm-overview-heading a, .tm-resource-feature a { color:#376451; display:inline-flex; align-items:center; gap:5px; font-weight:600; font-size:12px; }
  .tm-people-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(155px,1fr)); gap:15px; }
  .tm-person-row { display:flex; gap:10px; align-items:center; min-width:0; overflow-wrap:anywhere; }
  .tm-person-row p { font-size:11px; }
  .tm-resource-feature { display:grid; grid-template-columns: minmax(108px, 1fr) 2fr; border:1px solid #DEDCD3; border-radius:8px; overflow:hidden; }
  .tm-resource-art { background:#254638; color:white; display:flex; flex-direction:column; justify-content:center; align-items:center; padding:16px; gap:8px; font-weight:600; }
  .tm-resource-feature > div:last-child { padding:18px; }
  .tm-resource-feature h3, .tm-overview-status h3 { font-size:16px; font-weight:600; margin:0 0 7px; }
  .tm-resource-feature a { margin-top:12px; }
  .tm-resource-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; margin-top:10px; }
  .tm-resource-grid a { display:flex; align-items:center; gap:9px; padding:14px; border:1px solid #DEDCD3; border-radius:7px; color:#254638; }
  .tm-resource-grid a:hover { background:#F1F0E9; } .tm-resource-grid small { display:block; color:#626B60; font-size:11px; }
  .tm-overview-rail { background:#F1F0E9; border:1px solid #DEDCD3; border-radius:8px; padding:20px; display:flex; flex-direction:column; gap:26px; min-width:0; }
  .tm-overview-status { background:white; border:1px solid #DEDCD3; border-radius:8px; overflow:hidden; }
  .tm-status-strip { height:5px; }
  .tm-overview-status-body { padding:17px; }
  .tm-overview-status-body p { color:#626B60; }
  .tm-overview-counts { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; margin-top:15px; }
  .tm-overview-counts > div { padding:10px; border:1px solid #DEDCD3; border-radius:5px; }
  .tm-overview-counts strong { display:block; font-size:22px; color:#254638; font-variant-numeric:tabular-nums; }
  .tm-overview-counts small { color:#626B60; }
  .tm-timeline { margin-top:12px; border-left:1px solid #C8C5B9; margin-left:7px; padding-left:15px; }
  .tm-timeline-item { display:flex; gap:10px; position:relative; align-items:flex-start; padding:8px 0 14px; overflow-wrap:anywhere; }
  .tm-timeline-item p { font-size:11px; }
  .tm-timeline-dot { width:10px; height:10px; border-radius:50%; background:#376451; position:absolute; left:-21px; top:13px; border:2px solid #F1F0E9; }
  .tm-dashboard [id^="tm-"] { scroll-margin-top:140px; }
  @media(max-width:980px) { .tm-overview-layout { grid-template-columns:1fr; gap:24px; } }
  @media(max-width:480px) { .tm-resource-grid { grid-template-columns:1fr; } .tm-resource-feature { grid-template-columns:1fr; } }
  .tm-dashboard {
    --tm-ink: #292D27;
    --tm-muted: #626B60;
    --tm-line: #DEDCD3;
    --tm-soft: #F1F0E9;
    --tm-primary: #254638;
    --tm-primary-hover: #19382B;
    width: 100%;
    min-width: 0;
    min-height: 100%;
    background: #fff;
    color: var(--tm-ink);
    font-family: Inter, system-ui, -apple-system, sans-serif;
    font-size: 13px;
    line-height: 1.5;
    box-sizing: border-box;
  }
  .tm-topbar {
    min-height: 54px;
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 9px 24px;
    border-bottom: 1px solid var(--tm-line);
    background: #fff;
  }
  .tm-topbar-label { font-size: 13px; font-weight: 600; flex: 1; min-width: 0; }
  .tm-search { display: flex; align-items: center; gap: 8px; color: var(--tm-muted); max-width: 300px; width: 40%; border: 1px solid var(--tm-line); background: #F1F0E9; border-radius: 6px; padding: 8px 10px; }
  .tm-search:focus-within { border-color: var(--tm-primary); }
  .tm-search input { background: transparent; color: var(--tm-ink); font-size: 12px; width: 100%; min-width: 0; border: 0; outline: none; }
  .tm-search button { border: 0; background: transparent; color: var(--tm-muted); cursor: pointer; font-size: 18px; }
  .tm-avatar { width: 30px; height: 30px; display: grid; place-items: center; border-radius: 50%; background: #E7E9DF; color: #254638; font-weight: 600; flex-shrink: 0; }
  .tm-avatar { overflow: hidden; width: 40px; height: 40px; border: 1px solid var(--tm-line); font-size: 12px; }
  .tm-avatar-sm { width: 28px; height: 28px; font-size: 10px; }
  .tm-avatar-freelancer { background: #E7E9DF; color: #376451; }
  .tm-avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .tm-avatar-wrap { flex-shrink: 0; }
  .tm-body { max-width: 1440px; margin: 0 auto; padding: 26px 26px 40px; }
  .tm-greeting { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
  .tm-date { font-size: 11px; color: var(--tm-muted); margin: 0 0 3px; }
  .tm-greeting h1 { font-family: inherit; font-size: clamp(24px, 3vw, 34px); line-height: 1.18; font-weight: 600; letter-spacing: -.025em; margin: 0; color: #254638; }
  .tm-stack { display: flex; flex-direction: column; gap: 24px; }
  .tm-workbar { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; color: var(--tm-muted); font-size: 12px; }
  .tm-primary, .tm-secondary { display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 8px 12px; border: 1px solid transparent; border-radius: 5px; font-size: 12px; line-height: 1.35; font-weight: 600; cursor: pointer; text-align: center; transition: background .15s, border-color .15s; }
  .tm-primary { background: var(--tm-primary); color: #FFFFFF; }
  .tm-primary:hover:not(:disabled) { background: var(--tm-primary-hover); }
  .tm-secondary { background: #fff; color: #535A50; border-color: var(--tm-line); }
  .tm-secondary:hover { background: var(--tm-soft); }
  .tm-primary:disabled { opacity: .5; cursor: not-allowed; }
  .tm-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); background: #FFFFFF; border: 1px solid var(--tm-line); border-radius: 8px; padding: 7px 0; }
  .tm-stat { padding: 16px 18px; min-width: 0; overflow-wrap: anywhere; }
  .tm-stat + .tm-stat { border-left: 1px solid var(--tm-line); }
  .tm-stat-value { display: block; font-size: 26px; line-height: 1.25; margin: 4px 0 2px; font-weight: 600; letter-spacing: -.03em; color: var(--tm-primary); font-variant-numeric: tabular-nums; }
  .tm-positive { color: #376451; }
  .tm-columns { display: grid; grid-template-columns: minmax(0, 2fr) minmax(216px, 1fr); gap: 26px; align-items: start; }
  .tm-main-column, .tm-side-column { min-width: 0; display: flex; flex-direction: column; gap: 26px; }
  .tm-side-column { background: var(--tm-soft); border: 1px solid var(--tm-line); border-radius: 8px; padding: 18px; gap: 18px; }
  .tm-side-column .tm-panel { background: transparent; }
  .tm-side-column .tm-panel:first-child { border-top: 3px solid #376451; border-radius: 6px; border-bottom: 1px solid var(--tm-line); background: white; padding: 14px; }
  .tm-section-heading { font-size: 15px; font-weight: 600; color: var(--tm-ink); line-height: 1.4; margin: 0; }
  .tm-section-header { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 9px; }
  .tm-count { font-size: 11px; color: var(--tm-muted); margin-left: 4px; }
  .tm-overdue { color: #A6534C; }
  .tm-deadlines { display: flex; flex-direction: column; gap: 17px; }
  .tm-deadline-group { border-bottom: 1px solid var(--tm-line); padding-bottom: 7px; }
  .tm-deadline-row { display: flex; align-items: center; gap: 9px; padding: 10px 0; }
  .tm-deadline-row + .tm-deadline-row { border-top: 1px solid #DEDCD3; }
  .tm-deadline-icon { width: 15px; height: 15px; flex-shrink: 0; color: var(--tm-muted); }
  .tm-deadline-icon.tm-overdue { color: #A6534C; }
  .tm-deadline-name { flex: 1; min-width: 0; overflow-wrap: anywhere; }
  .tm-deadline-name strong, .tm-project-row strong { font-weight: 600; font-size: 12px; }
  .tm-deadline-name p, .tm-project-row p { font-size: 11px; color: var(--tm-muted); margin-top: 2px; overflow-wrap: anywhere; }
  .tm-deadline-row time { color: var(--tm-muted); font-size: 10px; text-align: right; flex-shrink: 0; }
  .tm-note { color: var(--tm-muted); font-size: 11px; margin: 0; }
  .tm-panel { padding: 14px 0; min-width: 0; border-bottom: 1px solid var(--tm-line); background: #fff; overflow-wrap: anywhere; }
  .tm-panel:first-child { padding-top: 0; }
  .tm-panel > .flex.justify-between, .tm-inbox > .flex.items-center.justify-between { flex-wrap: wrap; gap: 8px; }
  .tm-inbox { border: 1px solid #DEDCD3; padding: 14px; border-radius: 6px; background: #FAF9F5; }
  .tm-inbox:first-child { padding-top: 14px; }
  .tm-list-row { border: 1px solid var(--tm-line); border-radius: 5px; background: #fff; padding: 12px; min-width: 0; overflow-wrap: anywhere; }
  .tm-contract-list > * { min-width: 0; box-shadow: none; border-radius: 6px; }
  .tm-contracts-section { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
  .tm-reputation-grid { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 8px; margin-bottom: 9px; }
  .tm-reputation-grid > div { background: var(--tm-soft); border: 1px solid #DEDCD3; border-radius: 5px; padding: 9px; }
  .tm-reputation-grid span { display: block; color: var(--tm-muted); font-size: 10px; }
  .tm-reputation-grid strong { font-size: 17px; color: var(--tm-ink); font-weight: 600; }
  .tm-risk { font-size: 10px; font-weight: 600; background: var(--tm-soft); padding: 3px 6px; border-radius: 4px; color: var(--tm-muted); }
  .tm-project-row { display: flex; align-items: flex-start; gap: 9px; padding: 11px 0; }
  .tm-project-row + .tm-project-row { border-top: 1px solid #DEDCD3; }
  .tm-project-symbol { width: 25px; height: 25px; border-radius: 5px; background: #E7E9DF; display: grid; place-items: center; color: #254638; flex-shrink: 0; }
  .tm-empty { color: var(--tm-muted); padding: 9px 0; font-size: 12px; margin: 0; }
  .tm-small { font-size: 11px; }
  .tm-empty-card { border: 1px dashed #C8C5B9; border-radius: 6px; padding: 24px 14px; text-align: center; background: #FAF9F5; }
  .tm-identity, .tm-guidance { background: var(--tm-soft); padding: 14px !important; border-radius: 6px; border: 1px solid var(--tm-line); }
  .tm-code-box { display: flex; align-items: center; justify-content: space-between; gap: 8px; background: var(--tm-soft); border: 1px solid var(--tm-line); border-radius: 5px; padding: 9px; color: var(--tm-ink); overflow-wrap: anywhere; }
  .tm-person-card { border: 1px solid var(--tm-line); border-radius: 6px; padding: 15px; background: #fff; min-width: 0; overflow-wrap: anywhere; }
  .tm-person-card:hover { border-color: #B49A67; }
  .tm-selected-chip { background: #E7E9DF; color: #254638; }
  .tm-profile-section { margin-top: 28px; padding-top: 22px; border-top: 1px solid var(--tm-line); }
  .tm-requests { scroll-margin-top: 20px; }
  .tm-dashboard :where(.tm-primary, .tm-secondary, .tm-search input, .tm-search button):focus-visible { outline: 2px solid #376451; outline-offset: 2px; }
  @media (min-width: 1100px) {
    .tm-body { padding-left: 30px; padding-right: 30px; }
    .tm-workbar { align-self: stretch; }
  }
  @media (max-width: 980px) {
    .tm-columns { grid-template-columns: minmax(0, 1fr); gap: 24px; }
    .tm-side-column { padding: 16px; }
  }
  @media (max-width: 620px) {
    .tm-body { padding: 20px 14px 28px; }
    .tm-topbar { padding: 10px 14px; flex-wrap: wrap; gap: 8px; }
    .tm-search { order: 3; max-width: none; width: 100%; border: 1px solid var(--tm-line); }
    .tm-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .tm-stat { padding: 12px; }
    .tm-stat:nth-child(3) { border-left: 0; }
    .tm-stat:nth-child(n+3) { border-top: 1px solid var(--tm-line); }
    .tm-stat-value { font-size: 20px; }
    .tm-deadline-row { flex-wrap: wrap; }
    .tm-deadline-row time { margin-left: 24px; }
    .tm-stack { gap: 20px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .tm-primary, .tm-secondary { transition: none; }
  }

  /* TrustMesh editorial workspace — forest, paper, antique brass. */
  .tm-dashboard { background:#FAF9F5; font-size:14px; min-height:100vh; }
  .tm-topbar { background:#fff; padding:16px clamp(18px,4vw,48px); gap:22px; }
  .tm-topbar-label { display:flex; align-items:center; gap:12px; color:#254638; }
  .tm-topbar-label strong { display:block; font-size:14px; }
  .tm-topbar-label small { display:block; font-size:11px; color:#626B60; font-weight:400; }
  .tm-brand-mark { background:#254638; color:#E6D2A5; font:26px Georgia,serif; width:38px; height:38px; display:grid; place-items:center; border-radius:5px; }
  .tm-search { background:#FAF9F5; max-width:340px; padding:10px 12px; }
  .tm-body { max-width:1440px; padding:clamp(20px,3vw,44px); }
  .tm-greeting { padding:30px 28px; background:#254638; color:#fff; border-radius:8px; border-bottom:3px solid #B49A67; margin-bottom:0; flex-wrap:wrap; }
  .tm-greeting h1 { font-family:Georgia,serif; color:#FAF9F5; font-weight:400; font-size:clamp(28px,4vw,43px); letter-spacing:-.035em; }
  .tm-date { color:#E6D2A5; font-size:12px; letter-spacing:.08em; margin-bottom:10px; }
  .tm-intro { color:#E7E9DF; margin:12px 0 0; max-width:520px; font-size:13px; }
  .tm-greeting-action { display:inline-flex; align-items:center; gap:12px; background:#E6D2A5; color:#20392C; border-radius:5px; padding:11px 16px; font-weight:600; }
  .tm-greeting-action:hover { background:#F0E2C0; }
  .tm-jump-links { display:flex; gap:8px 25px; flex-wrap:wrap; padding:16px 0; margin-bottom:12px; border-bottom:1px solid #DEDCD3; }
  .tm-jump-links a { color:#254638; font-weight:600; font-size:12px; padding:5px 0; }
  .tm-jump-links a:hover { text-decoration:underline; text-underline-offset:4px; }
  .tm-stats { background:transparent; border:0; padding:0; gap:14px; }
  .tm-stat { background:white; border:1px solid #DEDCD3; border-radius:7px; padding:20px; border-top:2px solid #B49A67; }
  .tm-stat + .tm-stat { border-left:1px solid #DEDCD3; }
  .tm-stat-value { font-size:32px; font-weight:500; letter-spacing:-.04em; }
  .tm-section-heading { font-size:17px; }
  .tm-columns { gap:24px; }
  .tm-panel { padding:18px; border:1px solid #DEDCD3; border-radius:7px; background:white; }
  .tm-panel:first-child { padding-top:18px; }
  .tm-side-column { background:#F1F0E9; }
  .tm-side-column .tm-panel { background:white; }
  .tm-list-row, .tm-person-card, .tm-contract-list > * { border-radius:7px; }
  .tm-list-row, .tm-person-card, .tm-contract-list > * { transition:border-color .18s, background-color .18s; }
  .tm-person-card:hover, .tm-list-row:hover { border-color:#B49A67; }
  .tm-supporting { margin-top:42px; border-top:1px solid #C8C5B9; padding-top:25px; }
  .tm-editorial-heading span { color:#80632F; font-size:10px; letter-spacing:.15em; font-weight:600; }
  .tm-editorial-heading h2 { color:#254638; font:30px Georgia,serif; margin:7px 0; }
  .tm-overview-main { background:white; border:1px solid #DEDCD3; border-radius:8px; padding:24px; }
  .tm-overview-rail { background:#F1F0E9; }
  .tm-resource-art { background:#254638; color:#E6D2A5; }
  .tm-dashboard a:focus-visible, .tm-dashboard button:focus-visible { outline:2px solid #80632F; outline-offset:3px; }
  @media(max-width:620px) {
    .tm-body { padding:16px; }
    .tm-greeting { padding:22px 18px; }
    .tm-stats { gap:8px; }
    .tm-stat { padding:13px; }
    .tm-stat:nth-child(3) { border-left:1px solid #DEDCD3; }
    .tm-stat:nth-child(n+3) { border-top:2px solid #B49A67; }
    .tm-stat-value { font-size:24px; }
    .tm-overview-main { padding:14px; }
    .tm-topbar { gap:10px; }
  }
  @media(prefers-reduced-motion:reduce) {
    .tm-dashboard *, .tm-dashboard *::before, .tm-dashboard *::after { animation-duration:.01ms !important; transition-duration:.01ms !important; scroll-behavior:auto !important; }
  }
`;
