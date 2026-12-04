// src/store/useAuthStore.js
import { create } from 'zustand';
import { profileService } from '../services/profileService';

export const useAuthStore = create((set, get) => ({
  token: sessionStorage.getItem('tm_token') || localStorage.getItem('tm_token') || null,
  role: sessionStorage.getItem('tm_role') || localStorage.getItem('tm_role') || 'CLIENT',
  userId: sessionStorage.getItem('tm_userId') || localStorage.getItem('tm_userId') || null,
  profile: JSON.parse(sessionStorage.getItem('tm_profile') || localStorage.getItem('tm_profile') || 'null'),

  // Local cache of milestones per contractId for smooth MVP demo
  milestoneCache: JSON.parse(localStorage.getItem('tm_milestones') || '{}'),

  setAuth: (token, role, userId) => {
    sessionStorage.setItem('tm_token', token);
    localStorage.setItem('tm_token', token);
    sessionStorage.setItem('tm_role', role);
    localStorage.setItem('tm_role', role);
    if (userId) {
      sessionStorage.setItem('tm_userId', userId);
      localStorage.setItem('tm_userId', userId);
    }
    set({ token, role, userId });
    // Proactively fetch and populate user profile
    get().fetchProfile();
  },

  setProfile: (profile) => {
    sessionStorage.setItem('tm_profile', JSON.stringify(profile));
    localStorage.setItem('tm_profile', JSON.stringify(profile));
    set({ profile });
  },

  fetchProfile: async () => {
    const { token, role } = get();
    if (!token) return null;
    try {
      const res = role === 'CLIENT'
        ? await profileService.getClientMe()
        : await profileService.getFreelancerMe();
      if (res?.data) {
        get().setProfile(res.data);
        return res.data;
      }
    } catch (err) {
      console.warn('Failed to fetch profile:', err);
    }
    return null;
  },

  cacheMilestones: (contractId, milestones) => {
    const current = get().milestoneCache;
    const updated = { ...current, [contractId]: milestones };
    localStorage.setItem('tm_milestones', JSON.stringify(updated));
    set({ milestoneCache: updated });
  },

  logout: () => {
    sessionStorage.removeItem('tm_token');
    sessionStorage.removeItem('tm_role');
    sessionStorage.removeItem('tm_userId');
    sessionStorage.removeItem('tm_profile');
    localStorage.removeItem('tm_token');
    localStorage.removeItem('tm_role');
    localStorage.removeItem('tm_userId');
    localStorage.removeItem('tm_profile');
    set({ token: null, role: 'CLIENT', userId: null, profile: null });
  },
}));