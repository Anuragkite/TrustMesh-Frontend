import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from './store/useAuthStore';
import Navbar from './components/common/Navbar';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import ContractDetailPage from './pages/ContractDetailPage';
import ExploreLookupPage from './pages/ExploreLookupPage';
import TalentHubPage from './pages/TalentHubPage';
import FreelancerProfilePage from './pages/FreelancerProfilePage';

export default function App() {
  const token = useAuthStore((s) => s.token);
  const role = useAuthStore((s) => s.role);
  const fetchProfile = useAuthStore((s) => s.fetchProfile);

  useEffect(() => {
    if (token) {
      fetchProfile();
    }
  }, [token, fetchProfile]);

  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 antialiased">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={token ? <Navigate to="/dashboard" /> : <AuthPage />} />
            <Route path="/dashboard" element={token ? <DashboardPage /> : <Navigate to="/" />} />
            <Route path="/contracts/:id" element={token ? <ContractDetailPage /> : <Navigate to="/" />} />
            <Route path="/explore" element={<ExploreLookupPage />} />
            
            {/* Talent Hub: Discover vetted freelancers */}
            <Route 
              path="/talent" 
              element={token ? <TalentHubPage /> : <Navigate to="/" replace />} 
            />
            
            {/* Authenticated user profile view */}
            <Route 
              path="/freelancers/:id" 
              element={token ? <FreelancerProfilePage /> : <Navigate to="/" replace />} 
            />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}