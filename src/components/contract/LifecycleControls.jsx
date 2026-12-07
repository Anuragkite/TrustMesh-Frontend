import React, { useState, useRef, useEffect } from 'react';

import toast from 'react-hot-toast';

import {
  GitBranch,
  FlaskConical,
  Server,
  ClipboardCheck,
  Check,
  Clock3,
  XCircle,
  Send,
  ShieldCheck,
  AlertTriangle,
  Ban,
  Loader2,
  Info,
  X,
} from 'lucide-react';

import { contractService } from '../../services/contractService';

// ============================================================
// TRUSTMESH — CONTRACT LIFECYCLE DESIGN SYSTEM
// ============================================================

const STATUS_STYLES = {
  PENDING: {
    label: 'Pending',
    icon: Clock3,
    background: '#F5EFE3',
    color: '#80632F',
    border: '#DED0B2',
  },

  SUCCESS: {
    label: 'Success',
    icon: Check,
    background: '#E7EDE5',
    color: '#254638',
    border: '#CBD9CC',
  },

  FAILED: {
    label: 'Failed',
    icon: XCircle,
    background: '#F8EAE7',
    color: '#A6534C',
    border: '#E7CBC5',
  },

  SUBMITTED: {
    label: 'Submitted',
    icon: Send,
    background: '#E8EDF3',
    color: '#405B70',
    border: '#D0DAE4',
  },

  CONFIRMED: {
    label: 'Confirmed',
    icon: ShieldCheck,
    background: '#E7EDE5',
    color: '#254638',
    border: '#CBD9CC',
  },

  DISPUTED: {
    label: 'Disputed',
    icon: AlertTriangle,
    background: '#F5EFE3',
    color: '#80632F',
    border: '#DED0B2',
  },

  CANCELLED: {
    label: 'Cancelled',
    icon: Ban,
    background: '#F8EAE7',
    color: '#A6534C',
    border: '#E7CBC5',
  },

  NONE: {
    label: 'Not set',
    icon: Clock3,
    background: '#F0F0EB',
    color: '#62695F',
    border: '#DEDDD4',
  },
};

const PIPELINE_STATES = [
  'PENDING',
  'SUCCESS',
  'FAILED',
];

// ============================================================
// STATUS HELPERS
// ============================================================

function getStatusStyle(status) {
  const normalized = String(status || 'NONE').toUpperCase();

  return (
    STATUS_STYLES[normalized] || {
      ...STATUS_STYLES.NONE,
      label: normalized.replace(/_/g, ' '),
    }
  );
}

// ============================================================
// LIFECYCLE STATUS BADGE
// ============================================================

function LifecycleBadge({ status }) {

  const config = getStatusStyle(status);

  const Icon = config.icon;

  return (
    <span
      className="
        inline-flex
        items-center
        gap-1.5
        px-2.5
        py-1
        rounded-md
        border
        text-[11px]
        font-medium
      "
      style={{
        backgroundColor: config.background,
        color: config.color,
        borderColor: config.border,
      }}
    >

      <Icon size={12} strokeWidth={1.8} />

      {config.label}

    </span>
  );
}

// ============================================================
// REUSABLE PIPELINE PANEL
// ============================================================

