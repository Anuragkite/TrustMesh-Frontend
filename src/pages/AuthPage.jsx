import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authService } from '../services/authService';
import { useAuthStore } from '../store/useAuthStore';

export default function AuthPage() {
  const [mode, setMode] = useState('LOGIN');
  const [role, setRole] = useState('CLIENT');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [skills, setSkills] = useState('');

  const setAuth = useAuthStore((s) => s.setAuth);
  const setProfile = useAuthStore((s) => s.setProfile);
  const fetchProfile = useAuthStore((s) => s.fetchProfile);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (mode === 'LOGIN') {
        const res = await authService.login({ email, password, role });
        setAuth(res.data.token, res.data.role, res.data.userId);
        await fetchProfile();
        toast.success(`Logged in as ${res.data.role}`);
      } else if (mode === 'REGISTER_CLIENT') {
        const res = await authService.registerClient({ name, email, password, companyName });
        setAuth(res.data.token, 'CLIENT', res.data.clientId);
        setProfile({
          clientId: res.data.clientId,
          tmCode: res.data.tmCode,
          name,
          email,
          companyName,
        });
        toast.success(`Client registered! TM-Code: ${res.data.tmCode}`);
      } else {
        const res = await authService.registerFreelancer({ name, email, password, skills });
        setAuth(res.data.token, 'FREELANCER', res.data.freelancerId);
        setProfile({
          freelancerId: res.data.freelancerId,
          name,
          email,
          skills,
        });

        // Store into registered talent pool so client search finds them immediately
        try {
          const pool = JSON.parse(localStorage.getItem('tm_registered_freelancers') || '[]');
          const newF = {
            freelancerId: res.data.freelancerId || Date.now(),
            name,
            email,
            skills,
            title: 'Full Stack Engineer',
            jobSuccessScore: 100,
            verifiedContracts: 0,
            completedContracts: 0,
            onTimeDelivery: '100%',
            rating: 5.0,
          };
          const updated = [newF, ...pool.filter((p) => p.email !== email)];
          localStorage.setItem('tm_registered_freelancers', JSON.stringify(updated));
        } catch {
          // ignore
        }

        toast.success('Freelancer account created!');
      }
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.detail || err.response?.data?.message || 'Authentication failed');
    }
  };


  return (
    <div className="min-h-[82vh] flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 w-full max-w-md">
        <h1 className="text-2xl font-bold text-center">Welcome to TrustMesh</h1>
        <p className="text-xs text-slate-500 text-center mt-1 mb-6">
          Tab-isolated session active — test Client & Freelancer side-by-side in separate tabs!
        </p>

        <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl mb-6 text-xs font-semibold">
          {[
            ['LOGIN', 'Sign In'],
            ['REGISTER_CLIENT', 'New Client'],
            ['REGISTER_FREELANCER', 'New Freelancer'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setMode(key)}
              className={`py-2 rounded-lg transition ${
                mode === key ? 'bg-white shadow-xs text-slate-900' : 'text-slate-500'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          {mode === 'LOGIN' && (
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full p-2.5 border rounded-lg bg-white"
              >
                <option value="CLIENT">CLIENT</option>
                <option value="FREELANCER">FREELANCER</option>
              </select>
            </div>
          )}

          {mode !== 'LOGIN' && (
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-2.5 border rounded-lg"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-2.5 border rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-2.5 border rounded-lg"
            />
          </div>

          {mode === 'REGISTER_CLIENT' && (
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Company Name</label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full p-2.5 border rounded-lg"
              />
            </div>
          )}

          {mode === 'REGISTER_FREELANCER' && (
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                Skills (comma-separated)
              </label>
              <input
                type="text"
                required
                placeholder="Web Developer, React, Spring Boot"
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                className="w-full p-2.5 border rounded-lg"
              />
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-slate-900 text-white py-2.5 rounded-xl font-semibold hover:bg-slate-800 transition"
          >
            {mode === 'LOGIN' ? 'Sign In' : 'Register & Continue'}
          </button>
        </form>
      </div>
    </div>
  );
}