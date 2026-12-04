import axiosClient from './axiosClient';

export const alertService = {
  getAll: (unreadOnly = false) =>
    axiosClient.get('/alerts', { params: { unreadOnly, page: 0, size: 20 } }),
  markRead: (id) => axiosClient.patch(`/alerts/${id}/read`),
};