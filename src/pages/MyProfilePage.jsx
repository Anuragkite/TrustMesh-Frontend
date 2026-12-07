import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Camera, ImagePlus, UserRound, BriefcaseBusiness, Globe2, MapPin, ShieldCheck, ArrowLeft, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { usePersonalProfile } from '../store/usePersonalProfile';
import { useAuthStore } from '../store/useAuthStore';

const input = 'w-full min-w-0 rounded-md border border-[#DEDCD4] bg-white px-4 py-3 text-sm outline-none focus:border-[#38634D] focus:ring-2 focus:ring-[#E7E9DF]';
const panel = 'bg-white rounded-lg border border-[#DEDCD4] p-5 sm:p-7';

function Field({ label, children }) {
    return <label className="block space-y-2"><span className="block text-sm font-medium text-[#292D27]">{label}</span>{children}</label>;
}

function Photo({ src, name }) {
    const [failed, setFailed] = useState(null);
    return <div className="w-24 h-24 rounded-full ring-4 ring-white bg-[#F4E5DC] text-[#80632F] overflow-hidden grid place-items-center text-2xl font-semibold">
        {src && failed !== src ? <img src={src} alt={name || 'Profile photo'} className="w-full h-full object-cover" onError={() => setFailed(src)} /> : (name || 'User').trim().split(/\s+/).slice(0, 2).map(n => n[0]?.toUpperCase()).join('')}
    </div>;
}

// Resize images locally to avoid oversized browser storage.
async function readPhoto(file, maxWidth, maxHeight) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Choose a JPG, PNG or WebP image.');
    if (file.size > 10 * 1024 * 1024) throw new Error('Choose an image smaller than 10 MB.');
    const url = URL.createObjectURL(file);
    try {
        const img = new Image();
        img.src = url;
        await img.decode();
        const ratio = Math.min(1, maxWidth / img.width, maxHeight / img.height);
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * ratio));
        canvas.height = Math.max(1, Math.round(img.height * ratio));
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Image processing is unavailable on this device.');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        return canvas.toDataURL('image/jpeg', 0.82);
    } finally { URL.revokeObjectURL(url); }
}

