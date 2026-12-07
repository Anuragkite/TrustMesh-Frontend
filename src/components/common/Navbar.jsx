
import React from 'react';
import {
  Link,
  useNavigate,
  useLocation,
} from 'react-router-dom';

import {
  LogOut,
  Search,
  Copy,
  Check,
  ChevronDown,
  Undo2,
  Redo2,
} from 'lucide-react';

import { useAuthStore } from '../../store/useAuthStore';
import toast from 'react-hot-toast';
import { usePersonalProfile } from '../../store/usePersonalProfile';

// TrustMesh workspace navigation — forest, ivory and brass.

// ============================================================
// REUSABLE PROFILE AVATAR
// ============================================================

function ProfileAvatar({ profile, role, size = 'md' }) {
  const imageUrl =
    profile?.avatarUrl ??
    profile?.profileImageUrl ??
    profile?.profilePictureUrl ??
    profile?.photoUrl ??
    null;

  const [imageFailed, setImageFailed] = React.useState(false);

  React.useEffect(() => {
    setImageFailed(false);
  }, [imageUrl]);

  const initials =
    profile?.name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((name) => name[0]?.toUpperCase())
      .join('') || 'U';

  const sizeClass = {
    sm: 'w-7 h-7 text-[10px]',
    md: 'w-9 h-9 text-xs',
    lg: 'w-12 h-12 text-sm',
  }[size] || 'w-9 h-9 text-xs';

  return (
    <div
      className={`
        ${sizeClass}
        relative shrink-0
        rounded-full overflow-hidden
        flex items-center justify-center
        font-semibold
        border border-[#DEDCD4]
        ${role === 'CLIENT'
          ? 'bg-[#F3EDE1] text-[#254638]'
          : 'bg-[#E8EEE7] text-[#38634D]'
        }
      `}
    >
      {imageUrl && !imageFailed ? (
        <img
          src={imageUrl}
          alt={`${profile?.name || 'User'} profile`}
          className="w-full h-full object-cover"
          onError={() => setImageFailed(true)}
          referrerPolicy="no-referrer"
        />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  );
}


// ============================================================
// MAIN NAVBAR
// ============================================================

export default function Navbar() {
  const { token, role, logout, profile: authProfile } = useAuthStore();
  const { profile: personalProfile, canUndo, canRedo, undo, redo } = usePersonalProfile();
  const profile = { ...authProfile, ...personalProfile, tmCode: authProfile?.tmCode ?? personalProfile?.tmCode };

  const navigate = useNavigate();
  const location = useLocation();

  const [copied, setCopied] = React.useState(false);
  const [profileOpen, setProfileOpen] = React.useState(false);
  const [plusOpen, setPlusOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');

  const profileRef = React.useRef(null);
  const plusRef = React.useRef(null);
  const copyTimeoutRef = React.useRef(null);

  // Authentication and role checks

  const isAuthenticated = Boolean(token);

  const isFreelancer =
    isAuthenticated && role === 'FREELANCER';

  const isClient =
    isAuthenticated && role === 'CLIENT';

  const roleLabel = isClient
    ? 'Client'
    : isFreelancer
      ? 'Freelancer'
      : role || 'User';


  // ==========================================================
  // LOGOUT
  // ==========================================================

  const handleLogout = () => {
    setProfileOpen(false);

    logout();

    navigate('/', { replace: true });
  };


  // ==========================================================
  // COPY CLIENT TM-CODE
  // ==========================================================

  const copyTmCode = async () => {
    if (!profile?.tmCode) return;

    try {
      await navigator.clipboard.writeText(profile.tmCode);

      setCopied(true);

      toast.success(`Copied TM-Code: ${profile.tmCode}`);

      clearTimeout(copyTimeoutRef.current);

      copyTimeoutRef.current = setTimeout(() => {
        setCopied(false);
      }, 2000);

    } catch {
      toast.error('Unable to copy TM-Code');
    }
  };


  // ==========================================================
  // CLOSE DROPDOWN ON OUTSIDE CLICK
  // ==========================================================

  React.useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }
      if (
        plusRef.current &&
        !plusRef.current.contains(event.target)
      ) {
        setPlusOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setProfileOpen(false);
        setPlusOpen(false);
      }
    };

    document.addEventListener(
      'mousedown',
      handleOutsideClick
    );

    document.addEventListener(
      'keydown',
      handleEscape
    );

    return () => {
      document.removeEventListener(
        'mousedown',
        handleOutsideClick
      );

      document.removeEventListener(
        'keydown',
        handleEscape
      );

      clearTimeout(copyTimeoutRef.current);
    };
  }, []);


  // Close menus when changing pages

  React.useEffect(() => {
    setProfileOpen(false);
    setPlusOpen(false);
  }, [location.pathname, location.hash]);


  const runHistory = (direction) => {
    try {
      if (direction === 'undo') {
        if (canUndo) {
          const changed = undo();
          if (changed) toast.success('Profile edit undone');
        } else {
          navigate(-1);
        }
      } else {
        if (canRedo) {
          const changed = redo();
          if (changed) toast.success('Profile edit restored');
        } else {
          navigate(1);
        }
      }
    } catch (error) {
      toast.error(error.message || 'Unable to restore profile edit');
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) {
      navigate('/talent');
      return;
    }
    if (/^TM-/i.test(q)) {
      navigate(`/explore?tmCode=${encodeURIComponent(q.toUpperCase())}`);
    } else {
      navigate(`/talent?q=${encodeURIComponent(q)}`);
    }
  };

  const navigationItems = [
    { label: 'Overview', path: '/' },
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Talent Hub', path: '/talent' },
    { label: 'My Profile', path: '/profile' },
    ...(isFreelancer ? [{ label: 'Client Lookup', path: '/explore' }] : []),
  ];

  const isSelected = (path) => location.pathname === path || (path === '/talent' && location.pathname.startsWith('/freelancers/')) || (path === '/dashboard' && location.pathname.startsWith('/contracts/'));
  const closeMenus = () => setProfileOpen(false);
  const goToSection = () => closeMenus();

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F5] border-b border-[#DEDCD4] text-[#292D27]" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      <style>{`
        .tm-nav-tab { transition: color 160ms, background-color 160ms; }
        .tm-nav-tab:focus-visible, .tm-nav-action:focus-visible { outline: 2px solid #38634D; outline-offset: 2px; }
        @keyframes tm-nav-menu { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }
        .tm-nav-dropdown { animation: tm-nav-menu 160ms ease-out; }
        @media (prefers-reduced-motion: reduce) { .tm-nav-tab, .tm-nav-dropdown { transition: none; animation: none; } }
      `}</style>
      <div className="px-4 sm:px-6 flex flex-wrap items-start gap-x-4 gap-y-2 py-3">
        <Link to="/" className="shrink-0 mt-0.5 flex items-center justify-center w-11 h-11 rounded-md bg-[#254638] text-[#FAF9F5] font-serif text-2xl tracking-tight" aria-label="TrustMesh home">
          <span aria-hidden="true">T<span className="text-[#CFB780]">.</span></span>
        </Link>
        <div className="flex-1 min-w-0">
          <Link to="/" className="block text-lg sm:text-xl font-semibold tracking-tight text-[#254638] truncate">
            TrustMesh{isAuthenticated ? ' Workspace' : ''}
          </Link>
          {isAuthenticated ? (
            <nav aria-label="Workspace navigation" className="hidden lg:flex flex-wrap items-center gap-x-5 mt-1">
              {navigationItems.map(({ label, path }) => (
                <Link key={path} to={path} onClick={() => goToSection(path)}
                  aria-current={isSelected(path) ? 'page' : undefined}
                  className={`tm-nav-tab whitespace-nowrap text-[13px] font-medium py-2 border-b-2 ${isSelected(path) ? 'text-[#254638] border-[#B49A67]' : 'text-[#62685E] border-transparent hover:text-[#254638]'}`}>
                  {label}
                </Link>
              ))}
            </nav>
          ) : <p className="text-xs text-[#62685E]">Professional collaboration</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 max-w-full self-center">
          {isAuthenticated ? (
            <>
              {/* Undo / Redo: profile edit history when available, otherwise browser navigation */}
              <div role="group" aria-label="History navigation"
                className="flex items-center rounded-md border border-[#DEDCD4] bg-white divide-x divide-[#DEDCD4]">
                <button type="button" onClick={() => runHistory('undo')}
                  title={canUndo ? 'Undo last saved profile edit' : 'Go back'} aria-label={canUndo ? 'Undo last saved profile edit' : 'Go back'}
                  className="tm-nav-action flex items-center justify-center w-9 h-9 text-[#254638] hover:bg-[#E7E9DF] transition-colors">
                  <Undo2 size={17} strokeWidth={1.7} />
                </button>
                <button type="button" onClick={() => runHistory('redo')}
                  title={canRedo ? 'Redo last undone profile edit' : 'Go forward'} aria-label={canRedo ? 'Redo last undone profile edit' : 'Go forward'}
                  className="tm-nav-action flex items-center justify-center w-9 h-9 text-[#254638] hover:bg-[#E7E9DF] transition-colors">
                  <Redo2 size={17} strokeWidth={1.7} />
                </button>
              </div>
              <form onSubmit={handleSearchSubmit} className="flex items-center rounded-md border border-[#DEDCD4] bg-[#F1F2EC] focus-within:border-[#64806B] focus-within:bg-white transition-colors">
                <button type="submit" aria-label="Search talent" className="pl-2.5 pr-1.5 py-2 text-[#62685E] hover:text-[#254638]">
                  <Search className="w-4 h-4" />
                </button>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search talent or TM-Code..."
                  aria-label="Search talent or client TM-Code"
                  className="w-24 sm:w-36 xl:w-44 bg-transparent pr-2.5 py-1.5 text-xs text-[#292D27] placeholder:text-[#62685E] focus:outline-none"
                />
              </form>
              <div className="relative" ref={plusRef}>
                <button
                  type="button"
                  onClick={() => setPlusOpen((v) => !v)}
                  aria-expanded={plusOpen}
                  title="Quick actions"
                  aria-label="Quick actions"
                  className="tm-nav-action flex items-center justify-center w-9 h-9 rounded-md bg-[#254638] text-white hover:bg-[#19382B] transition-colors"
                >
                  <span className="text-xl leading-none">+</span>
                </button>
                {plusOpen && (
                  <div className="tm-nav-dropdown absolute right-0 top-full mt-2 w-52 rounded-lg border border-[#DEDCD4] bg-[#FAF9F5] shadow-[0_8px_24px_rgba(37,70,56,0.10)] z-50 p-1.5 space-y-1">
                    <Link
                      to="/talent"
                      onClick={() => setPlusOpen(false)}
                      className="block px-3 py-2 rounded-md text-xs font-medium text-[#292D27] hover:bg-[#E7E9DF] hover:text-[#254638]"
                    >
                      Find & Propose Talent
                    </Link>
                    <Link
                      to="/dashboard"
                      onClick={() => setPlusOpen(false)}
                      className="block px-3 py-2 rounded-md text-xs font-medium text-[#292D27] hover:bg-[#E7E9DF] hover:text-[#254638]"
                    >
                      {isFreelancer ? 'Contract Workspace' : 'View Contracts'}
                    </Link>
                    {isFreelancer && (
                      <Link
                        to="/explore"
                        onClick={() => setPlusOpen(false)}
                        className="block px-3 py-2 rounded-md text-xs font-medium text-[#292D27] hover:bg-[#E7E9DF] hover:text-[#254638]"
                      >
                        Client Reputation Lookup
                      </Link>
                    )}
                  </div>
                )}
              </div>
              {isClient && profile?.tmCode && (
                <button type="button" onClick={copyTmCode} className="hidden xl:flex gap-2 items-center px-3 py-2 rounded-md border border-[#DEDCD4] text-xs font-mono text-[#254638]" title="Copy Client TM-Code">
                  {profile.tmCode}{copied ? <Check className="w-4 h-4 text-[#38634D]" /> : <Copy className="w-4 h-4" />}
                </button>
              )}
              <div className="relative border-l border-[#DEDCD4] pl-2" ref={profileRef}>
                <button type="button" onClick={() => setProfileOpen(v => !v)} aria-expanded={profileOpen} aria-label="Account menu" className="tm-nav-action flex items-center gap-2 p-1 rounded-md hover:bg-[#F1F2EC]">
                  <ProfileAvatar profile={profile} role={role} />
                  <ChevronDown className="hidden sm:block w-3.5 h-3.5 text-[#62685E]" />
                </button>
                {profileOpen && (
                  <div className="tm-nav-dropdown absolute right-0 top-full mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-lg border border-[#DEDCD4] bg-[#FAF9F5] shadow-[0_8px_24px_rgba(37,70,56,0.10)] z-50">
                    <div className="flex items-center gap-3 p-4 border-b border-[#DEDCD4]">
                      <ProfileAvatar profile={profile} role={role} size="lg" />
                      <div className="min-w-0"><p className="font-semibold text-sm break-words">{profile?.name || 'User'}</p><p className="text-xs text-[#38634D]">{roleLabel}</p>{profile?.email && <p className="text-xs text-[#62685E] break-all">{profile.email}</p>}</div>
                    </div>
                    {isClient && profile?.tmCode && <button type="button" onClick={copyTmCode} className="w-full flex items-center gap-2 px-4 py-3 border-b border-[#DEDCD4] text-xs font-mono text-[#254638]"><span className="flex-1 text-left break-all">{profile.tmCode}</span>{copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}</button>}
                    <div className="p-2 space-y-1">
                      {navigationItems.map(({ label, path }) => <Link key={path} to={path} onClick={() => goToSection(path)} className="block px-3 py-2 rounded-md text-sm hover:bg-[#F1F2EC]">{label}</Link>)}
                      <button type="button" onClick={handleLogout} className="w-full flex gap-2 items-center px-3 py-2 text-sm text-[#B91C1C] rounded-md hover:bg-red-50"><LogOut className="w-4 h-4" /> Logout</button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : <Link to="/auth" className="bg-[#254638] text-white rounded-md px-4 py-2 text-sm font-medium">Sign In</Link>}
        </div>
        {isAuthenticated && <nav aria-label="Workspace navigation on mobile" className="lg:hidden w-full flex gap-4 overflow-x-auto whitespace-nowrap">
          {navigationItems.map(({ label, path }) => <Link key={path} to={path} onClick={() => goToSection(path)}
            aria-current={isSelected(path) ? 'page' : undefined}
            className={`tm-nav-tab text-xs font-medium border-b-2 py-2 shrink-0 ${isSelected(path) ? 'border-[#B49A67] text-[#254638]' : 'border-transparent text-[#62685E]'}`}>{label}</Link>)}
        </nav>}
      </div>
    </header>
  );
}
