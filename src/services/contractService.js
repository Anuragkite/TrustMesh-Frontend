import axiosClient from './axiosClient';

export const contractService = {
  getAll: (params = {}) =>
    axiosClient.get('/contracts', { params: { page: 0, size: 50, ...params } }),
  getById: (id) => axiosClient.get(`/contracts/${id}`),
  create: (payload) => axiosClient.post('/contracts', payload),
  updateTestingStatus: (id, status) =>
    axiosClient.post(`/contracts/${id}/testing-status`, null, { params: { status } }),
  updateProductionStatus: (id, status) =>
    axiosClient.post(`/contracts/${id}/production-status`, null, { params: { status } }),
  submitOutcome: (id) => axiosClient.post(`/contracts/${id}/outcome/submit`),
  confirmOutcome: (id) => axiosClient.post(`/contracts/${id}/outcome/confirm`),
  disputeOutcome: (id) => axiosClient.post(`/contracts/${id}/outcome/dispute`),
  cancel: (id) => axiosClient.post(`/contracts/${id}/cancel`),
};

export const createContract = contractService.create;
export const getContracts = contractService.getAll;
export const getContractById = contractService.getById;