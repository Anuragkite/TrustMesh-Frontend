import React, { useEffect } from 'react';

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from 'react-router-dom';

import { Toaster } from 'react-hot-toast';
import { useAuthStore } from './store/useAuthStore';

import Navbar from './components/common/Navbar';
import FreelancerRoute from './components/auth/FreelancerRoute';

import AuthPage from './pages/AuthPage';
import PublicOverviewPage from './pages/PublicOverviewPage';
import { Link } from 'react-router-dom';
import DashboardPage from './pages/DashboardPage';
import ContractDetailPage from './pages/ContractDetailPage';
import ExploreLookupPage from './pages/ExploreLookupPage';
import TalentHubPage from './pages/TalentHubPage';
import FreelancerProfilePage from './pages/FreelancerProfilePage';
import MyProfilePage from './pages/MyProfilePage';

// ============================================================
// TRUSTMESH — GEN Z PROFESSIONAL DESIGN SYSTEM
// Trust · Transparency · Mutual Respect
// ============================================================

const theme = {

  // Brand Identity
  primary: '#254638',
  primaryHover: '#19382B',
  primarySoft: '#E8EEE7',

  secondary: '#0F766E',
  secondaryHover: '#115E59',
  secondarySoft: '#E8F3EF',

  accent: '#B49A67',
  accentSoft: '#F3EDE1',

  // Natural and Editorial Surfaces
  background: '#FAF9F5',
  white: '#FFFFFF',
  surface: '#F5F5F1',
  surfaceHover: '#EDF1EF',
  surfaceElevated: '#FFFFFF',

  // Typography
  textPrimary: '#292D27',
  textSecondary: '#64748B',
  textMuted: '#85908D',

  // Borders
  border: '#E5E7E3',
  borderStrong: '#CBD5D1',

  // Semantic Colours
  success: '#0F766E',
  successSoft: '#E8F5EF',

  info: '#3563A0',
  infoSoft: '#EDF3FA',

  warning: '#A16207',
  warningSoft: '#FFF6E5',

  danger: '#B4534B',
  dangerSoft: '#FDF0ED',

  // Typography System
  fontFamily:
    'Inter, Manrope, system-ui, -apple-system, BlinkMacSystemFont, sans-serif',

  headingFont:
    'Manrope, Inter, system-ui, sans-serif',

  // Border Radius
  radiusSm: '6px',
  radiusMd: '10px',
  radiusLg: '14px',
  radiusXl: '20px',

  // Shadows
  shadowSm: '0 2px 8px rgba(37, 70, 56, 0.04)',
  shadowMd: '0 6px 20px rgba(37, 70, 56, 0.07)',
  shadowLg: '0 12px 40px rgba(37, 70, 56, 0.09)',
};

// ============================================================
// GLOBAL ANIMATIONS AND INTERACTION SYSTEM
// ============================================================

const globalStyles = `

  /* Typography rendering */

  .tm-app {
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;

    font-optical-sizing: auto;
    text-rendering: optimizeLegibility;
  }

  /* Premium text selection */

  .tm-app ::selection {
    background: #DCEBE2;
    color: #254638;
  }

  /* Professional page entrance */

  @keyframes tmPageEntrance {
    from {
      opacity: 0;
      transform: translateY(7px);
    }

    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .tm-page-transition {
    animation:
      tmPageEntrance 380ms
      cubic-bezier(0.22, 1, 0.36, 1)
      both;

    min-width: 0;
    width: 100%;
  }

  /* Subtle fade animation */

  @keyframes tmFadeIn {
    from {
      opacity: 0;
    }

    to {
      opacity: 1;
    }
  }

  .tm-fade-in {
    animation: tmFadeIn 280ms ease-out both;
  }

  /* Soft upward entrance */

  @keyframes tmSlideUp {
    from {
      opacity: 0;
      transform: translateY(12px);
    }

    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .tm-slide-up {
    animation:
      tmSlideUp 450ms
      cubic-bezier(0.22, 1, 0.36, 1)
      both;
  }

  /* Staggered animation utilities */

  .tm-delay-1 {
    animation-delay: 60ms;
  }

  .tm-delay-2 {
    animation-delay: 120ms;
  }

  .tm-delay-3 {
    animation-delay: 180ms;
  }

  .tm-delay-4 {
    animation-delay: 240ms;
  }

  /* Professional scrollbar */

  .tm-app * {
    scrollbar-width: thin;
    scrollbar-color: #CBD5D1 transparent;
  }

  .tm-app *::-webkit-scrollbar {
    width: 7px;
    height: 7px;
  }

  .tm-app *::-webkit-scrollbar-track {
    background: transparent;
  }

  .tm-app *::-webkit-scrollbar-thumb {
    background: #CBD5D1;
    border-radius: 20px;
  }

  .tm-app *::-webkit-scrollbar-thumb:hover {
    background: #B49A67;
  }

  /* Accessible keyboard interaction */

  .tm-app button:focus-visible,
  .tm-app a:focus-visible,
  .tm-app input:focus-visible,
  .tm-app select:focus-visible,
  .tm-app textarea:focus-visible {
    outline: 2px solid #0F766E;
    outline-offset: 3px;
  }

  /* Optional reusable hover elevation */

  .tm-hover-card {
    transition:
      transform 220ms ease,
      box-shadow 220ms ease,
      border-color 220ms ease;
  }

  @media (hover: hover) and (pointer: fine) {

    .tm-hover-card:hover {
      transform: translateY(-3px);
      box-shadow:
        0 8px 24px rgba(37, 70, 56, 0.07);

      border-color: #B49A67;
    }
  }

  /* Optional reusable button interaction */

  .tm-interactive {
    transition:
      transform 160ms ease,
      background-color 180ms ease,
      box-shadow 180ms ease;
  }

  .tm-interactive:active {
    transform: scale(0.98);
  }

  /* Accessibility — reduced motion */

  @media (prefers-reduced-motion: reduce) {

    .tm-page-transition,
    .tm-fade-in,
    .tm-slide-up {
      animation: none !important;
    }

    .tm-hover-card,
    .tm-interactive {
      transition: none !important;
      transform: none !important;
    }

    .tm-app {
      scroll-behavior: auto !important;
    }
  }
`;

