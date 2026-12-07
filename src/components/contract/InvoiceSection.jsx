import React, { useState, useRef } from 'react';
import toast from 'react-hot-toast';

import {
  Receipt,
  FileCheck,
  Download,
  Upload,
  CalendarDays,
  CheckCircle2,
  Clock,
  Loader2,
  Paperclip,
  AlertCircle,
} from 'lucide-react';

import { milestoneInvoiceService } from '../../services/milestoneInvoiceService';
import { evidenceService } from '../../services/evidenceService';

import StatusBadge from '../common/StatusBadge';

// ============================================================
// TRUSTMESH — INVOICE MANAGEMENT
// ============================================================

const money = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

function formatAmount(amount) {
  if (
    amount == null ||
    amount === '' ||
    !Number.isFinite(Number(amount))
  ) {
    return 'Not specified';
  }

  return money.format(Number(amount));
}

function today() {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

function formatDate(value) {
  if (!value) return 'Not specified';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

function sameId(a, b) {
  return a != null &&
    b != null &&
    String(a) === String(b);
}

// ============================================================
// MATCH PAYMENT PROOF TO THE CORRECT INVOICE
// ============================================================

function findPaymentProof(invoice, evidenceList) {
  const proofs = evidenceList.filter(
    (item) => item.type === 'PAYMENT_PROOF'
  );

  const proofId =
    invoice.paymentProofEvidenceId ??
    invoice.proofEvidenceId;

  if (proofId != null) {
    return proofs.find((item) =>
      sameId(
        item.evidenceId ?? item.id,
        proofId
      )
    );
  }

  const matches = proofs.filter((item) =>
    sameId(
      item.invoiceId ?? item.invoice?.invoiceId,
      invoice.invoiceId
    )
  );

  return matches.length === 1
    ? matches[0]
    : null;
}

// ============================================================
// SUMMARY METRIC
// ============================================================

function SummaryMetric({
  label,
  value,
  background = '#FAF9F5',
  color = '#254638',
}) {
  return (
    <div
      className="min-w-0 p-4 sm:p-5"
      style={{ backgroundColor: background }}
    >
      <p className="text-xs text-[#62695F]">
        {label}
      </p>

      <p
        className="
          font-serif
          text-2xl sm:text-3xl
          tracking-tight
          tabular-nums
          mt-2
          break-words
        "
        style={{ color }}
      >
        {value}
      </p>
    </div>
  );
}

// ============================================================
// MAIN INVOICE SECTION
// ============================================================

export default function InvoiceSection({
  invoices = [],
  role,
  evidenceList = [],
  onUpdated,
}) {
  const records = Array.isArray(invoices)
    ? invoices
    : [];

  const evidence = Array.isArray(evidenceList)
    ? evidenceList
    : [];

  // Every invoice maintains independent input values.

  const [paymentForms, setPaymentForms] = useState({});
  const [submittingId, setSubmittingId] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);

  const [fileVersions, setFileVersions] = useState({});

  const operationLock = useRef(false);
  const downloadLock = useRef(false);

  // ==========================================================
  // COMPUTED FINANCIAL SUMMARY
  // ==========================================================

  const sumAmounts = (items) => {
    if (items.some((item) =>
      item.amount == null ||
      item.amount === '' ||
      !Number.isFinite(Number(item.amount))
    )) {
      return null;
    }

    return items.reduce(
      (sum, item) => sum + Number(item.amount),
      0
    );
  };

  const paidInvoices = records.filter(
    (invoice) => invoice.status === 'PAID'
  );

  const unpaidInvoices = records.filter(
    (invoice) => invoice.status !== 'PAID'
  );

  const totalAmount = sumAmounts(records);
  const paidAmount = sumAmounts(paidInvoices);
  const outstandingAmount = sumAmounts(unpaidInvoices);

  // ==========================================================
  // UPDATE INDIVIDUAL INVOICE FORM
  // ==========================================================

  function updatePaymentForm(invoiceId, values) {
    setPaymentForms((previous) => ({
      ...previous,

      [invoiceId]: {
        paidDate: today(),
        proofFile: null,
        ...previous[invoiceId],
        ...values,
      },
    }));
  }

  // ==========================================================
  // MARK INVOICE AS PAID
  // ==========================================================

  const handleMarkPaid = async (invoiceId) => {
    if (
      operationLock.current ||
      role !== 'FREELANCER'
    ) {
      return;
    }

    if (invoiceId == null) {
      return toast.error('Invoice ID is unavailable');
    }

    const invoice = records.find((item) =>
      sameId(item.invoiceId, invoiceId)
    );

    if (!invoice || invoice.status === 'PAID') {
      return toast.error('Invoice is unavailable or already paid');
    }

    const form = paymentForms[invoiceId] || {};

    const paidDate = form.paidDate ?? today();
    const proofFile = form.proofFile;

    if (!paidDate) {
      return toast.error('Please select a payment date');
    }

    if (paidDate > today()) {
      return toast.error('Payment date cannot be in the future');
    }

    if (!proofFile) {
      return toast.error(
        'Please attach a payment receipt or proof file first'
      );
    }

    if (!/\.(pdf|png|jpe?g)$/i.test(proofFile.name)) {
      return toast.error(
        'Please choose a PDF, PNG or JPG file'
      );
    }

    const confirmed = window.confirm(
      `Mark invoice #${invoiceId} as paid using the attached proof? Please verify the payment details before continuing.`
    );

    if (!confirmed) return;

    operationLock.current = true;
    setSubmittingId(invoiceId);

    try {
      // Existing backend API — unchanged.

      await milestoneInvoiceService.markInvoicePaid(
        invoiceId,
        paidDate,
        proofFile
      );

      toast.success(
        `Invoice #${invoiceId} marked as PAID with payment proof!`
      );

      updatePaymentForm(invoiceId, {
        proofFile: null,
      });

      // Reset the browser's file input.

      setFileVersions((previous) => ({
        ...previous,
        [invoiceId]: (previous[invoiceId] || 0) + 1,
      }));

      try {
        await onUpdated?.();
      } catch {
        toast.error(
          'Payment recorded, but the workspace could not refresh'
        );
      }

    } catch (err) {
      toast.error(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        'Failed to mark invoice paid'
      );

    } finally {
      operationLock.current = false;
      setSubmittingId(null);
    }
  };

  // ==========================================================
  // DOWNLOAD PAYMENT PROOF
  // ==========================================================

  const handleDownloadProof = async (proofEvidence) => {
    if (downloadLock.current) return;

    if (!proofEvidence?.downloadUrl) {
      return toast.error(
        'Proof download URL not available'
      );
    }

    const evidenceId =
      proofEvidence.evidenceId ??
      proofEvidence.id;

    const extension =
      proofEvidence.filename?.match(/\.(pdf|png|jpe?g)$/i)?.[0] ||
      '';

    const filename =
      proofEvidence.filename ||
      `payment_proof_${evidenceId ?? 'document'}${extension}`;

    downloadLock.current = true;
    setDownloadingId(evidenceId ?? proofEvidence.downloadUrl);

    const toastId = toast.loading(
      'Fetching payment proof...'
    );

    try {
      await evidenceService.downloadFile(
        proofEvidence.downloadUrl,
        filename
      );

      toast.success(
        'Payment proof downloaded successfully!',
        { id: toastId }
      );

    } catch {
      toast.error(
        'Failed to download payment proof file',
        { id: toastId }
      );

    } finally {
      downloadLock.current = false;
      setDownloadingId(null);
    }
  };

  // ==========================================================
  // INVOICE WORKSPACE
  // ==========================================================

  return (
    <section
      aria-label="Invoices and payment verification"
      className="
        bg-white
        border border-[#DEDDD4]
        rounded-lg
        p-4 sm:p-6
        text-[#292D27]
        min-w-0
      "
    >
      <style>{`
        @keyframes tm-invoice-enter {
          from {
            opacity: 0;
            transform: translateY(5px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .tm-invoice-enter {
          animation: tm-invoice-enter 350ms ease-out both;
        }

        @media (prefers-reduced-motion: reduce) {
          .tm-invoice-enter {
            animation: none;
          }
        }
      `}</style>

      {/* SECTION HEADER */}

      <div className="flex flex-wrap justify-between items-start gap-4">

        <div>

          <span className="
            text-[10px]
            uppercase tracking-[0.17em]
            font-semibold
            text-[#80632F]
          ">
            Financial records
          </span>

          <h2 className="
            font-serif
            text-2xl sm:text-3xl
            text-[#254638]
            tracking-tight
            mt-2
          ">
            Invoices & payments
          </h2>

          <p className="text-sm text-[#62695F] mt-2 leading-relaxed">
            Payment receipts, supporting cryptographic proof
            records and settlement history.
          </p>

        </div>

        <div className="
          flex items-center gap-2
          bg-[#E7E9DF]
          text-[#254638]
          rounded-md
          px-3 py-2
          text-xs
          font-medium
        ">
          <Receipt size={15} strokeWidth={1.6} />

          {records.length}
          {' '}
          {records.length === 1 ? 'Invoice' : 'Invoices'}

        </div>

      </div>

      {/* FINANCIAL SUMMARY */}

      <div className="
        grid grid-cols-1 sm:grid-cols-3
        border border-[#DEDDD4]
        rounded-md
        overflow-hidden
        divide-y sm:divide-y-0 sm:divide-x
        divide-[#DEDDD4]
        mt-6
      ">

        <SummaryMetric
          label="Total invoiced"
          value={formatAmount(totalAmount)}
          color="#292D27"
        />

        <SummaryMetric
          label="Recorded as paid"
          value={formatAmount(paidAmount)}
          background="#E7E9DF"
        />

        <SummaryMetric
          label="Not marked paid"
          value={formatAmount(outstandingAmount)}
          background="#F3EDE1"
          color="#80632F"
        />

      </div>

      {/* EMPTY STATE */}

      {records.length === 0 ? (

        <div className="
          border border-dashed border-[#C8CBBE]
          rounded-lg bg-[#FAF9F5]
          text-center py-12 px-5 mt-6
        ">

          <Receipt
            size={30}
            strokeWidth={1.4}
            className="mx-auto text-[#B49A67]"
          />

          <h3 className="font-serif text-xl text-[#254638] mt-4">
            No invoices generated yet.
          </h3>

          <p className="text-sm text-[#62695F] mt-2 leading-relaxed">
            Once a milestone is approved, the freelancer
            can generate an invoice.
          </p>

        </div>

      ) : (

        <div className="mt-7 tm-invoice-enter">

          <div className="
            flex items-center justify-between
            border-b border-[#B49A67]
            pb-3
          ">

            <span className="
              text-[11px]
              uppercase tracking-widest
              text-[#62695F]
              font-semibold
            ">
              Invoice ledger
            </span>

            <span className="text-xs text-[#62695F]">
              {paidInvoices.length} paid
            </span>

          </div>

          {records.map((inv, index) => {
            const id = inv.invoiceId;

            const isPaid = inv.status === 'PAID';

            const matchedProof = findPaymentProof(
              inv,
              evidence
            );

            const form = paymentForms[id] || {};

            const paidDate =
              form.paidDate ?? today();

            const proofFile = form.proofFile;

            const isSubmitting =
              submittingId === id;

            const proofKey =
              matchedProof?.evidenceId ??
              matchedProof?.id ??
              matchedProof?.downloadUrl;

            const isDownloading =
              downloadingId !== null &&
              downloadingId === proofKey;

            return (
              <article
                key={id ?? index}
                className="
                  py-5
                  border-b border-[#DEDDD4]
                  last:border-b-0
                "
              >

                <div className="flex items-start gap-3 sm:gap-4">

                  <div className={`
                    w-11 h-11 shrink-0
                    rounded-md
                    flex items-center justify-center
                    ${isPaid
                      ? 'bg-[#E7E9DF] text-[#254638]'
                      : 'bg-[#EEE5D4] text-[#80632F]'
                    }
                  `}>

                    <Receipt
                      size={22}
                      strokeWidth={1.5}
                    />

                  </div>

                  <div className="flex-1 min-w-0">

                    <div className="
                      flex flex-wrap justify-between
                      gap-3 items-start
                    ">

                      <div>

                        <p className="
                          text-[10px]
                          font-mono
                          text-[#80632F]
                        ">
                          MILESTONE #{inv.milestoneId ?? '—'}
                        </p>

                        <h3 className="
                          text-base font-semibold
                          text-[#292D27] mt-1
                        ">
                          Invoice #{id ?? '—'}
                        </h3>

                      </div>

                      <StatusBadge value={inv.status} />

                    </div>

                    <p className="
                      font-serif
                      text-2xl
                      text-[#254638]
                      mt-3
                      tabular-nums
                    ">
                      {formatAmount(inv.amount)}
                    </p>

                    <div className="
                      flex flex-wrap items-center
                      gap-x-4 gap-y-2
                      text-xs text-[#62695F] mt-3
                    ">

                      <span className="flex items-center gap-1.5">

                        <CalendarDays size={14} />

                        Due: {formatDate(inv.dueDate)}

                      </span>

                      {inv.paidDate && (
                        <span className="
                          flex items-center gap-1.5
                          text-[#254638]
                        ">

                          <CheckCircle2 size={14} />

                          Paid on: {formatDate(inv.paidDate)}

                        </span>
                      )}

                    </div>

                    {/* PAID INVOICE */}

                    {isPaid && (

                      <div className="mt-4 space-y-3">

                        <div className="
                          inline-flex items-center gap-2
                          bg-[#E7EDE5]
                          border border-[#CBD9CC]
                          rounded-md
                          px-3 py-2
                          text-xs font-medium
                          text-[#254638]
                        ">

                          <FileCheck size={15} />

                          Settlement recorded

                        </div>

                        {matchedProof?.downloadUrl ? (

                          <div>

                            <button
                              type="button"
                              onClick={() =>
                                handleDownloadProof(matchedProof)
                              }
                              disabled={downloadingId !== null}
                              className="
                                inline-flex items-center gap-2
                                border border-[#DEDDD4]
                                bg-white
                                text-[#254638]
                                rounded-md
                                px-4 py-2.5
                                text-xs font-medium
                                hover:bg-[#E7E9DF]
                                transition-colors
                                disabled:opacity-50
                              "
                            >

                              {isDownloading ? (

                                <Loader2
                                  size={15}
                                  className="motion-safe:animate-spin"
                                />

                              ) : (

                                <Download size={15} />

                              )}

                              {isDownloading
                                ? 'Downloading...'
                                : 'Fetch Proof File'}

                            </button>

                          </div>

                        ) : (

                          <p className="
                            flex items-start gap-2
                            text-xs text-[#62695F]
                          ">

                            <AlertCircle
                              size={14}
                              className="shrink-0"
                            />

                            No explicitly linked receipt is
                            available. Check the Evidence Vault
                            for payment proof records.

                          </p>

                        )}

                      </div>

                    )}

                    {/* FREELANCER PAYMENT FORM */}

                    {!isPaid &&
                      role === 'FREELANCER' && (

                        <div className="
                          bg-[#FAF9F5]
                          border border-[#DEDDD4]
                          rounded-md
                          p-4
                          mt-5
                        ">

                          <h4 className="
                            text-sm font-semibold
                            text-[#254638]
                          ">
                            Record payment
                          </h4>

                          <p className="
                            text-xs text-[#62695F]
                            mt-1 mb-4
                          ">
                            Attach the receipt associated
                            with this invoice.
                          </p>

                          <div className="
                            grid grid-cols-1
                            sm:grid-cols-2
                            gap-4
                          ">

                            <label className="
                              block
                              text-xs font-medium
                              text-[#62695F]
                            ">

                              Payment date

                              <input
                                type="date"
                                value={paidDate}
                                max={today()}
                                disabled={submittingId !== null}
                                onChange={(e) =>
                                  updatePaymentForm(id, {
                                    paidDate: e.target.value,
                                  })
                                }
                                className="
                                  block w-full min-w-0 mt-2
                                  border border-[#DEDDD4]
                                  bg-white
                                  rounded-md
                                  px-3 py-2.5
                                  text-xs
                                  focus:outline-none
                                  focus:ring-2 focus:ring-[#94B5A4]
                                "
                              />

                            </label>

                            <label className="
                              block
                              text-xs font-medium
                              text-[#62695F]
                              min-w-0
                            ">

                              Payment receipt

                              <input
                                key={fileVersions[id] || 0}
                                type="file"
                                accept=".pdf,.png,.jpg,.jpeg"
                                disabled={submittingId !== null}
                                onChange={(e) =>
                                  updatePaymentForm(id, {
                                    proofFile:
                                      e.target.files?.[0] ?? null,
                                  })
                                }
                                className="
                                  block w-full mt-2
                                  min-w-0
                                  text-xs
                                  border border-[#DEDDD4]
                                  rounded-md bg-white p-1
                                  file:border-0
                                  file:rounded-sm
                                  file:bg-[#E7E9DF]
                                  file:text-[#254638]
                                  file:font-medium
                                  file:px-3 file:py-2
                                  file:mr-2
                                  cursor-pointer
                                "
                              />

                            </label>

                          </div>

                          {proofFile && (

                            <div className="
                              flex items-center gap-2
                              text-xs
                              text-[#254638]
                              mt-3
                              break-all
                            ">

                              <Paperclip size={14} />

                              {proofFile.name}

                            </div>

                          )}

                          <button
                            type="button"
                            disabled={
                              submittingId !== null ||
                              !proofFile ||
                              !paidDate ||
                              id == null
                            }
                            onClick={() => handleMarkPaid(id)}
                            className="
                              inline-flex items-center
                              justify-center gap-2
                              w-full sm:w-auto
                              px-4 py-2.5
                              rounded-md
                              mt-4
                              text-xs font-semibold
                              bg-[#254638]
                              text-white
                              hover:bg-[#19382B]
                              transition-colors
                              disabled:opacity-45
                              disabled:cursor-not-allowed
                              motion-safe:active:scale-[0.98]
                            "
                          >

                            {isSubmitting ? (

                              <Loader2
                                size={15}
                                className="motion-safe:animate-spin"
                              />

                            ) : (

                              <Upload size={15} />

                            )}

                            {isSubmitting
                              ? 'Submitting proof...'
                              : 'Attach Proof & Mark Paid'}

                          </button>

                        </div>

                      )}

                    {/* CLIENT VIEW */}

                    {!isPaid &&
                      role === 'CLIENT' && (

                        <div className="
                          inline-flex items-center gap-2
                          text-xs text-[#80632F]
                          bg-[#F5EFE3]
                          border border-[#DED0B2]
                          rounded-md
                          px-3 py-2
                          mt-4
                        ">

                          <Clock size={14} />

                          Awaiting Payment Proof Settlement

                        </div>

                      )}

                  </div>

                </div>

              </article>
            );
          })}

        </div>

      )}

      <div className="
        border-t border-[#DEDDD4]
        mt-5 pt-4
        flex items-start gap-2
      ">

        <FileCheck
          size={15}
          className="text-[#80632F] shrink-0"
        />

        <p className="
          text-[11px]
          text-[#62695F]
          leading-relaxed
        ">
          Payment records should reflect actual financial
          transactions. Recording a payment does not initiate
          a transfer of funds.
        </p>

      </div>

    </section>
  );
}