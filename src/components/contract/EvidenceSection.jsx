import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { evidenceService } from '../../services/evidenceService';
import { FileText, Upload, Download, ShieldCheck, CheckCircle2 } from 'lucide-react';

export default function EvidenceSection({ contractId, role, evidenceList: initialEvidence = [], onUpdated }) {
  const [evidenceList, setEvidenceList] = useState(initialEvidence);
  const [file, setFile] = useState(null);
  const [type, setType] = useState('AGREEMENT');
  const [uploading, setUploading] = useState(false);
  const [downloadingId, setDownloadingId] = useState(null);

  const fetchEvidence = async () => {
    try {
      const res = await evidenceService.getByContract(contractId);
      setEvidenceList(res.data || []);
    } catch (err) {
      console.error('Failed to load evidence artifacts:', err);
    }
  };

  useEffect(() => {
    if (contractId) {
      fetchEvidence();
    }
  }, [contractId]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please choose a file to upload');
      return;
    }

    setUploading(true);
    try {
      // Calls evidenceService.upload(contractId, type, file)
      await evidenceService.upload(contractId, type, file);
      toast.success('Document uploaded to Immutable Vault!');
      setFile(null);
      fetchEvidence();
      if (onUpdated) onUpdated();
    } catch (err) {
      const msg = err.response?.data?.detail || err.response?.data?.message || 'Upload failed';
      toast.error(msg);
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (item) => {
    if (!item.downloadUrl) {
      return toast.error('Download link not available');
    }
    setDownloadingId(item.evidenceId);
    try {
      toast.loading(`Fetching ${item.type} artifact...`, { id: 'ev-dl' });
      await evidenceService.downloadFile(
        item.downloadUrl,
        `${item.type.toLowerCase()}_artifact_${item.evidenceId}.pdf`
      );
      toast.success('Document downloaded successfully!', { id: 'ev-dl' });
    } catch (err) {
      toast.error('Failed to download document from backend', { id: 'ev-dl' });
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-indigo-600" /> Immutable Evidence Vault
          </h2>
          <p className="text-xs text-slate-500">
            Cryptographically stored agreements, deliverables, test artifacts, and payment proofs
          </p>
        </div>
        <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-medium">
          {evidenceList.length} Stored {evidenceList.length === 1 ? 'Artifact' : 'Artifacts'}
        </span>
      </div>

      {/* Upload Box: Visible to the Freelancer */}
      {role === 'FREELANCER' ? (
        <form onSubmit={handleUpload} className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-wrap items-center gap-3">
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="text-xs border border-slate-300 rounded-lg px-3 py-2 bg-white font-medium"
          >
            <option value="AGREEMENT">AGREEMENT</option>
            <option value="DELIVERABLE">DELIVERABLE</option>
            <option value="DISPUTE_PROOF">DISPUTE_PROOF</option>
            <option value="OTHER">OTHER</option>
          </select>

          <input
            type="file"
            accept=".pdf,.png,.jpg,.jpeg"
            onChange={(e) => setFile(e.target.files[0])}
            className="text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-200 file:text-slate-700 hover:file:bg-slate-300 cursor-pointer"
          />

          <button
            type="submit"
            disabled={uploading || !file}
            className="inline-flex items-center gap-1.5 bg-slate-900 text-white text-xs px-4 py-2 rounded-lg font-bold hover:bg-slate-800 disabled:opacity-50 transition shadow-xs"
          >
            <Upload className="w-3.5 h-3.5" />
            {uploading ? 'Vaulting...' : 'Upload to Vault'}
          </button>
        </form>
      ) : (
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-500 flex items-center justify-between">
          <span>Client View: Vault is read-only. Verified artifacts uploaded by the Freelancer are listed below.</span>
          <span className="font-semibold text-emerald-700 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Read Verified
          </span>
        </div>
      )}

      {/* Document List */}
      {evidenceList.length === 0 ? (
        <div className="p-8 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
          No evidence artifacts uploaded yet.
        </div>
      ) : (
        <div className="space-y-2">
          {evidenceList.map((item) => (
            <div
              key={item.evidenceId || item.id}
              className="p-3.5 border border-slate-200 rounded-xl flex items-center justify-between text-xs hover:border-slate-300 transition bg-white"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-50 text-indigo-700 rounded-lg">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-800">
                      {item.filename || `${item.type.toLowerCase()}_artifact`}
                    </span>
                    <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-mono font-bold">
                      {item.type}
                    </span>
                  </div>
                  {item.createdAt && (
                    <span className="text-[11px] text-slate-400">
                      Uploaded on: {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3">
                {item.downloadUrl && (
                  <button
                    disabled={downloadingId === item.evidenceId}
                    onClick={() => handleDownload(item)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition disabled:opacity-50"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}