// ============================================================
// REUSABLE PROTECTED ROUTE
// ============================================================

function ProtectedRoute({ children }) {

  const token = useAuthStore((s) => s.token);

  const location = useLocation();
  if (!token) {
    return <Navigate to="/auth" replace state={{ from: location.pathname + location.search, mode: location.pathname === "/explore" ? "REGISTER_FREELANCER" : "REGISTER_CLIENT" }} />;
  }

  return children;
}

// ============================================================
// PAGE ANIMATION WRAPPER
// ============================================================

function PageTransition({ children }) {

  const location = useLocation();

  return (
    <div
      key={location.pathname}
      className="tm-page-transition"
    >
      {children}
    </div>
  );
}

// ============================================================
// SCROLL MANAGEMENT
// ============================================================

function ScrollToTop() {

  const { pathname } = useLocation();

  useEffect(() => {

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant',
    });

  }, [pathname]);

  return null;
}

// ============================================================
// APPLICATION ROUTES
// ============================================================

function AppRoutes() {

  const token = useAuthStore((s) => s.token);

  return (

    <PageTransition>

      <Routes>

        {/* =============================================
            AUTHENTICATION PAGE
            Sign In and Registration
        ============================================== */}

        <Route path="/" element={<PublicOverviewPage />} />
        <Route path="/auth" element={token ? <Navigate to="/dashboard" replace /> : <AuthPage />} />

        {/* =============================================
    MY PROFILE
    Personal and Professional Identity
============================================== */}

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <MyProfilePage />
            </ProtectedRoute>
          }
        />

        {/* =============================================
            OVERVIEW PAGE
            Welcome and Professional Onboarding
        ============================================== */}

        <Route path="/overview" element={<Navigate to="/" replace />} />

        {/* =============================================
            DASHBOARD
            Client and Freelancer Workspace
        ============================================== */}

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />

        {/* =============================================
            CONTRACT DETAILS
            Agreements, Milestones and Payments
        ============================================== */}

        <Route
          path="/contracts/:id"
          element={
            <ProtectedRoute>
              <ContractDetailPage />
            </ProtectedRoute>
          }
        />

        {/* =============================================
            CLIENT LOOKUP
            Freelancer-Only Access
        ============================================== */}

        <Route
          path="/explore"
          element={
            <ProtectedRoute>
              <FreelancerRoute>
                <ExploreLookupPage />
              </FreelancerRoute>
            </ProtectedRoute>
          }
        />

        {/* =============================================
            TALENT HUB
            Professional Freelancer Discovery
        ============================================== */}

        <Route
          path="/talent"
          element={
            <ProtectedRoute>
              <TalentHubPage />
            </ProtectedRoute>
          }
        />

        {/* =============================================
            FREELANCER PROFILE
            Identity, Portfolio and Reputation
        ============================================== */}

        <Route
          path="/freelancers/:id"
          element={
            <ProtectedRoute>
              <FreelancerProfilePage />
            </ProtectedRoute>
          }
        />

        {/* =============================================
            UNKNOWN ROUTE HANDLING
        ============================================== */}

        <Route
          path="*"
          element={
            <Navigate
              to={token ? '/dashboard' : '/'}
              replace
            />
          }
        />

      </Routes>

    </PageTransition>
  );
}

// ============================================================
// MAIN APPLICATION
// ============================================================

