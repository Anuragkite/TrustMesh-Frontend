import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { talentService } from '../services/talentService';
import { useAuthStore } from '../store/useAuthStore';
import StatusBadge from '../components/common/StatusBadge';
import CreateContractModal from '../components/dashboard/CreateContractModal';
import ProposeContractModal from '../components/talent/ProposeContractModal';
import { ShieldCheck, Award, ArrowLeft, Copy, Check, Mail, Send, FileText, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

const panel = 'bg-white border border-[#DEDCD4] rounded-lg p-5 sm:p-7';
const primary = 'inline-flex items-center justify-center gap-2 bg-[#254638] text-white px-5 py-3 rounded-md text-sm font-semibold hover:bg-[#19382B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#254638] transition-colors';

function Avatar({ profile }) {
  const url = profile.avatarUrl || profile.profileImageUrl || profile.profilePictureUrl || profile.photoUrl;
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [url]);
  const initials = (profile.name || 'Freelancer').trim().split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase()).join('');
  return (
    <div className="w-24 h-24 sm:w-28 sm:h-28 shrink-0 rounded-full overflow-hidden bg-[#E7E9DF] border border-[#D5DCCD] flex items-center justify-center text-[#254638] font-serif text-3xl">
      {url && !failed ? <img src={url} alt={profile.name || 'Freelancer'} onError={() => setFailed(true)} className="w-full h-full object-cover" /> : <span aria-label={profile.name || 'Freelancer'}>{initials}</span>}
    </div>
  );
}

function Metric({ label, value, suffix = '' }) {
  const available = value !== null && value !== undefined && value !== '';
  return (
    <div className="min-w-0 px-4 py-5 border-t sm:border-t-0 sm:border-l border-[#DEDCD4] first:sm:border-l-0">
      <p className="text-xs text-[#62685E]">{label}</p>
      <p className="font-serif text-3xl text-[#254638] mt-2 tabular-nums">{available ? String(value).replace(/%$/, '') + suffix : '—'}</p>
      {!available && <p className="text-xs mt-1 text-[#62685E]">Not recorded yet</p>}
    </div>
  );
}

const examples = [
  { title: 'Full Stack Fintech Web App & Escrow', description: 'Delivered 4 milestones on schedule with 100% CI/CD automated test pass rate.', feedback: 'Flawless milestone execution. Invoices and proofs submitted cleanly every sprint.' },
  { title: 'Spring Boot REST API Microservices', description: 'Automated Dockerized deployment and JWT security architecture.' },
];