function PipelinePanel({
  number,
  title,
  description,
  status,
  icon: Icon,
  iconBackground,
  iconColor,
  actionPrefix,
  onChange,
  busy,
}) {

  return (

    <article
      className="
        bg-white
        border border-[#DEDDD4]
        rounded-lg
        p-5
        min-w-0
        transition-colors
        hover:border-[#B9BDB1]
      "
    >

      {/* Panel heading */}

      <div className="flex items-start justify-between gap-3">

        <div
          className="
            w-10 h-10
            flex items-center justify-center
            rounded-md
            shrink-0
          "
          style={{
            backgroundColor: iconBackground,
            color: iconColor,
          }}
        >

          <Icon size={20} strokeWidth={1.5} />

        </div>

        <span
          className="
            font-mono
            text-[11px]
            text-[#80632F]
          "
        >
          {number}
        </span>

      </div>

      <h3
        className="
          text-sm
          font-semibold
          text-[#292D27]
          mt-4
        "
      >
        {title}
      </h3>

      <p
        className="
          text-xs
          text-[#62695F]
          leading-relaxed
          mt-1.5
        "
      >
        {description}
      </p>

      {/* Current status */}

      <div
        className="
          flex flex-wrap
          items-center
          justify-between
          gap-2
          border-y border-[#EAE9E2]
          py-3 mt-4
        "
      >

        <span className="text-xs text-[#62695F]">
          Current status
        </span>

        <LifecycleBadge status={status} />

      </div>

      {/* Pipeline controls */}

      <div className="mt-4 space-y-2">

        {PIPELINE_STATES.map((state) => {

          const config = getStatusStyle(state);

          const StateIcon = config.icon;

          const selected = status === state;

          const isLoading =
            busy === `${actionPrefix}:${state}`;

          return (

            <button
              key={state}
              type="button"
              aria-pressed={selected}
              disabled={Boolean(busy)}
              onClick={() => onChange(state)}
              className="
                w-full
                flex items-center
                justify-between
                gap-2
                border
                rounded-md
                px-3 py-2.5
                text-xs
                font-medium
                transition-all
                duration-200
                hover:brightness-95
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-[#94B5A4]
                focus-visible:ring-offset-2
                disabled:opacity-60
                disabled:cursor-not-allowed
                motion-safe:active:scale-[0.98]
              "
              style={{
                backgroundColor: selected
                  ? config.background
                  : '#FFFFFF',

                color: config.color,

                borderColor: selected
                  ? config.border
                  : '#DEDDD4',
              }}
            >

              <span className="flex items-center gap-2">

                {isLoading ? (

                  <Loader2
                    size={14}
                    className="motion-safe:animate-spin"
                  />

                ) : (

                  <StateIcon
                    size={14}
                    strokeWidth={1.7}
                  />

                )}

                {config.label}

              </span>

              {selected && !isLoading && (

                <Check size={13} />

              )}

            </button>

          );

        })}

      </div>

    </article>

  );

}

// ============================================================
// REUSABLE ACTION BUTTON
// ============================================================

function ActionButton({
  icon: Icon,
  children,
  variant = 'primary',
  loading,
  disabled,
  onClick,
}) {

  const variants = {

    primary: `
      bg-[#254638]
      text-white
      border-[#254638]
      hover:bg-[#19382B]
    `,

    warning: `
      bg-[#FAF7EF]
      text-[#80632F]
      border-[#DED0B2]
      hover:bg-[#EEE5D4]
    `,

    danger: `
      bg-white
      text-[#A6534C]
      border-[#E7CBC5]
      hover:bg-[#F8EAE7]
    `,

  };

  return (

    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`
        w-full
        inline-flex
        items-center
        justify-center
        gap-2
        border
        rounded-md
        px-3 py-2.5
        text-xs
        font-medium
        transition-all
        duration-200
        focus-visible:outline-none
        focus-visible:ring-2
        focus-visible:ring-[#94B5A4]
        focus-visible:ring-offset-2
        disabled:opacity-50
        disabled:cursor-not-allowed
        motion-safe:active:scale-[0.98]

        ${variants[variant]}
      `}
    >

      {loading ? (

        <Loader2
          size={15}
          className="motion-safe:animate-spin"
        />

      ) : (

        <Icon size={15} strokeWidth={1.7} />

      )}

      <span>
        {loading ? 'Processing...' : children}
      </span>

    </button>

  );

}

// ============================================================
// CONFIRMATION DIALOG
// ============================================================

function ConfirmationDialog({
  action,
  onClose,
  onConfirm,
}) {

  const dialogRef = useRef(null);

  useEffect(() => {

    const dialog = dialogRef.current;

    if (!dialog) return;

    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog.open) {
        dialog.close();
      }
    };

  }, []);

  if (!action) return null;

  const isDanger = action.variant === 'danger';

  const isWarning = action.variant === 'warning';

  const Icon = isDanger
    ? Ban
    : isWarning
      ? AlertTriangle
      : ClipboardCheck;

  return (

    <dialog
      ref={dialogRef}
      onCancel={onClose}
      aria-labelledby="tm-lifecycle-dialog-title"
      aria-describedby="tm-lifecycle-dialog-description"
      className="
        m-auto
        w-[calc(100%-2rem)]
        max-w-md
        p-0
        bg-[#FAF9F5]
        border border-[#DEDDD4]
        rounded-xl
        shadow-xl
        text-[#292D27]
        backdrop:bg-[#18231D]/50
        tm-lifecycle-dialog
      "
    >

      <div className="p-6 sm:p-7">

        <div className="flex justify-between items-start">

          <div
            className={`
              w-12 h-12
              flex items-center justify-center
              rounded-lg

              ${isDanger
                ? 'bg-[#F8EAE7] text-[#A6534C]'
                : isWarning
                  ? 'bg-[#EEE5D4] text-[#80632F]'
                  : 'bg-[#E7E9DF] text-[#254638]'
              }
            `}
          >

            <Icon size={23} strokeWidth={1.5} />

          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close confirmation"
            className="
              p-2
              text-[#62695F]
              rounded-md
              hover:bg-[#E7E9DF]
              transition-colors
            "
          >

            <X size={18} />

          </button>

        </div>

        <h2
          id="tm-lifecycle-dialog-title"
          className="
            font-serif
            text-2xl
            text-[#254638]
            mt-5
          "
        >
          {action.title}
        </h2>

        <p
          id="tm-lifecycle-dialog-description"
          className="
            text-sm
            text-[#62695F]
            leading-relaxed
            mt-3
          "
        >
          {action.description}
        </p>

        <div
          className="
            flex flex-col-reverse
            sm:flex-row
            gap-3
            mt-7
          "
        >

          <button
            type="button"
            autoFocus
            onClick={onClose}
            className="
              flex-1
              px-4 py-2.5
              text-sm
              font-medium
              border border-[#DEDDD4]
              rounded-md
              text-[#62695F]
              hover:bg-[#E7E9DF]
              transition-colors
            "
          >
            Go back
          </button>

          <button
            type="button"
            onClick={onConfirm}
            className={`
              flex-1
              px-4 py-2.5
              text-white
              text-sm
              font-medium
              rounded-md
              transition-colors

              ${isDanger
                ? 'bg-[#A6534C] hover:bg-[#873E39]'
                : isWarning
                  ? 'bg-[#80632F] hover:bg-[#674E25]'
                  : 'bg-[#254638] hover:bg-[#19382B]'
              }
            `}
          >
            {action.confirmLabel}
          </button>

        </div>

      </div>

    </dialog>

  );

}

// ============================================================
// MAIN LIFECYCLE COMPONENT
// ============================================================

export default function LifecycleControls({
  contract,
  role,
  onUpdated,
}) {

  const id = contract?.contractId ?? contract?.id;

  const [busy, setBusy] = useState(null);

  const [confirmation, setConfirmation] = useState(null);

  const operationLock = useRef(false);

  // ==========================================================
  // EXECUTE EXISTING BACKEND OPERATIONS
  // ==========================================================

  const exec = async (action, fn, message) => {

    // Prevent duplicate requests.

    if (operationLock.current) {
      return;
    }

    if (id === null || id === undefined || id === '') {

      toast.error('Contract ID is unavailable.');

      return;

    }

    operationLock.current = true;

    setBusy(action);

    try {

      // Existing backend API operation.

      await fn();

      toast.success(message);

      // Refresh the parent contract workspace.

      try {

        await onUpdated?.();

      } catch (refreshError) {

        console.error(
          'Contract refresh failed:',
          refreshError
        );

        toast.error(
          'Changes were saved, but the workspace could not be refreshed.'
        );

      }

    } catch (err) {

      console.error(
        'Contract operation failed:',
        err
      );

      toast.error(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        'Operation not permitted or failed'
      );

    } finally {

      operationLock.current = false;

      setBusy(null);

    }

  };

  // ==========================================================
  // TESTING AND PRODUCTION PIPELINE OPERATIONS
  // ==========================================================

  const updateTesting = (status) => {

    return exec(

      `testing:${status}`,

      () =>
        contractService.updateTestingStatus(id, status),

      `Testing set to ${status}`

    );

  };

  const updateProduction = (status) => {

    return exec(

      `production:${status}`,

      () =>
        contractService.updateProductionStatus(id, status),

      `Production set to ${status}`

    );

  };

  // ==========================================================
  // CONTRACT OUTCOME ACTIONS
  // ==========================================================

  const actions = {

    submit: {

      key: 'submit',

      title: 'Submit contract outcome?',

      description:
        'Make sure your deliverables and supporting evidence are ready before submitting the outcome to your client.',

      confirmLabel: 'Submit outcome',

      variant: 'primary',

      execute: () => contractService.submitOutcome(id),

      message: 'Outcome submitted!',

    },

    confirm: {

      key: 'confirm',

      title: 'Confirm contract outcome?',

      description:
        'Review the submitted deliverables and supporting evidence before confirming that the agreed work has been completed.',

      confirmLabel: 'Confirm outcome',

      variant: 'primary',

      execute: () => contractService.confirmOutcome(id),

      message: 'Outcome confirmed!',

    },

    dispute: {

      key: 'dispute',

      title: 'Raise a contract dispute?',

      description:
        'A dispute indicates that there is a disagreement regarding the contract outcome. Review the project records before proceeding.',

      confirmLabel: 'Raise dispute',

      variant: 'warning',

      execute: () => contractService.disputeOutcome(id),

      message: 'Dispute raised!',

    },

    cancel: {

      key: 'cancel',

      title: 'Cancel this contract?',

      description:
        'Cancelling this contract may affect ongoing work, milestones and related contractual responsibilities. Make sure you have reviewed the existing agreement before continuing.',

      confirmLabel: 'Cancel contract',

      variant: 'danger',

      execute: () => contractService.cancel(id),

      message: 'Contract cancelled',

    },

  };

  const openConfirmation = (action) => {

    if (operationLock.current) return;

    setConfirmation(action);

  };

  const confirmAction = () => {

    if (!confirmation || operationLock.current) {
      return;
    }

    const action = confirmation;

    setConfirmation(null);

    exec(

      action.key,

      action.execute,

      action.message

    );

  };

  if (!contract) return null;

  const isFreelancer = role === 'FREELANCER';

  const isClient = role === 'CLIENT';

  const hasValidId =
    id !== null &&
    id !== undefined &&
    id !== '';

  const disabled =
    Boolean(busy) ||
    !hasValidId;

  // ==========================================================
  // CONTRACT LIFECYCLE INTERFACE
  // ==========================================================

  return (

    <section
      aria-label="Contract lifecycle controls"
      aria-busy={Boolean(busy)}
      className="
        border-t border-[#DEDDD4]
        pt-6
        text-[#292D27]
      "
    >

      {/* Subtle accessibility-friendly motion */}

      <style>{`

        @keyframes tm-lifecycle-enter {

          from {
            opacity: 0;
            transform: translateY(5px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }

        }

        @keyframes tm-lifecycle-dialog-enter {

          from {
            opacity: 0;
            transform: translateY(8px) scale(0.98);
          }

          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }

        }

        .tm-lifecycle-enter {
          animation:
            tm-lifecycle-enter 350ms ease-out both;
        }

        .tm-lifecycle-dialog[open] {
          animation:
            tm-lifecycle-dialog-enter 200ms ease-out both;
        }

        @media (prefers-reduced-motion: reduce) {

          .tm-lifecycle-enter,
          .tm-lifecycle-dialog[open] {
            animation: none;
          }

        }

      `}</style>

      {/* ======================================================
          SECTION HEADER
      ======================================================= */}

      <div
        className="
          flex items-start
          justify-between
          gap-4
          mb-5
        "
      >

        <div>

          <span
            className="
              text-[10px]
              uppercase
              tracking-[0.16em]
              font-medium
              text-[#80632F]
            "
          >
            Contract management
          </span>

          <h2
            className="
              font-serif
              text-2xl
              text-[#254638]
              mt-1.5
              tracking-tight
            "
          >
            Contract lifecycle
          </h2>

          <p
            className="
              text-xs
              sm:text-sm
              text-[#62695F]
              leading-relaxed
              mt-2
            "
          >
            Manage project readiness, deployment and final outcomes.
          </p>

        </div>

        <div
          className="
            w-10 h-10
            shrink-0
            rounded-md
            border border-[#DEDDD4]
            bg-[#FAF9F5]
            flex items-center justify-center
            text-[#254638]
          "
        >

          <GitBranch size={20} strokeWidth={1.5} />

        </div>

      </div>

      {/* ======================================================
          THREE LIFECYCLE PANELS
      ======================================================= */}

      <div
        className="
          grid
          grid-cols-1
          md:grid-cols-2
          xl:grid-cols-3
          gap-4
          tm-lifecycle-enter
        "
      >

        {/* ----------------------------------------------------
            01 — TESTING PIPELINE
        ----------------------------------------------------- */}

        <PipelinePanel
          number="01"
          title="Testing pipeline"
          description="Record the current testing and quality assurance status."
          status={contract.testingStatus}
          icon={FlaskConical}
          iconBackground="#E7E9DF"
          iconColor="#254638"
          actionPrefix="testing"
          onChange={updateTesting}
          busy={busy || (!hasValidId ? 'disabled' : null)}
        />

        {/* ----------------------------------------------------
            02 — PRODUCTION DEPLOYMENT
        ----------------------------------------------------- */}

        <PipelinePanel
          number="02"
          title="Production deployment"
          description="Keep the production deployment status up to date."
          status={contract.productionStatus}
          icon={Server}
          iconBackground="#E4E9EF"
          iconColor="#405B70"
          actionPrefix="production"
          onChange={updateProduction}
          busy={busy || (!hasValidId ? 'disabled' : null)}
        />

        {/* ----------------------------------------------------
            03 — CONTRACT OUTCOME
        ----------------------------------------------------- */}

        <article
          className="
            bg-white
            border border-[#DEDDD4]
            rounded-lg
            p-5
            min-w-0
            md:col-span-2
            xl:col-span-1
            hover:border-[#B9BDB1]
            transition-colors
          "
        >

          <div className="flex items-start justify-between gap-3">

            <div
              className="
                w-10 h-10
                flex items-center justify-center
                bg-[#EEE5D4]
                text-[#80632F]
                rounded-md
              "
            >

              <ClipboardCheck
                size={20}
                strokeWidth={1.5}
              />

            </div>

            <span
              className="
                font-mono
                text-[11px]
                text-[#80632F]
              "
            >
              03
            </span>

          </div>

          <h3
            className="
              text-sm
              font-semibold
              text-[#292D27]
              mt-4
            "
          >
            Contract outcome
          </h3>

          <p
            className="
              text-xs
              text-[#62695F]
              leading-relaxed
              mt-1.5
            "
          >
            Review and manage the final result of your collaboration.
          </p>

          <div
            className="
              flex flex-wrap
              items-center
              justify-between
              gap-2
              border-y border-[#EAE9E2]
              mt-4 py-3
            "
          >

            <span className="text-xs text-[#62695F]">
              Current status
            </span>

            <LifecycleBadge
              status={contract.outcomeStatus}
            />

          </div>

          <div className="space-y-2 mt-4">

            {/* Freelancer-only outcome submission */}

            {isFreelancer && (

              <ActionButton
                icon={Send}
                disabled={disabled}
                loading={busy === 'submit'}
                onClick={() =>
                  openConfirmation(actions.submit)
                }
              >
                Submit outcome
              </ActionButton>

            )}

            {/* Client-only outcome confirmation */}

            {isClient && (

              <ActionButton
                icon={ShieldCheck}
                disabled={disabled}
                loading={busy === 'confirm'}
                onClick={() =>
                  openConfirmation(actions.confirm)
                }
              >
                Confirm outcome
              </ActionButton>

            )}

            {/* Existing dispute operation */}

            <ActionButton
              icon={AlertTriangle}
              variant="warning"
              disabled={disabled}
              loading={busy === 'dispute'}
              onClick={() =>
                openConfirmation(actions.dispute)
              }
            >
              Raise dispute
            </ActionButton>

            {/* Existing cancellation operation */}

            <ActionButton
              icon={Ban}
              variant="danger"
              disabled={disabled}
              loading={busy === 'cancel'}
              onClick={() =>
                openConfirmation(actions.cancel)
              }
            >
              Cancel contract
            </ActionButton>

          </div>

        </article>

      </div>

      {/* ======================================================
          WORKSPACE INFORMATION
      ======================================================= */}

      <div
        className="
          flex items-start gap-2.5
          mt-4
          px-1
        "
      >

        <Info
          size={15}
          strokeWidth={1.7}
          className="
            text-[#80632F]
            shrink-0
            mt-0.5
          "
        />

        <p
          className="
            text-[11px]
            leading-relaxed
            text-[#62695F]
          "
        >
          Review your milestones, submitted evidence and
          contractual responsibilities before making changes
          to the contract outcome.
        </p>

      </div>

      {busy && (

        <p
          role="status"
          aria-live="polite"
          className="
            text-xs
            text-[#254638]
            mt-3
          "
        >
          Updating contract records...
        </p>

      )}

      {!hasValidId && (

        <p
          role="alert"
          className="
            text-xs
            text-[#A6534C]
            mt-3
          "
        >
          Contract ID is unavailable. Lifecycle actions are disabled.
        </p>

      )}

      {/* ======================================================
          ACTION CONFIRMATION
      ======================================================= */}

      {confirmation && (

        <ConfirmationDialog
          action={confirmation}
          onClose={() => setConfirmation(null)}
          onConfirm={confirmAction}
        />

      )}

    </section>

  );

}