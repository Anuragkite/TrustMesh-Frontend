import React, { useState, useEffect } from 'react';

import {
  ShieldAlert,
  ShieldCheck,
  Building2,
  BriefcaseBusiness,
  Clock,
  Scale,
  FileCheck,
  Info,
  Copy,
  Check,
} from 'lucide-react';

import toast from 'react-hot-toast';

// ============================================================
// TRUSTMESH — CLIENT REPUTATION
// ============================================================

const METRIC_CONFIG = {
  totalContracts: {
    label: 'Total contracts',
    icon: BriefcaseBusiness,
    color: '#254638',
    background: '#E7E9DF',
  },

  completedContracts: {
    label: 'Completed contracts',
    icon: FileCheck,
    color: '#254638',
    background: '#E7E9DF',
  },

  disputedContracts: {
    label: 'Disputed contracts',
    icon: Scale,
    color: '#A6534C',
    background: '#F8EAE7',
  },

  avgPaymentDelay: {
    label: 'Average payment delay',
    icon: Clock,
    color: '#80632F',
    background: '#EEE5D4',
  },

  avgPaymentDelayDays: {
    label: 'Average payment delay',
    icon: Clock,
    color: '#80632F',
    background: '#EEE5D4',
  },

  averagePaymentDelayDays: {
    label: 'Average payment delay',
    icon: Clock,
    color: '#80632F',
    background: '#EEE5D4',
  },

  disputeShare: {
    label: 'Dispute share',
    icon: Scale,
    color: '#405B70',
    background: '#E4E9EF',
  },

  disputeRatio: {
    label: 'Dispute ratio',
    icon: Scale,
    color: '#405B70',
    background: '#E4E9EF',
  },

  highAvgDelayWarning: {
    label: 'Payment delay warning',
    icon: Clock,
    color: '#80632F',
    background: '#EEE5D4',
  },

  disputeShareWarning: {
    label: 'Dispute share warning',
    icon: ShieldAlert,
    color: '#80632F',
    background: '#EEE5D4',
  },
};

const IDENTITY_FIELDS = [
  'tmCode',
  'clientName',
  'name',
  'companyName',
  'avatarUrl',
  'profileImageUrl',
  'profilePictureUrl',
  'photoUrl',
  'coverUrl',
];

// Avoid rendering sensitive authentication properties
// as reputation metrics.

const PRIVATE_FIELDS = [
  'password',
  'passwordHash',
  'token',
  'accessToken',
  'refreshToken',
  'jwt',
  'secret',
];

// ============================================================
// HELPER FUNCTIONS
// ============================================================

function humanize(key) {
  const text = String(key)
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/_/g, ' ');

  return text.charAt(0).toUpperCase() + text.slice(1);
}

function getInitials(name) {
  return String(name || 'Client')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join('')
    .toUpperCase();
}

function isTrue(value) {
  return value === true ||
    value === 1 ||
    value === 'true';
}

function isFalse(value) {
  return value === false ||
    value === 0 ||
    value === 'false';
}

function displayMetric(key, value) {
  if (
    value === null ||
    value === undefined ||
    value === ''
  ) {
    return 'Not available';
  }

  if (/warning$/i.test(key)) {
    if (isTrue(value)) return 'Yes';
    if (isFalse(value)) return 'No';
  }

  if (typeof value === 'boolean') {

    return value ? 'Yes' : 'No';

  }

  if (/days$/i.test(key) && Number.isFinite(Number(value))) {

    return `${value} days`;

  }

  if (/percent(age)?$/i.test(key) && Number.isFinite(Number(value))) {

    return `${value}%`;

  }

  // Ratio values remain in the backend's original format.
  // Do not assume whether a ratio is a fraction or percentage.

  return String(value);
}

// ============================================================
// CLIENT AVATAR
// ============================================================

