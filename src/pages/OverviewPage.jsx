import React from 'react';
import { Link } from 'react-router-dom';
import {
    ShieldCheck, Building2, Users, Handshake, FileText, ArrowRight,
    CheckCircle2, Clock, Diamond, UserRound, Search,
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { usePersonalProfile } from '../store/usePersonalProfile';

const styles = `
  .tm-welcome { font-family: Inter, system-ui, sans-serif; color:#1F2937; max-width:1440px; margin:auto; }
  .tm-welcome-grid { display:grid; grid-template-columns:minmax(0,1.8fr) minmax(280px,1fr); }
  .tm-welcome-main { padding:40px clamp(24px,5vw,70px); display:flex; flex-direction:column; gap:34px; min-width:0; }
  .tm-welcome-rail { background:#F4F6F8; border-left:1px solid #E2E8F0; padding:32px 24px; display:flex; flex-direction:column; gap:28px; }
  .tm-welcome h1 { color:#1B365D; font-size:clamp(25px,3vw,34px); font-weight:650; line-height:1.25; }
  .tm-welcome h2 { font-size:21px; font-weight:600; line-height:1.3; margin-bottom:14px; }
  .tm-welcome p { line-height:1.65; color:#475569; }
  .tm-welcome a:focus-visible { outline:2px solid #0F766E; outline-offset:3px; }
  .tm-welcome-resource { transition:background .18s,border-color .18s; }
  .tm-welcome-resource:hover { background:#F4F6F8; border-color:#94B5A4; }
  .tm-welcome-timeline { border-left:1px solid #CBD5E1; margin-left:11px; padding-left:20px; }
  .tm-welcome-timeline > div { position:relative; padding:0 0 24px; }
  .tm-welcome-timeline > div:last-child { padding-bottom:0; }
  .tm-welcome-dot { position:absolute; left:-26px; top:5px; width:11px; height:11px; border-radius:50%; border:2px solid #F4F6F8; background:#0F766E; }
  @keyframes tm-welcome-appear { from { opacity:0; transform:translateY(7px); } to { opacity:1; transform:translateY(0); } }
  .tm-welcome-main > section:first-child { background:#F1EEFC; border:1px solid #E5DDF8; border-radius:18px; padding:24px; }
  .tm-welcome-resource { border-radius:12px; }
  .tm-welcome-resource:hover { transform:translateY(-2px); }
  .tm-welcome-resource { transition:transform .18s, background .18s,border-color .18s; }
  .tm-welcome-main > section, .tm-welcome-rail > section { animation:tm-welcome-appear .35s ease-out both; }
  @media(max-width:900px) { .tm-welcome-grid { grid-template-columns:1fr; } .tm-welcome-rail { border-left:0; border-top:1px solid #E2E8F0; } }
  @media(prefers-reduced-motion:reduce) { .tm-welcome-main > section, .tm-welcome-rail > section { animation:none; } .tm-welcome-resource { transition:none; } .tm-welcome-resource:hover { transform:none; } }
`;

function Avatar({ profile }) {
    const src = profile?.avatarUrl ?? profile?.profileImageUrl ?? profile?.profilePictureUrl ?? profile?.photoUrl;
    const [failed, setFailed] = React.useState(null);
    const name = profile?.name || profile?.fullName || 'Your account';
    const initials = name.trim().split(/\s+/).slice(0, 2).map(s => s[0]?.toUpperCase()).join('');
    return <span className="w-12 h-12 shrink-0 rounded-full bg-[#FDE8E3] text-[#A54144] font-semibold flex items-center justify-center overflow-hidden">
        {src && failed !== src ? <img src={src} alt={name} className="w-full h-full object-cover" referrerPolicy="no-referrer" onError={() => setFailed(src)} /> : initials}
    </span>;
}

export default function OverviewPage() {
    const { role } = useAuthStore();
    const { profile } = usePersonalProfile();
    const client = role === 'CLIENT';
    const firstName = (profile?.name || profile?.fullName || '').trim().split(/\s+/)[0];
    const accents = ["#7155D9", "#0F766E", "#C45B55", "#B7791F"];
    const steps = [
        { title: 'Set up your professional identity', detail: 'Review your account details and keep them accurate.', to: '/profile', action: 'Edit profile' },
        { title: client ? 'Discover suitable freelancers' : 'Review prospective clients', detail: client ? 'Choose collaborators using their available credentials.' : 'Review available client reputation information before committing.', to: client ? '/talent' : '/explore', action: client ? 'Browse talent' : 'Client lookup' },
        { title: client ? 'Propose a contract' : 'Agree on contract terms', detail: 'Define the scope, acceptance criteria, milestones and payment terms together.', to: client ? '/talent' : '/dashboard', action: client ? 'Find a freelancer' : 'Open contracts' },
        { title: 'Deliver and review milestones', detail: 'Record evidence, review deliverables and track the agreed workflow.', to: '/dashboard', action: 'Go to dashboard' },
    ];

    return (
        <div className="tm-welcome"><style>{styles}</style>
            <div className="tm-welcome-grid">
                <div className="tm-welcome-main">
                    <section>
                        <p className="text-xs uppercase tracking-wider font-medium text-[#5946C5] mb-2">Workspace overview</p>
                        <h1>Welcome to TrustMesh{firstName ? ', ' + firstName : ''}.</h1>
                        <p className="mt-3">A space for clients and freelancers to work together through clear commitments, mutual respect and transparent professional records.</p>
                    </section>
                    <section>
                        <h2>How we collaborate</h2>
                        <p>Start with an agreed scope, establish clear milestones and review the evidence of completed work. Both sides should understand what they are committing to before a contract begins. TrustMesh helps organize those commitments and their records.</p>
                    </section>
                    <section>
                        <div className="flex items-center justify-between gap-3"><h2>Project roles</h2><Link to="/profile" className="text-xs font-semibold text-[#5946C5]">Edit my profile →</Link></div>
                        <div className="grid sm:grid-cols-2 gap-5">
                            <div className="flex items-center gap-3"><Avatar profile={profile} /><div><strong className="text-sm">{profile?.name || 'Your account'}</strong><p className="text-xs">{client ? 'Client' : 'Freelancer'} · You</p></div></div>
                            <div className="flex items-center gap-3"><span className="w-12 h-12 rounded-full bg-[#FFF0D9] text-[#925B13] grid place-items-center shrink-0">{client ? <Users className="w-5 h-5" /> : <Building2 className="w-5 h-5" />}</span><div><strong className="text-sm">{client ? 'Freelancer' : 'Client'}</strong><p className="text-xs">Your future project partner</p></div></div>
                        </div>
                    </section>
                    <section>
                        <h2>Key resources</h2>
                        <Link to="/dashboard" className="tm-welcome-resource grid sm:grid-cols-[135px_1fr] rounded-lg overflow-hidden border border-[#E2E8F0]">
                            <div className="bg-[#5946C5] flex flex-col items-center justify-center gap-2 p-6 text-white"><Handshake className="w-9 h-9" /><span className="text-xs font-medium">TrustMesh workspace</span></div>
                            <div className="p-5"><h3 className="font-semibold mb-2">Your professional workspace</h3><p className="text-sm">Manage contracts, milestones, proposals and your professional identity from your existing dashboard.</p><span className="mt-3 flex items-center gap-2 text-xs font-semibold text-[#0F766E]">Open dashboard <ArrowRight className="w-4 h-4" /></span></div>
                        </Link>
                        <div className="grid sm:grid-cols-2 gap-3 mt-3">
                            <Link to="/talent" className="tm-welcome-resource flex items-center gap-3 p-4 border border-[#E2E8F0] rounded-lg bg-[#F1EEFC]"><Users className="w-6 h-6 text-[#5946C5] shrink-0" /><div><strong className="text-sm">Talent Hub</strong><p className="text-xs">Explore professional profiles</p></div></Link>
                            <Link to={client ? '/dashboard' : '/explore'} className="tm-welcome-resource flex items-center gap-3 p-4 border border-[#E2E8F0] rounded-md bg-[#E8F3EF]"><ShieldCheck className="w-6 h-6 text-[#0F766E] shrink-0" /><div><strong className="text-sm">{client ? 'Contract records' : 'Client Lookup'}</strong><p className="text-xs">{client ? 'Review your agreements' : 'Review client reputation'}</p></div></Link>
                        </div>
                    </section>
                    <section>
                        <h2>Getting started</h2>
                        <p className="text-xs mb-3">Recommended onboarding steps — not verified completion records.</p>
                        {steps.map((step, index) => <div key={step.title} className="flex items-start gap-3 py-4 border-t border-[#E2E8F0]">
                            <Diamond className="w-5 h-5 mt-0.5 shrink-0" style={{ color: accents[index] }} />
                            <div className="flex-1 min-w-0"><h3 className="font-medium text-sm">{step.title}</h3><p className="text-xs mt-1">{step.detail}</p></div>
                            <Link to={step.to} className="text-xs text-[#0F766E] font-medium shrink-0">{step.action} →</Link>
                        </div>)}
                    </section>
                </div>
                <aside className="tm-welcome-rail">
                    <section>
                        <h2 className="text-[#0F766E]">Your workspace</h2>
                        <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
                            <div className="h-1 bg-[#0F766E]" />
                            <div className="p-5"><h3 className="text-lg font-semibold">Ready to get started</h3><p className="mt-2 text-sm">Build your professional track record through actual work and documented commitments.</p>
                                <div className="flex items-center gap-3 mt-5 pt-4 border-t border-[#E2E8F0]"><Avatar profile={profile} /><div className="min-w-0"><strong className="text-sm break-words">{profile?.name || 'Your account'}</strong><p className="text-xs">{client ? 'Client workspace' : 'Freelancer workspace'}</p></div></div>
                                {client && profile?.tmCode && <p className="mt-3 text-xs break-all">TM-Code: <strong className="font-mono">{profile.tmCode}</strong></p>}
                                <Link to="/profile" className="mt-4 block text-sm font-semibold text-[#5946C5]">Manage my profile →</Link><Link to="/dashboard" className="mt-5 inline-flex w-full justify-center items-center gap-2 bg-[#1B365D] hover:bg-[#142B4A] text-white rounded-md py-2.5 text-sm font-medium">Go to Dashboard <ArrowRight className="w-4 h-4" /></Link>
                            </div>
                        </div>
                    </section>
                    <section>
                        <h2>Onboarding roadmap</h2>
                        <div className="tm-welcome-timeline">
                            {steps.map((step, index) => <div key={step.title}><span className="tm-welcome-dot" style={{ background: accents[index] }} /><span className="text-[11px] text-slate-500">Step {index + 1}</span><h3 className="font-semibold text-sm">{step.title}</h3><p className="text-xs mt-1">{step.detail}</p></div>)}
                        </div>
                    </section>
                    <section className="border-t border-[#E2E8F0] pt-5"><div className="flex items-center gap-2"><ShieldCheck className="w-5 h-5 text-[#0F766E]" /><h3 className="font-semibold">Trust is earned</h3></div><p className="text-xs mt-2">A new account does not establish a success score, verified delivery history or payment reputation. These should reflect actual recorded activity.</p></section>
                </aside>
            </div>
        </div>
    );
}
