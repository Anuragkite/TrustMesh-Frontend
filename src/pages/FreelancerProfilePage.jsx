import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { talentService } from '../services/talentService';
import { useAuthStore } from '../store/useAuthStore';
import StatusBadge from '../components/common/StatusBadge';
import CreateContractModal from '../components/dashboard/CreateContractModal';
import ProposeContractModal from '../components/talent/ProposeContractModal';
import { ShieldCheck, Award, ArrowLeft, Copy, Check, Sparkles, Building, Mail, Send } from 'lucide-react';
import toast from 'react-hot-toast';

export default function FreelancerProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { role, profile: authProfile } = useAuthStore();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showContractModal, setShowContractModal] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        const res = await talentService.getFreelancerById(id);
        setProfile(res.data);
      } catch (error) {
        console.error('Failed to load profile:', error);
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto p-12 text-center text-slate-500">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm font-medium">Loading verified freelancer credentials...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-5xl mx-auto p-12 text-center text-red-500 space-y-4">
        <p className="font-bold">Freelancer profile not found.</p>
        <button
          onClick={() => navigate('/talent')}
          className="text-xs font-semibold text-indigo-600 hover:underline"
        >
          &larr; Back to Talent Directory
        </button>
      </div>
    );
  }

  // Parse skills safely
  let skillsList = [];
  if (Array.isArray(profile.skills)) {
    skillsList = profile.skills;
  } else if (typeof profile.skills === 'string') {
    skillsList = profile.skills.split(',').map((s) => s.trim()).filter(Boolean);
  } else {
    skillsList = ['Full Stack', 'Smart Contracts'];
  }

  const copyClientInvitation = () => {
    const tmCode = authProfile?.tmCode || 'TM-CLIENT';
    const message = `Hi ${profile.name}, please initiate a contract on TrustMesh with milestones using my Client TM-Code: ${tmCode}`;
    navigator.clipboard.writeText(message);
    setCopiedCode(true);
    toast.success('Invitation & Client TM-Code copied!');
    setTimeout(() => setCopiedCode(false), 2500);
  };

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      {/* Header Section */}
      <div className="bg-white rounded-3xl shadow-xs border border-slate-200 p-6 sm:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{profile.name}</h1>
            <ShieldCheck className="w-6 h-6 text-indigo-600" title="TrustMesh Identity Verified" />
          </div>
          <p className="text-sm font-medium text-slate-600">{profile.title || 'Full Stack Engineer & Smart Contract Specialist'}</p>

          <div className="flex flex-wrap items-center gap-4 text-xs pt-1">
            <div className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1 rounded-full font-bold flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-emerald-600" />
              <span>{profile.jobSuccessScore || 98}% Job Success</span>
            </div>
            <span className="text-slate-500 font-medium">
              {profile.verifiedContracts || 12} Verified Contracts Completed
            </span>
            {profile.email && (
              <span className="text-slate-400 flex items-center gap-1">
                <Mail className="w-3.5 h-3.5" /> {profile.email}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          {role === 'CLIENT' ? (
            <button
              onClick={() => setShowInviteModal(true)}
              className="bg-indigo-600 text-white px-6 py-3 rounded-2xl text-xs font-bold hover:bg-indigo-700 transition shadow-xs flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>Propose Contract & Milestones</span>
            </button>
          ) : (
            <button
              onClick={() => setShowContractModal(true)}
              className="bg-indigo-600 text-white px-6 py-3 rounded-2xl text-xs font-bold hover:bg-indigo-700 transition shadow-xs flex items-center justify-center gap-2"
            >
              <span>+ Propose Contract & Milestones</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Skills & Protocol Trust */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl shadow-xs border border-slate-200 p-6 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
              Verified Tech Stack
            </h2>
            <div className="flex flex-wrap gap-2">
              {skillsList.map((skill, idx) => (
                <span
                  key={idx}
                  className="bg-slate-100 text-slate-700 px-3 py-1 rounded-xl text-xs font-medium"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-gradient-to-br from-indigo-900 to-slate-950 text-white rounded-3xl p-6 space-y-3 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-300">
              TrustMesh Protocol
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Every milestone completed by this freelancer is cryptographically tracked with automated CI/CD unit testing and staging environment checks.
            </p>
          </div>
        </div>

        {/* Right Column: Verified History */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl shadow-xs border border-slate-200 p-6 space-y-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
              Verified Milestone Track Record
            </h2>

            <div className="space-y-4">
              <div className="border border-slate-100 rounded-2xl p-4 bg-slate-50/50 space-y-2">
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-sm text-slate-900">Full Stack Fintech Web App & Escrow</h3>
                  <StatusBadge status="COMPLETED" />
                </div>
                <p className="text-xs text-slate-500">
                  Delivered 4 milestones on schedule with 100% CI/CD automated test pass rate.
                </p>
                <blockquote className="text-xs italic text-slate-600 border-l-2 border-indigo-400 pl-3 py-1">
                  "Flawless milestone execution. Invoices and proofs submitted cleanly every sprint."
                </blockquote>
              </div>

              <div className="border border-slate-100 rounded-2xl p-4 bg-slate-50/50 space-y-2">
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-sm text-slate-900">Spring Boot REST API Microservices</h3>
                  <StatusBadge status="COMPLETED" />
                </div>
                <p className="text-xs text-slate-500">
                  Automated Dockerized deployment and JWT security architecture.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Client Propose Contract Modal */}
      {showInviteModal && (
        <ProposeContractModal
          freelancer={profile}
          onClose={() => setShowInviteModal(false)}
          onProposed={() => {
            setShowInviteModal(false);
            navigate('/dashboard');
          }}
        />
      )}

      {/* Contract Proposal Modal for Freelancers */}
      {showContractModal && (
        <CreateContractModal
          onClose={() => setShowContractModal(false)}
          onCreated={() => {
            setShowContractModal(false);
            navigate('/dashboard');
          }}
          prefilledFreelancer={profile}
        />
      )}
    </div>
  );
}