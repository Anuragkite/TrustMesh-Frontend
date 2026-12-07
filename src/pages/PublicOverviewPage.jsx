
import React from 'react';
import { Link } from 'react-router-dom';

import {
    ArrowRight,
    ArrowUpRight,
    ShieldCheck,
    Users,
    FileText,
    CheckCircle2,
    Check,
    Briefcase,
    Building2,
    Calendar,
    Fingerprint,
    Handshake,
    Code2,
    Palette,
    Layers,
    Menu,
    X,
    ChevronRight,
} from 'lucide-react';

import { useAuthStore } from '../store/useAuthStore';

// ============================================================
// TRUSTMESH — PUBLIC WEBSITE DESIGN SYSTEM
// ============================================================

const primaryButton = `
  group
  inline-flex items-center justify-center gap-3
  px-6 py-3.5
  bg-[#254638] text-white
  rounded-md
  text-sm font-medium
  hover:bg-[#19382B]
  transition-colors duration-200
  focus-visible:outline-none
  focus-visible:ring-2
  focus-visible:ring-[#B49A67]
  focus-visible:ring-offset-2
`;

const goldButton = `
  group
  inline-flex items-center justify-center gap-3
  px-7 py-3.5
  bg-[#B49A67] text-[#19382B]
  rounded-md
  font-semibold text-sm
  hover:bg-[#C4AF85]
  transition-colors duration-200
  focus-visible:outline-none
  focus-visible:ring-2
  focus-visible:ring-white
  focus-visible:ring-offset-2
`;

const outlineButton = `
  inline-flex items-center justify-center gap-2
  px-5 py-3
  text-sm font-medium
  text-[#254638]
  border border-[#254638]
  rounded-md
  hover:bg-[#E7E9DF]
  transition-colors duration-200
`;

const textButton = `
  group
  inline-flex items-center gap-3
  text-sm font-medium
  text-[#254638]
  hover:text-[#19382B]
  transition-colors duration-200
`;

const container = `
  mx-auto w-full max-w-[1440px]
  px-5 sm:px-8 lg:px-16
`;

// ============================================================
// ORIGINAL TRUSTMESH WORKFLOW CONTENT
// ============================================================

const steps = [
    {
        number: '01',
        title: 'Clear agreements',
        description:
            'Define the scope, responsibilities and milestones before work begins.',
        icon: FileText,
    },
    {
        number: '02',
        title: 'Evidence of work',
        description:
            'Review submitted deliverables and the progress behind them.',
        icon: Layers,
    },
    {
        number: '03',
        title: 'Professional reputation',
        description:
            'Make informed decisions using recorded collaboration history.',
        icon: ShieldCheck,
    },
];

const categories = [
    {
        number: '01',
        title: 'Engineering',
        description: 'Build reliable digital products.',
        skills: ['Development', 'APIs', 'Architecture'],
        icon: Code2,
        background: 'bg-[#E7E9DF]',
        accent: 'text-[#254638]',
    },
    {
        number: '02',
        title: 'Design',
        description: 'Create thoughtful experiences.',
        skills: ['UI/UX', 'Branding', 'Product design'],
        icon: Palette,
        background: 'bg-[#F1E9D8]',
        accent: 'text-[#80632F]',
    },
    {
        number: '03',
        title: 'Business',
        description: 'Bring clarity to your next project.',
        skills: ['Strategy', 'Operations', 'Consulting'],
        icon: Briefcase,
        background: 'bg-[#E5EBE9]',
        accent: 'text-[#254638]',
    },
];

// ============================================================
// REUSABLE SECTION LABEL
// ============================================================

function SectionLabel({ children, light = false }) {
    return (
        <div
            className={`
        inline-flex items-center gap-2.5
        text-[11px]
        uppercase tracking-[0.19em]
        font-semibold
        ${light
                    ? 'text-[#D6C39B]'
                    : 'text-[#80632F]'
                }
      `}
        >
            <span className="w-6 h-px bg-[#B49A67]" />
            {children}
        </div>
    );
}

// ============================================================
// REUSABLE FEATURE LIST
// ============================================================

function FeatureList({ items, light = false }) {
    return (
        <ul className="space-y-3">
            {items.map((item) => (
                <li
                    key={item}
                    className={`
            flex items-start gap-2.5
            text-sm leading-relaxed
            ${light
                            ? 'text-[#E7E9DF]'
                            : 'text-[#535A50]'
                        }
          `}
                >
                    <CheckCircle2
                        size={17}
                        strokeWidth={1.7}
                        className={`
              shrink-0 mt-0.5
              ${light
                                ? 'text-[#D6C39B]'
                                : 'text-[#64806B]'
                            }
            `}
                    />

                    <span>{item}</span>
                </li>
            ))}
        </ul>
    );
}

// ============================================================
// PRODUCT ILLUSTRATION — TALENT DISCOVERY
// Illustrative content only, not backend user records.
// ============================================================

