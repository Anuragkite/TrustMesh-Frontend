import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

import {
  Search,
  Filter,
  Shield,
  ShieldCheck,
  Sparkles,
  Users,
  ArrowUpRight,
  Handshake,
  BriefcaseBusiness,
  CheckCircle2,
  Code2,
  X,
  Loader2,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';

import { talentService } from '../services/talentService';
import { useAuthStore } from '../store/useAuthStore';

import TalentCard from '../components/talent/TalentCard';
import CreateContractModal from '../components/dashboard/CreateContractModal';
import ProposeContractModal from '../components/talent/ProposeContractModal';

// ============================================================
// TRUSTMESH — GEN Z TALENT DISCOVERY EXPERIENCE
// ============================================================

const talentStyles = `

  .tm-talent-page {
    font-family: var(
      --font-body,
      Inter,
      system-ui,
      sans-serif
    );

    color: #292D27;
  }

  .tm-talent-page h1,
  .tm-talent-page h2 {
    font-family: var(
      --tm-font-editorial,
      Georgia,
      serif
    );
  }

  @keyframes tmTalentEntrance {

    from {
      opacity: 0;
      transform: translateY(10px);
    }

    to {
      opacity: 1;
      transform: translateY(0);
    }

  }

  @keyframes tmTalentFloat {

    0%, 100% {
      transform: translateY(0px);
    }

    50% {
      transform: translateY(-5px);
    }

  }

  .tm-talent-enter {

    animation:
      tmTalentEntrance 450ms
      cubic-bezier(0.22, 1, 0.36, 1)
      both;

  }

  .tm-talent-card-enter {

    animation:
      tmTalentEntrance 400ms
      cubic-bezier(0.22, 1, 0.36, 1)
      both;

  }

  .tm-talent-float {
    animation: tmTalentFloat 4s ease-in-out 1;
  }

  .tm-talent-float-delayed {
    animation: tmTalentFloat 4s ease-in-out 1;
    animation-delay: -1.2s;
  }

  .tm-talent-search {

    transition:
      background-color 180ms ease,
      border-color 180ms ease,
      box-shadow 180ms ease;

  }

  .tm-talent-search:focus {

    border-color: #38634D;

    box-shadow:
      0 0 0 4px rgba(37, 70, 56, 0.08);

  }

  .tm-talent-interactive {

    transition:
      background-color 180ms ease,
      transform 180ms ease,
      border-color 180ms ease;

  }

  .tm-talent-interactive:active {
    transform: scale(0.97);
  }

  @media (hover: hover) and (pointer: fine) {

    .tm-talent-interactive:hover {
      transform: translateY(-2px);
    }

  }

  .tm-talent-page button:focus-visible,
  .tm-talent-page select:focus-visible,
  .tm-talent-page a:focus-visible {

    outline: 2px solid #38634D;
    outline-offset: 3px;

  }

  @media (prefers-reduced-motion: reduce) {

    .tm-talent-enter,
    .tm-talent-card-enter,
    .tm-talent-float,
    .tm-talent-float-delayed {

      animation: none !important;

    }

    .tm-talent-interactive {

      transition: none !important;
      transform: none !important;

    }

  }

`;

// ============================================================
// MULTICOLOUR DESIGN TOKENS
// ============================================================

const colours = {

  violet: {
    background: '#F1F2EC',
    foreground: '#254638',
    border: '#DEDCD4',
  },

  teal: {
    background: '#E8EEE7',
    foreground: '#38634D',
    border: '#D5DCCD',
  },

  coral: {
    background: '#F4E5DC',
    foreground: '#8B4C3D',
    border: '#E1C7BC',
  },

  amber: {
    background: '#F4EADB',
    foreground: '#80632F',
    border: '#F2E0C1',
  },

  blue: {
    background: '#EAF0F7',
    foreground: '#20392C',
    border: '#DCE5F0',
  },

};

// ============================================================
// REUSABLE COLOURFUL BADGE
// ============================================================

function FeatureBadge({
  icon: Icon,
  children,
  colour = 'violet',
}) {

  const theme = colours[colour];

  return (

    <span
      className="
        inline-flex items-center gap-1.5
        rounded-full
        px-3 py-1.5
        text-[11px]
        font-medium
        border
      "
      style={{
        backgroundColor: theme.background,
        color: theme.foreground,
        borderColor: theme.border,
      }}
    >

      <Icon
        className="w-3.5 h-3.5 shrink-0"
        strokeWidth={1.8}
      />

      {children}

    </span>

  );
}

// ============================================================
// ABSTRACT PROFESSIONAL COLLABORATION ILLUSTRATION
// ============================================================

function TalentIllustration() {

  return (

    <div
      aria-hidden="true"
      className="
        hidden md:flex
        relative
        w-[260px] h-[220px]
        shrink-0
        items-center justify-center
        select-none
        pointer-events-none
      "
    >

      {/* Decorative Background Circle */}

      <div
        className="
          absolute
          w-44 h-44
          rounded-full
          bg-[#DDE5DA]
          opacity-80
        "
      />

      <div
        className="
          absolute
          w-52 h-52
          rounded-full
          border border-[#C8D2C5]
        "
      />

      {/* Professional Identity Card */}

      <div
        className="
          tm-talent-float
          absolute top-3 left-1
          w-[155px]
          rounded-lg
          bg-white
          border border-[#DEDCD4]
          p-3
          shadow-[0_5px_20px_rgba(37,70,56,0.08)]
          -rotate-6
        "
      >

        <div className="flex items-center gap-2.5">

          <div
            className="
              w-9 h-9
              rounded-full
              bg-[#F4E5DC]
              text-[#8B4C3D]
              flex items-center justify-center
            "
          >

            <Users className="w-4 h-4" />

          </div>

          <div>

            <span className="block text-[11px] font-semibold">
              Professional talent
            </span>

            <span className="text-[10px] text-[#62685E]">
              Real collaboration
            </span>

          </div>

        </div>

        <div className="flex gap-1.5 mt-3">

          <div className="w-12 h-2 bg-[#DDE5DA] rounded-full" />

          <div className="w-8 h-2 bg-[#B9DCD1] rounded-full" />

          <div className="w-8 h-2 bg-[#F5D7C5] rounded-full" />

        </div>

      </div>

      {/* Trust Symbol */}

      <div
        className="
          absolute
          right-5 top-10
          w-16 h-16
          rounded-lg
          bg-[#254638]
          text-white
          flex items-center justify-center
          rotate-12
          shadow-[0_8px_24px_rgba(37,70,56,0.18)]
        "
      >

        <ShieldCheck
          className="w-8 h-8"
          strokeWidth={1.6}
        />

      </div>

      {/* Collaboration Card */}

      <div
        className="
          tm-talent-float-delayed
          absolute
          bottom-5 right-0
          bg-white
          border border-[#D5DCCD]
          rounded-lg
          p-3
          w-[175px]
          shadow-[0_5px_20px_rgba(15,118,110,0.08)]
          rotate-3
        "
      >

        <div className="flex items-center gap-2.5">

          <div
            className="
              w-9 h-9
              rounded-md
              bg-[#E8EEE7]
              text-[#38634D]
              flex items-center justify-center
            "
          >

            <Handshake className="w-5 h-5" />

          </div>

          <div>

            <span className="block text-xs font-semibold">
              Better together
            </span>

            <span className="text-[10px] text-[#62685E]">
              Mutual accountability
            </span>

          </div>

        </div>

      </div>

      {/* Small Visual Accent */}

      <div
        className="
          absolute left-7 bottom-7
          w-10 h-10
          rounded-md
          bg-[#F4EADB]
          text-[#80632F]
          flex items-center justify-center
          -rotate-12
        "
      >

        <Sparkles className="w-5 h-5" />

      </div>

    </div>

  );

}

// ============================================================
// MAIN TALENT HUB PAGE
// ============================================================

export default function TalentHubPage() {

  const { role } = useAuthStore();

  // Existing Talent State

  const [talents, setTalents] = useState([]);

  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] =
    useState(() => searchParams.get('q') || '');

  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null) {
      setSearchQuery(q);
    }
  }, [searchParams]);

  const [minScore, setMinScore] =
    useState(0);

  const [selectedTalent, setSelectedTalent] =
    useState(null);

  const [showModal, setShowModal] =
    useState(false);

  const [
    showClientProposeModal,
    setShowClientProposeModal,
  ] = useState(false);

  // New UI State

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] =
    useState('');
  const [directoryNotice, setDirectoryNotice] = useState('');

  const [reloadKey, setReloadKey] =
    useState(0);

  // ==========================================================
  // FETCH TALENT DIRECTORY
  // Existing API Integration Preserved
  // ==========================================================

  useEffect(() => {

    let active = true;

    async function fetchTalents() {

      setIsLoading(true);
      setError('');
      setDirectoryNotice('');

      try {

        const res =
          await talentService.getFreelancers();

        const talentArray =
          res.data?.content ||
          res.data ||
          [];

        if (!active) return;
        setDirectoryNotice(res.notice || '');

        setTalents(
          Array.isArray(talentArray)
            ? talentArray
            : []
        );

      } catch (err) {

        if (!active) return;

        setError(
          err.response?.data?.detail ||
          err.response?.data?.message ||
          'Unable to load the talent directory. Please try again.'
        );

      } finally {

        if (active) {
          setIsLoading(false);
        }

      }

    }

    fetchTalents();

    return () => {
      active = false;
    };

  }, [reloadKey]);

  // ==========================================================
  // SEARCH AND FILTER LOGIC
  // ==========================================================

  const filteredTalents = talents.filter((t) => {

    const searchLower =
      searchQuery.trim().toLowerCase();

    let matchesSkills = false;

    if (Array.isArray(t.skills)) {

      matchesSkills = t.skills.some(
        (skill) =>
          typeof skill === 'string' &&
          skill.toLowerCase().includes(searchLower)
      );

    } else if (typeof t.skills === 'string') {

      matchesSkills =
        t.skills.toLowerCase().includes(searchLower);

    }

    const matchesSearch =

      !searchLower ||

      t.name?.toLowerCase().includes(searchLower) ||

      t.title?.toLowerCase().includes(searchLower) ||

      matchesSkills;

    const matchesScore =
      Number(minScore) === 0 || (t.jobSuccessScore != null && t.jobSuccessScore !== '' && Number(t.jobSuccessScore) >= Number(minScore));

    return matchesSearch && matchesScore;

  });

  // ==========================================================
  // EXISTING TALENT SELECTION LOGIC
  // ==========================================================

  const handleSelectTalent = (talent) => {

    if (!talent || talent.isDemo || talent.isLocal) return;
    setSelectedTalent(talent);

    if (role === 'CLIENT') {

      setShowClientProposeModal(true);

    } else {

      setShowModal(true);

    }

  };

  // ==========================================================
  // RESET FILTERS
  // ==========================================================

  const resetFilters = () => {

    setSearchQuery('');
    setMinScore(0);

  };

  const hasFilters =
    Boolean(searchQuery.trim()) ||
    Number(minScore) > 0;

  // ==========================================================
  // PAGE USER INTERFACE
  // ==========================================================

  return (

    <div
      className="
        tm-talent-page
        max-w-[1440px]
        mx-auto
        px-4 sm:px-7 lg:px-12
        py-7 lg:py-10
        space-y-7
      "
    >

      <style>{talentStyles}</style>

      {/* =====================================================
          PAGE LABEL
      ====================================================== */}

      <div
        className="
          tm-talent-enter
          flex items-center justify-between
          flex-wrap gap-3
        "
      >

        <div className="flex items-center gap-3">

          <div
            className="
              w-10 h-10
              rounded-md
              bg-[#F1F2EC]
              text-[#254638]
              flex items-center justify-center
            "
          >

            <Users
              className="w-5 h-5"
              strokeWidth={1.7}
            />

          </div>

          <div>

            <h2
              className="
                text-lg
                font-semibold
                tracking-tight
                text-[#20392C]
              "
            >
              Talent Hub
            </h2>

            <p className="text-xs text-[#62685E]">
              Discover. Connect. Collaborate.
            </p>

          </div>

        </div>

        <FeatureBadge
          icon={Shield}
          colour="teal"
        >
          Professional Reputation Network
        </FeatureBadge>

      </div>

      {/* =====================================================
          GEN Z PROFESSIONAL HERO
      ====================================================== */}

      <section
        className="
          tm-talent-enter
          relative overflow-hidden
          bg-[#F1F2EC]
          border border-[#DEDCD4]
          rounded-lg
          p-6 sm:p-9 lg:p-10
        "
        style={{
          animationDelay: '50ms',
        }}
      >

        {/* Subtle Editorial Background Decoration */}

        <div
          aria-hidden="true"
          className="
            absolute
            -right-16 -top-24
            w-80 h-80
            rounded-full
            bg-[#E7E9DF]
            opacity-60
            pointer-events-none
          "
        />

        <div
          className="
            relative
            flex items-center
            justify-between
            gap-8
          "
        >

          <div className="flex-1 min-w-0">

            {/* Hero Label */}

            <div
              className="
                inline-flex items-center gap-2
                text-[#254638]
                text-[11px]
                font-semibold
                uppercase
                tracking-[0.12em]
                mb-5
              "
            >

              <Sparkles className="w-4 h-4" />

              A network built on trust

            </div>

            {/* Primary Heading */}

            <h1
              className="
                text-[32px]
                sm:text-[40px]
                lg:text-[44px]
                leading-[1.15]
                tracking-[-1.7px]
                font-semibold
                text-[#20392C]
                max-w-2xl
              "
            >

              Discover professional talent.

              <span
                className="
                  block
                  text-[#254638]
                  mt-1
                "
              >
                Build something meaningful.
              </span>

            </h1>

            {/* Existing Hero Content Preserved */}

            <p
              className="
                mt-5
                max-w-xl
                text-sm sm:text-[15px]
                text-[#535A50]
                leading-relaxed
              "
            >

              Explore professional skills, recorded milestones,
              cryptographically signed evidence and automated CI/CD metrics when available.
              Review documented collaboration history before making a commitment.

            </p>

            {/* Multi-coloured Feature Indicators */}

            <div
              className="
                flex flex-wrap
                gap-2 mt-6
              "
            >

              <FeatureBadge
                icon={ShieldCheck}
                colour="teal"
              >
                Transparent reputation
              </FeatureBadge>

              <FeatureBadge
                icon={Handshake}
                colour="coral"
              >
                Mutual accountability
              </FeatureBadge>

              <FeatureBadge
                icon={Code2}
                colour="amber"
              >
                Milestone evidence
              </FeatureBadge>

            </div>

          </div>

          <TalentIllustration />

        </div>

      </section>

      {/* =====================================================
          TALENT DIRECTORY INFORMATION
      ====================================================== */}

      <section
        className="
          tm-talent-enter
          grid
          grid-cols-1 sm:grid-cols-3
          gap-3 sm:gap-4
        "
        style={{
          animationDelay: '100ms',
        }}
      >

        {/* Total Talent */}

        <div
          className="
            bg-white
            border border-[#DEDCD4]
            rounded-lg
            p-4 sm:p-5
            flex items-center gap-4
          "
        >

          <div
            className="
              w-11 h-11
              rounded-md
              bg-[#F1F2EC]
              text-[#254638]
              flex items-center justify-center
              shrink-0
            "
          >

            <Users className="w-5 h-5" />

          </div>

          <div>

            <p className="text-xs text-[#62685E]">
              Professionals
            </p>

            <p
              className="
                text-2xl
                font-semibold
                tracking-tight
                text-[#20392C]
                mt-0.5
              "
            >

              {isLoading ? '—' : talents.filter(t => !t.isDemo && !t.isLocal).length}

            </p>

          </div>

        </div>

        {/* Matching Talent */}

        <div
          className="
            bg-white
            border border-[#DEDCD4]
            rounded-lg
            p-4 sm:p-5
            flex items-center gap-4
          "
        >

          <div
            className="
              w-11 h-11
              rounded-md
              bg-[#E8EEE7]
              text-[#38634D]
              flex items-center justify-center
              shrink-0
            "
          >

            <Search className="w-5 h-5" />

          </div>

          <div>

            <p className="text-xs text-[#62685E]">
              Matching directory entries
            </p>

            <p
              className="
                text-2xl
                font-semibold
                tracking-tight
                text-[#20392C]
                mt-0.5
              "
            >

              {isLoading
                ? '—'
                : filteredTalents.length}

            </p>

          </div>

        </div>

        {/* Active Success Score Filter */}

        <div
          className="
            bg-white
            border border-[#DEDCD4]
            rounded-lg
            p-4 sm:p-5
            flex items-center gap-4
          "
        >

          <div
            className="
              w-11 h-11
              rounded-md
              bg-[#F4EADB]
              text-[#80632F]
              flex items-center justify-center
              shrink-0
            "
          >

            <Filter className="w-5 h-5" />

          </div>

          <div>

            <p className="text-xs text-[#62685E]">
              Success score filter
            </p>

            <p
              className="
                text-lg
                font-semibold
                text-[#20392C]
                mt-0.5
              "
            >

              {Number(minScore) === 0
                ? 'All scores'
                : `${minScore}%+`}

            </p>

          </div>

        </div>

      </section>

      {/* =====================================================
          SEARCH AND FILTER WORKSPACE
      ====================================================== */}

      <section
        className="
          tm-talent-enter
          bg-white
          rounded-lg
          border border-[#DEDCD4]
          p-4 sm:p-5
        "
        style={{
          animationDelay: '150ms',
        }}
      >

        <div
          className="
            flex
            flex-col lg:flex-row
            lg:items-end
            gap-4
          "
        >

          {/* Search Input */}

          <div className="flex-1 min-w-0">

            <label
              htmlFor="talent-search"
              className="
                block
                text-xs font-semibold
                text-[#475569]
                mb-2
              "
            >

              Find your next collaborator

            </label>

            <div className="relative">

              <Search
                className="
                  w-[18px] h-[18px]
                  absolute left-4
                  top-1/2 -translate-y-1/2
                  text-[#254638]
                  pointer-events-none
                "
                strokeWidth={1.8}
              />

              <input

                id="talent-search"

                type="search"

                placeholder="Search by name, title or skill (React, Spring Boot...)"

                value={searchQuery}

                onChange={(e) =>
                  setSearchQuery(e.target.value)
                }

                className="
                  tm-talent-search
                  w-full
                  min-h-[46px]
                  pl-11 pr-4
                  py-3
                  bg-[#FCFBF8]
                  border border-[#DEDCD4]
                  rounded-md
                  text-sm
                  text-[#292D27]
                  placeholder:text-[#85908D]
                  focus:bg-white
                  outline-none
                "

              />

            </div>

          </div>

          {/* Success Score Filter */}

          <div className="w-full lg:w-auto">

            <label
              htmlFor="talent-score"
              className="
                block
                text-xs font-semibold
                text-[#475569]
                mb-2
              "
            >

              Reputation filter

            </label>

            <div className="relative">

              <Filter
                className="
                  absolute left-3.5
                  top-1/2 -translate-y-1/2
                  w-4 h-4
                  text-[#254638]
                  pointer-events-none
                "
              />

              <select

                id="talent-score"

                value={minScore}

                onChange={(e) =>
                  setMinScore(e.target.value)
                }

                className="
                  min-h-[46px]
                  w-full lg:w-auto
                  border border-[#DEDCD4]
                  bg-[#FCFBF8]
                  rounded-md
                  pl-10 pr-4 py-3
                  text-xs
                  font-medium
                  text-[#292D27]
                  outline-none
                  cursor-pointer
                "

              >

                <option value="0">
                  Any Job Success Score
                </option>

                <option value="90">
                  90%+ Success Score
                </option>

                <option value="95">
                  95%+ Success Score
                </option>

              </select>

            </div>

          </div>

          {/* Reset Filters */}

          {hasFilters && (

            <button

              type="button"

              onClick={resetFilters}

              className="
                tm-talent-interactive
                inline-flex
                items-center justify-center
                gap-2
                min-h-[46px]
                px-4 py-3
                rounded-md
                bg-[#F1F2EC]
                text-[#254638]
                hover:bg-[#E7E9DF]
                text-xs font-semibold
              "

            >

              <X className="w-4 h-4" />

              Clear filters

            </button>

          )}

        </div>

        {/* Active Filter Chips */}

        {hasFilters && (

          <div
            className="
              flex flex-wrap gap-2
              mt-4 pt-4
              border-t border-[#DEDCD4]
            "
          >

            {searchQuery.trim() && (

              <button

                type="button"

                onClick={() =>
                  setSearchQuery('')
                }

                className="
                  inline-flex items-center gap-2
                  bg-[#F1F2EC]
                  text-[#254638]
                  rounded-full
                  px-3 py-1.5
                  text-xs
                  max-w-full
                "

              >

                <span className="truncate">
                  Search: {searchQuery}
                </span>

                <X className="w-3 h-3 shrink-0" />

              </button>

            )}

            {Number(minScore) > 0 && (

              <button

                type="button"

                onClick={() =>
                  setMinScore(0)
                }

                className="
                  inline-flex items-center gap-2
                  bg-[#E8EEE7]
                  text-[#38634D]
                  rounded-full
                  px-3 py-1.5
                  text-xs
                "

              >

                {minScore}%+ Success Score

                <X className="w-3 h-3" />

              </button>

            )}

          </div>

        )}

      </section>

      {/* =====================================================
          DIRECTORY SECTION HEADER
      ====================================================== */}

      <div
        className="
          flex items-center
          justify-between
          flex-wrap gap-3
        "
      >

        <div>

          <h2
            className="
              text-[22px]
              font-semibold
              tracking-[-0.5px]
              text-[#20392C]
            "
          >

            Explore professionals

          </h2>

          <p className="text-sm text-[#62685E] mt-1">

            Find people who align with your
            professional goals.

          </p>

        </div>

        {!isLoading && !error && (

          <div
            className="
              inline-flex items-center gap-2
              px-3 py-1.5
              rounded-full
              bg-[#F1F2EC]
              text-[#254638]
              text-xs font-medium
            "
            aria-live="polite"
          >

            <span
              className="
                w-1.5 h-1.5
                rounded-full
                bg-[#38634D]
              "
            />

            {filteredTalents.length}{' '}

            {filteredTalents.length === 1
              ? 'entry'
              : 'entries'}

          </div>

        )}

      </div>

      {/* =====================================================
          LOADING STATE
      ====================================================== */}

      {directoryNotice && !isLoading && <p role="status" className="border border-[#DEDCD4] bg-[#F4EADB] text-[#535A50] rounded-md px-4 py-3 text-sm">{directoryNotice}</p>}
      {isLoading ? (

        <div
          role="status"
          className="
            bg-white
            border border-[#DEDCD4]
            rounded-lg
            py-20 px-5
            flex flex-col
            items-center justify-center
          "
        >

          <div
            className="
              w-14 h-14
              rounded-lg
              bg-[#F1F2EC]
              flex items-center justify-center
              mb-4
            "
          >

            <Loader2
              className="
                w-6 h-6
                text-[#254638]
                animate-spin
              "
            />

          </div>

          <h3 className="font-semibold text-[#20392C]">

            Discovering professionals

          </h3>

          <p className="text-sm text-[#62685E] mt-2">

            Preparing your talent directory...

          </p>

        </div>

      ) : error ? (

        /* ===================================================
            ERROR STATE
        ==================================================== */

        <div
          role="alert"
          className="
            bg-white
            border border-[#E1C7BC]
            rounded-lg
            p-10 sm:p-14
            text-center
          "
        >

          <div
            className="
              w-14 h-14 mx-auto
              rounded-lg
              bg-[#F4E5DC]
              text-[#8B4C3D]
              flex items-center justify-center
              mb-5
            "
          >

            <AlertCircle className="w-6 h-6" />

          </div>

          <h3 className="text-lg font-semibold text-[#20392C]">

            Something went wrong

          </h3>

          <p className="text-sm text-[#62685E] mt-2">

            {typeof error === 'string'
              ? error
              : 'Unable to load the talent directory.'}

          </p>

          <button

            type="button"

            onClick={() =>
              setReloadKey((key) => key + 1)
            }

            className="
              inline-flex items-center gap-2
              mt-5
              bg-[#254638]
              hover:bg-[#19382B]
              text-white
              rounded-md
              px-5 py-2.5
              text-sm font-medium
              transition-colors
            "

          >

            <RefreshCw className="w-4 h-4" />

            Try again

          </button>

        </div>

      ) : filteredTalents.length === 0 ? (

        /* ===================================================
            EMPTY SEARCH STATE
        ==================================================== */

        <div
          className="
            tm-talent-enter
            bg-white
            border border-[#DEDCD4]
            rounded-lg
            p-10 sm:p-16
            text-center
          "
        >

          <div
            className="
              relative
              w-[76px] h-[76px]
              mx-auto
              mb-6
              bg-[#F1F2EC]
              rounded-lg
              flex items-center justify-center
            "
          >

            <Search
              className="
                w-8 h-8
                text-[#254638]
              "
              strokeWidth={1.5}
            />

            <div
              className="
                absolute -top-2 -right-2
                w-7 h-7
                rounded-lg
                bg-[#F4EADB]
                text-[#80632F]
                flex items-center justify-center
              "
            >

              <Sparkles className="w-4 h-4" />

            </div>

          </div>

          <h3
            className="
              text-xl
              font-semibold
              text-[#20392C]
            "
          >

            {hasFilters
              ? 'No matching professionals'
              : 'No professionals available yet'}

          </h3>

          <p
            className="
              text-sm
              text-[#62685E]
              mt-3
              max-w-md mx-auto
              leading-relaxed
            "
          >

            {hasFilters
              ? 'No talent matches your current search filters. Try searching "Spring Boot" or adjusting your filters.'
              : 'The talent directory will display professionals when their profiles become available.'}

          </p>

          {hasFilters && (

            <button

              type="button"

              onClick={resetFilters}

              className="
                tm-talent-interactive
                inline-flex items-center gap-2
                mt-6
                px-5 py-3
                bg-[#254638]
                hover:bg-[#19382B]
                text-white
                rounded-md
                text-sm font-medium
              "

            >

              View all talent

              <ArrowUpRight className="w-4 h-4" />

            </button>

          )}

        </div>

      ) : (

        /* ===================================================
            TALENT DIRECTORY GRID
            Existing TalentCard Component Preserved
        ==================================================== */

        <div
          className="
            grid
            grid-cols-1
            md:grid-cols-2
            xl:grid-cols-3
            gap-5
          "
        >

          {filteredTalents.map((talent, index) => (

            <div

              key={`${talent.isDemo ? "demo" : talent.isLocal ? "local" : "live"}-${talent.freelancerId ?? talent.id ?? index}`}

              className="
                tm-talent-card-enter
                min-w-0 h-full
              "

              style={{
                animationDelay:
                  `${Math.min(index * 45, 270)}ms`,
              }}

            >

              <TalentCard

                talent={talent}

                onSelect={handleSelectTalent}

              />

            </div>

          ))}

        </div>

      )}

      {/* =====================================================
          PROFESSIONAL TRUST FOOTER
      ====================================================== */}

      <section
        className="
          flex
          flex-col sm:flex-row
          sm:items-center
          justify-between
          gap-4
          p-5 sm:p-6
          rounded-lg
          border border-[#D5DCCD]
          bg-[#E8EEE7]
        "
      >

        <div className="flex items-start gap-3">

          <div
            className="
              w-10 h-10
              rounded-md
              bg-white
              text-[#38634D]
              flex items-center justify-center
              shrink-0
            "
          >

            <ShieldCheck
              className="w-5 h-5"
              strokeWidth={1.7}
            />

          </div>

          <div>

            <h3
              className="
                text-sm
                font-semibold
                text-[#38634D]
              "
            >

              Trust is earned, not assumed.

            </h3>

            <p
              className="
                text-xs
                text-[#526D63]
                mt-1.5
                leading-relaxed
                max-w-2xl
              "
            >

              Make informed decisions using available
              professional credentials, documented
              milestones and actual reputation records.
              New professionals may not have an
              established reputation yet.

            </p>

          </div>

        </div>

        <div
          className="
            inline-flex items-center gap-2
            text-[#38634D]
            text-xs font-medium
            shrink-0
          "
        >

          <Handshake className="w-4 h-4" />

          Built on mutual respect

        </div>

      </section>

      {/* =====================================================
          CLIENT PROPOSE CONTRACT MODAL
          Existing Functionality Preserved
      ====================================================== */}

      {showClientProposeModal && selectedTalent && (

        <ProposeContractModal

          freelancer={selectedTalent}

          onClose={() => {

            setShowClientProposeModal(false);
            setSelectedTalent(null);

          }}

          onProposed={() => {

            setShowClientProposeModal(false);
            setSelectedTalent(null);

          }}

        />

      )}

      {/* =====================================================
          CONTRACT CREATION MODAL FOR FREELANCERS
          Existing Functionality Preserved
      ====================================================== */}

      {showModal && selectedTalent && (

        <CreateContractModal

          onClose={() => {

            setShowModal(false);
            setSelectedTalent(null);

          }}

          onCreated={() => {

            setShowModal(false);
            setSelectedTalent(null);

          }}

          prefilledFreelancer={selectedTalent}

        />

      )}

    </div>

  );

}