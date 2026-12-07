
import React, {
  useState,
  useEffect,
  useRef,
  useReducer,
  useId,
} from 'react';

import toast from 'react-hot-toast';

import {
  Plus,
  Trash2,
  X,
  Shield,
  CheckCircle,
  AlertTriangle,
  Building,
  Calendar,
  DollarSign,
  Undo2,
  Redo2,
  ArrowRight,
  FileText,
  Loader2,
  Lock,
} from 'lucide-react';

import { contractService } from '../../services/contractService';
import { profileService } from '../../services/profileService';
import { proposalService } from '../../services/proposalService';
import { useAuthStore } from '../../store/useAuthStore';

// ============================================================
// TRUSTMESH — SHARED COMPONENT STYLES
// ============================================================

const inputClass = `
  w-full min-w-0
  px-3.5 py-2.5
  bg-white
  border border-[#DEDCD3]
  rounded-md
  text-sm text-[#292D27]
  placeholder:text-[#92968D]
  focus:outline-none
  focus:border-[#64806B]
  focus:ring-2
  focus:ring-[#254638]/10
  transition-colors duration-200
  disabled:opacity-60
`;

const labelClass = `
  block
  text-xs font-medium
  text-[#535A50]
  mb-1.5
`;

const secondaryButton = `
  inline-flex items-center justify-center gap-2
  px-3 py-2
  rounded-md
  border border-[#DEDCD3]
  bg-white text-[#254638]
  text-xs font-medium
  hover:bg-[#E7E9DF]
  transition-colors
  disabled:opacity-40
  disabled:cursor-not-allowed
`;

// ============================================================
// DATE AND CURRENCY UTILITIES
// ============================================================

