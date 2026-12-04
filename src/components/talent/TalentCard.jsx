import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Award, ArrowRight } from 'lucide-react';

export default function TalentCard({ freelancer, talent, onSelect }) {
  const navigate = useNavigate();
  const person = freelancer || talent;

  if (!person) {
    return null;
  }

  const id = person.freelancerId || person.id;
  const name = person.name || 'Anonymous Freelancer';
  const title = person.title || 'Full Stack Engineer';
  const score = person.jobSuccessScore || 98;
  const contractsCount = person.verifiedContracts || 12;

  // Safely parse skills whether array or comma-separated string
  let skillsList = [];
  if (Array.isArray(person.skills)) {
    skillsList = person.skills;
  } else if (typeof person.skills === 'string') {
    skillsList = person.skills.split(',').map((s) => s.trim()).filter(Boolean);
  } else {
    skillsList = ['Full Stack', 'Smart Contracts'];
  }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:shadow-md hover:border-indigo-300 transition-all flex flex-col justify-between">
      <div className="space-y-3">
        <div className="flex justify-between items-start gap-2">
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="text-base font-bold text-slate-900">{name}</h3>
              <ShieldCheck className="w-4 h-4 text-indigo-600" title="TrustMesh Identity Verified" />
            </div>
            <p className="text-xs text-slate-500 font-medium">{title}</p>
          </div>
          <div className="bg-emerald-50 text-emerald-700 border border-emerald-100 px-2.5 py-1 rounded-full flex items-center gap-1">
            <Award className="w-3.5 h-3.5" />
            <span className="font-extrabold text-xs">{score}% JSS</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {skillsList.slice(0, 4).map((skill, idx) => (
            <span
              key={idx}
              className="bg-slate-100 text-slate-600 text-[11px] px-2.5 py-0.5 rounded-md font-medium"
            >
              {skill}
            </span>
          ))}
          {skillsList.length > 4 && (
            <span className="text-[10px] text-slate-400 self-center">
              +{skillsList.length - 4} more
            </span>
          )}
        </div>
      </div>

      <div className="mt-5 pt-3 border-t border-slate-100 flex items-center gap-2">
        <button
          onClick={() => navigate(`/freelancers/${id}`)}
          className="flex-1 bg-slate-50 border border-slate-200 text-slate-700 py-2 rounded-xl text-xs font-semibold hover:bg-slate-100 transition"
        >
          View Profile
        </button>
        <button
          onClick={() => {
            if (onSelect) {
              onSelect(person);
            } else {
              navigate(`/freelancers/${id}`);
            }
          }}
          className="flex-1 bg-indigo-600 text-white py-2 rounded-xl text-xs font-semibold hover:bg-indigo-700 transition flex items-center justify-center gap-1 shadow-xs"
        >
          <span>Hire / Connect</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}