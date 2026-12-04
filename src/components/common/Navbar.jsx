import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, LogOut, Search, LayoutDashboard, Copy, Check, Users } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { token, role, profile, logout } = useAuthStore();
  const navigate = useNavigate();
  const [copied, setCopied] = React.useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const copyTmCode = () => {
    if (profile?.tmCode) {
      navigator.clipboard.writeText(profile.tmCode);
      setCopied(true);
      toast.success(`Copied TM-Code: ${profile.tmCode}`);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-6 h-16 flex justify-between items-center">
        <div className="flex items-center gap-6 sm:gap-8">
          <Link to="/" className="flex items-center gap-2 font-bold text-lg text-slate-900 tracking-tight">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-sm">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span>TrustMesh</span>
          </Link>

          <nav className="flex items-center gap-4 text-xs sm:text-sm font-medium text-slate-600">
            {token && (
              <Link to="/dashboard" className="flex items-center gap-1.5 hover:text-indigo-600 transition">
                <LayoutDashboard className="w-4 h-4" /> <span>Dashboard</span>
              </Link>
            )}
            
            <Link to="/talent" className="flex items-center gap-1.5 hover:text-indigo-600 transition">
              <Users className="w-4 h-4" /> <span>Talent Hub</span>
            </Link>

            <Link to="/explore" className="flex items-center gap-1.5 hover:text-indigo-600 transition">
              <Search className="w-4 h-4" /> <span>Client Lookup</span>
            </Link>
          </nav>
        </div>

        {token ? (
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Show Client TM Code chip */}
            {role === 'CLIENT' && profile?.tmCode && (
              <button
                onClick={copyTmCode}
                title="Click to copy your Client TM-Code"
                className="hidden md:flex items-center gap-1.5 bg-slate-900 text-white text-xs px-3 py-1.5 rounded-lg font-mono hover:bg-slate-800 transition shadow-xs"
              >
                <span className="text-slate-400 text-[10px] font-sans font-medium uppercase">TM:</span>
                <span className="font-bold text-indigo-300">{profile.tmCode}</span>
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400 ml-0.5" /> : <Copy className="w-3.5 h-3.5 text-slate-400 ml-0.5" />}
              </button>
            )}

            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold text-slate-900 leading-tight">{profile?.name || 'User'}</p>
              <span className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded ${
                role === 'CLIENT' ? 'bg-indigo-50 text-indigo-700' : 'bg-emerald-50 text-emerald-700'
              }`}>
                {role}
              </span>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-1 text-xs font-semibold text-red-600 bg-red-50 px-3 py-2 rounded-lg hover:bg-red-100 transition"
            >
              <LogOut className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        ) : (
          <Link
            to="/"
            className="text-xs font-semibold bg-slate-900 text-white px-4 py-2 rounded-lg hover:bg-slate-800 shadow-sm"
          >
            Sign In
          </Link>
        )}
      </div>
    </header>
  );
}