function getDate(offset = 0) {
  const date = new Date();

  date.setDate(date.getDate() + offset);

  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, '0');

  const day = String(
    date.getDate()
  ).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function formatMoney(amount) {
  const value = Number(amount);

  if (!Number.isFinite(value)) {
    return '—';
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

function toCents(amount) {
  if (
    amount === '' ||
    amount == null ||
    !Number.isFinite(Number(amount))
  ) {
    return NaN;
  }

  return Math.round(Number(amount) * 100);
}

function isValidAmount(amount) {
  const value = Number(amount);

  return (
    amount !== '' &&
    amount != null &&
    Number.isFinite(value) &&
    value > 0 &&
    Math.abs(
      value * 100 - Math.round(value * 100)
    ) < 0.000001
  );
}

// ============================================================
// INITIAL CONTRACT DRAFT
// ============================================================

function createInitialDraft({
  initialClientTmCode,
  prefilledProposal,
}) {
  const today = getDate();
  const nextMonth = getDate(30);
  const nextTwoWeeks = getDate(14);

  return {
    clientTmCode:
      prefilledProposal?.clientTmCode ||
      initialClientTmCode ||
      '',

    title: prefilledProposal?.title || '',

    description:
      prefilledProposal?.description || '',

    totalAmount:
      prefilledProposal?.totalAmount ?? 1000,

    startDate: today,

    endDate: nextMonth,

    milestones:
      prefilledProposal?.milestones?.length > 0
        ? prefilledProposal.milestones.map(
          (milestone) => ({ ...milestone })
        )
        : [
          {
            title:
              'Phase 1: Architecture & Core API',
            dueDate: nextTwoWeeks,
            amount: 500,
          },
          {
            title:
              'Phase 2: Frontend & Final Delivery',
            dueDate: nextMonth,
            amount: 500,
          },
        ],
  };
}

// ============================================================
// CONTRACT DRAFT UNDO / REDO ENGINE
// ============================================================

const MAX_HISTORY = 100;

function createHistory(props) {
  return {
    past: [],
    present: createInitialDraft(props),
    future: [],
  };
}

function historyReducer(state, action) {
  switch (action.type) {

    case 'UPDATE': {
      const next =
        typeof action.value === 'function'
          ? action.value(state.present)
          : action.value;

      if (
        JSON.stringify(next) ===
        JSON.stringify(state.present)
      ) {
        return state;
      }

      return {
        past: [
          ...state.past,
          state.present,
        ].slice(-MAX_HISTORY),

        present: next,

        future: [],
      };
    }

    case 'UNDO': {
      if (!state.past.length) {
        return state;
      }

      const previous =
        state.past[state.past.length - 1];

      return {
        past: state.past.slice(0, -1),

        present: previous,

        future: [
          state.present,
          ...state.future,
        ],
      };
    }

    case 'REDO': {
      if (!state.future.length) {
        return state;
      }

      return {
        past: [
          ...state.past,
          state.present,
        ].slice(-MAX_HISTORY),

        present: state.future[0],

        future: state.future.slice(1),
      };
    }

    default:
      return state;
  }
}

// ============================================================
// SECTION HEADER
// ============================================================

function SectionHeading({
  number,
  title,
  description,
  children,
}) {
  return (
    <div
      className="
        flex flex-wrap
        items-start justify-between
        gap-3 mb-5
      "
    >
      <div className="flex items-start gap-3">

        <span
          className="
            font-serif text-lg
            text-[#80632F]
            leading-tight
          "
        >
          {number}
        </span>

        <div>
          <h3
            className="
              text-base font-semibold
              text-[#292D27]
            "
          >
            {title}
          </h3>

          {description && (
            <p
              className="
                mt-1 text-xs
                text-[#6B7166]
                leading-relaxed
              "
            >
              {description}
            </p>
          )}
        </div>

      </div>

      {children}
    </div>
  );
}

// ============================================================
// MAIN CONTRACT CREATION MODAL
// ============================================================

export default function CreateContractModal({
  onClose,
  onCreated,
  initialClientTmCode = '',
  prefilledProposal = null,
}) {
  const cacheMilestones = useAuthStore(
    (state) => state.cacheMilestones
  );

  const dialogRef = useRef(null);
  const formRef = useRef(null);
  const submittingRef = useRef(false);
  const createdRef = useRef(false);

  const formId = useId();
  const headingId = useId();

  // ==========================================================
  // DRAFT STATE AND HISTORY
  // ==========================================================

  const [history, dispatch] = useReducer(
    historyReducer,
    {
      initialClientTmCode,
      prefilledProposal,
    },
    createHistory
  );

  const initialDraft = useRef(history.present);

  const {
    clientTmCode,
    title,
    description,
    totalAmount,
    startDate,
    endDate,
    milestones,
  } = history.present;

  const canUndo = history.past.length > 0;
  const canRedo = history.future.length > 0;

  const isDirty =
    JSON.stringify(history.present) !==
    JSON.stringify(initialDraft.current);

  const [clientLookup, setClientLookup] =
    useState(null);

  const [verifiedCode, setVerifiedCode] =
    useState('');

  const [lookingUp, setLookingUp] =
    useState(false);

  const [lookupError, setLookupError] =
    useState('');

  const [submitting, setSubmitting] =
    useState(false);

  const [created, setCreated] =
    useState(false);

  const [confirmClose, setConfirmClose] =
    useState(false);

  const locked = submitting || created;

  const cleanCode =
    String(clientTmCode || '')
      .trim()
      .toUpperCase();

  const clientVerified =
    Boolean(clientLookup) &&
    verifiedCode === cleanCode &&
    !lookingUp;

  // ==========================================================
  // OPEN ACCESSIBLE NATIVE DIALOG
  // ==========================================================

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow =
        previousOverflow;

      if (dialog?.open) {
        dialog.close();
      }
    };
  }, []);

  // ==========================================================
  // UPDATE DRAFT FIELDS
  // ==========================================================

  function updateField(field, value) {
    if (
      submittingRef.current ||
      createdRef.current
    ) {
      return;
    }

    dispatch({
      type: 'UPDATE',

      value: (previous) => ({
        ...previous,
        [field]: value,
      }),
    });
  }

  function undo() {
    if (
      !submittingRef.current &&
      !createdRef.current
    ) {
      dispatch({ type: 'UNDO' });
    }
  }

  function redo() {
    if (
      !submittingRef.current &&
      !createdRef.current
    ) {
      dispatch({ type: 'REDO' });
    }
  }

  // ==========================================================
  // KEYBOARD SHORTCUTS
  // ==========================================================

  useEffect(() => {
    function handleKeyboard(event) {
      if (
        submittingRef.current ||
        createdRef.current ||
        confirmClose
      ) {
        return;
      }

      if (
        !event.ctrlKey &&
        !event.metaKey
      ) {
        return;
      }

      if (event.altKey || event.isComposing) {
        return;
      }

      const key = event.key.toLowerCase();

      if (key === 'z') {
        event.preventDefault();

        dispatch({
          type: event.shiftKey
            ? 'REDO'
            : 'UNDO',
        });
      }

      if (key === 'y') {
        event.preventDefault();

        dispatch({ type: 'REDO' });
      }
    }

    const dialog = dialogRef.current;

    dialog?.addEventListener(
      'keydown',
      handleKeyboard
    );

    return () => {
      dialog?.removeEventListener(
        'keydown',
        handleKeyboard
      );
    };
  }, [confirmClose]);

  // ==========================================================
  // CLOSE MODAL SAFELY
  // ==========================================================

  function closeModal() {
    if (submittingRef.current) return;

    if (dialogRef.current?.open) {
      dialogRef.current.close();
    }

    onClose?.();
  }

  function requestClose() {
    if (submittingRef.current) return;

    if (
      isDirty &&
      !createdRef.current
    ) {
      setConfirmClose(true);
    } else {
      closeModal();
    }
  }

  // ==========================================================
  // LIVE CLIENT REPUTATION LOOKUP
  // ==========================================================

  useEffect(() => {
    let active = true;

    setClientLookup(null);
    setVerifiedCode('');
    setLookupError('');
    setLookingUp(false);

    if (!cleanCode) return;

    if (!/^TM-[0-9]{8}$/.test(cleanCode)) {
      if (
        cleanCode.length >= 3 &&
        !cleanCode.startsWith('TM-')
      ) {
        setLookupError(
          'Code must start with TM- followed by 8 digits.'
        );
      } else if (cleanCode.length >= 11) {
        setLookupError(
          'Enter a valid TM-Code with exactly 8 digits.'
        );
      }

      return;
    }

    setLookingUp(true);

    // Debounce to reduce unnecessary API requests.

    const timer = setTimeout(async () => {
      try {
        const response =
          await profileService.lookupClientByTmCode(
            cleanCode
          );

        if (!active) return;

        if (!response?.data) {
          throw new Error('Client not found');
        }

        setClientLookup(response.data);
        setVerifiedCode(cleanCode);

      } catch (error) {
        if (!active) return;

        setClientLookup(null);
        setVerifiedCode('');

        const status = error.response?.status;

        setLookupError(
          status === 404
            ? 'Client not found with this TM-Code.'
            : status === 401 || status === 403
              ? 'You are not authorised to perform this lookup.'
              : 'Unable to verify this client. Check your code and connection.'
        );

      } finally {
        if (active) {
          setLookingUp(false);
        }
      }
    }, 350);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [cleanCode]);

  // ==========================================================
  // MILESTONE MANAGEMENT
  // ==========================================================

  function addMilestone() {
    dispatch({
      type: 'UPDATE',

      value: (previous) => ({
        ...previous,

        milestones: [
          ...previous.milestones,

          {
            title: `Phase ${previous.milestones.length + 1
              } Deliverable`,

            dueDate: previous.endDate,

            amount: 0,
          },
        ],
      }),
    });
  }

  function removeMilestone(index) {
    if (milestones.length <= 1) {
      toast.error(
        'A contract must have at least one milestone'
      );

      return;
    }

    dispatch({
      type: 'UPDATE',

      value: (previous) => ({
        ...previous,

        milestones:
          previous.milestones.filter(
            (_, i) => i !== index
          ),
      }),
    });

    toast.success(
      'Milestone removed. You can undo this change.'
    );
  }

  function updateMilestone(index, field, value) {
    dispatch({
      type: 'UPDATE',

      value: (previous) => ({
        ...previous,

        milestones:
          previous.milestones.map(
            (milestone, i) =>
              i === index
                ? {
                  ...milestone,
                  [field]: value,
                }
                : milestone
          ),
      }),
    });
  }

  // ==========================================================
  // FINANCIAL VALIDATION
  // ==========================================================

  const totalCents = toCents(totalAmount);

  const milestoneCents = milestones.reduce(
    (sum, milestone) => {
      const amount = toCents(
        milestone.amount
      );

      return sum + (
        Number.isFinite(amount)
          ? amount
          : 0
      );
    },
    0
  );

  const allAmountsValid =
    milestones.every(
      (milestone) =>
        isValidAmount(milestone.amount)
    );

  const isSumMatching =
    isValidAmount(totalAmount) &&
    allAmountsValid &&
    milestoneCents === totalCents;

  const difference =
    Number.isFinite(totalCents)
      ? totalCents - milestoneCents
      : 0;

  const allocationPercentage =
    totalCents > 0
      ? Math.max(
        0,
        (milestoneCents / totalCents) * 100
      )
      : 0;

  const progressWidth = Math.min(
    allocationPercentage,
    100
  );

  // ==========================================================
  // CONTRACT SUBMISSION
  // ==========================================================

  async function handleSubmit(event) {
    event.preventDefault();

    if (
      submittingRef.current ||
      createdRef.current
    ) {
      return;
    }

    if (!/^TM-[0-9]{8}$/.test(cleanCode)) {
      return toast.error(
        'Please enter a valid Client TM-Code.'
      );
    }

    if (!clientVerified) {
      return toast.error(
        'Verify the client before creating the contract.'
      );
    }

    if (!title.trim()) {
      return toast.error(
        'Project title is required.'
      );
    }

    if (!isValidAmount(totalAmount)) {
      return toast.error(
        'Enter a valid positive contract amount.'
      );
    }

    if (!milestones.length) {
      return toast.error(
        'Add at least one milestone.'
      );
    }

    if (
      !startDate ||
      !endDate ||
      startDate > endDate
    ) {
      return toast.error(
        'End date cannot be earlier than start date.'
      );
    }

    for (const milestone of milestones) {
      if (!milestone.title?.trim()) {
        return toast.error(
          'All milestones must have a title.'
        );
      }

      if (
        !milestone.dueDate ||
        milestone.dueDate < startDate ||
        milestone.dueDate > endDate
      ) {
        return toast.error(
          `Milestone "${milestone.title}" must be due within the contract dates.`
        );
      }

      if (!isValidAmount(milestone.amount)) {
        return toast.error(
          `Milestone "${milestone.title}" must have a valid amount greater than zero.`
        );
      }
    }

    if (!isSumMatching) {
      return toast.error(
        'The milestone total must equal the contract value.'
      );
    }

    submittingRef.current = true;
    setSubmitting(true);

    // Original backend payload structure preserved.

    const payload = {
      clientTmCode: cleanCode,

      title: title.trim(),

      description: description.trim(),

      totalAmount: Number(totalAmount),

      startDate,

      endDate,

      milestones: milestones.map(
        (milestone) => ({
          title: milestone.title.trim(),

          dueDate: milestone.dueDate,

          amount: Number(milestone.amount),
        })
      ),
    };

    let createdContract;

    try {
      const response =
        await contractService.create(payload);

      createdContract = response.data;

      createdRef.current = true;
      setCreated(true);

      toast.success(
        'Verifiable contract and milestones created successfully!'
      );

    } catch (error) {
      console.error(
        'Contract creation failed:',
        error
      );

      toast.error(
        error.response?.data?.detail ||
        error.response?.data?.message ||
        'Failed to create contract'
      );

      submittingRef.current = false;
      setSubmitting(false);

      return;
    }

    // ========================================================
    // CACHE MILESTONES
    // ========================================================

    // Use actual backend milestone IDs only.
    // Never invent milestone IDs for later API operations.

    try {
      if (
        createdContract?.contractId != null
      ) {
        const returnedMilestones =
          createdContract.milestones;

        const milestonesToCache =
          Array.isArray(returnedMilestones) &&
            returnedMilestones.length > 0
            ? returnedMilestones
            : payload.milestones.map(
              (milestone) => ({
                ...milestone,
                status: 'PENDING',
              })
            );

        cacheMilestones(
          createdContract.contractId,
          milestonesToCache
        );
      }

    } catch (error) {
      console.warn(
        'Contract created, but cache update failed:',
        error
      );
    }

    // ========================================================
    // ACCEPT ORIGINAL PROPOSAL
    // ========================================================

    if (prefilledProposal?.id) {
      try {
        await proposalService.updateStatus(
          prefilledProposal.id,
          'ACCEPTED',
          createdContract?.contractId
        );

      } catch (error) {
        console.error(
          'Proposal status update failed:',
          error
        );

        toast.error(
          'Contract created, but proposal status could not be updated. Do not create the contract again.'
        );
      }
    }

    // ========================================================
    // REFRESH DASHBOARD
    // ========================================================

    try {
      await onCreated?.(createdContract);

    } catch (error) {
      console.error(
        'Dashboard refresh failed:',
        error
      );

      toast.error(
        'Contract created. Refresh your dashboard to view it.'
      );

    } finally {
      submittingRef.current = false;
      setSubmitting(false);
      closeModal();
    }
  }

  // ==========================================================
  // CLIENT RISK DISPLAY
  // ==========================================================

  const riskLevel =
    clientLookup?.riskLevel;

  const riskClass =
    riskLevel === 'LOW_RISK'
      ? 'bg-[#DCE9DE] text-[#254638] border-[#C5D8C9]'
      : riskLevel === 'MEDIUM_RISK'
        ? 'bg-[#F3EBD9] text-[#80632F] border-[#E5D5B3]'
        : riskLevel === 'HIGH_RISK'
          ? 'bg-[#F7E5E2] text-[#A6534C] border-[#EDCCC7]'
          : 'bg-[#FAF9F5] text-[#6B7166] border-[#DEDCD3]';

  const clientName =
    clientLookup?.clientName ||
    clientLookup?.name ||
    'Client account';

  // ==========================================================
  // USER INTERFACE
  // ==========================================================

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={headingId}
      onCancel={(event) => {
        event.preventDefault();
        requestClose();
      }}
      className="
        m-auto
        w-[calc(100%-1.5rem)]
        sm:w-[calc(100%-3rem)]
        max-w-3xl
        max-h-[94dvh]
        p-0
        rounded-xl
        bg-[#FAF9F5]
        text-[#292D27]
        border border-[#DEDCD3]
        shadow-[0_20px_70px_rgba(27,44,36,0.18)]
        backdrop:bg-[#18271F]/55
        backdrop:backdrop-blur-[2px]
        motion-safe:animate-[tmContractEnter_0.3s_ease-out]
        overflow-hidden
      "
    >

      <style>{`
        @keyframes tmContractEnter {
          from {
            opacity: 0;
            transform: translateY(12px) scale(0.99);
          }

          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes tmContractFade {
          from {
            opacity: 0;
            transform: translateY(4px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>

      <div className="flex flex-col max-h-[94dvh]">

        {/* SIGNATURE GOLD ACCENT */}

        <div className="h-[3px] shrink-0 bg-[#B49A67]" />

        {/* ================================================
            MODAL HEADER
        ================================================= */}

        <header
          className="
            shrink-0
            bg-white
            border-b border-[#DEDCD3]
            px-5 sm:px-7
            py-5
          "
        >

          <div className="flex items-start justify-between gap-3">

            <div className="flex items-start gap-3 sm:gap-4">

              <div
                className="
                  w-11 h-11 shrink-0
                  rounded-lg
                  bg-[#254638]
                  text-white
                  flex items-center justify-center
                "
              >
                <FileText
                  size={22}
                  strokeWidth={1.6}
                />
              </div>

              <div className="min-w-0">

                <p
                  className="
                    text-[10px] font-medium
                    uppercase tracking-[0.16em]
                    text-[#80632F]
                  "
                >
                  TrustMesh / Agreements
                </p>

                <h2
                  id={headingId}
                  className="
                    mt-1
                    font-serif
                    text-2xl sm:text-[28px]
                    text-[#254638]
                    leading-tight tracking-tight
                  "
                >
                  Create a contract
                </h2>

                <p
                  className="
                    mt-1
                    text-xs leading-relaxed
                    text-[#6B7166]
                  "
                >
                  Create a cryptographic agreement
                  linked to your client's TrustMesh identity.
                </p>

              </div>

            </div>

            <button
              type="button"
              disabled={submitting}
              onClick={requestClose}
              aria-label="Close contract builder"
              className="
                p-2
                rounded-md
                text-[#6B7166]
                hover:bg-[#E7E9DF]
                hover:text-[#254638]
                transition-colors
                disabled:opacity-40
              "
            >
              <X size={20} />
            </button>

          </div>

          {/* UNDO AND REDO TOOLBAR */}

          <div
            className="
              flex flex-wrap
              items-center justify-between
              gap-3
              mt-5 pt-4
              border-t border-[#E9E7DF]
            "
          >

            <div
              className="
                flex items-center gap-2
                text-[11px] font-medium
                text-[#6B7166]
              "
            >
              <span
                className={`
                  w-2 h-2 rounded-full
                  ${created
                    ? 'bg-[#64806B]'
                    : 'bg-[#B49A67]'
                  }
                `}
              />

              {created
                ? 'Contract created'
                : isDirty
                  ? 'Unsaved changes'
                  : 'Contract draft'}
            </div>

            <div className="flex items-center gap-2">

              <button
                type="button"
                disabled={!canUndo || locked}
                onClick={undo}
                title="Undo — Ctrl/Cmd + Z"
                className={secondaryButton}
              >
                <Undo2 size={15} />
                Undo
              </button>

              <button
                type="button"
                disabled={!canRedo || locked}
                onClick={redo}
                title="Redo — Ctrl/Cmd + Shift + Z"
                className={secondaryButton}
              >
                <Redo2 size={15} />
                Redo
              </button>

            </div>

          </div>

        </header>

        {/* ================================================
            SCROLLABLE CONTRACT FORM
        ================================================= */}

        <div
          className="
            flex-1 min-h-0
            overflow-y-auto
            overscroll-contain
            px-5 sm:px-7
            py-6
          "
        >

          <form
            ref={formRef}
            id={formId}
            onSubmit={handleSubmit}
          >

            <fieldset
              disabled={locked || confirmClose}
              className="min-w-0 space-y-7"
            >

              {/* ==========================================
                  01 — CLIENT IDENTITY
              =========================================== */}

              <section>

                <SectionHeading
                  number="01"
                  title="Client identity"
                  description="Review the client and their recorded reputation before starting work."
                />

                <label
                  htmlFor={`${formId}-client`}
                  className={labelClass}
                >
                  Client TrustMesh Code (TM-Code) *
                </label>

                <input
                  id={`${formId}-client`}
                  type="text"
                  required
                  autoComplete="off"
                  spellCheck={false}
                  maxLength={11}
                  placeholder="TM-64045595"
                  value={clientTmCode}
                  onChange={(event) =>
                    updateField(
                      'clientTmCode',
                      event.target.value.toUpperCase()
                    )
                  }
                  className={`
                    ${inputClass}
                    font-mono tracking-wider
                  `}
                />

                <div
                  aria-live="polite"
                  className="mt-2"
                >

                  {lookingUp && (
                    <p
                      className="
                        flex items-center gap-2
                        text-xs text-[#64806B]
                      "
                    >
                      <Loader2
                        size={14}
                        className="motion-safe:animate-spin"
                      />

                      Retrieving client reputation...
                    </p>
                  )}

                  {lookupError && (
                    <p
                      className="
                        flex items-start gap-2
                        text-xs text-[#A6534C]
                      "
                    >
                      <AlertTriangle
                        size={15}
                        className="shrink-0"
                      />

                      {lookupError}
                    </p>
                  )}

                  {clientVerified && (
                    <div
                      className="
                        mt-3 p-4
                        rounded-lg
                        bg-[#E7E9DF]
                        border border-[#D5DED1]
                        motion-safe:animate-[tmContractFade_0.25s_ease-out]
                      "
                    >

                      <div
                        className="
                          flex flex-wrap
                          justify-between
                          items-start gap-3
                        "
                      >

                        <div className="flex items-center gap-3 min-w-0">

                          <div
                            className="
                              w-10 h-10 shrink-0
                              bg-[#D4DFD1]
                              border border-[#C8D5C5]
                              rounded-full
                              flex items-center justify-center
                              overflow-hidden
                              text-[#254638]
                            "
                          >

                            {clientLookup.avatarUrl ||
                              clientLookup.profileImageUrl ? (
                              <img
                                src={
                                  clientLookup.avatarUrl ||
                                  clientLookup.profileImageUrl
                                }
                                alt={`${clientName} profile`}
                                className="w-full h-full object-cover"
                                onError={(event) => {
                                  event.currentTarget.style.display =
                                    'none';

                                  const fallback =
                                    event.currentTarget.nextElementSibling;

                                  if (fallback) {
                                    fallback.style.display = 'flex';
                                  }
                                }}
                              />
                            ) : null}

                            <span
                              style={{
                                display:
                                  clientLookup.avatarUrl ||
                                    clientLookup.profileImageUrl
                                    ? 'none'
                                    : 'flex',
                              }}
                            >
                              <Building size={18} />
                            </span>

                          </div>

                          <div className="min-w-0">

                            <p className="text-sm font-semibold text-[#254638] break-words">
                              {clientName}
                            </p>

                            {clientLookup.companyName && (
                              <p className="text-xs text-[#535A50] mt-0.5">
                                {clientLookup.companyName}
                              </p>
                            )}

                            <span className="inline-flex items-center gap-1 text-[11px] text-[#64806B] mt-1">

                              <CheckCircle size={12} />

                              Client record found

                            </span>

                          </div>

                        </div>

                        <span
                          className={`
                            px-2.5 py-1
                            border rounded-md
                            text-[10px] font-medium
                            uppercase
                            ${riskClass}
                          `}
                        >
                          {riskLevel
                            ? riskLevel.replace(/_/g, ' ')
                            : 'Risk not available'}
                        </span>

                      </div>

                      {/* REAL REPUTATION METRICS */}

                      <div
                        className="
                          grid grid-cols-1
                          sm:grid-cols-3
                          gap-3
                          mt-4 pt-4
                          border-t border-[#CAD6C6]
                        "
                      >

                        <div>

                          <p className="text-[11px] text-[#535A50]">
                            Verified contracts
                          </p>

                          <p className="text-lg font-semibold text-[#254638] mt-1">
                            {clientLookup.verifiedContracts ?? '—'}
                          </p>

                        </div>

                        <div>

                          <p className="text-[11px] text-[#535A50]">
                            On-time payment
                          </p>

                          <p className="text-lg font-semibold text-[#254638] mt-1">
                            {clientLookup.onTimePaymentRate != null
                              ? `${clientLookup.onTimePaymentRate}%`
                              : '—'}
                          </p>

                        </div>

                        <div>

                          <p className="text-[11px] text-[#535A50]">
                            Average payment delay
                          </p>

                          <p className="text-lg font-semibold text-[#254638] mt-1">
                            {clientLookup.avgPaymentDelayDays != null
                              ? `${clientLookup.avgPaymentDelayDays} days`
                              : '—'}
                          </p>

                        </div>

                      </div>

                    </div>
                  )}

                </div>

              </section>

              {/* ==========================================
                  02 — PROJECT DETAILS
              =========================================== */}

              <section className="pt-6 border-t border-[#DEDCD3]">

                <SectionHeading
                  number="02"
                  title="Project details"
                  description="Establish clear responsibilities, deliverables and contract terms."
                />

                <div className="grid sm:grid-cols-3 gap-4">

                  <div className="sm:col-span-2">

                    <label
                      htmlFor={`${formId}-title`}
                      className={labelClass}
                    >
                      Project title *
                    </label>

                    <input
                      id={`${formId}-title`}
                      type="text"
                      required
                      value={title}
                      placeholder="e.g. Full-Stack SaaS MVP & API"
                      onChange={(event) =>
                        updateField(
                          'title',
                          event.target.value
                        )
                      }
                      className={inputClass}
                    />

                  </div>

                  <div>

                    <label
                      htmlFor={`${formId}-amount`}
                      className={labelClass}
                    >
                      Total value (USD) *
                    </label>

                    <div className="relative">

                      <DollarSign
                        size={16}
                        className="
                          absolute left-3 top-1/2
                          -translate-y-1/2
                          text-[#64806B]
                          pointer-events-none
                        "
                      />

                      <input
                        id={`${formId}-amount`}
                        type="number"
                        min="1"
                        step="0.01"
                        required
                        value={totalAmount}
                        onChange={(event) =>
                          updateField(
                            'totalAmount',
                            event.target.value
                          )
                        }
                        className={`
                          ${inputClass}
                          !pl-9
                          font-semibold
                          tabular-nums
                        `}
                      />

                    </div>

                  </div>

                </div>

                {/* SCOPE DESCRIPTION */}

                <div className="mt-4">

                  <label
                    htmlFor={`${formId}-description`}
                    className={labelClass}
                  >
                    Scope of work & acceptance criteria
                  </label>

                  <textarea
                    id={`${formId}-description`}
                    rows={4}
                    value={description}
                    placeholder="Detail the deliverables, technical architecture, and verification requirements..."
                    onChange={(event) =>
                      updateField(
                        'description',
                        event.target.value
                      )
                    }
                    className={`
                      ${inputClass}
                      resize-y min-h-[100px]
                      leading-relaxed
                    `}
                  />

                  <p className="mt-1.5 text-[11px] leading-relaxed text-[#777C73]">
                    Clear expectations help prevent
                    misunderstandings during delivery.
                  </p>

                </div>

                {/* CONTRACT TIMELINE */}

                <div className="grid sm:grid-cols-2 gap-4 mt-4">

                  <div>

                    <label
                      htmlFor={`${formId}-start`}
                      className={labelClass}
                    >
                      <span className="flex items-center gap-1.5">

                        <Calendar size={14} />

                        Start date *

                      </span>
                    </label>

                    <input
                      id={`${formId}-start`}
                      type="date"
                      required
                      value={startDate}
                      max={endDate || undefined}
                      onChange={(event) =>
                        updateField(
                          'startDate',
                          event.target.value
                        )
                      }
                      className={inputClass}
                    />

                  </div>

                  <div>

                    <label
                      htmlFor={`${formId}-end`}
                      className={labelClass}
                    >
                      <span className="flex items-center gap-1.5">

                        <Calendar size={14} />

                        End date *

                      </span>
                    </label>

                    <input
                      id={`${formId}-end`}
                      type="date"
                      required
                      value={endDate}
                      min={startDate || undefined}
                      onChange={(event) =>
                        updateField(
                          'endDate',
                          event.target.value
                        )
                      }
                      className={inputClass}
                    />

                  </div>

                </div>

              </section>

              {/* ==========================================
                  03 — VERIFIABLE MILESTONES
              =========================================== */}

              <section className="pt-6 border-t border-[#DEDCD3]">

                <SectionHeading
                  number="03"
                  title="Verifiable milestones"
                  description="Each milestone will be independently submitted, client-approved and invoiced."
                >

                  <button
                    type="button"
                    onClick={addMilestone}
                    className="
                      inline-flex items-center
                      justify-center gap-1.5
                      px-3 py-2
                      text-xs font-medium
                      text-[#254638]
                      bg-[#E7E9DF]
                      border border-[#D5DED1]
                      rounded-md
                      hover:bg-[#D5DFD1]
                      transition-colors
                    "
                  >
                    <Plus size={15} />
                    Add milestone
                  </button>

                </SectionHeading>

                <div className="space-y-3">

                  {milestones.map(
                    (milestone, index) => {
                      const invalidDate =
                        milestone.dueDate &&
                        (
                          milestone.dueDate < startDate ||
                          milestone.dueDate > endDate
                        );

                      return (
                        <div
                          key={index}
                          className="
                            p-4 bg-white
                            border border-[#DEDCD3]
                            rounded-lg
                            hover:border-[#A9B6A4]
                            transition-colors
                          "
                        >

                          <div className="flex items-center justify-between gap-3 mb-3">

                            <div className="flex items-center gap-2.5">

                              <span
                                className="
                                  w-8 h-8
                                  bg-[#E7E9DF]
                                  text-[#254638]
                                  rounded-md
                                  flex items-center justify-center
                                  text-xs font-semibold
                                  font-mono
                                "
                              >
                                {String(index + 1).padStart(2, '0')}
                              </span>

                              <span className="text-xs font-medium text-[#535A50]">
                                Milestone {index + 1}
                              </span>

                            </div>

                            <button
                              type="button"
                              disabled={milestones.length <= 1}
                              onClick={() =>
                                removeMilestone(index)
                              }
                              aria-label={`Remove milestone ${index + 1}`}
                              title="Remove milestone"
                              className="
                                p-2
                                rounded-md
                                text-[#777C73]
                                hover:text-[#A6534C]
                                hover:bg-[#F7E5E2]
                                transition-colors
                                disabled:opacity-30
                                disabled:cursor-not-allowed
                              "
                            >
                              <Trash2 size={16} />
                            </button>

                          </div>

                          <div className="grid sm:grid-cols-2 lg:grid-cols-12 gap-3">

                            {/* MILESTONE TITLE */}

                            <div className="sm:col-span-2 lg:col-span-5">

                              <label
                                htmlFor={`${formId}-ms-title-${index}`}
                                className={labelClass}
                              >
                                Deliverable title *
                              </label>

                              <input
                                id={`${formId}-ms-title-${index}`}
                                type="text"
                                required
                                value={milestone.title}
                                placeholder={`Milestone ${index + 1} title`}
                                onChange={(event) =>
                                  updateMilestone(
                                    index,
                                    'title',
                                    event.target.value
                                  )
                                }
                                className={inputClass}
                              />

                            </div>

                            {/* MILESTONE DUE DATE */}

                            <div className="lg:col-span-4">

                              <label
                                htmlFor={`${formId}-ms-date-${index}`}
                                className={labelClass}
                              >
                                Due date *
                              </label>

                              <input
                                id={`${formId}-ms-date-${index}`}
                                type="date"
                                required
                                min={startDate || undefined}
                                max={endDate || undefined}
                                value={milestone.dueDate}
                                onChange={(event) =>
                                  updateMilestone(
                                    index,
                                    'dueDate',
                                    event.target.value
                                  )
                                }
                                className={`
                                  ${inputClass}
                                  ${invalidDate
                                    ? '!border-[#A6534C]'
                                    : ''
                                  }
                                `}
                              />

                            </div>

                            {/* MILESTONE AMOUNT */}

                            <div className="lg:col-span-3">

                              <label
                                htmlFor={`${formId}-ms-amount-${index}`}
                                className={labelClass}
                              >
                                Amount ($) *
                              </label>

                              <input
                                id={`${formId}-ms-amount-${index}`}
                                type="number"
                                min="0.01"
                                step="0.01"
                                required
                                value={milestone.amount}
                                onChange={(event) =>
                                  updateMilestone(
                                    index,
                                    'amount',
                                    event.target.value
                                  )
                                }
                                className={`
                                  ${inputClass}
                                  tabular-nums
                                `}
                              />

                            </div>

                          </div>

                          {invalidDate && (
                            <p className="text-xs text-[#A6534C] mt-3 flex items-center gap-1.5">
                              <AlertTriangle size={13} />
                              Due date must fall within the contract period.
                            </p>
                          )}

                        </div>
                      );
                    }
                  )}

                </div>

                {/* ========================================
                    MILESTONE ALLOCATION SUMMARY
                ========================================= */}

                <div
                  className={`
                    mt-4 p-4
                    rounded-lg border
                    transition-colors duration-200
                    ${isSumMatching
                      ? 'bg-[#E7E9DF] border-[#D0DCCC]'
                      : 'bg-[#F3EBD9] border-[#E5D5B3]'
                    }
                  `}
                >

                  <div
                    className={`
                      flex items-center gap-2
                      text-sm font-medium
                      ${isSumMatching
                        ? 'text-[#254638]'
                        : 'text-[#80632F]'
                      }
                    `}
                  >

                    {isSumMatching ? (
                      <CheckCircle size={17} />
                    ) : (
                      <AlertTriangle size={17} />
                    )}

                    {isSumMatching
                      ? 'All milestone amounts allocated'
                      : 'Review milestone allocation'}

                  </div>

                  <div
                    className="
                      grid grid-cols-2
                      gap-3 mt-4
                    "
                  >

                    <div>

                      <p className="text-[11px] text-[#535A50]">
                        Milestone total
                      </p>

                      <p className="text-xl font-semibold text-[#254638] mt-1 tabular-nums">
                        {formatMoney(milestoneCents / 100)}
                      </p>

                    </div>

                    <div className="text-right">

                      <p className="text-[11px] text-[#535A50]">
                        Contract total
                      </p>

                      <p className="text-xl font-semibold text-[#254638] mt-1 tabular-nums">
                        {formatMoney(totalAmount)}
                      </p>

                    </div>

                  </div>

                  {/* ANIMATED ALLOCATION INDICATOR */}

                  <div
                    role="progressbar"
                    aria-label="Contract value allocated to milestones"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(progressWidth)}
                    className="
                      h-1.5 mt-4
                      bg-white/80
                      rounded-full
                      overflow-hidden
                    "
                  >

                    <div
                      style={{
                        width: `${progressWidth}%`,
                      }}
                      className={`
                        h-full rounded-full
                        motion-safe:transition-all
                        duration-500 ease-out
                        ${isSumMatching
                          ? 'bg-[#254638]'
                          : 'bg-[#B49A67]'
                        }
                      `}
                    />

                  </div>

                  <div
                    aria-live="polite"
                    className="
                      flex flex-wrap
                      items-center justify-between
                      gap-2 mt-2.5
                      text-[11px]
                      text-[#535A50]
                      tabular-nums
                    "
                  >

                    <span>
                      {!allAmountsValid
                        ? 'Every milestone needs a positive amount.'
                        : isSumMatching
                          ? 'Perfect match'
                          : difference > 0
                            ? `${formatMoney(difference / 100)} remaining`
                            : `${formatMoney(Math.abs(difference) / 100)} over allocated`}
                    </span>

                    <span className="font-medium">
                      {allocationPercentage.toFixed(1)}% allocated
                    </span>

                  </div>

                </div>

              </section>

              {/* IMPORTANT CONTRACT NOTICE */}

              <div
                className="
                  flex items-start gap-3
                  p-4
                  border border-[#DEDCD3]
                  bg-[#F3F2EC]
                  rounded-md
                "
              >

                <Shield
                  size={19}
                  strokeWidth={1.6}
                  className="
                    shrink-0 mt-0.5
                    text-[#64806B]
                  "
                />

                <div>

                  <p className="text-xs font-semibold text-[#535A50]">
                    Review before submitting
                  </p>

                  <p className="text-xs leading-relaxed text-[#6B7166] mt-1">

                    This agreement will use the selected
                    client's identity and your authenticated
                    account. Check all amounts, dates and
                    deliverables before creating the contract.
                    Undo and Redo apply only to this unsaved draft.

                  </p>

                </div>

              </div>

            </fieldset>

          </form>

        </div>

        {/* ================================================
            STICKY FOOTER
        ================================================= */}

        <footer
          className="
            shrink-0
            flex flex-wrap
            items-center justify-between
            gap-3
            px-5 sm:px-7
            py-4
            bg-white
            border-t border-[#DEDCD3]
          "
        >

          <div className="flex items-center gap-2 text-[11px] text-[#6B7166]">

            <Lock size={14} />

            <span>
              Contract records
            </span>

          </div>

          <div className="flex flex-wrap items-center gap-2">

            <button
              type="button"
              disabled={submitting}
              onClick={requestClose}
              className="
                px-4 py-2.5
                rounded-md
                border border-[#DEDCD3]
                text-sm font-medium
                text-[#535A50]
                hover:bg-[#F3F2EC]
                transition-colors
                disabled:opacity-40
              "
            >
              Cancel
            </button>

            <button
              type="submit"
              form={formId}
              disabled={
                locked ||
                lookingUp ||
                !clientVerified ||
                !isSumMatching ||
                confirmClose
              }
              className="
                inline-flex
                items-center justify-center gap-2
                px-4 sm:px-5 py-2.5
                bg-[#254638]
                hover:bg-[#19382B]
                text-white
                rounded-md
                text-xs font-medium
                motion-safe:active:scale-[0.98]
                transition-all duration-200
                disabled:opacity-45
                disabled:cursor-not-allowed
              "
            >

              {submitting ? (
                <>
                  <Loader2
                    size={16}
                    className="motion-safe:animate-spin"
                  />

                  Creating contract...
                </>
              ) : created ? (
                <>
                  <CheckCircle size={16} />

                  Contract created
                </>
              ) : (
                <>
                  Create Contract & Set Milestones

                  <ArrowRight size={15} />
                </>
              )}

            </button>

          </div>

        </footer>

      </div>

      {/* ================================================
          DISCARD UNSAVED DRAFT CONFIRMATION
      ================================================= */}

      {confirmClose && (
        <div
          className="
            absolute inset-0 z-20
            bg-[#18271F]/45
            backdrop-blur-[2px]
            flex items-center justify-center
            p-5
          "
        >

          <section
            role="alertdialog"
            aria-labelledby={`${formId}-discard`}
            className="
              w-full max-w-sm
              p-6 bg-[#FAF9F5]
              border border-[#DEDCD3]
              rounded-xl
              shadow-xl
              motion-safe:animate-[tmContractEnter_0.2s_ease-out]
            "
          >

            <div
              className="
                w-11 h-11
                flex items-center justify-center
                bg-[#F3EBD9]
                text-[#80632F]
                rounded-lg
              "
            >
              <AlertTriangle
                size={21}
                strokeWidth={1.6}
              />
            </div>

            <h3
              id={`${formId}-discard`}
              className="
                mt-4 font-serif
                text-2xl text-[#254638]
              "
            >
              Discard this draft?
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-[#6B7166]">
              Your unsaved contract information and
              milestone changes will be lost.
              No contract will be submitted.
            </p>

            <div className="flex flex-wrap justify-end gap-2 mt-6">

              <button
                type="button"
                autoFocus
                onClick={() =>
                  setConfirmClose(false)
                }
                className="
                  px-4 py-2.5
                  bg-[#254638]
                  hover:bg-[#19382B]
                  text-white
                  text-xs font-medium
                  rounded-md
                  transition-colors
                "
              >
                Continue editing
              </button>

              <button
                type="button"
                onClick={closeModal}
                className="
                  px-4 py-2.5
                  text-xs font-medium
                  text-[#A6534C]
                  border border-[#EDCCC7]
                  bg-[#F7E5E2]
                  hover:bg-[#F0D8D3]
                  rounded-md
                  transition-colors
                "
              >
                Discard draft
              </button>

            </div>

          </section>

        </div>
      )}

    </dialog>
  );
}
