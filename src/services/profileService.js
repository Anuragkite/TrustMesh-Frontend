import axiosClient from './axiosClient';

export const profileService = {
  getClientMe: () => axiosClient.get('/clients/me'),
  getFreelancerMe: () => axiosClient.get('/freelancers/me'),
  lookupClientByTmCode: (tmCode) => axiosClient.get(`/clients/lookup/${tmCode}`),
  // Optional endpoint if added to backend; falls back gracefully in UI
  searchFreelancers: (skill) => axiosClient.get('/freelancers', { params: { skill } }),
};