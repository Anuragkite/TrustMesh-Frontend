
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import {
  Calendar,
  ArrowRight,
  User,
  Building2,
  Briefcase,
} from 'lucide-react';

import StatusBadge from '../common/StatusBadge';

// ============================================================
// CONTRACT CARD UTILITIES
// ============================================================

function formatDate(value) {
  if (!value) return 'TBD';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(typeof value === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? { timeZone: 'UTC' }
      : {}),
  });
}

function formatAmount(value) {
  const amount = Number(value ?? 0);

  if (!Number.isFinite(amount)) {
    return String(value);
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

function getInitials(name) {
  return (name || 'TM')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');
}

// ============================================================
// CONTRACT CARD COMPONENT
// ============================================================

export default function ContractCard({
  contract,
  role,
}) {
  const [imageFailed, setImageFailed] = useState(false);

  const partnerImage =
    role === 'CLIENT'
      ? contract?.freelancerAvatarUrl ||
      contract?.freelancerProfileImage
      : contract?.clientAvatarUrl ||
      contract?.clientProfileImage;

  useEffect(() => {
    setImageFailed(false);
  }, [partnerImage]);

  if (!contract) return null;

  const targetId = contract.contractId ?? contract.id;

  const partnerName =
    role === 'CLIENT'
      ? contract.freelancerName || 'Assigned Freelancer'
      : contract.clientName || 'Assigned Client';

  const partnerRole =
    role === 'CLIENT'
      ? 'Freelancer'
      : 'Client';

  const cardContent = (
    <>
      {/* Top Identity Section */}

      <div className="flex items-start justify-between gap-3">

        <div className="flex items-center gap-3 min-w-0">

          <div
            className="
              w-11 h-11 shrink-0
              rounded-lg
              bg-[#E7E9DF]
              text-[#254638]
              flex items-center justify-center
              border border-[#DDE3D8]
            "
          >
            <Briefcase size={20} strokeWidth={1.6} />
          </div>

          <div className="min-w-0">

            <p className="text-[10px] uppercase tracking-[0.12em] text-[#777C73] font-semibold">
              Contract #{targetId ?? '—'}
            </p>

            {contract.clientTmCode && (
              <span
                className="
                  inline-block
                  mt-1
                  px-2 py-0.5
                  rounded
                  bg-[#F1E9D8]
                  text-[#80632F]
                  font-mono
                  text-[10px]
                  break-all
                "
              >
                {contract.clientTmCode}
              </span>
            )}

          </div>

        </div>

        <StatusBadge value={contract.status || 'NONE'} />

      </div>

      {/* Contract Title */}

      <div className="mt-5">

        <h3
          className="
            text-lg
            font-semibold
            tracking-tight
            leading-snug
            text-[#292D27]
            group-hover:text-[#254638]
            transition-colors
            break-words
          "
        >
          {contract.title || 'Untitled Verifiable Project'}
        </h3>

      </div>

      {/* Partner Information */}

      <div className="flex items-center gap-3 mt-5">

        <div
          className="
            w-10 h-10
            shrink-0
            rounded-full
            overflow-hidden
            bg-[#E7E9DF]
            border border-[#D6DED1]
            flex items-center justify-center
            text-xs font-semibold text-[#254638]
          "
        >
          {partnerImage && !imageFailed ? (
            <img
              src={partnerImage}
              alt={`${partnerName} profile`}
              onError={() => setImageFailed(true)}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          ) : (
            getInitials(partnerName)
          )}
        </div>

        <div className="min-w-0">

          <p className="text-sm font-medium text-[#292D27] break-words">
            {partnerName}
          </p>

          <p className="flex items-center gap-1 text-xs text-[#777C73] mt-0.5">

            {role === 'CLIENT' ? (
              <User size={12} />
            ) : (
              <Building2 size={12} />
            )}

            {partnerRole}

          </p>

        </div>

      </div>

      {/* Contract Timeline */}

      <div className="flex items-center gap-2 mt-4 text-xs text-[#6B7166]">

        <Calendar
          size={15}
          strokeWidth={1.6}
          className="shrink-0"
        />

        <span>
          {formatDate(contract.startDate)}
          {' — '}
          {formatDate(contract.endDate)}
        </span>

      </div>

      {/* Lifecycle Status */}

      <div className="mt-5 py-4 border-y border-[#E9E7DF]">

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">

          <div className="bg-[#F6F6F0] rounded-md p-2.5">

            <p className="text-[11px] text-[#6B7166] mb-2">
              Testing
            </p>

            <StatusBadge
              value={contract.testingStatus || 'NONE'}
            />

          </div>

          <div className="bg-[#F6F6F0] rounded-md p-2.5">

            <p className="text-[11px] text-[#6B7166] mb-2">
              Production
            </p>

            <StatusBadge
              value={contract.productionStatus || 'NONE'}
            />

          </div>

          <div className="bg-[#F6F6F0] rounded-md p-2.5">

            <p className="text-[11px] text-[#6B7166] mb-2">
              Outcome
            </p>

            <StatusBadge
              value={contract.outcomeStatus || 'NONE'}
            />

          </div>

        </div>

      </div>

      {/* Financial Information */}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-5 mt-auto">

        <div>

          <p className="text-[11px] text-[#6B7166]">
            Contract value
          </p>

          <p
            className="
              text-2xl
              font-semibold
              tracking-tight
              tabular-nums
              text-[#254638]
              mt-0.5
            "
          >
            {formatAmount(contract.totalAmount)}
          </p>

        </div>

        <span
          className="
            inline-flex items-center gap-2
            text-xs font-medium
            text-[#254638]
          "
        >
          Review Milestones

          <ArrowRight
            size={16}
            className="
              motion-safe:group-hover:translate-x-1
              transition-transform duration-200
            "
          />

        </span>

      </div>
    </>
  );

  const cardClass = `
    group
    relative
    flex flex-col
    h-full
    min-w-0
    bg-white
    p-5 sm:p-6
    rounded-xl
    border border-[#DEDCD3]
    hover:border-[#94A697]
    hover:shadow-[0_5px_20px_rgba(37,70,56,0.06)]
    motion-safe:hover:-translate-y-0.5
    transition-all duration-200
    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-[#B49A67]
    focus-visible:ring-offset-2
  `;

  return targetId != null ? (
    <Link
      to={`/contracts/${encodeURIComponent(String(targetId))}`}
      className={cardClass}
    >
      {cardContent}
    </Link>
  ) : (
    <article className={cardClass}>
      {cardContent}
    </article>
  );
}
