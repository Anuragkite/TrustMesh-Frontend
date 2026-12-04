import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { profileService } from '../services/profileService';
import ReputationCard from '../components/reputation/ReputationCard';
import FreelancerCarousel from '../components/reputation/FreelancerCarousel';

export default function ExploreLookupPage() {
  const [tmCode, setTmCode] = useState('');
  const [reputationData, setReputationData] = useState(null);

  const handleLookup = async (e) => {
    e.preventDefault();
    try {
      const res = await profileService.lookupClientByTmCode(tmCode.trim());
      setReputationData(res.data);
      toast.success('Reputation record retrieved');
    } catch (err) {
      setReputationData(null);
      toast.error('No Client found with that TM-Code');
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      {/* Section 1: Freelancer Discovery Carousel */}
      <FreelancerCarousel />

      {/* Section 2: Client TM-Code Reputation Lookup */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h2 className="text-xl font-bold">Verify Client Reputation via TM-Code</h2>
        <p className="text-sm text-slate-500">
          Before accepting a contract, enter a Client's Trust Mesh Code (e.g.{' '}
          <code className="bg-slate-100 px-1.5 py-0.5 rounded font-mono">TM-77704833</code>) to inspect their historical payment delays and dispute ratio.
        </p>

        <form onSubmit={handleLookup} className="flex gap-2 max-w-lg">
          <input
            type="text"
            required
            placeholder="TM-XXXXXXXX"
            value={tmCode}
            onChange={(e) => setTmCode(e.target.value)}
            className="flex-1 p-2.5 border border-slate-300 rounded-xl font-mono text-sm outline-none focus:ring-2 focus:ring-slate-900"
          />
          <button
            type="submit"
            className="bg-slate-900 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-slate-800"
          >
            Inspect Client
          </button>
        </form>
      </div>

      <ReputationCard data={reputationData} />
    </div>
  );
}