function RouteNavigation() {
  const { pathname } = useLocation();
  const token = useAuthStore((s) => s.token);
  if (pathname === '/') return token ? <Navbar /> : null; // Guests use the landing page header.
  if (pathname === '/auth') return (
    <header className="border-b border-[#deddd4] px-6 py-4">
      <Link to="/" className="font-serif text-2xl font-bold text-[#254638]">TrustMesh.</Link>
    </header>
  );
  return <Navbar />;
}

export default function App() {

  const token = useAuthStore((s) => s.token);

  const fetchProfile = useAuthStore(
    (s) => s.fetchProfile
  );

  // Fetch authenticated user profile

  useEffect(() => {

    if (token) {
      fetchProfile();
    }

  }, [token, fetchProfile]);

  return (

    <BrowserRouter>

      <ScrollToTop />

      {/* ==============================================
          GLOBAL DESIGN AND ANIMATIONS
      =============================================== */}

      <style>
        {globalStyles}
      </style>

      {/* ==============================================
          PREMIUM THEMED NOTIFICATIONS
      =============================================== */}

      <Toaster
        position="top-right"
        gutter={10}

        containerStyle={{
          top: 22,
          right: 22,
        }}

        toastOptions={{

          duration: 3500,

          style: {

            background: theme.white,
            color: theme.textPrimary,

            border: `1px solid ${theme.border}`,
            borderRadius: theme.radiusLg,

            padding: '14px 18px',

            fontSize: '13px',
            fontWeight: 500,
            fontFamily: theme.fontFamily,
            lineHeight: '1.6',

            boxShadow: theme.shadowMd,

            maxWidth: '400px',
          },

          success: {

            duration: 3500,

            style: {
              borderLeft: `3px solid ${theme.success}`,
            },

            iconTheme: {
              primary: theme.success,
              secondary: theme.white,
            },
          },

          error: {

            duration: 4500,

            style: {
              borderLeft: `3px solid ${theme.danger}`,
            },

            iconTheme: {
              primary: theme.danger,
              secondary: theme.white,
            },
          },

          loading: {

            iconTheme: {
              primary: theme.primary,
              secondary: theme.border,
            },
          },
        }}
      />

      {/* ==============================================
          GLOBAL APPLICATION LAYOUT
      =============================================== */}

      <div

        className="
          tm-app
          min-h-screen
          flex
          flex-col
          antialiased
          text-[#292D27]
        "

        style={{

          fontFamily: theme.fontFamily,
          backgroundColor: theme.background,
          color: theme.textPrimary,

          // Brand Design Tokens

          '--color-primary': theme.primary,
          '--color-primary-hover': theme.primaryHover,
          '--color-primary-soft': theme.primarySoft,

          '--color-secondary': theme.secondary,
          '--color-secondary-hover': theme.secondaryHover,
          '--color-secondary-soft': theme.secondarySoft,

          '--color-accent': theme.accent,
          '--color-accent-soft': theme.accentSoft,

          // Surface Design Tokens

          '--color-background': theme.background,
          '--color-white': theme.white,
          '--color-surface': theme.surface,
          '--color-surface-hover': theme.surfaceHover,
          '--color-surface-elevated': theme.surfaceElevated,

          // Typography Tokens

          '--color-text-primary': theme.textPrimary,
          '--color-text-secondary': theme.textSecondary,
          '--color-text-muted': theme.textMuted,

          '--font-body': theme.fontFamily,
          '--font-heading': theme.headingFont,

          // Border Tokens

          '--color-border': theme.border,
          '--color-border-strong': theme.borderStrong,

          // Semantic Tokens

          '--color-success': theme.success,
          '--color-success-soft': theme.successSoft,

          '--color-info': theme.info,
          '--color-info-soft': theme.infoSoft,

          '--color-warning': theme.warning,
          '--color-warning-soft': theme.warningSoft,

          '--color-danger': theme.danger,
          '--color-danger-soft': theme.dangerSoft,

          // Radius System

          '--radius-sm': theme.radiusSm,
          '--radius-md': theme.radiusMd,
          '--radius-lg': theme.radiusLg,
          '--radius-xl': theme.radiusXl,

          // Shadow System

          '--shadow-sm': theme.shadowSm,
          '--shadow-md': theme.shadowMd,
          '--shadow-lg': theme.shadowLg,
        }}
      >

        {/* ============================================
            GLOBAL NAVIGATION
        ============================================= */}

        <RouteNavigation />

        {/* ============================================
            MAIN APPLICATION WORKSPACE
        ============================================= */}

        <main

          id="tm-main-content"

          className="
            flex-1
            min-w-0
            w-full
          "

          style={{
            backgroundColor: theme.background,
          }}

        >

          <AppRoutes />

        </main>

      </div>

    </BrowserRouter>
  );
}