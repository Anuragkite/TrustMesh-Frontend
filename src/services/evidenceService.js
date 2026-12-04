import axiosClient from './axiosClient';

export const evidenceService = {
  getByContract: (contractId) => axiosClient.get(`/contracts/${contractId}/evidence`),

  upload: (contractId, p1, p2) => {
    // Intelligently handle both (contractId, type, file) and (contractId, file, type)
    let type = p1;
    let file = p2;
    if (p1 instanceof File || (p1 && typeof p1 === 'object' && p1.name)) {
      file = p1;
      type = p2;
    }
    const formData = new FormData();
    formData.append('file', file);
    return axiosClient.post(`/contracts/${contractId}/evidence`, formData, {
      params: { type },
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  downloadFile: async (downloadUrl, fallbackFilename = 'evidence_document') => {
    try {
      const fullUrl = downloadUrl.startsWith('http')
        ? downloadUrl
        : `http://localhost:8080${downloadUrl.startsWith('/') ? '' : '/'}${downloadUrl}`;
      const token = sessionStorage.getItem('tm_token') || localStorage.getItem('tm_token');
      
      const response = await fetch(fullUrl, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch file (HTTP ${response.status})`);
      }

      const blob = await response.blob();
      const objectUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objectUrl;
      a.download = fallbackFilename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(objectUrl);
    } catch (err) {
      console.error('File download failed:', err);
      throw err;
    }
  },
};