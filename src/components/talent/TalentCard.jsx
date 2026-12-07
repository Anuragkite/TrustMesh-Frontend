import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Award, ArrowRight } from 'lucide-react';

export default function TalentCard({ freelancer, talent, onSelect }) {
  const navigate = useNavigate();
  const person = freelancer || talent;
  const [imageFailed, setImageFailed] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const url = person?.avatarUrl || person?.profileImageUrl || person?.profilePictureUrl || person?.photoUrl;
  useEffect(() => { setImageFailed(false); setExpanded(false); }, [url, person?.freelancerId, person?.id]);
  if (!person) return null;

  const id = person.freelancerId ?? person.id;
  const name = person.name || 'Anonymous Freelancer';
  const title = person.title || 'Professional title not provided';
  const score = person.jobSuccessScore;
  const contracts = person.verifiedContracts;
  const sample = person.isDemo === true;
  const local = person.isLocal === true;
  const canConnect = !sample && !local && id != null;
  const skills = (Array.isArray(person.skills) ? person.skills : typeof person.skills === 'string' ? person.skills.split(',') : []).filter(s => typeof s === 'string').map(s => s.trim()).filter(Boolean);
  const initials = name.trim().split(/\s+/).slice(0, 2).map(s => s[0]?.toUpperCase()).join('');
  const hasScore = score != null && score !== '';
  const view = () => canConnect ? navigate(`/freelancers/${encodeURIComponent(id)}`) : setExpanded(v => !v);

  return (
    <article className="h-full bg-white border border-[#DEDCD4] rounded-lg p-5 flex flex-col justify-between hover:border-[#B49A67] transition-colors">
      <div>
        <div className="flex items-start gap-3">
          <div className="w-14 h-14 rounded-full bg-[#E7E9DF] text-[#254638] flex shrink-0 items-center justify-center overflow-hidden font-serif text-xl">
            {url && !imageFailed ? <img src={url} alt={name} className="w-full h-full object-cover" onError={() => setImageFailed(true)} /> : initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <h3 className="font-serif text-xl font-semibold text-[#20392C] break-words">{name}</h3>
              {!sample && !local && (person.identityVerified === true || person.verified === true) && <ShieldCheck className="w-4 h-4 text-[#38634D]" aria-label="Verified identity" />}
            </div>
            <p className="mt-1 text-sm text-[#62685E] break-words">{title}</p>
            {sample && <span className="inline-block mt-2 text-xs text-[#80632F] bg-[#F4EADB] px-2 py-1 rounded">Demo profile</span>}
            {local && <span className="inline-block mt-2 text-xs bg-[#F1F2EC] px-2 py-1 rounded">Local registration · awaiting directory sync</span>}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 py-4 mt-4 border-y border-[#DEDCD4]">
          <div>
            <span className="text-xs text-[#62685E]">Job success{sample ? ' (sample)' : ''}</span>
            <p className="flex items-center gap-1.5 mt-1 font-semibold text-[#254638]"><Award size={15} />{hasScore ? String(score).replace(/%$/, '') + '%' : 'Not recorded'}</p>
          </div>
          <div className="border-l border-[#DEDCD4] pl-3">
            <span className="text-xs text-[#62685E]">Verified contracts{sample ? ' (sample)' : ''}</span>
            <p className="mt-1 font-semibold text-[#254638]">{contracts ?? 'Not recorded'}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5 mt-4">
          {skills.slice(0, 4).map((skill, idx) => <span key={idx} className="bg-[#F1F2EC] text-[#535A50] border border-[#DEDCD4] px-2.5 py-1 rounded-md text-xs">{skill}</span>)}
          {skills.length > 4 && <span className="text-xs text-[#62685E] self-center">+{skills.length - 4} more</span>}
          {!skills.length && <span className="text-xs text-[#62685E]">No skills listed yet.</span>}
        </div>
        {expanded && <div className="mt-4 border-t border-[#DEDCD4] pt-3 text-xs text-[#535A50] space-y-2"><p>{sample ? 'Illustrative directory record, not verified live reputation.' : 'This registration has not yet been returned by the backend.'}</p><p>Skills: {skills.join(', ') || 'Not recorded'}</p><p>On-time delivery: {person.onTimeDelivery ?? 'Not recorded'}</p><p>Rating: {person.rating ?? 'Not recorded'}</p></div>}
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" onClick={view} className="flex-1 min-w-[110px] border border-[#DEDCD4] text-[#254638] py-2.5 rounded-md text-xs font-semibold hover:bg-[#F1F2EC]">{canConnect ? 'View Profile' : expanded ? 'Hide details' : 'View details'}</button>
        <button type="button" disabled={!canConnect} onClick={() => onSelect ? onSelect(person) : view()} className="flex-1 min-w-[110px] bg-[#254638] text-white py-2.5 rounded-md text-xs font-semibold hover:bg-[#19382B] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1"><span>Hire / Connect</span><ArrowRight size={14} /></button>
      </div>
    </article>
  );
}