function Editor({ profile, account, role, save }) {
    const initial = () => ({
        name: profile.name || profile.fullName || '',
        title: profile.title || '',
        bio: profile.bio || '',
        location: profile.location || '',
        website: profile.website || '',
        companyName: profile.companyName || '',
        skills: Array.isArray(profile.skills) ? profile.skills.join(', ') : profile.skills || '',
        avatarUrl: profile.avatarUrl ?? profile.profileImageUrl ?? profile.profilePictureUrl ?? profile.photoUrl ?? '',
        coverUrl: profile.coverUrl || '',
    });
    const [form, setForm] = useState(initial);
    const previousSaved = useRef(initial());
    const saved = initial();
    const savedSignature = JSON.stringify(saved);
    useEffect(() => {
        const next = JSON.parse(savedSignature);
        const previous = previousSaved.current;
        // Refresh saved fields while preserving independent unsaved edits.
        setForm(draft => Object.fromEntries(Object.keys(next).map(field =>
            [field, draft[field] === previous[field] ? next[field] : draft[field]]
        )));
        previousSaved.current = next;
    }, [savedSignature]);
    const [busy, setBusy] = useState(false);
    const update = (key, value) => setForm(f => ({ ...f, [key]: value }));
    async function upload(e, key) {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;
        setBusy(true);
        try { update(key, await readPhoto(file, key === 'avatarUrl' ? 480 : 1400, key === 'avatarUrl' ? 480 : 500)); }
        catch (err) { toast.error(err.message || 'Unable to load image'); }
        finally { setBusy(false); }
    }
    function submit(e) {
        e.preventDefault();
        if (busy) return;
        if (!form.name.trim()) return toast.error('Please enter your name.');
        if (form.website && !/^https?:\/\//i.test(form.website)) return toast.error('Use a website URL beginning with https:// or http://.');
        try { const values = { ...form, name: form.name.trim() }; save(values); setForm(values); toast.success('Profile saved on this device'); }
        catch (err) { toast.error(err.name === 'QuotaExceededError' ? 'Storage full. Choose smaller images.' : err.message || 'Could not save profile'); }
    }
    const client = role === 'CLIENT';
    return <form onSubmit={submit} className="space-y-5">
        <section className="bg-white border border-[#DEDCD4] rounded-lg overflow-hidden">
            <div className="relative h-40 sm:h-48 overflow-hidden bg-[#254638]">
                {form.coverUrl ? <img src={form.coverUrl} alt="Profile cover" className="absolute inset-0 w-full h-full object-cover" /> : <div aria-hidden="true" className="absolute inset-0 overflow-hidden"><div className="absolute w-48 h-48 rounded-full bg-[#38634D] right-[12%] -top-16" /><div className="absolute w-36 h-36 rounded-full bg-[#B49A67] right-2 top-16" /><div className="absolute w-80 h-32 rounded-full bg-[#DDE5DA] -left-12 bottom-0 rotate-[-12deg]" /></div>}
                <label className="absolute top-4 right-4 cursor-pointer focus-within:ring-2 focus-within:ring-[#38634D] rounded-lg bg-white px-3 py-2 text-xs font-medium flex items-center gap-2 shadow-sm"><ImagePlus size={16} /> Change cover<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={e => upload(e, 'coverUrl')} /></label>
            </div>
            <div className="px-5 sm:px-7 pb-6">
                <div className="relative -mt-12 flex items-end gap-3">
                    <Photo src={form.avatarUrl} name={form.name} />
                    <label className="cursor-pointer focus-within:ring-2 focus-within:ring-[#38634D] mb-1 bg-[#F1F2EC] text-[#254638] rounded-lg p-2 flex items-center gap-2 text-xs font-medium"><Camera size={16} /> Upload photo<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={e => upload(e, 'avatarUrl')} /></label>
                </div>
                <h2 className="mt-4 font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#20392C] break-words">{form.name || 'Your profile'}</h2>
                <p className="mt-1 text-sm text-[#62685E]">{form.title || 'Add your professional headline'}</p>
                <div className="mt-3 flex flex-wrap gap-2 items-center"><span className="rounded-full bg-[#E8EEE7] text-[#38634D] px-3 py-1 text-xs font-semibold">{client ? 'Client' : 'Freelancer'}</span>{form.location && <span className="flex items-center gap-1 text-xs text-[#62685E]"><MapPin size={14} />{form.location}</span>}</div>
                <div className="flex gap-4 mt-4 text-xs text-[#62685E] flex-wrap"><button type="button" onClick={() => update('avatarUrl', '')} disabled={busy}>Remove photo</button><button type="button" onClick={() => update('coverUrl', '')} disabled={busy}>Remove cover</button></div>
            </div>
        </section>
        <div className="grid lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] gap-5">
            <div className="space-y-5">
                <section className={panel}>
                    <h2 className="flex items-center gap-3 font-serif text-2xl text-[#254638] font-medium mb-5"><span className="p-2 bg-[#F1F2EC] text-[#254638] rounded-lg"><UserRound size={20} /></span>Personal information</h2>
                    <div className="grid sm:grid-cols-2 gap-4">
                        <Field label="Display name"><input className={input} required maxLength={100} value={form.name} onChange={e => update('name', e.target.value)} /></Field>
                        <Field label="Account email (read only)"><input className={input} readOnly value={account?.email || ''} /></Field>
                        <Field label="Professional headline"><input className={input} maxLength={120} value={form.title} onChange={e => update('title', e.target.value)} placeholder="Product designer, founder…" /></Field>
                        <Field label="Location"><input className={input} maxLength={100} value={form.location} onChange={e => update('location', e.target.value)} placeholder="City, country" /></Field>
                    </div>
                    <div className="mt-4"><Field label="About me"><textarea className={input} rows={5} maxLength={1200} value={form.bio} onChange={e => update('bio', e.target.value)} placeholder="Tell collaborators what you do and what matters to you." /></Field></div>
                </section>
                <section className={panel}>
                    <h2 className="flex items-center gap-3 font-serif text-2xl text-[#254638] font-medium mb-5"><span className="p-2 bg-[#F4EADB] text-[#80632F] rounded-lg"><BriefcaseBusiness size={20} /></span>Professional details</h2>
                    {client ? <Field label="Company name"><input className={input} maxLength={150} value={form.companyName} onChange={e => update('companyName', e.target.value)} /></Field> : <Field label="Skills (comma-separated)"><input className={input} maxLength={500} value={form.skills} onChange={e => update('skills', e.target.value)} /></Field>}
                    <div className="mt-4"><Field label="Website / portfolio"><input className={input} type="url" maxLength={500} value={form.website} onChange={e => update('website', e.target.value)} placeholder="https://your-portfolio.com" /></Field></div>
                </section>
            </div>
            <aside className="space-y-5">
                <section className={panel}><span className="inline-flex p-2 rounded-lg bg-[#E8EEE7] text-[#38634D]"><ShieldCheck size={22} /></span><h2 className="mt-3 font-serif text-xl text-[#254638] font-medium">Account & trust</h2><p className="mt-2 text-sm text-[#62685E]">Your role, account email and reputation records are not changed by editing this profile.</p>{client && account?.tmCode && <p className="mt-3 text-sm break-all">TM-Code: <strong>{account.tmCode}</strong></p>}</section>
                <section className={panel}><span className="inline-flex p-2 rounded-lg bg-[#F4E5DC] text-[#80632F]"><Globe2 size={22} /></span><h2 className="mt-3 font-serif text-xl text-[#254638] font-medium">Profile visibility</h2><p className="mt-2 text-sm text-[#62685E]">Your edits and images are saved on this browser only. Other users cannot see these changes until a backend profile update endpoint is connected.</p></section>
            </aside>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#DEDCD4] pt-5"><p className="mr-auto text-xs text-[#62685E]">Changes are saved on this device.</p><button type="button" disabled={busy} onClick={() => setForm(initial())} className="rounded-md border border-[#DEDCD4] px-5 py-3 text-sm font-medium">Reset changes</button><button type="submit" disabled={busy} className="flex items-center gap-2 bg-[#254638] hover:bg-[#19382B] text-white rounded-md px-5 py-3 text-sm font-semibold disabled:opacity-60"><Save size={16} /> {busy ? 'Preparing photo…' : 'Save profile'}</button></div>
    </form>;
}

export default function MyProfilePage() {
    const data = usePersonalProfile();
    const fetchProfile = useAuthStore(s => s.fetchProfile);
    const error = useAuthStore(s => s.error);
    const isLoading = useAuthStore(s => s.isLoading);
    const [retrying, setRetrying] = useState(false);

    async function retry() {
        setRetrying(true);
        try {
            const result = await fetchProfile();
            if (!result) toast.error('Account details are still unavailable. Please try again.');
        } catch (err) {
            toast.error(err.message || 'Unable to load account details');
        } finally {
            setRetrying(false);
        }
    }

    return (
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-7 text-[#292D27] motion-safe:animate-[tmProfileEnter_220ms_ease-out]">
            <style>{'@keyframes tmProfileEnter { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }'}</style>
            <Link to="/" className="inline-flex gap-2 items-center mb-5 text-sm font-medium text-[#254638]">
                <ArrowLeft size={16} /> Public overview
            </Link>

            <div className="mb-6 border-b border-[#DEDCD4] pb-5"><p className="text-xs uppercase tracking-[0.16em] text-[#80632F] font-medium">Account settings</p><h1 className="font-serif text-3xl sm:text-4xl text-[#254638] mt-2">My Profile</h1><p className="text-sm text-[#62685E] mt-2">Manage your professional identity and personal details.</p></div>

            {!data.account && (
                <section className="mb-5 rounded-md border border-[#DEDCD4] bg-[#F1F2EC] p-5">
                    <h2 className="font-semibold text-[#254638]">
                        {isLoading || retrying ? 'Loading account details…' : 'Account details unavailable'}
                    </h2>
                    <p className="mt-2 text-sm text-[#535A50]" role="status">
                        {typeof error === 'string' && error ? error : data.key
                            ? 'You can still personalize your profile on this device. Account email and verified details will appear once the server responds.'
                            : 'Your account identifier is unavailable. Retry loading your account before editing.'}
                    </p>
                    <button type="button" onClick={retry} disabled={isLoading || retrying}
                        className="mt-3 rounded-lg bg-[#254638] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
                        {isLoading || retrying ? 'Loading…' : 'Retry account details'}
                    </button>
                </section>
            )}

            {data.key ? (
                <Editor key={data.key} {...data} />
            ) : (
                <section className="rounded-lg border border-[#DEDCD4] bg-white p-6">
                    <h2 className="font-serif text-2xl text-[#254638]">Profile unavailable</h2>
                    <p className="mt-2 text-sm text-[#62685E]">An authenticated account ID is required to save your profile safely.</p>
                </section>
            )}
        </div>
    );
}
