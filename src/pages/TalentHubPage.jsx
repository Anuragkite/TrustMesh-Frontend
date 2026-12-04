import React, { useState, useEffect } from 'react';
import { Search, Filter, Shield, Sparkles } from 'lucide-react';
import { talentService } from '../services/talentService';
import { useAuthStore } from '../store/useAuthStore';
import TalentCard from '../components/talent/TalentCard';
import CreateContractModal from '../components/dashboard/CreateContractModal';
import ProposeContractModal from '../components/talent/ProposeContractModal';

export default function TalentHubPage() {
  const { role } = useAuthStore();
  const [talents, setTalents] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [minScore, setMinScore] = useState(0);
  const [selectedTalent, setSelectedTalent] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showClientProposeModal, setShowClientProposeModal] = useState(false);

  useEffect(() => {
    talentService.getFreelancers().then((res) => {
      const talentArray = res.data?.content || res.data || [];
      setTalents(talentArray);
    });
  }, []);

  const filteredTalents = talents.filter((t) => {
    const searchLower = searchQuery.toLowerCase();
    
    let matchesSkills = false;
    if (Array.isArray(t.skills)) {
      matchesSkills = t.skills.some((s) => s.toLowerCase().includes(searchLower));
    } else if (typeof t.skills === 'string') {
      matchesSkills = t.skills.toLowerCase().includes(searchLower);
    }

    const matchesSearch =
      t.name?.toLowerCase().includes(searchLower) ||
      t.title?.toLowerCase().includes(searchLower) ||
      matchesSkills;
      
    const matchesScore = (t.jobSuccessScore || 0) >= Number(minScore);
    
    return matchesSearch && matchesScore;
  });

  const handleSelectTalent = (talent) => {
    setSelectedTalent(talent);
    if (role === 'CLIENT') {
      setShowClientProposeModal(true);
    } else {
      setShowModal(true);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Hero Header */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white p-8 rounded-3xl shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 bg-indigo-500/20 text-indigo-300 text-xs px-3 py-1 rounded-full font-medium">
            <Shield className="w-3.5 h-3.5" /> Verified Reputation Network
          </div>
          <h1 className="text-2xl font-bold">Discover Vetted Talent</h1>
          <p className="text-sm text-slate-300 max-w-xl">
            Evaluate developers backed by cryptographically signed milestones, automated CI/CD metrics, and dispute-free track records.
          </p>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-[260px] relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by name, skill (e.g. Spring Boot, React, Web Developer)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 focus:bg-white focus:outline-none focus:border-indigo-600 transition"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={minScore}
            onChange={(e) => setMinScore(e.target.value)}
            className="text-xs border border-slate-200 rounded-xl px-3 py-2 bg-white font-medium"
          >
            <option value="0">Any Job Success Score</option>
            <option value="90">90%+ Success Score</option>
            <option value="95">95%+ Success Score</option>
          </select>
        </div>
      </div>

      {/* Talent Directory Grid */}
      {filteredTalents.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-500 text-sm">
          No talent matches your current search filters. Try searching "Spring Boot".
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTalents.map((talent) => (
            <TalentCard
              key={talent.freelancerId}
              talent={talent}
              onSelect={handleSelectTalent}
            />
          ))}
        </div>
      )}

      {/* Client Propose Contract Modal */}
      {showClientProposeModal && selectedTalent && (
        <ProposeContractModal
          freelancer={selectedTalent}
          onClose={() => {
            setShowClientProposeModal(false);
            setSelectedTalent(null);
          }}
          onProposed={() => {
            setShowClientProposeModal(false);
            setSelectedTalent(null);
          }}
        />
      )}

      {/* Contract Creation Modal for Freelancers */}
      {showModal && (
        <CreateContractModal
          onClose={() => {
            setShowModal(false);
            setSelectedTalent(null);
          }}
          onCreated={() => {
            setShowModal(false);
            setSelectedTalent(null);
          }}
          prefilledFreelancer={selectedTalent}
        />
      )}
    </div>
  );
}