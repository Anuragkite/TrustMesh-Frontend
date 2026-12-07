import React, {
  useEffect,
  useState,
  useCallback,
  useRef,
} from 'react';

import {
  useParams,
  Link,
} from 'react-router-dom';

import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  UserRound,
  Flag,
  Receipt,
  FileCheck,
  FileText,
  RefreshCw,
  AlertCircle,
  Loader2,
} from 'lucide-react';

import { useAuthStore } from '../store/useAuthStore';

import { contractService } from '../services/contractService';
import { milestoneInvoiceService } from '../services/milestoneInvoiceService';
import { evidenceService } from '../services/evidenceService';

import StatusBadge from '../components/common/StatusBadge';
import LifecycleControls from '../components/contract/LifecycleControls';
import MilestoneSection from '../components/contract/MilestoneSection';
import InvoiceSection from '../components/contract/InvoiceSection';
import EvidenceSection from '../components/contract/EvidenceSection';

// ============================================================
// TRUSTMESH — CONTRACT WORKSPACE
// ============================================================

const theme = {
  primary: '#254638',
  primaryHover: '#19382B',

  background: '#FAF9F5',
  surface: '#FFFFFF',

  sage: '#E7E9DF',
  gold: '#B49A67',
  goldDark: '#80632F',

  text: '#292D27',
  muted: '#62695F',

  border: '#DEDDD4',
};

