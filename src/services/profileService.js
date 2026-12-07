import axiosClient from './axiosClient';

// ============================================================
// TRUSTMESH — PROFILE SERVICE
// ============================================================

export const profileService = {

  // ==========================================================
  // GET AUTHENTICATED CLIENT PROFILE
  // ==========================================================

  getClientMe: () =>
    axiosClient.get('/clients/me'),

  // ==========================================================
  // GET AUTHENTICATED FREELANCER PROFILE
  // ==========================================================

  getFreelancerMe: () =>
    axiosClient.get('/freelancers/me'),

  // ==========================================================
  // CLIENT REPUTATION LOOKUP
  // ==========================================================

  lookupClientByTmCode: (tmCode) => {

    const code = String(tmCode ?? '').trim();

    if (!code) {
      return Promise.reject(
        new Error('Client TM-Code is required.')
      );
    }

    return axiosClient.get(
      `/clients/lookup/${encodeURIComponent(code)}`
    );

  },

  // ==========================================================
  // SEARCH FREELANCERS BY SKILL
  // ==========================================================

  searchFreelancers: (skill) =>
    axiosClient.get('/freelancers', {
      params: {
        skill,
      },
    }),

};