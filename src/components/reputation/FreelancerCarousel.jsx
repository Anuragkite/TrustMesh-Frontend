import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Search, Star, Send, ShieldCheck, Sparkles } from 'lucide-react';
import { talentService } from '../../services/talentService';
import { useAuthStore } from '../../store/useAuthStore';
import ProposeContractModal from '../talent/ProposeContractModal';

export default function FreelancerCarousel() {
  const { role } = useAuthStore();
  const [freelancers, setFreelancers] = useState([]);
  const [skillQuery, setSkillQuery] = useState('');
  const [selectedFreelancer, setSelectedFreelancer] = useState(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    talentService.getFreelancers().then((res) => {
      setFreelancers(res.data || []);
    });
  }, []);

  const filtered = freelancers.filter((f) => {
    const q = skillQuery.toLowerCase();
    const skillsStr = Array.isArray(f.skills) ? f.skills.join(', ') : (f.skills || '');
    return (
      skillsStr.toLowerCase().includes(q) ||
      (f.name && f.name.toLowerCase().includes(q)) ||
      (f.title && f.title.toLowerCase().includes(q))
    );
  });

  const scroll = (dir) => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: dir === 'left' ? -320 : 320, behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-5">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-700 text-xs px-3 py-1 rounded-full font-semibold mb-1">
            <Sparkles className="w-3.5 h-3.5" /> Client Talent Discovery
          </div>
          <h2 className="text-xl font-bold text-slate-900">Discover Verified Freelancers by Skill</h2>
          <p className="text-xs text-slate-500">
            Search for a requirement (e.g., "Spring Boot", "React", "Web Developer") to connect and propose a milestone contract.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => scroll('left')}
            className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50 transition"
            title="Scroll Left"
          >
            <ChevronLeft className="w-4 h-4 text-slate-600" />
          </button>
          <button
            onClick={() => scroll('right')}
            className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50 transition"
            title="Scroll Right"
          >
            <ChevronRight className="w-4 h-4 text-slate-600" />
          </button>
        </div>
      </div>

      {/* Skill Search Input & Quick Filter Pills */}
      <div className="space-y-2.5">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by job requirement or skill (e.g. Spring Boot, React, Web Developer)..."
            value={skillQuery}
            onChange={(e) => setSkillQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-xs bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-600 outline-none transition"
          />
        </div>
        <div className="flex flex-wrap gap-1.5 text-xs">
          {['All', 'Spring Boot', 'React', 'Microservices', 'Web Developer', 'Java', 'UI/UX'].map((tag) => (
            <button
              key={tag}
              onClick={() => setSkillQuery(tag === 'All' ? '' : tag)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                (tag === 'All' && !skillQuery) || skillQuery.toLowerCase() === tag.toLowerCase()
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Horizontal Carousel */}
      {filtered.length === 0 ? (
        <div className="p-8 text-center text-xs text-slate-500 bg-slate-50 rounded-2xl border border-slate-100">
          No freelancers matched "{skillQuery}". Try searching "Spring Boot" or "React".
        </div>
      ) : (
        <div
          ref={scrollRef}
          className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory scrollbar-thin"
        >
          {filtered.map((f) => {
            const skillsList = Array.isArray(f.skills)
              ? f.skills
              : (f.skills || '').split(',').map((s) => s.trim()).filter(Boolean);

            return (
              <div
                key={f.freelancerId || f.id}
                className="min-w-[300px] max-w-[300px] snap-start bg-slate-50 p-5 rounded-2xl border border-slate-200 hover:border-indigo-300 hover:shadow-sm transition-all flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white font-bold flex items-center justify-center text-sm shadow-xs">
                        {f.name.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-1">
                          <h3 className="font-bold text-sm text-slate-900">{f.name}</h3>
                          <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                        </div>
                        <p className="text-[11px] text-slate-500 truncate max-w-[150px]">
                          {f.title || 'Backend Engineer'}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full border border-amber-200">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-500" /> {f.rating || 5.0}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1 mt-3">
                    {skillsList.slice(0, 4).map((s, idx) => (
                      <span
                        key={idx}
                        className={`text-[10px] px-2 py-0.5 rounded-md font-medium ${
                          skillQuery && s.toLowerCase().includes(skillQuery.toLowerCase())
                            ? 'bg-indigo-600 text-white font-bold'
                            : 'bg-white border border-slate-200 text-slate-700'
                        }`}
                      >
                        {s}
                      </span>
                    ))}
                    {skillsList.length > 4 && (
                      <span className="text-[10px] text-slate-400 self-center">
                        +{skillsList.length - 4}
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-200">
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>Contracts: <strong className="text-slate-900">{f.verifiedContracts || f.completedContracts || 12}</strong></span>
                    <span>On-Time: <strong className="text-emerald-600">{f.onTimeDelivery || '100%'}</strong></span>
                  </div>

                  <button
                    onClick={() => setSelectedFreelancer(f)}
                    className="w-full bg-slate-900 hover:bg-indigo-600 text-white py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Connect & Propose Contract</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Contract Proposal Modal */}
      {selectedFreelancer && (
        <ProposeContractModal
          freelancer={selectedFreelancer}
          onClose={() => setSelectedFreelancer(null)}
          onProposed={() => setSelectedFreelancer(null)}
        />
      )}
    </div>
  );
}