function ClientAvatar({ name, imageUrl }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [imageUrl]);

  return (
    <div className="
      w-20 h-20
      rounded-full
      overflow-hidden
      shrink-0
      flex items-center justify-center
      border-4 border-white
      bg-[#EEE5D4]
      text-[#254638]
    ">

      {imageUrl && !failed ? (

        <img
          src={imageUrl}
          alt={`${name} profile`}
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />

      ) : (

        <span className="font-serif text-2xl font-semibold">
          {getInitials(name)}
        </span>

      )}

    </div>
  );
}

// ============================================================
// REPUTATION METRIC COMPONENT
// ============================================================

function ReputationMetric({ metricKey, value }) {
  const config =
    METRIC_CONFIG[metricKey] || {
      label: humanize(metricKey),
      icon: Info,
      color: '#62695F',
      background: '#F0F1EC',
    };

  const Icon = config.icon;

  const isWarning =
    /warning$/i.test(metricKey);

  const warningActive =
    isWarning && isTrue(value);

  const warningInactive =
    isWarning && isFalse(value);

  const isDisputeCount =
    metricKey === 'disputedContracts';

  const noDisputes =
    isDisputeCount &&
    value != null &&
    value !== '' &&
    Number(value) === 0;

  const color =
    warningActive
      ? '#A6534C'
      : warningInactive || noDisputes
        ? '#254638'
        : config.color;

  return (
    <article className="
      bg-[#FAF9F5]
      border border-[#DEDDD4]
      rounded-md
      p-4
      min-w-0
      hover:border-[#B49A67]
      transition-colors
      duration-200
    ">

      <div
        className="
          w-9 h-9
          rounded-md
          flex items-center justify-center
        "
        style={{
          backgroundColor: config.background,
          color,
        }}
      >

        <Icon
          size={17}
          strokeWidth={1.5}
        />

      </div>

      <p className="
        text-xs text-[#62695F]
        mt-3 leading-relaxed
      ">
        {config.label}
      </p>

      <p
        className="
          font-serif
          text-xl sm:text-2xl
          tracking-tight
          mt-1.5
          break-words
          tabular-nums
        "
        style={{ color }}
      >

        {displayMetric(metricKey, value)}

      </p>

      {isWarning && (

        <p className="text-[10px] mt-2 text-[#62695F]">

          {warningActive
            ? 'Warning reported'
            : warningInactive
              ? 'No warning reported'
              : 'Warning status unavailable'}

        </p>

      )}

    </article>
  );
}

// ============================================================
// MAIN REPUTATION CARD
// ============================================================

export default function ReputationCard({ data }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [data?.tmCode]);

  useEffect(() => {
    if (!copied) return;

    const timeout = setTimeout(() => {
      setCopied(false);
    }, 2000);

    return () => clearTimeout(timeout);

  }, [copied]);

  if (!data) return null;

  const name =
    data.clientName ||
    data.name ||
    'Client Organization';

  const avatar =
    data.avatarUrl ||
    data.profileImageUrl ||
    data.profilePictureUrl ||
    data.photoUrl;

  const hasWarning =
    isTrue(data.highAvgDelayWarning) ||
    isTrue(data.disputeShareWarning) ||
    Number(data.disputedContracts) > 0;

  const hasWarningInformation =
    (
      isTrue(data.highAvgDelayWarning) ||
      isFalse(data.highAvgDelayWarning)
    ) &&
    (
      isTrue(data.disputeShareWarning) ||
      isFalse(data.disputeShareWarning)
    ) &&
    data.disputedContracts != null &&
    data.disputedContracts !== '' &&
    Number.isFinite(Number(data.disputedContracts));

  const hasContractHistory =
    Number(data.totalContracts) > 0 ||
    Number(data.completedContracts) > 0;

  const reputation = hasWarning

    ? {
      title: 'Elevated risk indicators',
      description:
        'The available client records contain payment delay or dispute indicators.',
      icon: ShieldAlert,
      color: '#80632F',
      background: '#F5EFE3',
      border: '#DED0B2',
    }

    : hasWarningInformation && hasContractHistory

      ? {
        title: 'No reported warnings',
        description:
          'No payment delay or dispute warnings were found in the available records.',
        icon: ShieldCheck,
        color: '#254638',
        background: '#E7EDE5',
        border: '#CBD9CC',
      }

      : {
        title: 'Limited reputation history',
        description:
          'There is insufficient available information to assess this client’s historical performance.',
        icon: Info,
        color: '#62695F',
        background: '#F0F1EC',
        border: '#DEDDD4',
      };

  const ReputationIcon = reputation.icon;

  // ==========================================================
  // PRESERVE PRIMITIVE BACKEND REPUTATION FIELDS
  // ==========================================================

  const metrics = Object.entries(data).filter(
    ([key, value]) => {

      if (IDENTITY_FIELDS.includes(key)) {
        return false;
      }

      if (PRIVATE_FIELDS.includes(key)) {
        return false;
      }

      return (
        value === null ||
        typeof value === 'string' ||
        typeof value === 'number' ||
        typeof value === 'boolean'
      );

    }
  );

  const primaryMetrics = metrics.filter(
    ([key]) =>
      Object.prototype.hasOwnProperty.call(
        METRIC_CONFIG,
        key
      )
  );

  const additionalMetrics = metrics.filter(
    ([key]) =>
      !Object.prototype.hasOwnProperty.call(
        METRIC_CONFIG,
        key
      )
  );

  // ==========================================================
  // COPY TRUSTMESH IDENTITY CODE
  // ==========================================================

  async function copyTmCode() {
    if (!data.tmCode) return;

    try {
      await navigator.clipboard.writeText(
        String(data.tmCode)
      );

      setCopied(true);

      toast.success('TM-Code copied');

    } catch {
      toast.error('Unable to copy TM-Code');
    }
  }

  return (
    <section
      aria-label="Client reputation record"
      className="
        bg-white
        border border-[#DEDDD4]
        rounded-lg overflow-hidden
        text-[#292D27]
      "
    >

      <style>{`
        @keyframes tm-reputation-enter {
          from {
            opacity: 0;
            transform: translateY(6px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .tm-reputation-enter {
          animation: tm-reputation-enter 400ms ease-out both;
        }

        @media (prefers-reduced-motion: reduce) {
          .tm-reputation-enter {
            animation: none;
          }
        }
      `}</style>

      {/* EDITORIAL PROFILE COVER */}

      <div className="
        relative
        h-24 sm:h-28
        bg-[#254638]
        overflow-hidden
      ">

        {data.coverUrl ? (

          <img
            src={data.coverUrl}
            alt=""
            className="absolute inset-0 w-full h-full object-cover"
            referrerPolicy="no-referrer"
            onError={(event) => {
              event.currentTarget.style.display = 'none';
            }}
          />

        ) : (

          <div
            aria-hidden="true"
            className="absolute inset-0 overflow-hidden"
          >

            <div className="
              absolute
              w-48 h-48
              rounded-full
              border border-[#94B5A4]/30
              -top-16 right-12
            "/>

            <div className="
              absolute
              w-36 h-36
              rounded-full
              bg-[#38634D]
              -bottom-20 right-2
            "/>

            <div className="
              absolute
              top-5 left-6
              w-10 h-[2px]
              bg-[#B49A67]
            "/>

          </div>

        )}

        <span className="
          absolute left-6 top-10
          text-[10px]
          uppercase tracking-[0.18em]
          text-[#E4D5B3]
          font-medium
        ">
          TrustMesh reputation records
        </span>

      </div>

      <div className="
        px-4 sm:px-7
        pb-7
        tm-reputation-enter
      ">

        {/* CLIENT IDENTITY */}

        <div className="
          flex items-end justify-between
          gap-4
          -mt-9
          relative
        ">

          <ClientAvatar
            name={name}
            imageUrl={avatar}
          />

          {data.tmCode && (

            <button
              type="button"
              onClick={copyTmCode}
              title="Copy TrustMesh identity code"
              className="
                inline-flex items-center gap-2
                border border-[#DEDDD4]
                bg-[#FAF9F5]
                text-[#254638]
                rounded-md
                px-3 py-2
                text-xs font-mono
                hover:bg-[#E7E9DF]
                transition-colors
                break-all
              "
            >

              {data.tmCode}

              {copied
                ? <Check size={14} />
                : <Copy size={14} />}

            </button>

          )}

        </div>

        <div className="mt-4">

          <span className="
            inline-flex items-center gap-1.5
            text-xs text-[#80632F]
            font-medium
          ">

            <Building2 size={14} />

            Client organization

          </span>

          <h3 className="
            font-serif
            text-3xl sm:text-4xl
            text-[#254638]
            tracking-tight
            break-words
            mt-2
          ">
            {name}
          </h3>

          {data.companyName && (

            <p className="
              text-sm text-[#62695F]
              mt-2
            ">
              {data.companyName}
            </p>

          )}

        </div>

        {/* REPUTATION ASSESSMENT */}

        <div
          className="
            flex items-start gap-3
            border rounded-md
            p-4 sm:p-5
            mt-6
          "
          style={{
            backgroundColor: reputation.background,
            borderColor: reputation.border,
          }}
        >

          <ReputationIcon
            size={24}
            strokeWidth={1.5}
            className="shrink-0"
            style={{
              color: reputation.color,
            }}
          />

          <div>

            <p
              className="
                text-sm
                font-semibold
              "
              style={{
                color: reputation.color,
              }}
            >
              {reputation.title}
            </p>

            <p className="
              text-xs
              leading-relaxed
              mt-1.5
              text-[#62695F]
            ">
              {reputation.description}
            </p>

          </div>

        </div>

        {/* PRIMARY REPUTATION METRICS */}

        {primaryMetrics.length > 0 && (

          <div className="
            mt-7
            border-t border-[#B49A67]
            pt-5
          ">

            <h4 className="
              font-serif
              text-xl text-[#254638]
              mb-4
            ">
              Professional track record
            </h4>

            <div className="
              grid grid-cols-2
              lg:grid-cols-4
              gap-3
            ">

              {primaryMetrics.map(([key, value]) => (

                <ReputationMetric
                  key={key}
                  metricKey={key}
                  value={value}
                />

              ))}

            </div>

          </div>

        )}

        {/* REMAINING BACKEND RESPONSE FIELDS */}

        {additionalMetrics.length > 0 && (

          <div className="
            mt-7
            border-t border-[#DEDDD4]
            pt-5
          ">

            <h4 className="
              font-serif
              text-xl text-[#254638]
              mb-4
            ">
              Additional reputation records
            </h4>

            <div className="
              grid grid-cols-1
              sm:grid-cols-2
              lg:grid-cols-3
              gap-3
            ">

              {additionalMetrics.map(([key, value]) => (

                <ReputationMetric
                  key={key}
                  metricKey={key}
                  value={value}
                />

              ))}

            </div>

          </div>

        )}

        {metrics.length === 0 && (

          <div className="
            mt-6 p-6
            border border-dashed border-[#DEDDD4]
            rounded-md text-center
            text-sm text-[#62695F]
          ">
            No additional reputation metrics are available.
          </div>

        )}

        {/* TRANSPARENCY INFORMATION */}

        <div className="
          border-t border-[#DEDDD4]
          mt-7 pt-5
          flex items-start gap-2
        ">

          <Info
            size={16}
            strokeWidth={1.6}
            className="
              text-[#80632F]
              shrink-0
              mt-0.5
            "
          />

          <div>

            <p className="
              text-xs font-medium
              text-[#254638]
            ">
              Make informed professional decisions.
            </p>

            <p className="
              text-[11px]
              leading-relaxed
              text-[#62695F]
              mt-1.5
            ">
              These reputation records reflect the historical
              information available through TrustMesh.
              They do not guarantee future payment behaviour
              or contract performance.
            </p>

          </div>

        </div>

      </div>

    </section>
  );
}