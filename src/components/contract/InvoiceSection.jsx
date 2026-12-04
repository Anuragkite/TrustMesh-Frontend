import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { milestoneInvoiceService } from '../../services/milestoneInvoiceService';
import { evidenceService } from '../../services/evidenceService';
import StatusBadge from '../common/StatusBadge';
import { FileCheck, Download, Upload, DollarSign, CheckCircle } from 'lucide-react';

export default function InvoiceSection({ invoices, role, evidenceList = [], onUpdated }) {
  const [paidDate, setPaidDate] = useState(new Date().toISOString().split('T')[0]);
  const [proofFile, setProofFile] = useState(null);
  const [submittingId, setSubmittingId] = useState(null);

  const handleMarkPaid = async (invoiceId) => {
    if (!proofFile) {
      return toast.error('Please attach a payment receipt or proof file first');
    }
    setSubmittingId(invoiceId);
    try {
      await milestoneInvoiceService.markInvoicePaid(invoiceId, paidDate, proofFile);
      toast.success(`Invoice #${invoiceId} marked as PAID with cryptographic proof!`);
      setProofFile(null);
      if (onUpdated) onUpdated();
    } catch (err) {
      const msg = err.response?.data?.detail || err.response?.data?.message || 'Failed to mark invoice paid';
      toast.error(msg);
    } finally {
      setSubmittingId(null);
    }
  };

  const handleDownloadProof = async (proofEvidence) => {
    if (!proofEvidence?.downloadUrl) {
      return toast.error('Proof download URL not available');
    }
    try {
      toast.loading('Fetching verified payment proof...', { id: 'proof-dl' });
      await evidenceService.downloadFile(
        proofEvidence.downloadUrl,
        `payment_proof_${proofEvidence.evidenceId}.pdf`
      );
      toast.success('Payment proof downloaded successfully!', { id: 'proof-dl' });
    } catch (err) {
      toast.error('Failed to download payment proof file', { id: 'proof-dl' });
    }
  };

  // Find payment proof from evidenceList
  const paymentProofEvidences = evidenceList.filter((e) => e.type === 'PAYMENT_PROOF');

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Invoices & Payment Verification</h2>
          <p className="text-xs text-slate-500">
            Cryptographically linked payment receipts and settlement ledger
          </p>
        </div>
        <span className="text-xs text-slate-500 font-medium">
          {invoices.length} {invoices.length === 1 ? 'Invoice' : 'Invoices'}
        </span>
      </div>

      {invoices.length === 0 ? (
        <div className="p-8 border border-dashed border-slate-200 rounded-xl text-center text-sm text-slate-400">
          No invoices generated yet. Once a milestone is approved, the freelancer can generate an invoice.
        </div>
      ) : (
        <div className="space-y-3">
          {invoices.map((inv, idx) => {
            const isPaid = inv.status === 'PAID';
            const matchedProof = paymentProofEvidences[idx] || paymentProofEvidences[0];
            const isSubmitting = submittingId === inv.invoiceId;

            return (
              <div
                key={inv.invoiceId}
                className="p-4 border border-slate-200 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-slate-300 transition bg-white"
              >
                <div className="space-y-1 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">Invoice #{inv.invoiceId}</span>
                    <span className="text-xs text-slate-400 font-mono">(Milestone #{inv.milestoneId})</span>
                    <StatusBadge value={inv.status} />
                  </div>
                  <p className="text-xs text-slate-600 flex flex-wrap items-center gap-3">
                    <span>
                      Amount: <strong className="text-slate-900">${inv.amount}</strong>
                    </span>
                    <span>•</span>
                    <span>Due: <strong>{inv.dueDate}</strong></span>
                    {inv.paidDate && (
                      <>
                        <span>•</span>
                        <span className="text-emerald-700 font-semibold flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5" /> Paid on: {inv.paidDate}
                        </span>
                      </>
                    )}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {/* If Paid, show download payment proof button */}
                  {isPaid && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-lg font-medium flex items-center gap-1">
                        <FileCheck className="w-3.5 h-3.5" /> Settlement Verified
                      </span>
                      {matchedProof && (
                        <button
                          onClick={() => handleDownloadProof(matchedProof)}
                          className="inline-flex items-center gap-1.5 text-xs bg-slate-900 text-white px-3 py-1.5 rounded-lg hover:bg-slate-800 transition font-medium shadow-xs"
                          title="Download payment receipt proof"
                        >
                          <Download className="w-3.5 h-3.5 text-indigo-300" />
                          <span>Fetch Proof File</span>
                        </button>
                      )}
                    </div>
                  )}

                  {/* If PENDING, allow Freelancer to mark paid with proof file */}
                  {!isPaid && role === 'FREELANCER' && (
                    <div className="flex flex-wrap items-center gap-2 text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                      <div className="flex items-center gap-1">
                        <span className="text-[11px] text-slate-500 font-medium">Paid Date:</span>
                        <input
                          type="date"
                          value={paidDate}
                          onChange={(e) => setPaidDate(e.target.value)}
                          className="p-1 border border-slate-300 rounded-md text-xs bg-white"
                        />
                      </div>

                      <div className="flex items-center gap-1">
                        <input
                          type="file"
                          accept=".pdf,.png,.jpg,.jpeg"
                          onChange={(e) => setProofFile(e.target.files[0])}
                          className="text-xs text-slate-600 max-w-[190px] file:mr-1 file:py-1 file:px-2 file:rounded file:border-0 file:text-[11px] file:font-semibold file:bg-slate-200 file:text-slate-700"
                        />
                      </div>

                      <button
                        disabled={isSubmitting}
                        onClick={() => handleMarkPaid(inv.invoiceId)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg font-bold transition disabled:opacity-50 flex items-center gap-1 shadow-xs"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        {isSubmitting ? 'Verifying...' : 'Attach Proof & Mark Paid'}
                      </button>
                    </div>
                  )}

                  {!isPaid && role === 'CLIENT' && (
                    <span className="text-xs text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg font-medium">
                      Awaiting Payment Proof Settlement
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}