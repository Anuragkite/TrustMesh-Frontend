
import React, { useState, useEffect, useRef } from 'react';

import {
  Copy,
  Check,
  Plus,
  Shield,
  ShieldCheck,
  Building2,
  ArrowUpRight,
} from 'lucide-react';

import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

import { usePersonalProfile } from '../../store/usePersonalProfile';

// ============================================================
// PROFILE BANNER
// ============================================================

export default function ProfileBanner({
  profile,
  role,
  onOpenCreateModal,
}) {
  const { profile: personalProfile } =
    usePersonalProfile();

  const [copied, setCopied] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const copyTimer = useRef(null);

  // Keep backend identity data while using saved
  // personal information for presentation.

  const displayProfile = {
    ...profile,
    ...personalProfile,
  };

  const isClient = role === 'CLIENT';

  const displayName =
    displayProfile.name ||
    (isClient
      ? 'Client Workspace'
      : 'Freelancer Workspace');

  const displayEmail =
    displayProfile.email || '';

  const avatar =
    displayProfile.avatarUrl ||
    displayProfile.profileImageUrl ||
    displayProfile.profilePictureUrl ||
    displayProfile.profileImage ||
    null;

  // Keep the account's original backend TM-Code.

  const tmCode = profile?.tmCode;

  // Only show verification when explicitly
  // provided by the authenticated profile.

  const isVerified =
    profile?.verified === true ||
    profile?.identityVerified === true ||
    profile?.isVerified === true;

  const initials = displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) =>
      word.charAt(0).toUpperCase()
    )
    .join('');

  const skills = Array.isArray(displayProfile.skills)
    ? displayProfile.skills
      .filter((skill) => typeof skill === 'string')
      .map((skill) => skill.trim())
      .filter(Boolean)
    : typeof displayProfile.skills === 'string'
      ? displayProfile.skills
        .split(',')
        .map((skill) => skill.trim())
        .filter(Boolean)
      : [];

  useEffect(() => {
    setImageFailed(false);
  }, [avatar]);

  useEffect(() => {
    return () => {
      clearTimeout(copyTimer.current);
    };
  }, []);

  // ==========================================================
  // COPY CLIENT TRUSTMESH CODE
  // ==========================================================

  const copyTmCode = async () => {
    if (!tmCode) return;

    try {
      if (!navigator.clipboard) {
        throw new Error('Clipboard unavailable');
      }

      await navigator.clipboard.writeText(tmCode);

      setCopied(true);

      toast.success(`Copied TM-Code: ${tmCode}`);

      clearTimeout(copyTimer.current);

      copyTimer.current = setTimeout(() => {
        setCopied(false);
      }, 2000);

    } catch {
      toast.error(
        'Unable to copy. Please select and copy your TM-Code manually.'
      );
    }
  };

  return (
    <section
      className="
        relative
        overflow-hidden
        rounded-xl
        border border-[#DEDCD3]
        bg-[#FAF9F5]
        motion-safe:animate-[tmProfileEnter_0.4s_ease-out]
      "
    >
      <style>{`
        @keyframes tmProfileEnter {
          from {
            opacity: 0;
            transform: translateY(7px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>

      {/* Signature Gold Accent */}

      <div className="h-[3px] bg-[#B49A67]" />

      <div
        className="
          flex flex-col xl:flex-row
          xl:items-center
          justify-between
          gap-7
          p-5 sm:p-7
        "
      >

        {/* Personal Identity */}

        <div className="flex flex-wrap sm:flex-nowrap items-start gap-5 min-w-0">

          <Link
            to="/my-profile"
            aria-label="Open my profile"
            className="
              group
              relative
              shrink-0
              rounded-full
              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-[#B49A67]
              focus-visible:ring-offset-2
            "
          >

            <div
              className="
                w-[76px] h-[76px]
                sm:w-[88px] sm:h-[88px]
                rounded-full
                overflow-hidden
                bg-[#E7E9DF]
                border border-[#D5DCD0]
                flex items-center justify-center
                text-2xl font-serif
                text-[#254638]
              "
            >

              {avatar && !imageFailed ? (
                <img
                  src={avatar}
                  alt={`${displayName} profile`}
                  onError={() => setImageFailed(true)}
                  className="
                    w-full h-full
                    object-cover
                    motion-safe:group-hover:scale-105
                    transition-transform duration-300
                  "
                />
              ) : (
                initials
              )}

            </div>

            {isVerified && (
              <div
                className="
                  absolute bottom-0 right-0
                  w-6 h-6
                  rounded-full
                  bg-[#254638]
                  border-2 border-[#FAF9F5]
                  flex items-center justify-center
                  text-white
                "
                title="Identity verified"
              >
                <Check size={13} />
              </div>
            )}

          </Link>

          <div className="min-w-0 flex-1">

            {/* Role and Identity Information */}

            <div className="flex flex-wrap items-center gap-2 mb-2">

              <span
                className="
                  text-[10px]
                  uppercase
                  tracking-[0.14em]
                  font-semibold
                  text-[#80632F]
                "
              >
                {isClient
                  ? 'Client Workspace'
                  : 'Freelancer Workspace'}
              </span>

              {isVerified ? (
                <span
                  className="
                    inline-flex items-center gap-1
                    bg-[#E7E9DF]
                    text-[#254638]
                    px-2 py-0.5
                    text-[10px]
                    font-medium
                    rounded
                  "
                >
                  <ShieldCheck size={12} />
                  Verified Identity
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[10px] text-[#777C73]">

                  <Shield size={12} />

                  Account Profile

                </span>
              )}

            </div>

            {/* User Name */}

            <h1
              className="
                font-serif
                text-3xl sm:text-[34px]
                leading-tight
                tracking-tight
                text-[#254638]
                break-words
              "
            >
              {displayName}
            </h1>

            {/* User Professional Title */}

            {displayProfile.title && (
              <p className="mt-1 text-sm font-medium text-[#535A50]">
                {displayProfile.title}
              </p>
            )}

            {/* Email */}

            {displayEmail && (
              <p className="mt-1 text-xs text-[#777C73] break-all">
                {displayEmail}
              </p>
            )}

            {/* Company */}

            {displayProfile.companyName && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-[#535A50]">

                <Building2
                  size={14}
                  className="shrink-0 text-[#64806B]"
                />

                {displayProfile.companyName}

              </p>
            )}

            {/* All User Skills */}

            {skills.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">

                {skills.map((skill, index) => (
                  <span
                    key={`${skill}-${index}`}
                    className="
                      px-2.5 py-1
                      text-[11px]
                      font-medium
                      bg-[#E7E9DF]
                      text-[#254638]
                      border border-[#DCE2D5]
                      rounded-md
                    "
                  >
                    {skill}
                  </span>
                ))}

              </div>
            )}

            {/* Personal Profile Navigation */}

            <Link
              to="/my-profile"
              className="
                inline-flex items-center gap-1
                text-xs font-medium
                text-[#254638]
                mt-4
                hover:underline
                underline-offset-4
              "
            >
              View my profile
              <ArrowUpRight size={13} />
            </Link>

          </div>

        </div>

        {/* ====================================================
            CLIENT WORKSPACE ACTION
        ===================================================== */}

        {isClient && tmCode && (
          <div
            className="
              w-full xl:w-auto
              xl:min-w-[320px]
              xl:max-w-[390px]
              shrink-0
              bg-[#254638]
              p-5
              rounded-lg
              text-white
              border border-[#365A48]
            "
          >

            <div className="flex items-center justify-between gap-3">

              <p
                className="
                  uppercase
                  text-[10px]
                  font-semibold
                  tracking-[0.12em]
                  text-[#D6C39B]
                "
              >
                Your Client TrustMesh Code
              </p>

              <Shield
                size={19}
                strokeWidth={1.5}
                className="text-[#D6C39B] shrink-0"
              />

            </div>

            <div className="flex items-center justify-between gap-3 mt-3">

              <p
                className="
                  text-xl sm:text-2xl
                  font-mono
                  font-semibold
                  tracking-wide
                  text-white
                  break-all
                  select-all
                "
              >
                {tmCode}
              </p>

              <button
                type="button"
                onClick={copyTmCode}
                title="Copy Client TM-Code"
                aria-label="Copy Client TM-Code"
                className="
                  w-10 h-10
                  shrink-0
                  rounded-md
                  border border-white/15
                  bg-white/10
                  flex items-center justify-center
                  hover:bg-white/20
                  motion-safe:active:scale-95
                  transition-all duration-200
                "
              >
                {copied ? (
                  <Check
                    size={17}
                    className="text-[#D3E5D1]"
                  />
                ) : (
                  <Copy size={17} />
                )}
              </button>

            </div>

            <p aria-live="polite" className="mt-3 text-xs leading-relaxed text-[#DBE5DA]">

              {copied
                ? 'TM-Code copied successfully.'
                : 'Share with freelancers to initiate milestones and contracts.'}

            </p>

          </div>
        )}

        {/* ====================================================
            FREELANCER WORKSPACE ACTION
        ===================================================== */}

        {role === 'FREELANCER' && (
          <div
            className="
              w-full xl:w-auto
              xl:max-w-[330px]
              xl:border-l xl:border-[#DEDCD3]
              border-t xl:border-t-0
              pt-5 xl:pt-0 xl:pl-7
            "
          >

            <p className="text-[10px] uppercase tracking-[0.14em] text-[#80632F] font-semibold">

              Your Next Collaboration

            </p>

            <h2 className="font-serif text-xl text-[#254638] mt-2">

              Good work starts here.

            </h2>

            <p className="text-xs leading-relaxed text-[#6B7166] mt-1.5">

              Use your client's TrustMesh Code to
              initiate a contract and define your milestones.

            </p>

            <button
              type="button"
              onClick={onOpenCreateModal}
              disabled={!onOpenCreateModal}
              className="
                mt-4
                inline-flex items-center justify-center gap-2
                w-full
                px-4 py-3
                bg-[#254638]
                hover:bg-[#19382B]
                text-white
                text-xs font-medium
                rounded-md
                motion-safe:active:scale-[0.98]
                transition-all duration-200
                disabled:opacity-50
              "
            >

              <Plus size={16} />

              Initiate Contract with Client TM-Code

            </button>

          </div>
        )}

      </div>

    </section>
  );
}
