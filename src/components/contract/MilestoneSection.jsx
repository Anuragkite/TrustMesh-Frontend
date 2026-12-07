import React, {
  useState,
  useEffect,
  useRef,
} from 'react';

import toast from 'react-hot-toast';

import {
  CheckCircle2,
  Clock,
  FileText,
  CalendarDays,
  Flag,
  Send,
  Loader2,
  AlertCircle,
  ListChecks,
  Circle,
} from 'lucide-react';

import { milestoneInvoiceService } from '../../services/milestoneInvoiceService';

import { useAuthStore } from '../../store/useAuthStore';

import StatusBadge from '../common/StatusBadge';

// ============================================================
// TRUSTMESH — MILESTONE MANAGEMENT
// ============================================================

function getArray(data) {

  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.content)) {
    return data.content;
  }

  return [];

}

function formatAmount(amount) {

  if (
    amount == null ||
    amount === '' ||
    !Number.isFinite(Number(amount))
  ) {
    return 'Not specified';
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(Number(amount));

}

function formatDate(date) {

  if (!date) return 'No date set';

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return String(date);
  }

  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(parsed);

}

function getDefaultInvoiceDate() {

  const date = new Date();

  date.setDate(date.getDate() + 7);

  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, '0');

  const day = String(
    date.getDate()
  ).padStart(2, '0');

  return `${year}-${month}-${day}`;

}

function getMilestoneAppearance(status) {

  switch (status) {

    case 'APPROVED':
    case 'COMPLETED':
    case 'PAID':

      return {
        icon: CheckCircle2,
        background: '#E7EDE5',
        color: '#254638',
      };

    case 'SUBMITTED':

      return {
        icon: Clock,
        background: '#E4E9EF',
        color: '#405B70',
      };

    case 'FAILED':
    case 'CANCELLED':
    case 'DISPUTED':

      return {
        icon: AlertCircle,
        background: '#F8EAE7',
        color: '#A6534C',
      };

    default:

      return {
        icon: Circle,
        background: '#EEE5D4',
        color: '#80632F',
      };

  }

}

// ============================================================
// REUSABLE ACTION BUTTON
// ============================================================

function MilestoneAction({
  children,
  icon: Icon,
  onClick,
  loading,
  disabled,
  variant = 'primary',
}) {

  return (

    <button
      type="button"
      disabled={disabled || loading}
      onClick={onClick}
      className={`
        inline-flex
        items-center justify-center
        gap-2
        px-4 py-2.5
        rounded-md
        text-xs
        font-medium
        border
        transition-colors
        duration-200
        focus-visible:outline-none
        focus-visible:ring-2
        focus-visible:ring-[#94B5A4]
        disabled:opacity-50
        disabled:cursor-not-allowed
        motion-safe:active:scale-[0.98]

        ${variant === 'secondary'

          ? 'bg-white text-[#254638] border-[#DEDDD4] hover:bg-[#E7E9DF]'

          : 'bg-[#254638] text-white border-[#254638] hover:bg-[#19382B]'
        }
      `}
    >

      {loading ? (

        <Loader2
          size={14}
          className="motion-safe:animate-spin"
        />

      ) : (

        <Icon size={14} strokeWidth={1.7} />

      )}

      {children}

    </button>

  );

}

// ============================================================
// MILESTONE COMPONENT
// ============================================================