// ============================================================
// HELPER FUNCTIONS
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
    amount === null ||
    amount === undefined ||
    amount === ''
  ) {
    return 'Not specified';
  }

  const value = Number(amount);

  if (!Number.isFinite(value)) {
    return String(amount);
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function getInitials(name) {
  return String(name || 'User')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join('')
    .toUpperCase();
}

// ============================================================
// USER IDENTITY COMPONENT
// Real profile images with initials fallback
// ============================================================

function Participant({
  name,
  role,
  avatarUrl,
  companyName,
  isClient = false,
}) {
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [avatarUrl]);

  const Icon = isClient ? Building2 : UserRound;

  return (
    <div
      className="
        flex items-center gap-3
        min-w-0
      "
    >
      <div
        className="
          relative
          w-12 h-12
          rounded-full
          flex items-center justify-center
          overflow-hidden
          shrink-0
          border border-[#DEDDD4]
        "
        style={{
          background: isClient ? '#EEE5D4' : theme.sage,
          color: isClient ? theme.goldDark : theme.primary,
        }}
      >
        {avatarUrl && !imageFailed ? (
          <img
            src={avatarUrl}
            alt={`${name} profile`}
            className="w-full h-full object-cover"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <span className="text-sm font-semibold">
            {getInitials(name)}
          </span>
        )}
      </div>

      <div className="min-w-0">

        <div
          className="
            flex items-center gap-1.5
            text-[11px]
            text-[#62695F]
            mb-1
          "
        >
          <Icon size={12} />
          {role}
        </div>

        <p
          className="
            font-semibold
            text-sm
            text-[#292D27]
            break-words
          "
        >
          {name}
        </p>

        {companyName && (
          <p className="text-xs text-[#62695F] mt-0.5">
            {companyName}
          </p>
        )}

      </div>
    </div>
  );
}

// ============================================================
// SECTION HEADING
// ============================================================

function SectionHeading({
  number,
  title,
  description,
  icon: Icon,
}) {
  return (
    <div
      className="
        flex items-start justify-between
        gap-4
        mb-5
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
          {number}
        </span>

        <h2
          className="
            font-serif
            text-2xl sm:text-3xl
            text-[#254638]
            tracking-tight
            mt-2
          "
        >
          {title}
        </h2>

        <p
          className="
            text-sm
            text-[#62695F]
            leading-relaxed
            mt-2
          "
        >
          {description}
        </p>

      </div>

      <div
        className="
          w-11 h-11
          flex items-center justify-center
          border border-[#DEDDD4]
          rounded-lg
          bg-[#FAF9F5]
          text-[#80632F]
          shrink-0
        "
      >
        <Icon strokeWidth={1.5} size={20} />
      </div>

    </div>
  );
}

// ============================================================
// MAIN CONTRACT DETAIL PAGE
// ============================================================

export default function ContractDetailPage() {

  const { id } = useParams();

  const { role, token, profile } = useAuthStore();

  const [contract, setContract] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [evidenceList, setEvidenceList] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [warnings, setWarnings] = useState([]);

  const [loadedWorkspace, setLoadedWorkspace] = useState(null);
  const [activeSection, setActiveSection] = useState('overview');

  const requestVersion = useRef(0);

  // ==========================================================
  // SECTION REFERENCES
  // ==========================================================

  const overviewRef = useRef(null);
  const milestoneRef = useRef(null);
  const invoiceRef = useRef(null);
  const evidenceRef = useRef(null);

  // ==========================================================
  // FETCH COMPLETE CONTRACT WORKSPACE
  // Existing backend services are preserved.
  // ==========================================================

  const loadContractWorkspace = useCallback(async () => {

    if (!id || !token) {
      return;
    }

    const currentRequest = ++requestVersion.current;

    setRefreshing(true);
    setError('');
    setWarnings([]);

    try {

      const [
        cRes,
        invRes,
        evRes,
        msRes,
      ] = await Promise.all([

        contractService.getById(id),

        milestoneInvoiceService
          .getInvoicesByContract(id)
          .catch(() => ({
            data: [],
            unavailable: true,
          })),

        evidenceService
          .getByContract(id)
          .catch(() => ({
            data: [],
            unavailable: true,
          })),

        milestoneInvoiceService
          .getMilestonesByContract(id)
          .catch(() => ({
            data: [],
            unavailable: true,
          })),

      ]);

      // Ignore outdated API responses.

      if (currentRequest !== requestVersion.current) {
        return;
      }

      if (
        useAuthStore.getState().token !== token
      ) {
        return;
      }

      if (!cRes?.data) {
        throw new Error('Contract details are unavailable.');
      }

      const contractData = {
        ...cRes.data,
      };

      const nextWarnings = [];

      const backendMilestones = getArray(
        contractData.milestones
      );

      const fetchedMilestones = getArray(
        msRes.data
      );

      // Preserve milestone fallback functionality.

      if (backendMilestones.length > 0) {

        contractData.milestones = backendMilestones;

      } else if (fetchedMilestones.length > 0) {

        contractData.milestones = fetchedMilestones;

      } else if (msRes.unavailable) {

        const cached =
          useAuthStore.getState().milestoneCache?.[id];

        contractData.milestones = getArray(cached);

        nextWarnings.push(
          'Live milestone records are temporarily unavailable. Cached records may be displayed.'
        );

      } else {

        contractData.milestones = [];

      }

      if (invRes.unavailable) {
        nextWarnings.push(
          'Invoice records could not be refreshed.'
        );
      }

      if (evRes.unavailable) {
        nextWarnings.push(
          'Evidence records could not be refreshed.'
        );
      }

      setContract(contractData);

      setInvoices(
        getArray(invRes.data)
      );

      setEvidenceList(
        getArray(evRes.data)
      );

      setWarnings(nextWarnings);

      setLoadedWorkspace({
        id,
        token,
      });

    } catch (err) {

      if (currentRequest !== requestVersion.current) {
        return;
      }

      console.error(
        'Failed to load contract workspace:',
        err
      );

      const message =
        err.response?.status === 403
          ? 'You do not have permission to access this contract.'
          : err.response?.status === 404
            ? 'The requested contract could not be found.'
            : 'Unable to load this contract workspace. Please try again.';

      setError(message);

    } finally {

      if (currentRequest === requestVersion.current) {
        setLoading(false);
        setRefreshing(false);
      }

    }

  }, [id, token]);

  // ==========================================================
  // INITIAL LOAD AND CONTRACT CHANGE
  // ==========================================================

  useEffect(() => {

    setLoading(true);
    setContract(null);
    setInvoices([]);
    setEvidenceList([]);
    setLoadedWorkspace(null);
    setActiveSection('overview');

    loadContractWorkspace();

    return () => {
      requestVersion.current++;
    };

  }, [loadContractWorkspace]);

  // ==========================================================
  // SECTION NAVIGATION
  // ==========================================================

  function navigateToSection(section) {

    setActiveSection(section);

    const references = {
      overview: overviewRef,
      milestones: milestoneRef,
      invoices: invoiceRef,
      evidence: evidenceRef,
    };

    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    references[section]?.current?.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  }

  const sections = [

    {
      id: 'overview',
      label: 'Overview',
      icon: FileText,
    },

    {
      id: 'milestones',
      label: 'Milestones',
      icon: Flag,
    },

    {
      id: 'invoices',
      label: 'Invoices',
      icon: Receipt,
    },

    {
      id: 'evidence',
      label: 'Evidence',
      icon: FileCheck,
    },

  ];

  // ==========================================================
  // AUTHENTICATION FALLBACK
  // ==========================================================

  if (!token) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center p-6">
        <div className="max-w-md text-center">

          <h2 className="font-serif text-3xl text-[#254638]">
            Your workspace is private.
          </h2>

          <p className="text-sm text-[#62695F] mt-3">
            Sign in to access your contracts.
          </p>

          <Link
            to="/auth"
            className="
              inline-block mt-6
              bg-[#254638]
              text-white
              px-6 py-3
              rounded-md
            "
          >
            Sign in
          </Link>

        </div>
      </div>
    );
  }

  // ==========================================================
  // LOADING STATE
  // ==========================================================

  const workspaceMatches =
    loadedWorkspace?.id === id &&
    loadedWorkspace?.token === token;

  if (loading || (!error && !workspaceMatches)) {

    return (
      <div
        className="
          min-h-[65vh]
          flex items-center justify-center
          bg-[#FAF9F5]
          px-6
        "
      >
        <div
          className="text-center"
          role="status"
          aria-live="polite"
        >

          <div
            className="
              mx-auto
              w-14 h-14
              border border-[#DEDDD4]
              bg-[#E7E9DF]
              rounded-full
              flex items-center justify-center
            "
          >
            <Loader2
              size={24}
              strokeWidth={1.5}
              className="
                text-[#254638]
                motion-safe:animate-spin
              "
            />
          </div>

          <h2
            className="
              font-serif
              text-2xl
              text-[#254638]
              mt-5
            "
          >
            Preparing your workspace.
          </h2>

          <p className="text-sm text-[#62695F] mt-2">
            Retrieving contracts, milestones and records.
          </p>

        </div>
      </div>
    );
  }

  // ==========================================================
  // ERROR STATE
  // ==========================================================

  if (error || !contract || !workspaceMatches) {

    return (
      <div
        className="
          min-h-[65vh]
          flex items-center justify-center
          bg-[#FAF9F5]
          p-6
        "
      >
        <div
          className="
            max-w-md
            w-full
            text-center
            border border-[#DEDDD4]
            rounded-lg
            bg-white
            p-8
          "
        >

          <AlertCircle
            size={30}
            strokeWidth={1.5}
            className="text-[#80632F] mx-auto"
          />

          <h2 className="font-serif text-2xl mt-4 text-[#254638]">
            Contract unavailable
          </h2>

          <p
            className="text-sm text-[#62695F] leading-relaxed mt-3"
            role="alert"
          >
            {error || 'Contract details could not be retrieved.'}
          </p>

          <div className="flex flex-wrap justify-center gap-3 mt-6">

            <button
              type="button"
              onClick={loadContractWorkspace}
              disabled={refreshing}
              className="
                flex items-center gap-2
                px-5 py-2.5
                rounded-md
                bg-[#254638]
                text-white
                text-sm
                hover:bg-[#19382B]
                disabled:opacity-50
                transition-colors
              "
            >
              <RefreshCw
                size={15}
                className={
                  refreshing
                    ? 'motion-safe:animate-spin'
                    : ''
                }
              />

              {refreshing ? 'Retrying...' : 'Try again'}

            </button>

            <Link
              to="/dashboard"
              className="
                border border-[#DEDDD4]
                text-[#254638]
                px-5 py-2.5
                rounded-md
                text-sm
                hover:bg-[#E7E9DF]
                transition-colors
              "
            >
              Back to dashboard
            </Link>

          </div>

        </div>
      </div>
    );
  }

  // ==========================================================
  // PREPARE LIVE CONTRACT DATA
  // ==========================================================

  const milestones = getArray(contract.milestones);

  const clientName =
    contract.clientName ||
    contract.client?.name ||
    'Assigned Client';

  const freelancerName =
    contract.freelancerName ||
    contract.freelancer?.name ||
    'Assigned Freelancer';

  const clientAvatar =
    contract.clientAvatarUrl ||
    contract.client?.avatarUrl ||
    contract.client?.profileImageUrl ||
    (role === 'CLIENT' ? profile?.avatarUrl : null);

  const freelancerAvatar =
    contract.freelancerAvatarUrl ||
    contract.freelancer?.avatarUrl ||
    contract.freelancer?.profileImageUrl ||
    (role === 'FREELANCER' ? profile?.avatarUrl : null);

  const recordCounts = [

    {
      label: 'Milestones',
      value: milestones.length,
      icon: Flag,
      background: '#E7E9DF',
      color: '#254638',
    },

    {
      label: 'Invoice records',
      value: warnings.some((item) =>
        item.startsWith('Invoice')
      )
        ? '—'
        : invoices.length,
      icon: Receipt,
      background: '#EEE5D4',
      color: '#80632F',
    },

    {
      label: 'Evidence records',
      value: warnings.some((item) =>
        item.startsWith('Evidence')
      )
        ? '—'
        : evidenceList.length,
      icon: FileCheck,
      background: '#E2E8EC',
      color: '#405B70',
    },

  ];

  // ==========================================================
  // RENDER CONTRACT WORKSPACE
  // ==========================================================

  return (

    <div
      className="
        min-h-screen
        bg-[#FAF9F5]
        text-[#292D27]
      "
    >

      {/* Professional, reduced-motion-friendly animation */}

      <style>{`

        @keyframes tm-contract-enter {
          from {
            opacity: 0;
            transform: translateY(8px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .tm-contract-enter {
          animation:
            tm-contract-enter 400ms
            cubic-bezier(0.22, 1, 0.36, 1)
            both;
        }

        .tm-contract-enter-late {
          animation-delay: 80ms;
        }

        @media (prefers-reduced-motion: reduce) {

          .tm-contract-enter {
            animation: none;
          }

        }

      `}</style>

      <div
        className="
          max-w-7xl
          mx-auto
          px-4 sm:px-8 lg:px-10
          py-6 lg:py-10
        "
      >

        {/* ==================================================
            WORKSPACE BREADCRUMB
        =================================================== */}

        <div
          className="
            flex flex-wrap
            items-center
            justify-between
            gap-3
            mb-7
          "
        >

          <Link
            to="/dashboard"
            className="
              group
              inline-flex items-center gap-2
              text-sm font-medium
              text-[#62695F]
              hover:text-[#254638]
              transition-colors
            "
          >

            <ArrowLeft
              size={16}
              strokeWidth={1.7}
              className="
                motion-safe:group-hover:-translate-x-1
                transition-transform
              "
            />

            Back to Contracts Ledger

          </Link>

          <button
            type="button"
            onClick={loadContractWorkspace}
            disabled={refreshing}
            className="
              inline-flex items-center gap-2
              text-xs
              text-[#62695F]
              border border-[#DEDDD4]
              px-3 py-2
              rounded-md
              hover:bg-white
              disabled:opacity-50
              transition-colors
            "
          >

            <RefreshCw
              size={14}
              className={
                refreshing
                  ? 'motion-safe:animate-spin'
                  : ''
              }
            />

            {refreshing
              ? 'Refreshing...'
              : 'Refresh workspace'}

          </button>

        </div>

        {/* ==================================================
            CONTRACT HEADER
        =================================================== */}

        <section
          ref={overviewRef}
          className="
            tm-contract-enter
            scroll-mt-40
            border-t
            border-[#B49A67]
            pt-7
          "
        >

          <div
            className="
              flex flex-col
              lg:flex-row
              justify-between
              items-start
              gap-7
            "
          >

            <div className="flex-1 min-w-0">

              <div
                className="
                  flex flex-wrap
                  items-center gap-3
                  mb-4
                "
              >

                <span
                  className="
                    text-[11px]
                    uppercase
                    tracking-[0.15em]
                    font-medium
                    text-[#80632F]
                  "
                >
                  Contract #{contract.contractId || id}
                </span>

                <span className="w-1 h-1 rounded-full bg-[#B49A67]" />

                <StatusBadge
                  value={contract.status}
                />

              </div>

              <h1
                className="
                  font-serif
                  font-normal
                  text-3xl sm:text-4xl lg:text-5xl
                  leading-[1.15]
                  tracking-tight
                  text-[#254638]
                  break-words
                "
              >
                {contract.title || 'Contract workspace'}
              </h1>

              <p
                className="
                  max-w-3xl
                  text-sm sm:text-base
                  text-[#62695F]
                  leading-relaxed
                  whitespace-pre-wrap
                  break-words
                  mt-4
                "
              >
                {contract.description || 'No contract description provided.'}
              </p>

            </div>

            {/* Contract financial value */}

            <div
              className="
                w-full lg:w-auto
                lg:min-w-[245px]
                bg-[#E7E9DF]
                border border-[#D4DCD1]
                rounded-lg
                p-6
              "
            >

              <div
                className="
                  flex items-center
                  justify-between
                  gap-3
                  mb-3
                "
              >

                <span
                  className="
                    text-[11px]
                    font-semibold
                    uppercase
                    tracking-widest
                    text-[#62695F]
                  "
                >
                  Contract Value
                </span>

                <Receipt
                  size={17}
                  strokeWidth={1.5}
                  className="text-[#254638]"
                />

              </div>

              <p
                className="
                  font-serif
                  text-3xl
                  text-[#254638]
                  tracking-tight
                  break-words
                "
              >
                {formatAmount(contract.totalAmount)}
              </p>

              <p className="text-xs mt-2 text-[#62695F]">
                Agreed contract amount
              </p>

            </div>

          </div>

          {/* =================================================
              CONTRACT PARTICIPANTS
          ================================================== */}

          <div
            className="
              mt-8
              grid grid-cols-1 sm:grid-cols-2
              gap-5
              border-y border-[#DEDDD4]
              py-5
            "
          >

            <Participant
              name={clientName}
              role="Client"
              avatarUrl={clientAvatar}
              companyName={
                contract.clientCompanyName ||
                contract.client?.companyName
              }
              isClient
            />

            <Participant
              name={freelancerName}
              role="Freelancer"
              avatarUrl={freelancerAvatar}
            />

          </div>

          {/* =================================================
              ORIGINAL LIFECYCLE CONTROLS
              All existing business logic stays connected.
          ================================================== */}

          <div className="py-6">

            <LifecycleControls
              contract={contract}
              role={role}
              onUpdated={loadContractWorkspace}
            />

          </div>

        </section>

        {/* ==================================================
            CONTRACT WORKSPACE NAVIGATION
        =================================================== */}

        <div
          className="
            border-b border-[#DEDDD4]
            mb-8
            overflow-x-auto
          "
        >

          <nav
            aria-label="Contract sections"
            className="
              flex items-center
              gap-5 sm:gap-8

              min-w-max
            "
          >

            {sections.map((section) => {

              const Icon = section.icon;

              const active =
                activeSection === section.id;

              return (

                <button
                  key={section.id}
                  type="button"
                  aria-current={
                    active ? 'location' : undefined
                  }
                  onClick={() =>
                    navigateToSection(section.id)
                  }
                  className={`
                    relative
                    flex items-center gap-2
                    py-4
                    text-sm
                    font-medium
                    whitespace-nowrap
                    transition-colors

                    ${active
                      ? 'text-[#254638]'
                      : 'text-[#62695F] hover:text-[#254638]'
                    }
                  `}
                >

                  <Icon
                    size={16}
                    strokeWidth={1.6}
                  />

                  {section.label}

                  {active && (
                    <span
                      className="
                        absolute
                        bottom-0 left-0 right-0
                        h-[2px]
                        bg-[#B49A67]
                      "
                    />
                  )}

                </button>

              );

            })}

          </nav>

        </div>

        {/* ==================================================
            SECONDARY API WARNINGS
        =================================================== */}

        {warnings.length > 0 && (

          <div
            role="status"
            className="
              bg-[#F5EFE3]
              border border-[#E3D5B7]
              rounded-md
              p-4
              mb-6
              text-sm
              text-[#80632F]
            "
          >

            <div className="flex items-start gap-3">

              <AlertCircle
                size={18}
                className="shrink-0 mt-0.5"
              />

              <div>

                <p className="font-semibold">
                  Some records may be unavailable.
                </p>

                <ul className="space-y-1 mt-2 text-xs leading-relaxed">
                  {warnings.map((warning) => (
                    <li key={warning}>
                      {warning}
                    </li>
                  ))}
                </ul>

              </div>

            </div>

          </div>

        )}

        {/* ==================================================
            MAIN WORKSPACE GRID
        =================================================== */}

        <div
          className="
            grid grid-cols-1
            lg:grid-cols-[minmax(0,1fr)_280px]
            gap-8
            items-start
          "
        >

          {/* ================================================
              LEFT — CONTRACT MANAGEMENT
          ================================================= */}

          <div
            className="
              min-w-0
              space-y-10
              tm-contract-enter
              tm-contract-enter-late
            "
          >

            {/* MILESTONE SECTION */}

            <section
              ref={milestoneRef}
              className="scroll-mt-40 min-w-0"
            >

              <SectionHeading
                number="01 — Project execution"
                title="Milestones"
                description="Manage agreed deliverables, deadlines and project progress."
                icon={Flag}
              />

              <MilestoneSection
                contract={contract}
                role={role}
                onUpdated={loadContractWorkspace}
              />

            </section>

            {/* INVOICE SECTION */}

            <section
              ref={invoiceRef}
              className="
                scroll-mt-40
                min-w-0
                border-t border-[#DEDDD4]
                pt-7
              "
            >

              <SectionHeading
                number="02 — Financial records"
                title="Invoices & payments"
                description="Review invoices and keep track of the financial activity associated with this contract."
                icon={Receipt}
              />

              <InvoiceSection
                invoices={invoices}
                role={role}
                evidenceList={evidenceList}
                onUpdated={loadContractWorkspace}
              />

            </section>

            {/* EVIDENCE SECTION */}

            <section
              ref={evidenceRef}
              className="
                scroll-mt-40
                min-w-0
                border-t border-[#DEDDD4]
                pt-7
              "
            >

              <SectionHeading
                number="03 — Work documentation"
                title="Evidence & deliverables"
                description="Maintain a documented record of submitted work, supporting files and project evidence."
                icon={FileCheck}
              />

              <EvidenceSection
                contractId={id}
                role={role}
                evidenceList={evidenceList}
                onUpdated={loadContractWorkspace}
              />

            </section>

          </div>

          {/* ================================================
              RIGHT — CONTRACT SUMMARY
          ================================================= */}

          <aside
            className="
              space-y-6
              lg:sticky lg:top-32
              min-w-0
            "
          >

            {/* Workspace summary */}

            <div
              className="
                bg-white
                border border-[#DEDDD4]
                rounded-lg
                p-5
              "
            >

              <span
                className="
                  text-[10px]
                  font-semibold
                  uppercase
                  tracking-[0.15em]
                  text-[#80632F]
                "
              >
                At a glance
              </span>

              <h3
                className="
                  font-serif
                  text-2xl
                  text-[#254638]
                  mt-2 mb-5
                "
              >
                Contract summary
              </h3>

              <div className="space-y-4">

                {recordCounts.map((record) => {

                  const Icon = record.icon;

                  return (

                    <div
                      key={record.label}
                      className="
                        flex items-center
                        justify-between
                        gap-3
                      "
                    >

                      <div className="flex items-center gap-3">

                        <div
                          className="
                            w-9 h-9
                            rounded-md
                            flex items-center
                            justify-center
                          "
                          style={{
                            background: record.background,
                            color: record.color,
                          }}
                        >
                          <Icon
                            size={16}
                            strokeWidth={1.6}
                          />
                        </div>

                        <span className="text-sm text-[#62695F]">
                          {record.label}
                        </span>

                      </div>

                      <span
                        className="
                          font-semibold
                          text-lg
                          text-[#292D27]
                          tabular-nums
                        "
                      >
                        {record.value}
                      </span>

                    </div>

                  );

                })}

              </div>

              <div
                className="
                  border-t border-[#DEDDD4]
                  mt-5 pt-4
                  flex items-center
                  justify-between
                  gap-2
                "
              >

                <span className="text-xs text-[#62695F]">
                  Current status
                </span>

                <StatusBadge
                  value={contract.status}
                />

              </div>

            </div>

            {/* Professional collaboration note */}

            <div
              className="
                bg-[#254638]
                text-white
                rounded-lg
                p-6
              "
            >

              <div
                className="
                  h-[2px] w-9
                  bg-[#B49A67]
                  mb-5
                "
              />

              <span
                className="
                  text-[10px]
                  tracking-[0.17em]
                  uppercase
                  text-[#D9C9A6]
                "
              >
                The TrustMesh approach
              </span>

              <h3
                className="
                  font-serif
                  text-2xl
                  leading-tight
                  mt-3
                "
              >
                Good work deserves clear agreements.
              </h3>

              <p
                className="
                  text-xs
                  leading-[1.9]
                  text-[#D1DFD5]
                  mt-4
                "
              >
                Keep responsibilities, project evidence and
                payment records documented throughout your
                professional collaboration.
              </p>

              <Link
                to="/"
                className="
                  inline-flex items-center gap-2
                  text-xs
                  text-[#E2D3B4]
                  mt-5
                  hover:text-white
                  transition-colors
                "
              >
                About TrustMesh
                <ArrowUpRight size={14} />
              </Link>

            </div>

            <p
              className="
                text-[11px]
                leading-relaxed
                text-[#62695F]
                px-1
              "
            >
              Contract information is based on the available
              project records.
            </p>

          </aside>

        </div>

        {/* ==================================================
            WORKSPACE FOOTER
        =================================================== */}

        <footer
          className="
            mt-12
            pt-6
            border-t border-[#DEDDD4]
            flex flex-wrap
            justify-between
            items-center
            gap-4
          "
        >

          <div>

            <Link
              to="/"
              className="
                font-serif
                font-semibold
                text-xl
                text-[#254638]
              "
            >
              TrustMesh.
            </Link>

            <p className="text-xs text-[#62695F] mt-1">
              A better way to work together.
            </p>

          </div>

          <p className="text-xs text-[#62695F]">
            © {new Date().getFullYear()} TrustMesh
          </p>

        </footer>

      </div>

    </div>

  );

}