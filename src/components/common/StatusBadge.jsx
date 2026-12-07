
import React from 'react';

// ============================================================
// TRUSTMESH — ANIMATED PROFESSIONAL STATUS SYSTEM
// ============================================================

const VERIFIED = {
  style: 'bg-[#F0FDFA] text-[#0F766E] border-[#CCFBF1]',
  dot: 'bg-[#0F766E]',
  animation: 'verified',
};

const RISK = {
  style: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
  dot: 'bg-[#DC2626]',
  animation: 'none',
};

const NEUTRAL = {
  style: 'bg-[#F4F6F8] text-[#475569] border-[#E2E8F0]',
  dot: 'bg-[#94A3B8]',
  animation: 'none',
};

const COLORS = {
  ACTIVE: {
    style: 'bg-[#EFF6FF] text-[#1B365D] border-[#DBEAFE]',
    dot: 'bg-[#2563EB]',
    animation: 'pulse',
  },

  COMPLETED: VERIFIED,
  CONFIRMED: VERIFIED,
  SUCCESS: VERIFIED,
  PAID: VERIFIED,
  APPROVED: VERIFIED,

  PENDING: {
    style: 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]',
    dot: 'bg-[#D97706]',
    animation: 'pulse',
  },

  SUBMITTED: {
    style: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#DBEAFE]',
    dot: 'bg-[#3B82F6]',
    animation: 'pulse',
  },

  DISPUTED: RISK,
  FAILED: RISK,

  CANCELLED: NEUTRAL,
  NONE: NEUTRAL,
};

// ============================================================
// STATUS ANIMATIONS
// ============================================================

const badgeStyles = `
  @keyframes tm-badge-enter {
    from {
      opacity: 0;
      transform: translateY(3px) scale(0.97);
    }

    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  @keyframes tm-status-pulse {
    0% {
      transform: scale(1);
      opacity: 0.45;
    }

    70% {
      transform: scale(2.5);
      opacity: 0;
    }

    100% {
      transform: scale(2.5);
      opacity: 0;
    }
  }

  @keyframes tm-verified-pop {
    0% {
      transform: scale(0.65);
      opacity: 0.5;
    }

    60% {
      transform: scale(1.2);
      opacity: 1;
    }

    100% {
      transform: scale(1);
      opacity: 1;
    }
  }

  .tm-status-badge {
    animation: tm-badge-enter 220ms ease-out both;

    transition:
      background-color 180ms ease,
      border-color 180ms ease,
      transform 180ms ease,
      box-shadow 180ms ease;
  }

  .tm-status-pulse {
    animation: tm-status-pulse 2.4s ease-out infinite;
  }

  .tm-status-verified {
    animation: tm-verified-pop 400ms ease-out both;
  }

  @media (hover: hover) {
    .tm-status-badge:hover {
      transform: translateY(-1px);
      box-shadow: 0 2px 6px rgba(27, 54, 93, 0.08);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .tm-status-badge,
    .tm-status-pulse,
    .tm-status-verified {
      animation: none !important;
      transition: none !important;
    }

    .tm-status-badge:hover {
      transform: none;
    }

    .tm-status-pulse {
      display: none;
    }
  }
`;

// ============================================================
// MAIN STATUS BADGE COMPONENT
// ============================================================

export default function StatusBadge({
  label,
  value,
  animated = true,
}) {
  const normalizedValue = String(value ?? 'NONE')
    .trim()
    .toUpperCase();

  const config = Object.prototype.hasOwnProperty.call(
    COLORS,
    normalizedValue
  )
    ? COLORS[normalizedValue]
    : NEUTRAL;

  const formattedValue = normalizedValue
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());

  const shouldPulse =
    animated && config.animation === 'pulse';

  const isVerified =
    animated && config.animation === 'verified';

  return (
    <>
      <style>{badgeStyles}</style>

      <span
        key={normalizedValue}
        title={normalizedValue}
        className={`
          inline-flex items-center gap-1.5
          px-2.5 py-1
          rounded-[5px]
          border
          text-[11px]
          font-medium
          leading-none
          whitespace-nowrap
          ${config.style}
          ${animated ? 'tm-status-badge' : ''}
        `}
      >

        {/* Status Indicator */}

        <span
          aria-hidden="true"
          className="
            relative
            inline-flex
            items-center justify-center
            w-2 h-2
            shrink-0
          "
        >

          {/* Soft Animated Ring */}

          {shouldPulse && (
            <span
              className={`
                absolute
                inset-0
                rounded-full
                tm-status-pulse
                ${config.dot}
              `}
            />
          )}

          {/* Main Status Dot */}

          <span
            className={`
              relative
              w-1.5 h-1.5
              rounded-full
              ${config.dot}
              ${isVerified ? 'tm-status-verified' : ''}
            `}
          />

        </span>

        {/* Optional Label */}

        {label && (
          <span className="font-normal opacity-80">
            {label}:
          </span>
        )}

        {/* Status Text */}

        <span>
          {formattedValue || 'Unknown'}
        </span>

      </span>
    </>
  );
}