export default function FreelancerProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { role, profile: authProfile } = useAuthStore();
  const [profile, setProfile] = useState(null);
  const [loadedId, setLoadedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showContractModal, setShowContractModal] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const copyTimer = React.useRef(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setProfile(null);
    setShowInviteModal(false);
    setShowContractModal(false);
    setCopiedCode(false);
    clearTimeout(copyTimer.current);
    async function loadProfile() {
      try {
        const res = await talentService.getFreelancerById(id);
        if (active) {
          setProfile(res.data || null);
          setLoadedId(id);
        }
      } catch (err) {
        if (active) {
          setError(err.response?.status === 404 ? 'Freelancer profile not found.' : 'Unable to load this profile. Please try again.');
          setLoadedId(id);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadProfile();
    return () => { active = false; clearTimeout(copyTimer.current); };
  }, [id, retry]);

  if (loading || loadedId !== id) {
    return <div className="max-w-6xl mx-auto p-12 text-center text-[#62685E]" role="status"><div className="w-8 h-8 border-2 border-[#254638] border-t-transparent rounded-full motion-safe:animate-spin mx-auto mb-4" /><p className="text-sm">Loading freelancer credentials…</p></div>;
  }

  if (!profile) {
    return <div className="max-w-5xl mx-auto p-8 sm:p-16 text-center" role="alert"><h1 className="font-serif text-3xl text-[#254638]">{error || 'Freelancer profile not found.'}</h1><div className="flex flex-wrap justify-center gap-4 mt-6"><Link to="/talent" className={primary}><ArrowLeft size={16} /> Back to Talent Directory</Link><button type="button" onClick={() => setRetry(v => v + 1)} className="text-sm underline text-[#254638]">Try again</button></div></div>;
  }

  const skillsList = (Array.isArray(profile.skills) ? profile.skills : typeof profile.skills === 'string' ? profile.skills.split(',') : []).filter(s => typeof s === 'string').map(s => s.trim()).filter(Boolean);
  // Only render real history supplied by the profile API. Its exact schema
  // can be mapped here once the backend response is confirmed.
  const history = Array.isArray(profile.milestoneHistory) ? profile.milestoneHistory.filter(item => item && typeof item === 'object') : [];
  const verified = profile.identityVerified === true || profile.verified === true;

  const copyClientInvitation = async () => {
    if (!authProfile?.tmCode) {
      toast.error('Your Client TM-Code is not available yet.');
      return;
    }
    try {
      await navigator.clipboard.writeText(`Hi ${profile.name}, please initiate a contract on TrustMesh with milestones using my Client TM-Code: ${authProfile.tmCode}`);
      setCopiedCode(true);
      toast.success('Invitation & Client TM-Code copied!');
      clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopiedCode(false), 2500);
    } catch {
      toast.error('Unable to copy invitation.');
    }
  };

  return (
    <div className="bg-[#FAF9F5] text-[#292D27] min-h-screen">
      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-7">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-[#62685E]">
          <Link to="/talent" className="inline-flex items-center gap-2 hover:text-[#254638]"><ArrowLeft size={16} /> Talent directory</Link>
          <span aria-hidden="true">/</span><span className="truncate text-[#254638]">{profile.name || 'Profile'}</span>
        </nav>

        <section className="border border-[#DEDCD4] rounded-lg overflow-hidden bg-white motion-safe:animate-[tmProfileIn_220ms_ease-out]">
          <style>{'@keyframes tmProfileIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }'}</style>
          <div className="bg-[#254638] h-3 border-b-2 border-[#B49A67]" />
          <div className="p-5 sm:p-8 flex flex-col lg:flex-row justify-between gap-6">
            <div className="flex flex-col sm:flex-row gap-5 min-w-0 items-start">
              <Avatar profile={profile} />
              <div className="min-w-0">
                <p className="text-xs uppercase tracking-[0.16em] text-[#80632F] font-semibold">Independent professional</p>
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  <h1 className="font-serif text-3xl sm:text-4xl text-[#20392C] break-words">{profile.name || 'Freelancer'}</h1>
                  {verified && <span className="inline-flex items-center gap-1 text-xs text-[#254638]"><ShieldCheck size={19} /> Verified identity</span>}
                </div>
                <p className="mt-2 text-[#535A50]">{profile.title || 'Professional title not provided'}</p>
                {profile.email && <p className="mt-3 flex items-center gap-2 text-sm text-[#62685E] break-all"><Mail size={15} className="shrink-0" />{profile.email}</p>}
              </div>
            </div>
            <div className="flex flex-col gap-3 items-stretch lg:items-end justify-center">
              {role === 'CLIENT' ? <button type="button" onClick={() => setShowInviteModal(true)} className={primary}><Send size={16} /> Propose Contract & Milestones</button> : role === 'FREELANCER' && <button type="button" onClick={() => setShowContractModal(true)} className={primary}>+ Propose Contract & Milestones</button>}
              {role === 'CLIENT' && <button type="button" onClick={copyClientInvitation} className="inline-flex items-center justify-center gap-2 text-sm text-[#254638] border border-[#DEDCD4] rounded-md px-4 py-2 hover:bg-[#F1F2EC]">{copiedCode ? <Check size={15} /> : <Copy size={15} />} {copiedCode ? 'Invitation copied' : 'Copy Client TM-Code invitation'}</button>}
            </div>
          </div>
          <div className="grid sm:grid-cols-3 border-t border-[#DEDCD4] bg-[#F7F7F2]">
            <Metric label="Job success" value={profile.jobSuccessScore} suffix="%" />
            <Metric label="Verified contracts completed" value={profile.verifiedContracts} />
            <Metric label="Completed contracts" value={profile.completedContracts} />
          </div>
        </section>

        <div className="grid lg:grid-cols-[1fr_2fr] gap-7 items-start">
          <aside className="space-y-6 min-w-0">
            <section className={panel}>
              <p className="text-xs uppercase tracking-wider text-[#80632F]">Expertise</p>
              <h2 className="font-serif text-2xl text-[#254638] mt-2">Technical skills</h2>
              <div className="flex flex-wrap gap-2 mt-5">
                {skillsList.length ? skillsList.map((skill, i) => <span key={i} className="bg-[#F1F2EC] border border-[#DEDCD4] rounded-md px-3 py-1.5 text-sm break-all">{skill}</span>) : <p className="text-sm text-[#62685E]">No skills listed yet.</p>}
              </div>
            </section>
            <section className="bg-[#254638] text-[#FAF9F5] rounded-lg p-6">
              <ShieldCheck size={25} className="text-[#CFB780]" />
              <h2 className="font-serif text-2xl mt-4">TrustMesh Protocol</h2>
              <p className="text-sm leading-relaxed mt-3 text-[#DDE5DA]">TrustMesh is designed to support milestone evidence, cryptographic tracking, automated CI/CD testing and staging environment checks when those integrations are available.</p>
              <p className="text-xs mt-4 pt-4 border-t border-white/20 text-[#DDE5DA]">Reputation should reflect recorded evidence, not assumptions.</p>
            </section>
          </aside>

          <div className="space-y-6 min-w-0">
            {profile.bio && typeof profile.bio === 'string' && <section className={panel}><h2 className="font-serif text-2xl text-[#254638]">About</h2><p className="mt-4 text-sm leading-relaxed whitespace-pre-wrap break-words">{profile.bio}</p></section>}
            <section className={panel}>
              <div className="flex items-start gap-3 border-b border-[#DEDCD4] pb-5">
                <Award size={24} className="text-[#80632F] shrink-0" />
                <div><h2 className="font-serif text-2xl sm:text-3xl text-[#20392C]">Milestone track record</h2><p className="text-sm text-[#62685E] mt-2">Recorded work and delivery history.</p></div>
              </div>
              {history.length ? <div className="divide-y divide-[#DEDCD4]">{history.map((item, i) => (
                <article key={item.milestoneId ?? item.id ?? i} className="py-5">
                  <div className="flex flex-wrap justify-between gap-2"><h3 className="font-medium break-words">{item.title || item.name || 'Milestone'}</h3>{typeof item.status === 'string' && <StatusBadge value={item.status} status={item.status} />}</div>
                  {typeof item.description === 'string' && <p className="mt-2 text-sm text-[#535A50]">{item.description}</p>}
                  {typeof item.feedback === 'string' && <blockquote className="mt-3 border-l-2 border-[#B49A67] pl-4 text-sm italic text-[#535A50]">{item.feedback}</blockquote>}
                </article>
              ))}</div> : <div className="py-9 text-center"><FileText size={28} className="mx-auto text-[#80632F] mb-3" /><p className="font-medium">No milestone history returned yet.</p><p className="mt-2 text-sm text-[#62685E]">Recorded milestones will be shown when available from the backend.</p></div>}
            </section>

            <details className="border border-[#DEDCD4] rounded-lg p-5 bg-[#F7F7F2]">
              <summary className="cursor-pointer text-sm font-medium text-[#254638]">Example milestone records — demonstration only</summary>
              <p className="mt-3 text-xs text-[#62685E]">These sample projects and feedback are not associated with this freelancer.</p>
              {examples.map(item => <article key={item.title} className="mt-4 pt-4 border-t border-[#DEDCD4]"><div className="flex flex-wrap justify-between gap-2"><h3 className="text-sm font-semibold">{item.title}</h3><StatusBadge label="Example" value="COMPLETED" status="COMPLETED" /></div><p className="mt-2 text-sm text-[#535A50]">{item.description}</p>{item.feedback && <blockquote className="mt-3 border-l-2 border-[#B49A67] pl-3 text-xs italic">“{item.feedback}”</blockquote>}</article>)}
            </details>
          </div>
        </div>
        <Link to="/talent" className="inline-flex items-center gap-2 text-sm text-[#254638] font-medium hover:underline">Continue exploring talent <ArrowRight size={15} /></Link>
      </main>

      {showInviteModal && role === 'CLIENT' && <ProposeContractModal freelancer={profile} onClose={() => setShowInviteModal(false)} onProposed={() => { setShowInviteModal(false); navigate('/dashboard'); }} />}
      {showContractModal && role === 'FREELANCER' && <CreateContractModal prefilledFreelancer={profile} onClose={() => setShowContractModal(false)} onCreated={() => { setShowContractModal(false); navigate('/dashboard'); }} />}
    </div>
  );
}
