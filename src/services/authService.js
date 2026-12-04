import axiosClient from './axiosClient';

export const authService = {
  login: (payload) => axiosClient.post('/auth/login', payload),
  registerClient: (payload) => axiosClient.post('/auth/register-client', payload),
  registerFreelancer: (payload) => axiosClient.post('/auth/register-freelancer', payload),
};