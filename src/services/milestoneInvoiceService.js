import axiosClient from './axiosClient';

export const milestoneInvoiceService = {
  getMilestonesByContract: (contractId) => axiosClient.get(`/contracts/${contractId}/milestones`),
  submitMilestone: (id) => axiosClient.post(`/milestones/${id}/submit`),
  approveMilestone: (id) => axiosClient.post(`/milestones/${id}/approve`),
  getInvoicesByContract: (contractId) => axiosClient.get(`/contracts/${contractId}/invoices`),
  createInvoice: (milestoneId, dueDate) =>
    axiosClient.post(`/milestones/${milestoneId}/invoices`, { dueDate }),
  markInvoicePaid: (invoiceId, paidDate, proofFile) => {
    const formData = new FormData();
    formData.append('proof', proofFile);
    return axiosClient.post(`/invoices/${invoiceId}/mark-paid`, formData, {
      params: { paidDate },
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};