export default function MilestoneSection({
  contract,
  role,
  onUpdated,
}) {

  const contractId =
    contract?.contractId ??
    contract?.id;

  const [invoiceDates, setInvoiceDates] = useState({});

  const [loadingId, setLoadingId] = useState(null);

  const [fetchedMilestones, setFetchedMilestones] =
    useState(null);

  const [fetching, setFetching] = useState(false);

  const [fetchError, setFetchError] = useState(false);

  const operationLock = useRef(false);

  const milestoneCache = useAuthStore(
    (state) => state.milestoneCache
  );

  // ==========================================================
  // PRESERVE THE EXISTING MILESTONE FALLBACK
  // ==========================================================

  const suppliedMilestones = getArray(
    contract?.milestones
  );

  const cachedMilestones = getArray(
    milestoneCache?.[contractId]
  );

  const fetchedForContract =
    fetchedMilestones?.contractId === contractId
      ? fetchedMilestones
      : null;

  const contractMilestones =
    suppliedMilestones.length > 0

      ? suppliedMilestones

      : fetchedForContract

        ? fetchedForContract.data

        : cachedMilestones;

  const usingCache =
    suppliedMilestones.length === 0 &&
    !fetchedForContract &&
    cachedMilestones.length > 0;

  // ==========================================================
  // RESET LOCAL INPUTS WHEN CONTRACT CHANGES
  // ==========================================================

  useEffect(() => {

    setInvoiceDates({});

  }, [contractId]);

  // ==========================================================
  // FETCH MILESTONES FROM EXISTING API
  // ==========================================================

  useEffect(() => {

    let active = true;

    setFetchError(false);
    setFetchedMilestones(null);
    setFetching(false);

    if (
      contractId == null ||
      getArray(contract?.milestones).length > 0
    ) {
      return;
    }

    setFetching(true);

    milestoneInvoiceService
      .getMilestonesByContract(contractId)

      .then((res) => {

        if (!active) return;

        setFetchedMilestones({
          contractId,
          data: getArray(res.data),
        });

      })

      .catch(() => {

        if (!active) return;

        // Preserve existing cache fallback.

        setFetchError(true);

      })

      .finally(() => {

        if (active) {
          setFetching(false);
        }

      });

    return () => {
      active = false;
    };

  }, [contractId, contract?.milestones]);

  // ==========================================================
  // INVOICE DUE DATE
  // ==========================================================

  const handleDateChange = (milestoneId, date) => {

    setInvoiceDates((previous) => ({
      ...previous,
      [milestoneId]: date,
    }));

  };

  // ==========================================================
  // EXISTING BACKEND ACTIONS
  // ==========================================================

  const handleAction = async (
    milestoneId,
    actionFn,
    successMessage
  ) => {

    if (operationLock.current) {
      return;
    }

    if (milestoneId == null || milestoneId === '') {

      toast.error('Milestone ID is unavailable.');

      return;

    }

    operationLock.current = true;

    setLoadingId(milestoneId);

    try {

      await actionFn();

      toast.success(successMessage);

      try {

        await onUpdated?.();

      } catch (refreshError) {

        console.error(
          'Milestone refresh failed:',
          refreshError
        );

        toast.error(
          'Action completed, but records could not be refreshed.'
        );

      }

    } catch (err) {

      toast.error(

        err.response?.data?.detail ||

        err.response?.data?.message ||

        'Action failed'

      );

    } finally {

      operationLock.current = false;

      setLoadingId(null);

    }

  };

  // ==========================================================
  // MILESTONE SUMMARY
  // ==========================================================

  const total = contractMilestones.length;

  const approved = contractMilestones.filter(
    (milestone) =>
      ['APPROVED', 'COMPLETED', 'PAID'].includes(
        milestone.status
      )
  ).length;

  const submitted = contractMilestones.filter(
    (milestone) => milestone.status === 'SUBMITTED'
  ).length;

  const pending = contractMilestones.filter(
    (milestone) => milestone.status === 'PENDING'
  ).length;

  const approvalProgress = total > 0
    ? Math.round((approved / total) * 100)
    : 0;

  const anyActionLoading = loadingId !== null;

  // Cached records can be viewed,
  // but cannot trigger actions until confirmed by live data.

  const actionsUnavailable =
    anyActionLoading ||
    usingCache ||
    fetching;

  if (!contract) return null;

  return (

    <section
      className="
        bg-white
        border border-[#DEDDD4]
        rounded-lg
        p-4 sm:p-6
        text-[#292D27]
        min-w-0
      "
      aria-label="Milestone management"
      aria-busy={fetching || anyActionLoading}
    >

      <style>{`

        @keyframes tm-milestone-enter {

          from {
            opacity: 0;
            transform: translateY(5px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }

        }

        .tm-milestone-enter {
          animation: tm-milestone-enter 350ms ease-out both;
        }

        @media (prefers-reduced-motion: reduce) {

          .tm-milestone-enter {
            animation: none;
          }

        }

      `}</style>

      {/* ======================================================
          HEADER
      ======================================================= */}

      <div
        className="
          flex flex-wrap
          justify-between
          items-start
          gap-4
        "
      >

        <div>

          <span
            className="
              text-[10px]
              font-semibold
              uppercase
              tracking-[0.16em]
              text-[#80632F]
            "
          >
            Deliverable verification
          </span>

          <h2
            className="
              font-serif
              text-2xl
              tracking-tight
              text-[#254638]
              mt-2
            "
          >
            Milestones & deliverables
          </h2>

          <p
            className="
              text-xs sm:text-sm
              text-[#62695F]
              leading-relaxed
              mt-2
            "
          >
            Track task submissions, approvals and invoice generation.
          </p>

        </div>

        <span
          className="
            bg-[#F2F3EE]
            text-[#254638]
            border border-[#E7E9DF]
            px-3 py-1.5
            rounded-md
            text-[11px]
            font-mono
          "
        >
          Contract #{contractId ?? '—'}
        </span>

      </div>

      {/* ======================================================
          MILESTONE SUMMARY METRICS
      ======================================================= */}

      <div
        className="
          grid grid-cols-2
          sm:grid-cols-4
          border border-[#DEDDD4]
          rounded-md
          mt-6
          divide-y sm:divide-y-0
          sm:divide-x divide-[#DEDDD4]
        "
      >

        {[

          {
            label: 'Total milestones',
            value: total,
            color: '#292D27',
          },

          {
            label: 'Pending',
            value: pending,
            color: '#80632F',
          },

          {
            label: 'Awaiting approval',
            value: submitted,
            color: '#405B70',
          },

          {
            label: 'Approved',
            value: approved,
            color: '#254638',
          },

        ].map((item) => (

          <div
            key={item.label}
            className="
              p-4
              bg-[#FAF9F5]
            "
          >

            <p className="text-[11px] text-[#62695F]">
              {item.label}
            </p>

            <p
              className="
                font-serif
                text-3xl
                tabular-nums
                mt-2
              "
              style={{ color: item.color }}
            >

              {fetching || (fetchError && total === 0)
                ? '—'
                : item.value}

            </p>

          </div>

        ))}

      </div>

      {/* ======================================================
          APPROVAL PROGRESS
      ======================================================= */}

      {total > 0 && (

        <div className="mt-6 mb-7">

          <div className="flex justify-between items-center gap-3">

            <span className="text-xs font-medium text-[#62695F]">
              Milestone approval progress
            </span>

            <span className="text-sm font-semibold text-[#254638] tabular-nums">
              {approvalProgress}%
            </span>

          </div>

          <div
            role="progressbar"
            aria-label="Milestone approval progress"
            aria-valuenow={approvalProgress}
            aria-valuemin={0}
            aria-valuemax={100}
            className="
              mt-2.5
              h-1.5
              bg-[#E7E9DF]
              rounded-full
              overflow-hidden
            "
          >

            <div
              className="
                h-full
                bg-[#254638]
                rounded-full
                motion-safe:transition-all
                motion-safe:duration-500
              "
              style={{
                width: `${approvalProgress}%`,
              }}
            />

          </div>

          <p className="text-[11px] text-[#62695F] mt-2">
            {approved} of {total} milestones approved or completed.
          </p>

        </div>

      )}

      {/* ======================================================
          FALLBACK RECORD NOTICE
      ======================================================= */}

      {(usingCache || fetchError) && (

        <div
          role="status"
          className="
            flex items-start gap-2.5
            bg-[#F5EFE3]
            border border-[#DED0B2]
            text-[#80632F]
            rounded-md
            p-3.5
            mt-5
            text-xs
            leading-relaxed
          "
        >

          <AlertCircle size={16} className="shrink-0" />

          <p>

            {usingCache

              ? 'Displaying locally cached milestone records. Refresh the workspace to confirm live status before taking action.'

              : 'Live milestone records are temporarily unavailable.'}

          </p>

        </div>

      )}

      {/* ======================================================
          LOADING / EMPTY STATE
      ======================================================= */}

      {fetching && total === 0 ? (

        <div
          role="status"
          className="py-12 text-center"
        >

          <Loader2
            size={25}
            className="
              text-[#254638]
              motion-safe:animate-spin
              mx-auto
            "
          />

          <p className="text-sm text-[#62695F] mt-3">
            Retrieving milestones...
          </p>

        </div>

      ) : total === 0 ? (

        <div
          className="
            mt-6
            border border-dashed border-[#C8CBBE]
            rounded-lg
            bg-[#FAF9F5]
            py-12 px-5
            text-center
          "
        >

          <Flag
            size={28}
            strokeWidth={1.3}
            className="mx-auto text-[#B49A67]"
          />

          <h3 className="font-serif text-xl text-[#254638] mt-4">

            {fetchError
              ? 'Milestone records unavailable'
              : 'No milestones defined yet.'}

          </h3>

          <p className="text-sm text-[#62695F] mt-2">

            {fetchError

              ? 'Refresh your contract workspace to try again.'

              : 'Project deliverables will appear here once milestones are available.'}

          </p>

        </div>

      ) : (

        /* ====================================================
            MILESTONE LEDGER
        ===================================================== */

        <div className="mt-6 tm-milestone-enter">

          <div
            className="
              flex items-center
              justify-between
              gap-3
              border-b border-[#B49A67]
              pb-3
            "
          >

            <span
              className="
                text-[11px]
                uppercase
                tracking-widest
                font-medium
                text-[#62695F]
              "
            >
              Project milestones
            </span>

            <ListChecks
              size={17}
              className="text-[#80632F]"
              strokeWidth={1.5}
            />

          </div>

          {contractMilestones.map((milestone, index) => {

            const milestoneId =
              milestone.milestoneId ??
              milestone.id;

            const hasId =
              milestoneId != null &&
              milestoneId !== '';

            const isLoading =
              loadingId === milestoneId;

            const appearance =
              getMilestoneAppearance(milestone.status);

            const Icon = appearance.icon;

            const originalDueDate =
              milestone.dueDate
                ? String(milestone.dueDate).slice(0, 10)
                : getDefaultInvoiceDate();

            const dueDate =
              invoiceDates[milestoneId] ??
              originalDueDate;

            return (

              <article
                key={milestoneId ?? index}
                className="
                  py-5
                  border-b border-[#DEDDD4]
                  last:border-b-0
                "
              >

                <div
                  className="
                    flex items-start
                    gap-3 sm:gap-4
                  "
                >

                  {/* Timeline status icon */}

                  <div
                    className="
                      w-10 h-10
                      shrink-0
                      rounded-full
                      flex items-center justify-center
                    "
                    style={{
                      backgroundColor: appearance.background,
                      color: appearance.color,
                    }}
                  >

                    <Icon size={19} strokeWidth={1.6} />

                  </div>

                  {/* Milestone information */}

                  <div className="flex-1 min-w-0">

                    <div
                      className="
                        flex flex-wrap
                        items-start
                        justify-between
                        gap-2
                      "
                    >

                      <div className="min-w-0">

                        <span
                          className="
                            font-mono
                            text-[10px]
                            text-[#80632F]
                          "
                        >
                          MILESTONE {String(index + 1).padStart(2, '0')}
                        </span>

                        <h3
                          className="
                            text-sm sm:text-base
                            font-semibold
                            text-[#292D27]
                            mt-1.5
                            break-words
                          "
                        >
                          {milestone.title || 'Untitled milestone'}
                        </h3>

                      </div>

                      <StatusBadge value={milestone.status} />

                    </div>

                    {/* Preserve deliverable descriptions */}

                    {milestone.description && (

                      <p
                        className="
                          text-xs
                          text-[#62695F]
                          leading-relaxed
                          whitespace-pre-wrap
                          break-words
                          mt-2
                        "
                      >
                        {milestone.description}
                      </p>

                    )}

                    {/* Milestone metadata */}

                    <div
                      className="
                        flex flex-wrap
                        items-center
                        gap-x-4 gap-y-2
                        mt-3
                        text-xs
                        text-[#62695F]
                      "
                    >

                      <span className="text-[#254638] font-semibold">

                        {formatAmount(milestone.amount)}

                      </span>

                      <span className="inline-flex items-center gap-1.5">

                        <CalendarDays
                          size={13}
                          strokeWidth={1.6}
                        />

                        Due: {formatDate(milestone.dueDate)}

                      </span>

                      {hasId && (

                        <span
                          className="
                            text-[10px]
                            font-mono
                            text-[#62695F]
                          "
                        >
                          ID: {milestoneId}
                        </span>

                      )}

                    </div>

                    {/* ========================================
                        FREELANCER ACTIONS
                    ========================================= */}

                    {role === 'FREELANCER' && (

                      <div className="mt-4">

                        {/* Submit pending milestone */}

                        {milestone.status === 'PENDING' && (

                          <MilestoneAction
                            icon={Send}
                            disabled={
                              actionsUnavailable || !hasId
                            }
                            loading={isLoading}
                            onClick={() =>

                              handleAction(

                                milestoneId,

                                () => milestoneInvoiceService
                                  .submitMilestone(milestoneId),

                                `Milestone #${index + 1} submitted!`

                              )

                            }
                          >
                            {isLoading
                              ? 'Submitting...'
                              : 'Submit Work'}
                          </MilestoneAction>

                        )}

                        {/* Awaiting client approval */}

                        {milestone.status === 'SUBMITTED' && (

                          <span
                            className="
                              inline-flex items-center gap-2
                              bg-[#F5EFE3]
                              text-[#80632F]
                              border border-[#DED0B2]
                              rounded-md
                              px-3 py-2
                              text-xs
                            "
                          >

                            <Clock size={14} />

                            Awaiting Client Approval

                          </span>

                        )}

                        {/* Invoice generation */}

                        {milestone.status === 'APPROVED' && (

                          <div
                            className="
                              bg-[#FAF9F5]
                              border border-[#DEDDD4]
                              rounded-md
                              p-3.5
                            "
                          >

                            <p className="text-xs font-semibold text-[#254638]">

                              Generate milestone invoice

                            </p>

                            <div
                              className="
                                flex flex-col
                                sm:flex-row
                                sm:items-end
                                gap-3
                                mt-3
                              "
                            >

                              <div className="flex-1 min-w-0">

                                <label
                                  className="
                                    block
                                    text-[11px]
                                    text-[#62695F]
                                    mb-1.5
                                  "
                                >

                                  Invoice due date

                                  <input
                                    type="date"
                                    value={dueDate}
                                    disabled={
                                      actionsUnavailable ||
                                      !hasId
                                    }
                                    onChange={(e) =>

                                      handleDateChange(
                                        milestoneId,
                                        e.target.value
                                      )

                                    }
                                    className="
                                      block
                                      w-full
                                      mt-1.5
                                      min-w-0
                                      bg-white
                                      border border-[#DEDDD4]
                                      rounded-md
                                      px-3 py-2
                                      text-xs
                                      focus:outline-none
                                      focus:ring-2
                                      focus:ring-[#94B5A4]
                                      disabled:opacity-50
                                    "
                                  />

                                </label>

                              </div>

                              <MilestoneAction
                                icon={FileText}
                                loading={isLoading}
                                disabled={
                                  actionsUnavailable ||
                                  !hasId ||
                                  !dueDate
                                }
                                onClick={() =>

                                  handleAction(

                                    milestoneId,

                                    () => milestoneInvoiceService
                                      .createInvoice(
                                        milestoneId,
                                        dueDate
                                      ),

                                    `Invoice generated for milestone #${index + 1}!`

                                  )

                                }
                              >

                                {isLoading
                                  ? 'Generating...'
                                  : '+ Generate Invoice'}

                              </MilestoneAction>

                            </div>

                          </div>

                        )}

                      </div>

                    )}

                    {/* ========================================
                        CLIENT ACTIONS
                    ========================================= */}

                    {role === 'CLIENT' && (

                      <div className="mt-4">

                        {/* Awaiting freelancer */}

                        {milestone.status === 'PENDING' && (

                          <span
                            className="
                              inline-flex items-center gap-2
                              bg-[#F2F3EE]
                              border border-[#DEDDD4]
                              rounded-md
                              px-3 py-2
                              text-xs
                              text-[#62695F]
                            "
                          >

                            <Clock size={14} />

                            Awaiting Freelancer Submission

                          </span>

                        )}

                        {/* Approve submitted milestone */}

                        {milestone.status === 'SUBMITTED' && (

                          <MilestoneAction
                            icon={CheckCircle2}
                            loading={isLoading}
                            disabled={
                              actionsUnavailable ||
                              !hasId
                            }
                            onClick={() =>

                              handleAction(

                                milestoneId,

                                () => milestoneInvoiceService
                                  .approveMilestone(milestoneId),

                                `Milestone #${index + 1} approved!`

                              )

                            }
                          >

                            {isLoading
                              ? 'Approving...'
                              : 'Approve Submission'}

                          </MilestoneAction>

                        )}

                        {/* Approved milestone */}

                        {milestone.status === 'APPROVED' && (

                          <span
                            className="
                              inline-flex items-center gap-2
                              bg-[#E7EDE5]
                              border border-[#CBD9CC]
                              rounded-md
                              px-3 py-2
                              text-xs
                              font-medium
                              text-[#254638]
                            "
                          >

                            <CheckCircle2 size={14} />

                            Approved • Awaiting Invoice

                          </span>

                        )}

                      </div>

                    )}

                  </div>

                </div>

              </article>

            );

          })}

        </div>

      )}

      {/* ======================================================
          FOOTER
      ======================================================= */}

      <div
        className="
          border-t border-[#DEDDD4]
          mt-5 pt-4
          flex items-start gap-2
        "
      >

        <ShieldNote />

      </div>

    </section>

  );

}

// ============================================================
// WORKSPACE INFORMATION
// ============================================================

function ShieldNote() {

  return (

    <>

      <ListChecks
        size={15}
        className="
          text-[#80632F]
          shrink-0
          mt-0.5
        "
      />

      <p
        className="
          text-[11px]
          text-[#62695F]
          leading-relaxed
        "
      >
        Review submitted deliverables before approval.
        Approved milestones can proceed to invoice generation
        according to the contract workflow.
      </p>

    </>

  );

}