import React, {
  useState,
  useEffect,
  useRef,
} from 'react';

import { Link } from 'react-router-dom';

import {
  ChevronLeft,
  ChevronRight,
  Search,
  Star,
  Send,
  ShieldCheck,
  ArrowUpRight,
  Users,
  Loader2,
  X,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';

import { talentService } from '../../services/talentService';
import { useAuthStore } from '../../store/useAuthStore';

import ProposeContractModal from '../talent/ProposeContractModal';

// ============================================================
// TRUSTMESH — FREELANCER DISCOVERY
// ============================================================

const FILTERS = [
  'All',
  'Spring Boot',
  'React',
  'Microservices',
  'Web Developer',
  'Java',
  'UI/UX',
];

// ============================================================
// HELPER FUNCTIONS
// ============================================================

function parseSkills(skills) {
  if (Array.isArray(skills)) {
    return skills.map(String).map((s) => s.trim()).filter(Boolean);
  }

  if (typeof skills === 'string') {
    return skills.split(',').map((s) => s.trim()).filter(Boolean);
  }

  return [];
}

function getInitials(name) {
  return String(name || 'User')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase();
}

function displayValue(value) {
  return value === null ||
    value === undefined ||
    value === ''
    ? '—'
    : value;
}

function isDemoProfile(person) {
  return Boolean(
    person.isDemo ||
    person.isSample ||
    person.demo ||
    person.source === 'demo' ||
    person.source === 'sample'
  );
}

function isLocalProfile(person) {
  return Boolean(
    person.isLocal ||
    person.pendingSync ||
    person.source === 'local'
  );
}

// ============================================================
// PROFESSIONAL AVATAR
// ============================================================

function FreelancerAvatar({ person, index }) {

  const [failed, setFailed] = useState(false);

  const backgrounds = [
    '#E7E9DF',
    '#EEE5D4',
    '#E5E9F0',
    '#EEE1DE',
    '#E6E2EC',
  ];

  const avatar =
    person.avatarUrl ||
    person.profileImageUrl ||
    person.profilePicture ||
    person.photoUrl;

  useEffect(() => {
    setFailed(false);
  }, [avatar]);

  return (
    <div
      className="
        w-14 h-14
        rounded-full
        overflow-hidden
        shrink-0
        flex items-center justify-center
        border-2 border-white
        text-[#254638]
      "
      style={{
        backgroundColor:
          backgrounds[index % backgrounds.length],
      }}
    >
      {avatar && !failed ? (

        <img
          src={avatar}
          alt={person.name || 'Freelancer'}
          className="w-full h-full object-cover"
          onError={() => setFailed(true)}
          loading="lazy"
        />

      ) : (

        <span className="font-serif text-xl font-semibold">
          {getInitials(person.name)}
        </span>

      )}
    </div>
  );
}

// ============================================================
// INDIVIDUAL FREELANCER CARD
// ============================================================

function FreelancerDiscoveryCard({
  person,
  index,
  skillQuery,
  role,
  token,
  onSelect,
}) {

  const skills = parseSkills(person.skills);

  const freelancerId =
    person.freelancerId ?? person.id;

  const isDemo = isDemoProfile(person);

  const isLocal = isLocalProfile(person);

  const isUnavailable =
    isDemo ||
    isLocal ||
    freelancerId == null;

  const [expanded, setExpanded] = useState(false);

  const coverColors = [
    '#DCE4D9',
    '#E8DDC9',
    '#DDE5EC',
    '#E9DAD6',
    '#E3DDEA',
  ];

  const visibleSkills = expanded
    ? skills
    : skills.slice(0, 4);

  return (

    <article
      className="
        group
        w-[min(310px,85vw)]
        shrink-0
        snap-start
        overflow-hidden
        bg-white
        border border-[#DEDDD4]
        rounded-lg
        flex flex-col
        transition-colors
        duration-200
        hover:border-[#A7B5A7]
      "
    >

      {/* Subtle individual colour identity */}

      <div
        className="
          h-14
          border-b border-black/5
        "
        style={{
          backgroundColor:
            coverColors[index % coverColors.length],
        }}
      />

      <div className="p-5 pt-0 flex flex-col flex-1">

        {/* Professional identity */}

        <div className="flex justify-between items-end -mt-6 mb-3">

          <FreelancerAvatar
            person={person}
            index={index}
          />

          {person.rating != null && (

            <span
              className="
                inline-flex items-center gap-1.5
                text-xs
                text-[#80632F]
                font-semibold
                pb-1
              "
            >
              <Star
                size={13}
                fill="#B49A67"
                strokeWidth={1.5}
              />

              {person.rating}

            </span>

          )}

        </div>

        <div className="flex items-center gap-1.5">

          <h3
            className="
              font-serif
              text-xl
              font-medium
              text-[#254638]
              break-words
            "
          >
            {person.name || 'Unnamed professional'}
          </h3>

          {!isDemo &&
            !isLocal &&
            (
              person.identityVerified === true ||
              person.isVerified === true ||
              person.verified === true
            ) && (

              <span title="Verified professional">

                <ShieldCheck
                  size={16}
                  className="text-[#254638] shrink-0"
                />

              </span>

            )}

        </div>

        <p
          className="
            text-xs
            text-[#62695F]
            leading-relaxed
            mt-1
            min-h-[36px]
          "
        >
          {person.title || 'Independent professional'}
        </p>

        {isDemo && (

          <span
            className="
              self-start
              bg-[#EEE5D4]
              text-[#80632F]
              text-[10px]
              px-2 py-1
              rounded-sm
              mt-2
            "
          >
            Demo profile
          </span>

        )}

        {isLocal && (

          <span
            className="
              self-start
              bg-[#F0F1EC]
              text-[#62695F]
              text-[10px]
              px-2 py-1
              rounded-sm
              mt-2
            "
          >
            Awaiting account synchronization
          </span>

        )}

        {/* Skills */}

        <div className="mt-5">

          <p
            className="
              text-[10px]
              uppercase
              tracking-widest
              text-[#62695F]
              font-semibold
              mb-2.5
            "
          >
            Expertise
          </p>

          <div className="flex flex-wrap gap-1.5">

            {visibleSkills.map((skill, i) => {

              const matches =
                skillQuery.trim() &&
                skill.toLowerCase().includes(
                  skillQuery.trim().toLowerCase()
                );

              return (

                <span
                  key={`${skill}-${i}`}
                  className={`
                    text-[11px]
                    px-2.5 py-1
                    rounded-sm
                    border
                    break-words

                    ${matches
                      ? 'bg-[#254638] text-white border-[#254638]'
                      : 'bg-[#F2F3EE] text-[#4D5B4F] border-[#E7E9DF]'
                    }
                  `}
                >
                  {skill}
                </span>

              );

            })}

            {skills.length === 0 && (

              <span className="text-xs text-[#62695F]">
                Skills not specified.
              </span>

            )}

            {skills.length > 4 && (

              <button
                type="button"
                onClick={() => setExpanded(!expanded)}
                aria-expanded={expanded}
                className="
                  text-[11px]
                  text-[#80632F]
                  font-medium
                  hover:underline
                  px-1
                "
              >
                {expanded
                  ? 'Show less'
                  : `+${skills.length - 4} more`}
              </button>

            )}

          </div>

        </div>

        {/* Professional records */}

        <div
          className="
            grid grid-cols-2
            gap-4
            mt-5
            py-4
            border-y border-[#EAE9E2]
          "
        >

          <div>

            <p className="text-[11px] text-[#62695F]">
              Contracts
            </p>

            <p className="text-lg font-semibold text-[#292D27] mt-1">

              {displayValue(
                person.verifiedContracts ??
                person.completedContracts
              )}

            </p>

          </div>

          <div className="border-l border-[#EAE9E2] pl-4">

            <p className="text-[11px] text-[#62695F]">
              On-time delivery
            </p>

            <p className="text-lg font-semibold text-[#254638] mt-1">

              {displayValue(person.onTimeDelivery)}

            </p>

          </div>

        </div>

        {/* Action area */}

        <div className="mt-auto pt-5 space-y-2.5">

          {isUnavailable ? (

            <>
              <button
                type="button"
                onClick={() => setExpanded(!expanded)}
                className="
                  w-full
                  border border-[#DEDDD4]
                  text-[#254638]
                  px-3 py-2.5
                  text-xs font-medium
                  rounded-md
                  hover:bg-[#FAF9F5]
                  transition-colors
                "
              >
                {expanded ? 'Show less' : 'View expertise'}
              </button>

              <p className="text-[10px] text-[#62695F] text-center">
                {isDemo
                  ? 'Sample profile — live proposals unavailable'
                  : 'Profile not yet available for live proposals'}
              </p>
            </>

          ) : !token ? (

            <Link
              to="/auth"
              state={{ mode: 'LOGIN' }}
              className="
                flex items-center justify-center gap-2
                bg-[#254638]
                text-white
                rounded-md
                px-3 py-2.5
                text-xs font-medium
                hover:bg-[#19382B]
                transition-colors
              "
            >
              Sign in to connect
              <ArrowUpRight size={14} />
            </Link>

          ) : (

            <>

              <Link
                to={`/freelancers/${freelancerId}`}
                className="
                  flex items-center justify-center gap-2
                  w-full
                  border border-[#DEDDD4]
                  text-[#254638]
                  px-3 py-2.5
                  rounded-md
                  text-xs font-medium
                  hover:bg-[#FAF9F5]
                  transition-colors
                "
              >
                View professional profile
                <ArrowUpRight size={14} />
              </Link>

              {/* Preserve client proposal workflow */}

              {role === 'CLIENT' && (

                <button
                  type="button"
                  onClick={() => onSelect(person)}
                  className="
                    w-full
                    flex items-center justify-center gap-2
                    bg-[#254638]
                    hover:bg-[#19382B]
                    text-white
                    rounded-md
                    px-3 py-2.5
                    text-xs font-medium
                    transition-colors
                    motion-safe:active:scale-[0.98]
                  "
                >
                  <Send size={14} />

                  Connect & Propose Contract

                </button>

              )}

            </>

          )}

        </div>

      </div>

    </article>

  );

}

// ============================================================
// MAIN FREELANCER CAROUSEL
// ============================================================

export default function FreelancerCarousel() {

  const { role, token } = useAuthStore();

  const [freelancers, setFreelancers] = useState([]);
  const [skillQuery, setSkillQuery] = useState('');

  const [selectedFreelancer, setSelectedFreelancer] =
    useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState('');

  const [reload, setReload] = useState(0);

  const scrollRef = useRef(null);

  // ==========================================================
  // LOAD FREELANCERS
  // ==========================================================

  useEffect(() => {

    let active = true;

    setLoading(true);
    setError('');
    setFreelancers([]);
    setSelectedFreelancer(null);

    if (!token) {
      setLoading(false);
      return;
    }

    talentService.getFreelancers()

      .then((res) => {

        if (!active) return;

        const data =
          res.data?.content ||
          res.data ||
          [];

        setFreelancers(
          Array.isArray(data) ? data : []
        );

      })

      .catch(() => {

        if (!active) return;

        setError(
          'Unable to retrieve the professional directory.'
        );

      })

      .finally(() => {

        if (active) {
          setLoading(false);
        }

      });

    return () => {
      active = false;
    };

  }, [token, reload]);

  // ==========================================================
  // FILTER FREELANCERS
  // ==========================================================

  const query = skillQuery.trim().toLowerCase();

  const filtered = freelancers.filter((person) => {

    const skills = parseSkills(person.skills)
      .join(', ')
      .toLowerCase();

    return (

      skills.includes(query) ||

      String(person.name || '')
        .toLowerCase()
        .includes(query) ||

      String(person.title || '')
        .toLowerCase()
        .includes(query)

    );

  });

  useEffect(() => {

    if (scrollRef.current) {
      scrollRef.current.scrollLeft = 0;
    }

  }, [skillQuery]);

  // ==========================================================
  // CAROUSEL NAVIGATION
  // ==========================================================

  const scroll = (direction) => {

    const container = scrollRef.current;

    if (!container) return;

    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    container.scrollBy({
      left: direction === 'left' ? -326 : 326,
      behavior: reduceMotion ? 'auto' : 'smooth',
    });

  };

  // ==========================================================
  // PROTECTED DISCOVERY
  // ==========================================================

  if (!token) {

    return (

      <section className="border border-[#DEDDD4] bg-white p-6 rounded-lg">

        <h2 className="font-serif text-2xl text-[#254638]">
          Find your next collaborator.
        </h2>

        <p className="text-sm text-[#62695F] mt-2">
          Sign in to explore professional profiles and expertise.
        </p>

        <Link
          to="/auth"
          className="
            inline-flex items-center gap-2
            bg-[#254638] text-white
            rounded-md px-4 py-2.5
            text-sm mt-4
          "
        >
          Sign in
          <ArrowUpRight size={15} />
        </Link>

      </section>

    );

  }

  return (

    <section
      className="
        bg-[#FAF9F5]
        text-[#292D27]
        border border-[#DEDDD4]
        rounded-lg
        p-4 sm:p-7
        min-w-0
      "
    >

      <style>{`

        @keyframes tm-carousel-enter {
          from {
            opacity: 0;
            transform: translateY(5px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .tm-carousel-enter {
          animation: tm-carousel-enter 350ms ease-out both;
        }

        .tm-talent-scroll {
          scrollbar-width: thin;
          scrollbar-color: #BBBFB2 #EEEFE9;
        }

        @media (prefers-reduced-motion: reduce) {
          .tm-carousel-enter {
            animation: none;
          }
        }

      `}</style>

      {/* Editorial heading */}

      <div className="flex flex-wrap justify-between items-end gap-5">

        <div className="flex-1 min-w-[240px]">

          <span
            className="
              inline-flex items-center gap-2
              text-[10px]
              font-semibold
              uppercase
              tracking-[0.17em]
              text-[#80632F]
              mb-3
            "
          >

            <Users size={14} />

            {role === 'CLIENT'
              ? 'Client talent discovery'
              : 'Professional network'}

          </span>

          <h2
            className="
              font-serif
              text-3xl sm:text-4xl
              text-[#254638]
              tracking-tight
              leading-tight
            "
          >
            Find your next collaborator.
          </h2>

          <p className="text-sm text-[#62695F] mt-3 leading-relaxed max-w-xl">

            Discover freelancers by skill, professional expertise
            and available work records.

            {role === 'CLIENT' &&
              ' Connect and propose a milestone-based contract.'}

          </p>

        </div>

        <div className="flex items-center gap-2">

          <button
            type="button"
            onClick={() => scroll('left')}
            disabled={loading || filtered.length === 0}
            aria-label="Scroll freelancers left"
            className="
              p-2.5
              border border-[#DEDDD4]
              rounded-md
              bg-white
              text-[#254638]
              hover:bg-[#E7E9DF]
              transition-colors
              disabled:opacity-40
            "
          >
            <ChevronLeft size={18} />
          </button>

          <button
            type="button"
            onClick={() => scroll('right')}
            disabled={loading || filtered.length === 0}
            aria-label="Scroll freelancers right"
            className="
              p-2.5
              border border-[#DEDDD4]
              rounded-md
              bg-white
              text-[#254638]
              hover:bg-[#E7E9DF]
              transition-colors
              disabled:opacity-40
            "
          >
            <ChevronRight size={18} />
          </button>

        </div>

      </div>

      {/* Search */}

      <div className="mt-6 relative">

        <Search
          size={18}
          className="
            absolute left-4 top-1/2
            -translate-y-1/2
            text-[#62695F]
          "
        />

        <input
          type="search"
          aria-label="Search freelancers by skill, name or title"
          placeholder="Search Spring Boot, React, Web Developer..."
          value={skillQuery}
          onChange={(e) => setSkillQuery(e.target.value)}
          className="
            w-full
            bg-white
            border border-[#DEDDD4]
            rounded-md
            pl-11 pr-10 py-3.5
            text-sm
            placeholder:text-[#858B80]
            focus:outline-none
            focus:ring-2 focus:ring-[#94B5A4]
            transition
          "
        />

        {skillQuery && (

          <button
            type="button"
            aria-label="Clear search"
            onClick={() => setSkillQuery('')}
            className="
              absolute right-3 top-1/2
              -translate-y-1/2
              text-[#62695F]
              p-1
            "
          >

            <X size={15} />

          </button>

        )}

      </div>

      {/* Quick skill filters */}

      <div className="flex flex-wrap gap-2 mt-4">

        {FILTERS.map((tag) => {

          const active =
            tag === 'All'
              ? query === ''
              : query === tag.toLowerCase();

          return (

            <button
              key={tag}
              type="button"
              aria-pressed={active}
              onClick={() =>
                setSkillQuery(tag === 'All' ? '' : tag)
              }
              className={`
                px-3.5 py-2
                border
                rounded-md
                text-xs
                font-medium
                transition-colors

                ${active
                  ? 'bg-[#254638] text-white border-[#254638]'
                  : 'bg-white text-[#62695F] border-[#DEDDD4] hover:border-[#B49A67]'
                }
              `}
            >

              {tag}

            </button>

          );

        })}

      </div>

      {/* Results header */}

      <div
        className="
          flex items-center justify-between
          border-t border-[#DEDDD4]
          mt-6 pt-5 mb-4
          gap-3
        "
      >

        <p className="text-xs text-[#62695F]" aria-live="polite">

          {loading
            ? 'Loading professionals...'
            : `${filtered.length} professional${filtered.length === 1 ? '' : 's'} found`}

        </p>

        <Link
          to="/talent"
          className="
            text-xs font-semibold
            text-[#254638]
            flex items-center gap-1.5
            hover:underline
          "
        >
          Explore talent directory
          <ArrowUpRight size={13} />
        </Link>

      </div>

      {/* Loading state */}

      {loading ? (

        <div
          role="status"
          className="py-14 flex flex-col items-center gap-3"
        >

          <Loader2
            size={25}
            className="text-[#254638] motion-safe:animate-spin"
          />

          <p className="text-sm text-[#62695F]">
            Discovering professionals...
          </p>

        </div>

      ) : error ? (

        <div className="bg-white rounded-md border border-[#DEDDD4] p-8 text-center">

          <AlertCircle
            size={23}
            className="mx-auto text-[#80632F]"
          />

          <p className="text-sm text-[#62695F] mt-3">
            {error}
          </p>

          <button
            type="button"
            onClick={() => setReload((value) => value + 1)}
            className="
              inline-flex items-center gap-2
              text-sm text-[#254638]
              font-semibold mt-4
            "
          >
            <RefreshCw size={14} />
            Try again
          </button>

        </div>

      ) : filtered.length === 0 ? (

        <div
          className="
            bg-white
            border border-dashed border-[#C8CBBE]
            rounded-lg
            p-10 text-center
          "
        >

          <Search
            size={26}
            strokeWidth={1.4}
            className="mx-auto text-[#B49A67]"
          />

          <h3 className="font-serif text-xl text-[#254638] mt-4">
            No matching professionals.
          </h3>

          <p className="text-sm text-[#62695F] mt-2">

            {skillQuery
              ? `No freelancers matched "${skillQuery}". Try Spring Boot or React.`
              : 'No professional profiles are currently available.'}

          </p>

          {skillQuery && (

            <button
              type="button"
              onClick={() => setSkillQuery('')}
              className="text-sm font-medium text-[#254638] underline mt-4"
            >
              Clear search filters
            </button>

          )}

        </div>

      ) : (

        <div
          ref={scrollRef}
          className="
            flex gap-4
            overflow-x-auto
            pb-4
            snap-x snap-mandatory
            tm-talent-scroll
            tm-carousel-enter
          "
          aria-label="Freelancer discovery carousel"
        >

          {filtered.map((person, index) => (

            <FreelancerDiscoveryCard
              key={
                person.freelancerId ??
                person.id ??
                person.email ??
                index
              }
              person={person}
              index={index}
              skillQuery={skillQuery}
              role={role}
              token={token}
              onSelect={setSelectedFreelancer}
            />

          ))}

        </div>

      )}

      {/* Existing contract proposal modal */}

      {token &&
        role === 'CLIENT' &&
        selectedFreelancer && (

          <ProposeContractModal
            freelancer={selectedFreelancer}
            onClose={() => setSelectedFreelancer(null)}
            onProposed={() => setSelectedFreelancer(null)}
          />

        )}

    </section>

  );

}