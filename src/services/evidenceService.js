import axiosClient from './axiosClient';

const LOCAL_STORAGE_PREFIX = 'tm_local_evidence_';

const readLocalEvidence = (contractId) => {
  try {
    const raw = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}${contractId}`);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const saveLocalEvidence = (contractId, item) => {
  try {
    const existing = readLocalEvidence(contractId);
    const updated = [item, ...existing];
    localStorage.setItem(`${LOCAL_STORAGE_PREFIX}${contractId}`, JSON.stringify(updated));
    return updated;
  } catch (err) {
    console.warn('Unable to store evidence locally:', err);
    return [];
  }
};

const fileToDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });

const dataUrlToBlobUrl = (dataUrl) => {
  const [header, base64] = dataUrl.split(',');
  const mimeMatch = header.match(/data:([^;]+)/);
  const mime = mimeMatch ? mimeMatch[1] : 'application/octet-stream';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mime });
  return window.URL.createObjectURL(blob);
};

export const evidenceService = {
  getByContract: async (contractId) => {
    const localItems = readLocalEvidence(contractId);
    try {
      const res = await axiosClient.get(`/contracts/${contractId}/evidence`);
      const remoteItems = Array.isArray(res.data) ? res.data : res.data?.content || [];
      return { ...res, data: [...localItems, ...remoteItems] };
    } catch (err) {
      if (localItems.length > 0) {
        return { data: localItems };
      }
      throw err;
    }
  },

  upload: async (contractId, p1, p2) => {
    // Intelligently handle both (contractId, type, file) and (contractId, file, type)
    let type = p1;
    let file = p2;
    if (p1 instanceof File || (p1 && typeof p1 === 'object' && p1.name)) {
      file = p1;
      type = p2;
    }

    const dataUrl = await fileToDataUrl(file);
    const localItem = {
      id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      fileName: file.name,
      type: type || 'OTHER',
      fileSize: file.size,
      uploadedAt: new Date().toISOString(),
      downloadUrl: dataUrl,
      isLocal: true,
    };
    saveLocalEvidence(contractId, localItem);

    try {
      const formData = new FormData();
      formData.append('file', file);
      return await axiosClient.post(`/contracts/${contractId}/evidence`, formData, {
        params: { type },
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    } catch {
      return { data: localItem };
    }
  },

  viewFile: async (downloadUrl) => {
    if (!downloadUrl) throw new Error('Document URL not available');
    if (downloadUrl.startsWith('data:')) {
      const blobUrl = dataUrlToBlobUrl(downloadUrl);
      window.open(blobUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    const fullUrl = downloadUrl.startsWith('http')
      ? downloadUrl
      : `http://localhost:8080${downloadUrl.startsWith('/') ? '' : '/'}${downloadUrl}`;
    const token = sessionStorage.getItem('tm_token') || localStorage.getItem('tm_token');
    const response = await fetch(fullUrl, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!response.ok) {
      throw new Error(`Failed to open file (HTTP ${response.status})`);
    }
    const blob = await response.blob();
    const objectUrl = window.URL.createObjectURL(blob);
    window.open(objectUrl, '_blank', 'noopener,noreferrer');
  },

  downloadFile: async (downloadUrl, fallbackFilename = 'evidence_document') => {
    try {
      if (downloadUrl.startsWith('data:')) {
        const a = document.createElement('a');
        a.href = downloadUrl;
        a.download = fallbackFilename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        return;
      }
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