function TalentIllustration() {
    const examples = [
        {
            initials: 'EN',
            title: 'Software engineering',
            subtitle: 'Development & architecture',
            color: 'bg-[#D7E2D4] text-[#254638]',
        },
        {
            initials: 'DS',
            title: 'Product design',
            subtitle: 'Research & user experience',
            color: 'bg-[#EADCC5] text-[#80632F]',
        },
        {
            initials: 'BS',
            title: 'Business consulting',
            subtitle: 'Strategy & operations',
            color: 'bg-[#DCE5E8] text-[#37525C]',
        },
    ];

    return (
        <div
            aria-label="Illustration of talent discovery"
            className="
        relative
        bg-[#E7E9DF]
        rounded-lg
        min-h-[260px]
        p-5 sm:p-7
        flex items-center justify-center
        overflow-hidden
      "
        >

            <div
                className="
          w-full
          max-w-[340px]
          bg-[#FAF9F5]
          rounded-lg
          border border-[#D3DBCF]
          shadow-[0_8px_24px_rgba(37,70,56,0.08)]
          motion-safe:group-hover:-translate-y-1
          transition-transform duration-500
        "
            >

                <div className="px-4 py-3 border-b border-[#DEDCD3]">

                    <div className="flex items-center justify-between gap-2">

                        <p className="text-xs font-semibold text-[#254638]">
                            Talent directory
                        </p>

                        <Users
                            size={15}
                            className="text-[#64806B]"
                        />

                    </div>

                    <p className="text-[10px] text-[#6B7166] mt-1">
                        Explore professional expertise
                    </p>

                </div>

                {examples.map((person) => (
                    <div
                        key={person.title}
                        className="
              flex items-center gap-3
              p-3.5
              border-b border-[#E7E5DE]
              last:border-b-0
            "
                    >

                        <div
                            className={`
                w-9 h-9 shrink-0
                rounded-full
                flex items-center justify-center
                text-[10px] font-semibold
                ${person.color}
              `}
                        >
                            {person.initials}
                        </div>

                        <div className="flex-1 min-w-0">

                            <p className="text-[11px] font-semibold text-[#292D27]">
                                {person.title}
                            </p>

                            <p className="text-[10px] text-[#6B7166] mt-0.5">
                                {person.subtitle}
                            </p>

                        </div>

                        <ChevronRight
                            size={14}
                            className="text-[#64806B] shrink-0"
                        />

                    </div>
                ))}

            </div>

        </div>
    );
}

// ============================================================
// PRODUCT ILLUSTRATION — CLIENT REPUTATION
// ============================================================

function ReputationIllustration() {
    return (
        <div
            aria-label="Illustration of client reputation lookup"
            className="
        bg-[#F1E9D8]
        rounded-lg
        min-h-[260px]
        p-5 sm:p-7
        flex items-center justify-center
        overflow-hidden
      "
        >

            <div
                className="
          w-full max-w-[340px]
          bg-[#FAF9F5]
          rounded-lg
          border border-[#E3D7BD]
          p-4
          shadow-[0_8px_24px_rgba(80,65,40,0.07)]
          motion-safe:group-hover:-translate-y-1
          transition-transform duration-500
        "
            >

                <div className="flex items-center gap-3">

                    <div
                        className="
              w-10 h-10
              rounded-md
              bg-[#E7E9DF]
              text-[#254638]
              flex items-center justify-center
            "
                    >
                        <Building2 size={20} />
                    </div>

                    <div>

                        <p className="text-xs font-semibold text-[#254638]">
                            Client reputation
                        </p>

                        <p className="text-[10px] text-[#6B7166]">
                            Professional history
                        </p>

                    </div>

                </div>

                <div
                    className="
            mt-4 p-3
            border border-[#DEDCD3]
            rounded-md bg-white
          "
                >

                    <p className="text-[10px] text-[#777C73]">
                        TrustMesh Code
                    </p>

                    <div className="flex items-center justify-between gap-2 mt-1">

                        <span className="font-mono text-sm font-semibold text-[#254638]">
                            TM-XXXXXXXX
                        </span>

                        <Fingerprint
                            size={21}
                            strokeWidth={1.4}
                            className="text-[#64806B]"
                        />

                    </div>

                </div>

                <div className="mt-3 space-y-2.5">

                    {[
                        'Contract history',
                        'Recorded payment performance',
                        'Dispute information',
                    ].map((metric) => (
                        <div
                            key={metric}
                            className="
                flex items-center gap-2
                text-[11px]
                text-[#535A50]
              "
                        >
                            <ShieldCheck
                                size={14}
                                className="text-[#64806B] shrink-0"
                            />

                            {metric}
                        </div>
                    ))}

                </div>

                <p className="mt-4 pt-3 border-t border-[#DEDCD3] text-[10px] text-[#777C73]">
                    Reputation lookup preview
                </p>

            </div>

        </div>
    );
}

// ============================================================
// PRODUCT ILLUSTRATION — MILESTONE MANAGEMENT
// ============================================================

function MilestoneIllustration() {
    const items = [
        {
            title: 'Project architecture',
            status: 'Approved',
            completed: true,
        },
        {
            title: 'Core development',
            status: 'Submitted',
            completed: false,
        },
        {
            title: 'Final delivery',
            status: 'Pending',
            completed: false,
        },
    ];

    return (
        <div
            aria-label="Example contract milestone workflow"
            className="
        bg-[#E1E8EB]
        rounded-lg
        min-h-[260px]
        p-5 sm:p-7
        flex items-center justify-center
        overflow-hidden
      "
        >

            <div
                className="
          w-full max-w-[340px]
          rounded-lg bg-[#FAF9F5]
          border border-[#D4DEE1]
          p-4
          shadow-[0_8px_24px_rgba(37,70,56,0.07)]
          motion-safe:group-hover:-translate-y-1
          transition-transform duration-500
        "
            >

                <div className="flex justify-between items-center gap-2">

                    <p className="text-xs font-semibold text-[#254638]">
                        Project milestones
                    </p>

                    <Calendar
                        size={16}
                        className="text-[#64806B]"
                    />

                </div>

                <div className="mt-4">

                    {items.map((item, index) => (
                        <div
                            key={item.title}
                            className="
                py-3
                flex items-center gap-2
                border-b border-[#E7E5DE]
              "
                        >

                            {item.completed ? (
                                <CheckCircle2
                                    size={17}
                                    className="text-[#64806B] shrink-0"
                                />
                            ) : (
                                <span
                                    className="
                    w-[17px] h-[17px]
                    shrink-0 rounded-full
                    border border-[#B49A67]
                    flex items-center justify-center
                    text-[8px] text-[#80632F]
                  "
                                >
                                    {index + 1}
                                </span>
                            )}

                            <span className="flex-1 text-[11px] text-[#292D27]">
                                {item.title}
                            </span>

                            <span
                                className={`
                  px-2 py-1
                  rounded
                  text-[9px] font-medium
                  ${item.completed
                                        ? 'bg-[#E7E9DF] text-[#254638]'
                                        : 'bg-[#F1E9D8] text-[#80632F]'
                                    }
                `}
                            >
                                {item.status}
                            </span>

                        </div>
                    ))}

                </div>

                <div className="mt-4 text-[10px] text-[#6B7166]">
                    Example milestone lifecycle
                </div>

            </div>

        </div>
    );
}

// ============================================================
// PRODUCT ILLUSTRATION — EVIDENCE VAULT
// ============================================================

function EvidenceIllustration() {
    return (
        <div
            aria-label="Illustration of the evidence vault"
            className="
        bg-[#EAE2D8]
        rounded-lg
        min-h-[260px]
        p-5 sm:p-7
        flex items-center justify-center
        overflow-hidden
      "
        >

            <div
                className="
          w-full max-w-[340px]
          bg-[#FAF9F5]
          rounded-lg
          border border-[#DDD5C9]
          p-4
          shadow-[0_8px_24px_rgba(45,40,33,0.07)]
          motion-safe:group-hover:-translate-y-1
          transition-transform duration-500
        "
            >

                <div className="flex items-center gap-2">

                    <ShieldCheck
                        size={17}
                        className="text-[#64806B]"
                    />

                    <p className="text-xs font-semibold text-[#254638]">
                        Evidence vault
                    </p>

                </div>

                <div className="mt-4 space-y-2.5">

                    {[
                        {
                            title: 'Project agreement',
                            type: 'AGREEMENT',
                        },
                        {
                            title: 'Work submission',
                            type: 'DELIVERABLE',
                        },
                        {
                            title: 'Payment receipt',
                            type: 'PAYMENT_PROOF',
                        },
                    ].map((file) => (
                        <div
                            key={file.type}
                            className="
                flex items-center gap-2.5
                bg-white
                border border-[#DEDCD3]
                rounded-md p-3
              "
                        >

                            <div className="p-2 bg-[#E7E9DF] rounded text-[#254638]">
                                <FileText size={15} />
                            </div>

                            <div className="flex-1 min-w-0">

                                <p className="text-[11px] font-medium text-[#292D27]">
                                    {file.title}
                                </p>

                                <p className="text-[9px] font-mono text-[#777C73] mt-1">
                                    {file.type}
                                </p>

                            </div>

                            <Layers
                                size={14}
                                className="text-[#64806B] shrink-0"
                            />

                        </div>
                    ))}

                </div>

                <p className="mt-4 text-[10px] text-[#777C73]">
                    Illustrative document categories
                </p>

            </div>

        </div>
    );
}

// ============================================================
// MAIN PUBLIC OVERVIEW PAGE
// ============================================================

export default function PublicOverviewPage() {

    const token = useAuthStore((state) => state.token);

    const role = useAuthStore((state) => state.role);

    const [mobileMenuOpen, setMobileMenuOpen] =
        React.useState(false);

    const [heroImageFailed, setHeroImageFailed] =
        React.useState(false);

    const pageRef = React.useRef(null);

    const isFreelancer =
        role === 'FREELANCER';

    // ==========================================================
    // AUTHENTICATION-AWARE ACTIONS
    // ==========================================================

    function getDestination(
        path,
        preferredRole = 'CLIENT'
    ) {

        if (!token) {
            return {

                to: '/auth',

                state: {
                    from: path,

                    mode:
                        preferredRole === 'FREELANCER'
                            ? 'REGISTER_FREELANCER'
                            : 'REGISTER_CLIENT',

                    role: preferredRole,
                },
            };
        }

        // Prevent client accounts from opening
        // freelancer-only client reputation lookup.

        if (
            path === '/explore' &&
            !isFreelancer
        ) {
            return {
                to: '/dashboard',
            };
        }

        return {
            to: path,
        };
    }

    function action(
        path,
        label,
        className = primaryButton,
        preferredRole = 'CLIENT',
        showArrow = true
    ) {

        const destination = getDestination(
            path,
            preferredRole
        );

        return (
            <Link
                {...destination}
                onClick={() => setMobileMenuOpen(false)}
                className={className}
            >

                {label}

                {showArrow && (
                    <ArrowRight
                        size={17}
                        strokeWidth={1.7}
                        className="
              shrink-0
              motion-safe:group-hover:translate-x-1
              transition-transform duration-200
            "
                    />
                )}

            </Link>
        );
    }

    // ==========================================================
    // SUBTLE SCROLL REVEAL ANIMATION
    // ==========================================================

    React.useEffect(() => {

        const page = pageRef.current;

        if (
            !page ||
            !('IntersectionObserver' in window) ||
            window.matchMedia(
                '(prefers-reduced-motion: reduce)'
            ).matches
        ) {
            return;
        }

        const elements = page.querySelectorAll(
            '[data-tm-reveal]'
        );

        const observer = new IntersectionObserver(
            (entries) => {

                entries.forEach((entry) => {

                    if (entry.isIntersecting) {

                        entry.target.classList.add(
                            'tm-revealed'
                        );

                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.08,
            }
        );

        elements.forEach((element) => {

            const rect =
                element.getBoundingClientRect();

            if (rect.top > window.innerHeight) {

                element.classList.add(
                    'tm-await-reveal'
                );
            }

            observer.observe(element);
        });

        return () => {

            observer.disconnect();

            elements.forEach((element) => {
                element.classList.remove(
                    'tm-await-reveal',
                    'tm-revealed'
                );
            });

        };
    }, []);

    // Close mobile navigation with Escape.

    React.useEffect(() => {

        if (!mobileMenuOpen) return;

        const handleKey = (event) => {
            if (event.key === 'Escape') {
                setMobileMenuOpen(false);
            }
        };

        document.addEventListener(
            'keydown',
            handleKey
        );

        return () => {

            document.removeEventListener(
                'keydown',
                handleKey
            );

        };

    }, [mobileMenuOpen]);

    // ==========================================================
    // FEATURE SECTION DATA
    // ==========================================================

    const features = [
        {
            title: 'Find the right people.',

            description:
                'Discover independent professionals whose skills and experience fit your next project.',

            points: [
                'Explore professional profiles',
                'Discover talent by relevant expertise',
                'Review recorded work history',
            ],

            icon: Users,

            illustration: TalentIllustration,

            path: '/talent',

            button: 'Browse freelancer profiles',

            preferredRole: 'CLIENT',
        },

        {
            title: 'Know who you work with.',

            description:
                'Review client reputation using their TM-Code before starting a collaboration.',

            points: [
                'Look up a client using their TM-Code',
                'Review historical payment performance',
                'Understand recorded dispute indicators',
            ],

            icon: ShieldCheck,

            illustration: ReputationIllustration,

            path: '/explore',

            button: 'Explore client reputation',

            preferredRole: 'FREELANCER',

            freelancerOnly: true,
        },

        {
            title: 'Give every project direction.',

            description:
                'Build clearly defined agreements and organise work into meaningful, manageable milestones.',

            points: [
                'Define scope and responsibilities',
                'Set milestones and delivery dates',
                'Track submissions and approvals',
            ],

            icon: Calendar,

            illustration: MilestoneIllustration,

            path: '/dashboard',

            button: 'Explore contract management',

            preferredRole: 'CLIENT',
        },

        {
            title: 'Let your work speak.',

            description:
                'Build professional credibility through recorded agreements, deliverables and payment evidence.',

            points: [
                'Store supporting project documents',
                'Review verifiable work submissions',
                'Maintain payment proof records',
            ],

            icon: Fingerprint,

            illustration: EvidenceIllustration,

            path: '/dashboard',

            button: 'Explore the evidence vault',

            preferredRole: 'FREELANCER',
        },
    ];

    return (

        <div
            ref={pageRef}
            className="
        min-h-screen
        bg-[#FAF9F5]
        text-[#292D27]
        selection:bg-[#D6C39B]
        selection:text-[#19382B]
      "
        >

            {/* ====================================================
          PAGE-SPECIFIC ANIMATIONS
      ===================================================== */}

            <style>{`

        @keyframes tmHeroEntrance {
          from {
            opacity: 0;
            transform: translateY(16px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes tmHeroImage {
          from {
            transform: scale(1.045);
          }

          to {
            transform: scale(1);
          }
        }

        @media (prefers-reduced-motion: no-preference) {

          .tm-hero-copy {
            animation:
              tmHeroEntrance 0.75s ease-out both;
          }

          .tm-hero-image {
            animation:
              tmHeroImage 1.6s ease-out both;
          }

          .tm-await-reveal {
            opacity: 0;
            transform: translateY(18px);
            transition:
              opacity 0.6s ease,
              transform 0.6s ease;
          }

          .tm-await-reveal.tm-revealed {
            opacity: 1;
            transform: translateY(0);
          }

        }

        @media (prefers-reduced-motion: reduce) {
          .tm-await-reveal {
            opacity: 1;
            transform: none;
          }
        }

      `}</style>

            {/* ====================================================
          01 — PUBLIC NAVIGATION
          Only shown for unauthenticated visitors.
          Existing authenticated Navbar stays unchanged.
      ===================================================== */}

            {!token && (

                <header
                    className="
            sticky top-0 z-40
            bg-[#FAF9F5]
            border-b border-[#DEDCD3]
          "
                >

                    {/* TOP BRAND MESSAGE */}

                    <div className="bg-[#19382B] text-[#E7E9DF]">

                        <div
                            className={`
                ${container}
                flex items-center justify-center
                gap-2 py-2.5
                text-[11px] sm:text-xs
                text-center
              `}
                        >

                            <span>
                                Professional relationships.
                                Real accountability.
                            </span>

                            <Link
                                to="/auth"
                                state={{
                                    mode: 'REGISTER_CLIENT',
                                    role: 'CLIENT',
                                    from: '/dashboard',
                                }}
                                className="
                  hidden sm:inline-flex
                  items-center gap-1
                  text-[#D6C39B]
                  underline underline-offset-4
                "
                            >
                                Discover TrustMesh
                                <ArrowUpRight size={12} />
                            </Link>

                        </div>

                    </div>

                    {/* MAIN NAVIGATION */}

                    <div
                        className={`
              ${container}
              min-h-[78px]
              flex items-center justify-between
              gap-5 py-4
            `}
                    >

                        {/* BRAND */}

                        <Link
                            to="/"
                            className="
                inline-flex items-center gap-2.5
                text-[#254638]
                shrink-0
              "
                        >

                            <div
                                className="
                  w-10 h-10
                  rounded-lg
                  bg-[#254638]
                  text-[#FAF9F5]
                  flex items-center justify-center
                "
                            >
                                <ShieldCheck
                                    size={24}
                                    strokeWidth={1.6}
                                />
                            </div>

                            <div>

                                <span className="block font-serif font-bold text-3xl tracking-tight leading-none">

                                    TrustMesh<span className="text-[#B49A67]">.</span>

                                </span>

                                <span className="hidden sm:block text-[9px] uppercase tracking-[0.15em] text-[#777C73] mt-1">
                                    Built around trust
                                </span>

                            </div>

                        </Link>

                        {/* DESKTOP NAVIGATION */}

                        <nav
                            aria-label="Public navigation"
                            className="
                hidden xl:flex
                items-center gap-7
                text-sm font-medium
                text-[#535A50]
              "
                        >

                            <a
                                href="#overview"
                                className="
                  py-2 border-b-2
                  border-[#B49A67]
                  text-[#254638]
                "
                            >
                                Overview
                            </a>

                            {action(
                                '/talent',
                                'Find talent',
                                'hover:text-[#254638] transition-colors',
                                'CLIENT',
                                false
                            )}

                            {action(
                                '/explore',
                                'For freelancers',
                                'hover:text-[#254638] transition-colors',
                                'FREELANCER',
                                false
                            )}

                            {action(
                                '/dashboard',
                                'Contracts & milestones',
                                'hover:text-[#254638] transition-colors',
                                'CLIENT',
                                false
                            )}

                            <a
                                href="#how-it-works"
                                className="hover:text-[#254638] transition-colors"
                            >
                                How it works
                            </a>

                        </nav>

                        {/* AUTHENTICATION ACTIONS */}

                        <div className="flex items-center gap-2 sm:gap-3">

                            <Link
                                to="/auth"
                                state={{
                                    mode: 'LOGIN',
                                }}
                                className={`
                  ${outlineButton}
                  hidden md:inline-flex
                `}
                            >
                                Sign in
                            </Link>

                            {action(
                                '/dashboard',
                                'Join TrustMesh',
                                `${primaryButton} hidden sm:inline-flex`,
                                'CLIENT',
                                false
                            )}

                            {/* MOBILE MENU */}

                            <button
                                type="button"
                                aria-label={
                                    mobileMenuOpen
                                        ? 'Close navigation'
                                        : 'Open navigation'
                                }
                                aria-expanded={mobileMenuOpen}
                                aria-controls="tm-mobile-navigation"
                                onClick={() =>
                                    setMobileMenuOpen(
                                        (previous) => !previous
                                    )
                                }
                                className="
                  xl:hidden
                  p-2 rounded-md
                  text-[#254638]
                  hover:bg-[#E7E9DF]
                  transition-colors
                "
                            >

                                {mobileMenuOpen
                                    ? <X size={24} />
                                    : <Menu size={24} />}

                            </button>

                        </div>

                    </div>

                    {/* MOBILE NAVIGATION PANEL */}

                    {mobileMenuOpen && (

                        <nav
                            id="tm-mobile-navigation"
                            aria-label="Mobile navigation"
                            className="
                xl:hidden
                border-t border-[#DEDCD3]
                bg-[#FAF9F5]
                px-5 sm:px-8 py-5
                max-h-[70vh] overflow-y-auto
              "
                        >

                            <div className="flex flex-col gap-1">

                                <a
                                    href="#overview"
                                    onClick={() =>
                                        setMobileMenuOpen(false)
                                    }
                                    className="py-3 border-b border-[#E7E5DE] text-sm"
                                >
                                    Overview
                                </a>

                                {[
                                    [
                                        '/talent',
                                        'Find talent',
                                        'CLIENT',
                                    ],
                                    [
                                        '/explore',
                                        'For freelancers',
                                        'FREELANCER',
                                    ],
                                    [
                                        '/dashboard',
                                        'Contracts & milestones',
                                        'CLIENT',
                                    ],
                                ].map(([path, label, preferredRole]) => (

                                    <React.Fragment key={label}>

                                        {action(
                                            path,
                                            label,
                                            'flex items-center justify-between py-3 text-sm border-b border-[#E7E5DE]',
                                            preferredRole
                                        )}

                                    </React.Fragment>

                                ))}

                                <a
                                    href="#how-it-works"
                                    onClick={() =>
                                        setMobileMenuOpen(false)
                                    }
                                    className="py-3 text-sm"
                                >
                                    How it works
                                </a>

                            </div>

                            <div className="grid grid-cols-2 gap-3 mt-5">

                                <Link
                                    to="/auth"
                                    state={{
                                        mode: 'LOGIN',
                                    }}
                                    onClick={() =>
                                        setMobileMenuOpen(false)
                                    }
                                    className={outlineButton}
                                >
                                    Sign in
                                </Link>

                                {action(
                                    '/dashboard',
                                    'Join TrustMesh',
                                    primaryButton,
                                    'CLIENT',
                                    false
                                )}

                            </div>

                        </nav>

                    )}

                </header>

            )}

            {/* ====================================================
          02 — FULL-WIDTH PHOTOGRAPHIC HERO
      ===================================================== */}

            <section
                id="overview"
                className="
          relative
          isolate overflow-hidden
          scroll-mt-32
          bg-[#254638]
          text-[#FAF9F5]
        "
            >

                {/* HERO BACKGROUND */}

                {!heroImageFailed && (

                    <img
                        src="/images/trustmesh-team.jpg"
                        alt="Independent professionals collaborating in a shared workspace"
                        fetchPriority="high"
                        onError={() =>
                            setHeroImageFailed(true)
                        }
                        className="
              absolute inset-0
              -z-20
              w-full h-full
              object-cover object-center
              tm-hero-image
            "
                    />

                )}

                {/* STATIC OVERLAY FOR TEXT CONTRAST */}

                <div
                    aria-hidden="true"
                    className="
            absolute inset-0
            -z-10
            bg-[#192C23]/75
          "
                />

                <div
                    className={`
            ${container}
            relative
            flex flex-col
            justify-center
            min-h-[620px]
            lg:min-h-[720px]
            py-20 sm:py-24
          `}
                >

                    <div className="relative max-w-4xl tm-hero-copy">

                        <SectionLabel light>

                            A better way to work together

                        </SectionLabel>

                        {/* MAIN HERO HEADING */}

                        <h1
                            className="
                mt-6
                font-serif font-normal
                text-[46px]
                sm:text-[64px]
                lg:text-[82px]
                xl:text-[92px]
                leading-[1.04]
                tracking-[-0.045em]
                text-[#FAF9F5]
                max-w-4xl
              "
                        >

                            Good work begins

                            <span
                                className="
                  block
                  italic
                  text-[#D6C39B]
                "
                            >

                                with good people.

                            </span>

                        </h1>

                        <p
                            className="
                mt-7
                max-w-[640px]
                text-base sm:text-lg
                font-normal
                leading-relaxed
                text-[#E7E9DF]
              "
                        >

                            Find independent professionals, agree on
                            milestones and build a working relationship
                            grounded in real results.

                        </p>

                        <div className="flex flex-wrap items-center gap-4 mt-9">

                            {action(
                                '/talent',
                                'Explore talent',
                                `${goldButton} min-w-[190px]`
                            )}

                            {(!token || isFreelancer) &&

                                action(
                                    '/explore',
                                    'For freelancers',
                                    `
                    group
                    inline-flex items-center gap-3
                    border border-[#FAF9F5]/60
                    text-[#FAF9F5]
                    px-6 py-3.5
                    rounded-md
                    font-medium text-sm
                    hover:bg-white/10
                    transition-colors
                  `,
                                    'FREELANCER'
                                )

                            }

                            {token &&

                                action(
                                    '/dashboard',
                                    'My workspace',
                                    `
                    group
                    inline-flex items-center gap-3
                    border border-[#FAF9F5]/60
                    px-6 py-3.5 rounded-md
                    text-[#FAF9F5] text-sm
                    hover:bg-white/10
                    transition-colors
                  `
                                )

                            }

                        </div>

                        <div className="mt-12 flex flex-wrap gap-x-6 gap-y-3 text-xs text-[#E7E9DF]">

                            {[
                                'Clear agreements',
                                'Evidence of work',
                                'Professional reputation',
                            ].map((item) => (

                                <span
                                    key={item}
                                    className="inline-flex items-center gap-2"
                                >

                                    <Check
                                        size={15}
                                        className="text-[#D6C39B]"
                                    />

                                    {item}

                                </span>

                            ))}

                        </div>

                    </div>

                    {/* EDITORIAL PHOTO CAPTION */}

                    <div
                        className="
              hidden lg:block
              absolute bottom-10 right-16
              border-l border-[#B49A67]
              pl-5
              text-right
            "
                    >

                        <p className="font-serif text-xl">
                            Built for people.
                        </p>

                        <p className="text-xs text-[#D6C39B] mt-1">
                            Defined by their work.
                        </p>

                    </div>

                </div>

            </section>

            {/* ====================================================
          03 — BRAND PRINCIPLES
      ===================================================== */}

            <section
                className="
          bg-[#E7E9DF]
          border-b border-[#D6DED1]
        "
            >

                <div
                    className={`
            ${container}
            grid md:grid-cols-3
            divide-y md:divide-y-0
            md:divide-x
            divide-[#CED8C9]
          `}
                >

                    {[
                        {
                            icon: Handshake,
                            title: 'Mutual accountability',
                            description:
                                'Clear responsibilities for both sides.',
                        },
                        {
                            icon: FileText,
                            title: 'Work with clarity',
                            description:
                                'Agreements, evidence and defined milestones.',
                        },
                        {
                            icon: ShieldCheck,
                            title: 'Informed decisions',
                            description:
                                'Professional history, not empty promises.',
                        },
                    ].map((principle) => {

                        const Icon = principle.icon;

                        return (

                            <article
                                key={principle.title}
                                className="
                  flex items-start gap-4
                  py-6 md:py-8
                  md:px-6
                "
                            >

                                <Icon
                                    size={27}
                                    strokeWidth={1.5}
                                    className="text-[#254638] shrink-0"
                                />

                                <div>

                                    <h2 className="font-semibold text-sm text-[#254638]">

                                        {principle.title}

                                    </h2>

                                    <p className="mt-1.5 text-xs leading-relaxed text-[#535A50]">

                                        {principle.description}

                                    </p>

                                </div>

                            </article>

                        );
                    })}

                </div>

            </section>

            {/* ====================================================
          04 — MAIN PRODUCT FEATURE PRESENTATION
      ===================================================== */}

            <section
                id="features"
                className={`${container} py-16 sm:py-24`}
            >

                <div data-tm-reveal className="max-w-3xl">

                    <SectionLabel>
                        Your professional workspace
                    </SectionLabel>

                    <h2
                        className="
              mt-5
              font-serif
              text-4xl sm:text-5xl
              lg:text-[58px]
              leading-[1.1]
              tracking-tight
              text-[#254638]
            "
                    >

                        Everything you need to
                        collaborate better.

                    </h2>

                    <p
                        className="
              mt-5
              max-w-2xl
              text-base leading-relaxed
              text-[#535A50]
            "
                    >

                        From finding the right professional to completing
                        your final milestone, TrustMesh brings structure
                        and accountability to remote collaboration.

                    </p>

                </div>

                {/* FEATURE CARDS */}

                <div className="grid lg:grid-cols-2 gap-5 lg:gap-6 mt-12">

                    {features.map((feature) => {

                        const Icon = feature.icon;

                        const Illustration =
                            feature.illustration;

                        const restricted =
                            token &&
                            feature.freelancerOnly &&
                            !isFreelancer;

                        return (

                            <article
                                key={feature.title}
                                data-tm-reveal
                                className="
                  group
                  flex flex-col
                  p-5 sm:p-8
                  bg-white
                  border border-[#DEDCD3]
                  rounded-xl
                  hover:border-[#A5B2A1]
                  transition-colors duration-300
                "
                            >

                                <div
                                    className="
                    grid
                    md:grid-cols-[1.05fr_1fr]
                    lg:grid-cols-1
                    xl:grid-cols-[1.05fr_1fr]
                    gap-6
                    flex-1
                  "
                                >

                                    {/* FEATURE INFORMATION */}

                                    <div className="min-w-0">

                                        <Icon
                                            size={27}
                                            strokeWidth={1.5}
                                            className="text-[#64806B]"
                                        />

                                        <h3
                                            className="
                        mt-4
                        font-serif
                        text-[28px] sm:text-[32px]
                        tracking-tight
                        leading-tight
                        text-[#254638]
                      "
                                        >

                                            {feature.title}

                                        </h3>

                                        <p
                                            className="
                        mt-4
                        text-sm
                        leading-relaxed
                        text-[#535A50]
                      "
                                        >

                                            {feature.description}

                                        </p>

                                        <div className="mt-6">

                                            <FeatureList
                                                items={feature.points}
                                            />

                                        </div>

                                    </div>

                                    {/* ORIGINAL PRODUCT ILLUSTRATION */}

                                    <Illustration />

                                </div>

                                {/* FEATURE ACTION */}

                                <div
                                    className="
                    mt-7
                    pt-5
                    border-t border-[#E7E5DE]
                  "
                                >

                                    {restricted ? (

                                        <p className="text-xs text-[#6B7166]">

                                            Client lookup is available
                                            to freelancer accounts only.

                                        </p>

                                    ) : (

                                        <Link

                                            {...getDestination(
                                                feature.path,
                                                feature.preferredRole
                                            )}

                                            className={textButton}
                                        >

                                            <span>
                                                {feature.button}
                                            </span>

                                            <span
                                                className="
                          w-8 h-8 shrink-0
                          rounded-full
                          bg-[#E7E9DF]
                          text-[#254638]
                          flex items-center justify-center
                          group-hover:bg-[#254638]
                          group-hover:text-white
                          transition-colors
                        "
                                            >
                                                <ArrowRight size={16} />
                                            </span>

                                        </Link>

                                    )}

                                </div>

                            </article>

                        );
                    })}

                </div>

            </section>

            {/* ====================================================
          05 — TALENT CATEGORIES
      ===================================================== */}

            <section
                id="talent"
                className="
          bg-white
          border-y border-[#DEDCD3]
          scroll-mt-32
        "
            >

                <div
                    className={`
            ${container}
            py-16 sm:py-24
          `}
                >

                    <div
                        data-tm-reveal
                        className="
              flex flex-col lg:flex-row
              lg:items-end
              justify-between gap-5
            "
                    >

                        <div className="max-w-3xl">

                            <SectionLabel>
                                Talent discovery
                            </SectionLabel>

                            <h2
                                className="
                  mt-5 font-serif
                  text-4xl sm:text-5xl
                  tracking-tight
                  text-[#254638]
                  leading-[1.12]
                "
                            >

                                Meet the people
                                behind the work.

                            </h2>

                            <p
                                className="
                  mt-4
                  text-base leading-relaxed
                  max-w-xl
                  text-[#535A50]
                "
                            >

                                Find expertise that fits your project.
                                Explore skills, professional profiles
                                and recorded work history.

                            </p>

                        </div>

                        <div>

                            {action(
                                '/talent',
                                'Browse freelancer profiles'
                            )}

                        </div>

                    </div>

                    <div className="grid md:grid-cols-3 gap-5 mt-10">

                        {categories.map((category) => {

                            const Icon = category.icon;

                            return (

                                <Link

                                    key={category.title}

                                    {...getDestination(
                                        '/talent',
                                        'CLIENT'
                                    )}

                                    className="
                    group
                    block overflow-hidden
                    border border-[#DEDCD3]
                    rounded-lg bg-[#FAF9F5]
                    hover:border-[#94A697]
                    transition-colors
                  "

                                    data-tm-reveal
                                >

                                    {/* CATEGORY VISUAL */}

                                    <div
                                        className={`
                      relative
                      aspect-[16/9]
                      flex items-center
                      justify-center
                      overflow-hidden
                      ${category.background}
                    `}
                                    >

                                        <span
                                            className={`
                        absolute top-5 left-5
                        text-xs font-mono
                        ${category.accent}
                      `}
                                        >

                                            / {category.number}

                                        </span>

                                        <div
                                            className={`
                        w-24 h-24
                        flex items-center justify-center
                        border border-current
                        rounded-full
                        opacity-80
                        motion-safe:group-hover:scale-105
                        transition-transform duration-500
                        ${category.accent}
                      `}
                                        >

                                            <Icon
                                                size={45}
                                                strokeWidth={1.2}
                                            />

                                        </div>

                                    </div>

                                    {/* CATEGORY DESCRIPTION */}

                                    <div className="p-6">

                                        <div className="flex justify-between items-center gap-3">

                                            <h3 className="font-serif text-3xl text-[#254638]">

                                                {category.title}

                                            </h3>

                                            <ArrowUpRight
                                                size={20}
                                                strokeWidth={1.5}
                                                className="
                          text-[#64806B]
                          motion-safe:group-hover:translate-x-0.5
                          motion-safe:group-hover:-translate-y-0.5
                          transition-transform
                        "
                                            />

                                        </div>

                                        <p className="mt-2 text-sm text-[#535A50]">

                                            {category.description}

                                        </p>

                                        <div className="mt-5 flex flex-wrap gap-1.5">

                                            {category.skills.map((skill) => (

                                                <span
                                                    key={skill}
                                                    className="
                            text-[10px]
                            px-2.5 py-1
                            border border-[#DEDCD3]
                            rounded
                            text-[#535A50]
                          "
                                                >

                                                    {skill}

                                                </span>

                                            ))}

                                        </div>

                                    </div>

                                </Link>

                            );
                        })}

                    </div>

                </div>

            </section>

            {/* ====================================================
          06 — FREELANCER REPUTATION SECTION
      ===================================================== */}

            <section
                id="freelancers"
                className="
          bg-[#E7E9DF]
          border-b border-[#D4DED0]
          scroll-mt-32
        "
            >

                <div
                    className={`
            ${container}
            grid lg:grid-cols-[1.2fr_0.8fr]
            items-center
            gap-10 lg:gap-20
            py-16 sm:py-24
          `}
                >

                    {/* LEFT CONTENT */}

                    <div data-tm-reveal>

                        <SectionLabel>
                            Built for independent professionals
                        </SectionLabel>

                        <h2
                            className="
                mt-5
                font-serif
                text-4xl sm:text-5xl
                lg:text-[60px]
                leading-[1.1]
                tracking-tight
                text-[#254638]
              "
                        >

                            Looking for a client?

                            <span className="block italic font-normal">

                                Know more before
                                you commit.

                            </span>

                        </h2>

                        <p
                            className="
                mt-6
                max-w-xl
                text-base
                leading-relaxed
                text-[#535A50]
              "
                        >

                            Review client reputation using their TM-Code
                            before starting a collaboration. Make decisions
                            using recorded project and payment information.

                        </p>

                        <div className="mt-7 grid sm:grid-cols-2 gap-3">

                            <FeatureList
                                items={[
                                    'Client TM-Code lookup',
                                    'Recorded payment history',
                                ]}
                            />

                            <FeatureList
                                items={[
                                    'Contract reputation',
                                    'Dispute indicators',
                                ]}
                            />

                        </div>

                        <div className="mt-9">

                            {(!token || isFreelancer) ? (

                                action(
                                    '/explore',
                                    'Explore client reputation',
                                    primaryButton,
                                    'FREELANCER'
                                )

                            ) : (

                                <p
                                    className="
                    inline-flex items-center gap-2
                    text-sm font-medium
                    text-[#254638]
                  "
                                >

                                    <ShieldCheck size={17} />

                                    Client lookup is available
                                    to freelancer accounts only.

                                </p>

                            )}

                            <p className="text-xs text-[#6B7166] mt-3">

                                Available to signed-in freelancers.

                            </p>

                        </div>

                    </div>

                    {/* RIGHT PRODUCT CARD */}

                    <div
                        data-tm-reveal
                        className="
              bg-[#FAF9F5]
              border border-[#D1DCCE]
              rounded-lg
              p-6 sm:p-8
              shadow-[0_9px_30px_rgba(37,70,56,0.06)]
            "
                    >

                        <div className="flex justify-between items-start gap-3">

                            <div
                                className="
                  w-12 h-12
                  rounded-lg bg-[#254638]
                  text-[#FAF9F5]
                  flex items-center justify-center
                "
                            >

                                <Fingerprint
                                    size={25}
                                    strokeWidth={1.5}
                                />

                            </div>

                            <span
                                className="
                  text-[10px] uppercase
                  tracking-[0.12em]
                  text-[#80632F]
                  border border-[#E5D7BA]
                  bg-[#F1E9D8]
                  px-2.5 py-1 rounded
                "
                            >

                                Freelancer access

                            </span>

                        </div>

                        <h3 className="mt-6 font-serif text-3xl text-[#254638]">

                            Reputation lookup

                        </h3>

                        <p className="mt-3 text-sm leading-relaxed text-[#535A50]">

                            A client's unique TrustMesh Code gives
                            freelancers access to their available
                            reputation records.

                        </p>

                        {/* NON-INTERACTIVE PRODUCT PREVIEW */}

                        <div
                            className="
                mt-6
                p-4
                bg-white
                border border-[#DEDCD3]
                rounded-md
              "
                        >

                            <p className="text-[11px] text-[#6B7166]">
                                Client TM-Code
                            </p>

                            <span
                                className="
                  block
                  mt-1.5
                  text-lg font-mono
                  tracking-wider
                  text-[#254638]
                "
                            >

                                TM-XXXXXXXX

                            </span>

                        </div>

                        <div className="mt-5">

                            <FeatureList
                                items={[
                                    'Review available reputation metrics',
                                    'Inspect recorded collaboration history',
                                    'Make your own informed decision',
                                ]}
                            />

                        </div>

                        {(!token || isFreelancer) && (

                            <div className="mt-7">

                                {action(
                                    '/explore',
                                    token
                                        ? 'Open client lookup'
                                        : 'Create a freelancer account',
                                    `${primaryButton} w-full`,
                                    'FREELANCER'
                                )}

                            </div>

                        )}

                        <p
                            className="
                text-[11px]
                leading-relaxed
                text-[#777C73]
                border-t border-[#DEDCD3]
                mt-6 pt-4
              "
                        >

                            Reputation information supports professional
                            decisions. It does not guarantee future
                            performance or payment.

                        </p>

                    </div>

                </div>

            </section>

            {/* ====================================================
          07 — HOW TRUSTMESH WORKS
      ===================================================== */}

            <section
                id="how-it-works"
                className={`
          ${container}
          py-16 sm:py-24
          scroll-mt-32
        `}
            >

                <div
                    data-tm-reveal
                    className="max-w-3xl mx-auto text-center"
                >

                    <SectionLabel>
                        From agreement to delivery
                    </SectionLabel>

                    <h2
                        className="
              mt-5
              font-serif
              text-4xl sm:text-5xl
              lg:text-[58px]
              tracking-tight
              leading-[1.1]
              text-[#254638]
            "
                    >

                        A clearer way
                        to collaborate.

                    </h2>

                    <p
                        className="
              mt-5
              text-base leading-relaxed
              text-[#535A50]
            "
                    >

                        Give every working relationship a defined
                        foundation, meaningful progress and a
                        record of its results.

                    </p>

                </div>

                <div className="grid md:grid-cols-3 gap-8 mt-14">

                    {steps.map((step) => {

                        const Icon = step.icon;

                        return (

                            <article
                                key={step.number}
                                data-tm-reveal
                                className="
                  relative
                  pt-6
                  border-t border-[#B49A67]
                "
                            >

                                <div className="flex justify-between items-center gap-4">

                                    <span className="font-serif text-4xl text-[#B49A67]">

                                        {step.number}

                                    </span>

                                    <div
                                        className="
                      w-12 h-12
                      rounded-md
                      bg-[#E7E9DF]
                      text-[#254638]
                      flex items-center justify-center
                    "
                                    >
                                        <Icon
                                            size={24}
                                            strokeWidth={1.5}
                                        />
                                    </div>

                                </div>

                                <h3 className="mt-6 font-serif text-[28px] text-[#254638]">

                                    {step.title}

                                </h3>

                                <p className="mt-3 text-sm leading-relaxed text-[#535A50]">

                                    {step.description}

                                </p>

                            </article>

                        );
                    })}

                </div>

                <div className="mt-12 flex justify-center">

                    {action(
                        '/dashboard',
                        token
                            ? 'Open my workspace'
                            : 'Start your first collaboration',
                        primaryButton,
                        isFreelancer
                            ? 'FREELANCER'
                            : 'CLIENT'
                    )}

                </div>

            </section>

            {/* ====================================================
          08 — CLIENT & FREELANCER REGISTRATION OPTIONS
      ===================================================== */}

            <section className="bg-white border-y border-[#DEDCD3]">

                <div className={`${container} py-16 sm:py-20`}>

                    <div data-tm-reveal>

                        <SectionLabel>
                            Your work. Your way.
                        </SectionLabel>

                        <h2
                            className="
                font-serif
                text-4xl sm:text-5xl
                text-[#254638]
                tracking-tight
                mt-5
              "
                        >

                            Where does your
                            next project begin?

                        </h2>

                    </div>

                    <div className="grid md:grid-cols-2 gap-5 mt-10">

                        {/* CLIENT ENTRY */}

                        <article
                            data-tm-reveal
                            className="
                bg-[#FAF9F5]
                border border-[#DEDCD3]
                rounded-lg p-7 sm:p-9
                flex flex-col
              "
                        >

                            <Building2
                                size={29}
                                strokeWidth={1.5}
                                className="text-[#64806B]"
                            />

                            <p className="mt-6 text-[11px] uppercase tracking-[0.14em] text-[#80632F] font-medium">

                                For clients

                            </p>

                            <h3 className="mt-3 font-serif text-4xl text-[#254638]">

                                Find someone
                                worth working with.

                            </h3>

                            <p className="mt-4 mb-6 text-sm leading-relaxed text-[#535A50]">

                                Discover relevant expertise, propose
                                project requirements and manage
                                milestone-based collaboration.

                            </p>

                            <FeatureList
                                items={[
                                    'Discover freelance talent',
                                    'Propose contracts and milestones',
                                    'Review submitted deliverables',
                                    'Maintain payment records',
                                ]}
                            />

                            <div className="mt-auto pt-8">

                                {action(
                                    '/talent',
                                    token
                                        ? 'Discover talent'
                                        : 'Join as a client',
                                    primaryButton,
                                    'CLIENT'
                                )}

                            </div>

                        </article>

                        {/* FREELANCER ENTRY */}

                        <article
                            data-tm-reveal
                            className="
                bg-[#E7E9DF]
                border border-[#D1DCCE]
                rounded-lg
                p-7 sm:p-9
                flex flex-col
              "
                        >

                            <Briefcase
                                size={29}
                                strokeWidth={1.5}
                                className="text-[#254638]"
                            />

                            <p className="mt-6 text-[11px] uppercase tracking-[0.14em] text-[#80632F] font-medium">

                                For freelancers

                            </p>

                            <h3 className="mt-3 font-serif text-4xl text-[#254638]">

                                Make your
                                good work count.

                            </h3>

                            <p className="mt-4 mb-6 text-sm leading-relaxed text-[#535A50]">

                                Build your professional presence,
                                understand client reputation and
                                document the work you deliver.

                            </p>

                            <FeatureList
                                items={[
                                    'Create your professional profile',
                                    'Review client reputation',
                                    'Initiate contracts with milestones',
                                    'Submit work and payment evidence',
                                ]}
                            />

                            <div className="mt-auto pt-8">

                                {(!token || isFreelancer) ? (

                                    action(
                                        '/dashboard',
                                        token
                                            ? 'Open freelancer workspace'
                                            : 'Join as a freelancer',
                                        primaryButton,
                                        'FREELANCER'
                                    )

                                ) : (

                                    <p className="text-xs text-[#535A50]">

                                        You are currently signed in
                                        with a client account.

                                    </p>

                                )}

                            </div>

                        </article>

                    </div>

                </div>

            </section>

            {/* ====================================================
          09 — FULL-WIDTH REGISTRATION CTA
      ===================================================== */}

            <section
                className="
          relative
          overflow-hidden
          bg-[#19382B]
          text-[#FAF9F5]
        "
            >

                {/* SUBTLE DECORATIVE BRAND ELEMENTS */}

                <div
                    aria-hidden="true"
                    className="
            absolute
            w-[440px] h-[440px]
            rounded-full
            border border-[#B49A67]/15
            -left-48 -top-52
            pointer-events-none
          "
                />

                <div
                    aria-hidden="true"
                    className="
            absolute
            w-[500px] h-[500px]
            rounded-full
            border border-[#B49A67]/15
            -right-48 -bottom-64
            pointer-events-none
          "
                />

                <div
                    className={`
            ${container}
            relative
            py-20 sm:py-28
            text-center
          `}
                >

                    <div data-tm-reveal>

                        <SectionLabel light>

                            A stronger professional foundation

                        </SectionLabel>

                        <h2
                            className="
                mt-6
                max-w-4xl mx-auto
                font-serif
                text-4xl sm:text-5xl
                lg:text-[66px]
                leading-[1.12]
                tracking-tight
              "
                        >

                            Great collaborations deserve

                            <span className="block italic text-[#D6C39B]">

                                a stronger foundation.

                            </span>

                        </h2>

                        <p
                            className="
                mt-6
                max-w-xl mx-auto
                text-base leading-relaxed
                text-[#D7E2D4]
              "
                        >

                            Whether you're building a business or
                            growing your independent career, start
                            your next professional relationship
                            with TrustMesh.

                        </p>

                        <div className="mt-9 flex flex-wrap justify-center items-center gap-4">

                            {action(
                                '/dashboard',
                                token
                                    ? 'My workspace'
                                    : 'Join TrustMesh',
                                `${goldButton} min-w-[210px]`,
                                isFreelancer
                                    ? 'FREELANCER'
                                    : 'CLIENT'
                            )}

                            {!token && (

                                <Link
                                    to="/auth"
                                    state={{
                                        mode: 'LOGIN',
                                    }}
                                    className="
                    inline-flex items-center gap-2
                    text-sm
                    text-[#FAF9F5]
                    border-b border-[#B49A67]
                    py-1.5
                    hover:text-[#D6C39B]
                    transition-colors
                  "
                                >

                                    Already have an account?

                                    <ArrowUpRight size={14} />

                                </Link>

                            )}

                        </div>

                    </div>

                </div>

            </section>

            {/* ====================================================
          10 — PROFESSIONAL PRODUCT INFORMATION
      ===================================================== */}

            <section className="bg-[#FAF9F5]">

                <div
                    className={`
            ${container}
            py-8
          `}
                >

                    <p className="text-xs font-semibold text-[#535A50]">

                        About TrustMesh records

                    </p>

                    <ul
                        className="
              mt-3
              space-y-1.5
              text-[11px]
              leading-relaxed
              text-[#6B7166]
            "
                    >

                        <li>

                            1. Full freelancer profiles and workspace
                            functionality require an authenticated account.

                        </li>

                        <li>

                            2. Client reputation lookup is restricted
                            to authenticated freelancer accounts.

                        </li>

                        <li>

                            3. Reputation information depends on recorded
                            collaboration history and available backend data.

                        </li>

                        <li>

                            4. Product illustrations on this public page
                            are explanatory examples, not live user records.

                        </li>

                    </ul>

                </div>

            </section>

            {/* ====================================================
          11 — PROFESSIONAL FOOTER
      ===================================================== */}

            <footer
                className="
          bg-[#E7E9DF]
          border-t border-[#D2DBCD]
        "
            >

                <div
                    className={`
            ${container}
            py-12 sm:py-16
          `}
                >

                    <div className="grid sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr] gap-10">

                        {/* BRAND INFORMATION */}

                        <div>

                            <Link
                                to="/"
                                className="inline-flex items-center gap-2.5 text-[#254638]"
                            >

                                <div
                                    className="
                    w-10 h-10
                    flex items-center justify-center
                    rounded-lg
                    bg-[#254638]
                    text-white
                  "
                                >
                                    <ShieldCheck
                                        size={23}
                                        strokeWidth={1.5}
                                    />
                                </div>

                                <span className="font-serif font-bold text-3xl tracking-tight">

                                    TrustMesh<span className="text-[#B49A67]">.</span>

                                </span>

                            </Link>

                            <p
                                className="
                  mt-5
                  max-w-[270px]
                  text-sm
                  leading-relaxed
                  text-[#535A50]
                "
                            >

                                Professional relationships.
                                Real accountability.
                                A clearer way to work together.

                            </p>

                        </div>

                        {/* CLIENT LINKS */}

                        <div>

                            <h3 className="text-sm font-semibold text-[#254638]">

                                For clients

                            </h3>

                            <div className="flex flex-col items-start gap-3 mt-5">

                                {[
                                    ['/talent', 'Discover talent'],
                                    ['/talent', 'Freelancer profiles'],
                                    ['/dashboard', 'Contract management'],
                                ].map(([path, label]) => (

                                    <React.Fragment key={label}>

                                        {action(
                                            path,
                                            label,
                                            'text-xs text-[#535A50] hover:text-[#254638] hover:underline underline-offset-4',
                                            'CLIENT',
                                            false
                                        )}

                                    </React.Fragment>

                                ))}

                            </div>

                        </div>

                        {/* FREELANCER LINKS */}

                        <div>

                            <h3 className="text-sm font-semibold text-[#254638]">

                                For freelancers

                            </h3>

                            <div className="flex flex-col items-start gap-3 mt-5">

                                {(!token || isFreelancer) &&

                                    action(
                                        '/explore',
                                        'Client reputation',
                                        'text-xs text-[#535A50] hover:text-[#254638] hover:underline underline-offset-4',
                                        'FREELANCER',
                                        false
                                    )

                                }

                                {action(
                                    '/dashboard',
                                    'Milestones',
                                    'text-xs text-[#535A50] hover:text-[#254638] hover:underline underline-offset-4',
                                    'FREELANCER',
                                    false
                                )}

                                {action(
                                    '/dashboard',
                                    'Evidence vault',
                                    'text-xs text-[#535A50] hover:text-[#254638] hover:underline underline-offset-4',
                                    'FREELANCER',
                                    false
                                )}

                            </div>

                        </div>

                        {/* PLATFORM LINKS */}

                        <div>

                            <h3 className="text-sm font-semibold text-[#254638]">

                                Platform

                            </h3>

                            <div className="flex flex-col items-start gap-3 mt-5">

                                <a
                                    href="#overview"
                                    className="
                    text-xs text-[#535A50]
                    hover:underline underline-offset-4
                  "
                                >

                                    Overview

                                </a>

                                <a
                                    href="#how-it-works"
                                    className="
                    text-xs text-[#535A50]
                    hover:underline underline-offset-4
                  "
                                >

                                    How it works

                                </a>

                                {token ? (

                                    <Link
                                        to="/dashboard"
                                        className="text-xs text-[#535A50] hover:underline"
                                    >

                                        My workspace

                                    </Link>

                                ) : (

                                    <>

                                        <Link
                                            to="/auth"
                                            state={{
                                                mode: 'LOGIN',
                                            }}
                                            className="text-xs text-[#535A50] hover:underline"
                                        >

                                            Sign in

                                        </Link>

                                        {action(
                                            '/dashboard',
                                            'Join the community',
                                            'text-xs font-semibold text-[#254638] hover:underline',
                                            'CLIENT',
                                            false
                                        )}

                                    </>

                                )}

                            </div>

                        </div>

                    </div>

                    {/* FOOTER BOTTOM BAR */}

                    <div
                        className="
              mt-10 pt-6
              border-t border-[#CBD5C7]
              flex flex-wrap
              justify-between items-center
              gap-4
            "
                    >

                        <p className="text-xs text-[#6B7166]">

                            © {new Date().getFullYear()} TrustMesh.
                            All rights reserved.

                        </p>

                        <p className="inline-flex items-center gap-2 text-xs text-[#535A50]">

                            <span className="w-1.5 h-1.5 rounded-full bg-[#64806B]" />

                            Built on clarity, trust and accountability.

                        </p>

                    </div>

                </div>

            </footer>

        </div>
    );
}
