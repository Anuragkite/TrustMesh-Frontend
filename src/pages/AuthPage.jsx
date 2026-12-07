import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import toast from 'react-hot-toast';

import {
  ShieldCheck,
  Building2,
  BriefcaseBusiness,
  ArrowRight,
  Mail,
  LockKeyhole,
  UserRound,
  Eye,
  EyeOff,
  CheckCircle2,
  Loader2,
  Code2,
  ArrowUpRight,
  Check,
} from 'lucide-react';

import { authService } from '../services/authService';
import { useAuthStore } from '../store/useAuthStore';


// ============================================================
// TRUSTMESH — PROFESSIONAL AUTHENTICATION DESIGN SYSTEM
// ============================================================

const authStyles = `
  @keyframes tm-auth-enter { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }
  .tm-auth-content { animation: tm-auth-enter 220ms ease-out both; }
  .tm-auth-page h1, .tm-auth-page h2 { font-family: var(--tm-font-editorial, Georgia, serif); }
  .tm-auth-input { width: 100%; min-height: 48px; padding: 11px 42px; border: 1px solid #C9CBC1; border-radius: 6px; background: white; color: #292D27; font-size: 14px; transition: border-color 160ms ease; }
  .tm-auth-input::placeholder { color: #777D72; }
  .tm-auth-input:focus { border-color: #254638; outline: 2px solid #254638; outline-offset: 2px; }
  .tm-auth-role, .tm-auth-submit { transition: background-color 180ms ease, border-color 180ms ease; }
  @media (prefers-reduced-motion: reduce) { .tm-auth-content { animation: none; } .tm-auth-role, .tm-auth-submit { transition: none; } }
`;

// ============================================================
// REUSABLE PROFESSIONAL INPUT FIELD
// ============================================================

function InputField({
  id,
  label,
  icon: Icon,
  children,
  ...props
}) {
  return (
    <div className="space-y-1.5">

      <label
        htmlFor={id}
        className="block text-[13px] font-medium text-[#292D27]"
      >
        {label}
      </label>

      <div className="relative">

        {Icon && (
          <Icon
            aria-hidden="true"
            className="
              absolute left-3.5 top-1/2
              -translate-y-1/2
              w-[17px] h-[17px]
              text-[#62685E]
              pointer-events-none
            "
            strokeWidth={1.7}
          />
        )}

        <input
          id={id}
          className="tm-auth-input disabled:bg-slate-50"
          {...props}
        />

        {children}

      </div>

    </div>
  );
}


// ============================================================
// CLIENT / FREELANCER ROLE SELECTOR
// ============================================================

function RoleCard({
  selected,
  icon: Icon,
  title,
  description,
  onClick,
  disabled,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={selected}
      className={`
        tm-auth-role
        relative text-left
        p-3.5 rounded-lg
        border
        min-w-0
        flex flex-col gap-2
        disabled:opacity-60

        ${selected
          ? 'bg-[#E8EEE7] border-[#38634D]'
          : 'bg-white border-[#DEDCD4]'
        }
      `}
    >

      <div className="flex justify-between items-center">

        <div
          className={`
            w-9 h-9 rounded-lg
            flex items-center justify-center

            ${selected
              ? 'bg-[#DDE5DA] text-[#38634D]'
              : 'bg-[#F1F2EC] text-[#62685E]'
            }
          `}
        >
          <Icon
            className="w-[19px] h-[19px]"
            strokeWidth={1.7}
          />
        </div>

        {selected ? (
          <span
            className="
              w-4 h-4 rounded-full
              bg-[#38634D] text-white
              flex items-center justify-center
            "
          >
            <Check className="w-3 h-3" />
          </span>
        ) : (
          <span className="w-4 h-4 rounded-full border border-[#C9CBC1]" />
        )}

      </div>

      <div>

        <p className="text-sm font-semibold text-[#292D27]">
          {title}
        </p>

        <p className="text-xs text-[#62685E] mt-1 leading-relaxed">
          {description}
        </p>

      </div>

    </button>
  );
}


// ============================================================
// BRAND EXPERIENCE / LEFT VISUAL PANEL
// ============================================================

function BrandPanel() {
  return (
    <aside className="hidden lg:flex flex-col bg-[#254638] text-[#FAF9F5] rounded-lg overflow-hidden">
      <div className="p-8 xl:p-10">
        <Link to="/" className="font-serif text-3xl tracking-tight">TrustMesh.</Link>
        <p className="mt-8 text-xs tracking-[0.18em] uppercase text-[#CFB780]">Work with confidence</p>
        <h1 className="font-serif text-4xl xl:text-5xl leading-tight mt-4 font-normal">Good work begins with good people.</h1>
        <p className="mt-4 text-sm leading-relaxed text-[#DDE5DA]">Clear commitments, documented milestones and professional relationships built on real work.</p>
      </div>
      <img src="/images/trustmesh-team.jpg" alt="Illustrative scene of colleagues collaborating" className="w-full aspect-[4/3] object-cover" />
      <div className="p-8 xl:p-10 space-y-3 text-sm">
        <p>01 — Verifiable professional commitments</p>
        <p>02 — Mutual accountability</p>
        <p>03 — Transparent milestone management</p>
        <p className="pt-5 border-t border-white/20 text-[#DDE5DA]">Build professional relationships that last.</p>
      </div>
    </aside>
  );
}

// ============================================================
// MAIN AUTHENTICATION PAGE
// ============================================================

export default function AuthPage() {

  const location = useLocation();
  const requested = typeof location.state?.from === 'string' ? location.state.from : null;
  const initialMode = ['LOGIN', 'REGISTER_CLIENT', 'REGISTER_FREELANCER'].includes(location.state?.mode)
    ? location.state.mode : 'LOGIN';
  const [mode, setMode] = useState(initialMode);
  const [role, setRole] = useState(initialMode === 'REGISTER_FREELANCER' || (initialMode === 'LOGIN' && (location.state?.role === 'FREELANCER' || requested?.split(/[?#]/)[0] === '/explore')) ? 'FREELANCER' : 'CLIENT');

  const [name, setName] = useState('');

  const [email, setEmail] = useState('');

  const [password, setPassword] = useState('');

  const [companyName, setCompanyName] = useState('');

  const [skills, setSkills] = useState('');

  const [showPassword, setShowPassword] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = React.useRef(false);


  // Existing Authentication Store

  const setAuth = useAuthStore((s) => s.setAuth);



  const navigate = useNavigate();
  const activeToken = useAuthStore((s) => s.token);

  React.useEffect(() => {
    if (activeToken && !isSubmitting) {
      navigate('/dashboard', { replace: true });
    }
  }, [activeToken, isSubmitting, navigate]);


  // Derived Form State

  const isLogin = mode === 'LOGIN';

  const selectedRole = isLogin
    ? role
    : mode === 'REGISTER_CLIENT'
      ? 'CLIENT'
      : 'FREELANCER';


  // Switch Between Login and Registration

  const changeMode = (nextMode) => {

    if (isSubmitting) return;

    setMode(nextMode);
    if (nextMode === 'REGISTER_CLIENT') setRole('CLIENT');
    if (nextMode === 'REGISTER_FREELANCER') setRole('FREELANCER');

    setShowPassword(false);

  };


  // Select Account Type

  const selectRole = (nextRole) => {

    if (isSubmitting) return;

    setRole(nextRole);

    if (!isLogin) {
      setMode(
        nextRole === 'CLIENT'
          ? 'REGISTER_CLIENT'
          : 'REGISTER_FREELANCER'
      );
    }

  };


  // ==========================================================
  // EXISTING AUTHENTICATION LOGIC
  // ==========================================================

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (submittingRef.current) return;
    submittingRef.current = true;
    setIsSubmitting(true);

    try {

      if (mode === 'LOGIN') {

        const res = await authService.login({
          email,
          password,
          role,
        });

        await setAuth(
          res.data.token,
          res.data.role,
          res.data.userId
        );


        toast.success(
          `Logged in as ${res.data.role}`
        );

      } else if (mode === 'REGISTER_CLIENT') {

        const res = await authService.registerClient({
          name,
          email,
          password,
          companyName,
        });

        await setAuth(
          res.data.token,
          'CLIENT',
          res.data.clientId, {
          clientId: res.data.clientId,
          tmCode: res.data.tmCode,
          name,
          email,
          companyName,
        });

        toast.success(
          `Client registered! TM-Code: ${res.data.tmCode}`
        );

      } else {

        const res = await authService.registerFreelancer({
          name,
          email,
          password,
          skills,
        });

        await setAuth(
          res.data.token,
          'FREELANCER',
          res.data.freelancerId, {
          freelancerId: res.data.freelancerId,
          name,
          email,
          skills,
        });


        // Preserve registered talent pool.
        // New accounts have no established reputation yet.

        try {

          const storedPool = JSON.parse(
            localStorage.getItem(
              'tm_registered_freelancers'
            ) || '[]'
          );

          const pool = Array.isArray(storedPool)
            ? storedPool
            : [];

          const newF = {
            freelancerId:
              res.data.freelancerId || Date.now(),

            name,
            email,
            skills,

            title: null,

            jobSuccessScore: null,

            verifiedContracts: 0,

            completedContracts: 0,

            onTimeDelivery: null,

            rating: null,
          };

          const updated = [
            newF,
            ...pool.filter((p) => p.email !== email),
          ];

          localStorage.setItem(
            'tm_registered_freelancers',
            JSON.stringify(updated)
          );

        } catch {
          // Authentication remains functional if local storage
          // is unavailable.
        }

        toast.success(
          'Freelancer account created!'
        );

      }

      const actualRole = useAuthStore.getState().role;
      if (requested?.split(/[?#]/)[0] === '/explore' && actualRole !== 'FREELANCER') {
        toast('Client lookup is available to freelancer accounts only.');
      }
      if (useAuthStore.getState().token) navigate('/dashboard', { replace: true });

    } catch (err) {

      toast.error(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        'Authentication failed'
      );

    } finally {

      submittingRef.current = false;
      setIsSubmitting(false);

    }

  };


  // ==========================================================
  // AUTHENTICATION UI
  // ==========================================================

  return (

    <div
      className="
        tm-auth-page
        min-h-[calc(100vh-64px)]
        bg-[#FAF9F5]
        flex items-center justify-center
        px-4 py-6 sm:px-6 lg:p-8
      "
    >

      <style>{authStyles}</style>


      {/* Main Split-Screen Layout */}

      <div
        className="
          w-full max-w-[1240px]
          grid lg:grid-cols-[1fr_1.05fr]
          bg-white
          rounded-lg
          border border-[#DEDCD4]
          p-2 sm:p-3
          shadow-[0_12px_40px_rgba(37,70,56,0.06)]
        "
      >

        {/* Brand Panel */}

        <BrandPanel />


        {/* Authentication Form Side */}

        <section
          className="
            flex items-center justify-center
            px-5 py-8 sm:px-10
            lg:px-12 xl:px-16
          "
          aria-label="Account authentication"
        >

          <div className="w-full max-w-[440px]">


            {/* Mobile Brand */}

            <div
              className="
                lg:hidden
                flex items-center gap-3
                mb-7
              "
            >

              <div
                className="
                  w-10 h-10 rounded-lg
                  bg-[#254638]
                  text-white
                  flex items-center justify-center
                "
              >
                <ShieldCheck
                  className="w-6 h-6"
                  strokeWidth={1.7}
                />
              </div>

              <div>

                <p className="text-lg font-semibold text-[#254638]">
                  TrustMesh
                </p>

                <p className="text-xs text-[#62685E]">
                  Built on mutual trust
                </p>

              </div>

            </div>


            {/* Form Heading */}

            <div
              key={isLogin ? 'login-heading' : 'register-heading'}
              className="tm-auth-content mb-6"
            >

              <div
                className="
                  inline-flex items-center gap-1.5
                  text-[10px] font-medium
                  uppercase tracking-[0.12em]
                  text-[#38634D]
                  mb-3
                "
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#38634D]" />

                Your Professional Workspace

              </div>

              <h2
                className="
                  text-[28px] sm:text-[32px]
                  font-semibold
                  tracking-[-1px]
                  text-[#254638]
                  leading-tight
                "
              >
                {isLogin
                  ? 'Welcome back'
                  : 'Build your professional identity'}
              </h2>

              <p
                className="
                  text-sm text-[#62685E]
                  leading-relaxed mt-2
                "
              >
                {isLogin
                  ? 'Sign in to manage your professional relationships.'
                  : 'Create your account and start collaborating with clear commitments.'}
              </p>

            </div>


            {/* Authentication Mode Switch */}

            <div
              className="
                grid grid-cols-2
                gap-1 p-1
                bg-[#F1F2EC]
                border border-[#DEDCD4]
                rounded-lg mb-6
              "
            >

              <button
                type="button"
                disabled={isSubmitting}
                aria-pressed={isLogin}
                onClick={() => changeMode('LOGIN')}
                className={`
                  py-2.5 px-3
                  rounded-lg
                  text-[13px] font-medium
                  transition-all duration-200

                  ${isLogin
                    ? 'bg-white text-[#254638] shadow-sm'
                    : 'text-[#62685E] hover:text-[#254638]'
                  }
                `}
              >
                Sign In
              </button>

              <button
                type="button"
                disabled={isSubmitting}
                aria-pressed={!isLogin}
                onClick={() =>
                  changeMode(
                    role === 'CLIENT'
                      ? 'REGISTER_CLIENT'
                      : 'REGISTER_FREELANCER'
                  )
                }
                className={`
                  py-2.5 px-3
                  rounded-lg
                  text-[13px] font-medium
                  transition-all duration-200

                  ${!isLogin
                    ? 'bg-white text-[#254638] shadow-sm'
                    : 'text-[#62685E] hover:text-[#254638]'
                  }
                `}
              >
                Create Account
              </button>

            </div>


            {/* Interactive Account Type Selection */}

            <fieldset className="mb-6">

              <legend
                className="
                  text-[13px] font-medium
                  text-[#292D27]
                  mb-2.5
                "
              >
                {isLogin
                  ? 'Continue as'
                  : 'Choose your account type'}
              </legend>

              <div className="grid grid-cols-2 gap-3">

                <RoleCard
                  selected={selectedRole === 'CLIENT'}
                  icon={Building2}
                  title="Client"
                  description="Hire talent and manage projects"
                  onClick={() => selectRole('CLIENT')}
                  disabled={isSubmitting}
                />

                <RoleCard
                  selected={selectedRole === 'FREELANCER'}
                  icon={BriefcaseBusiness}
                  title="Freelancer"
                  description="Deliver work and build credibility"
                  onClick={() => selectRole('FREELANCER')}
                  disabled={isSubmitting}
                />

              </div>

            </fieldset>


            {/* Authentication Form */}

            <form
              onSubmit={handleSubmit}
              className="space-y-4"
              aria-busy={isSubmitting}
            >

              <div
                key={mode}
                className="tm-auth-content space-y-4"
              >

                {/* Full Name */}

                {!isLogin && (

                  <InputField
                    id="tm-full-name"
                    label="Full name"
                    icon={UserRound}
                    type="text"
                    placeholder="Enter your full name"
                    autoComplete="name"
                    required
                    disabled={isSubmitting}
                    value={name}
                    onChange={(e) =>
                      setName(e.target.value)
                    }
                  />

                )}


                {/* Email Address */}

                <InputField
                  id="tm-email"
                  label="Email address"
                  icon={Mail}
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  disabled={isSubmitting}
                  value={email}
                  onChange={(e) =>
                    setEmail(e.target.value)
                  }
                />


                {/* Password */}

                <InputField
                  id="tm-password"
                  label="Password"
                  icon={LockKeyhole}
                  type={
                    showPassword
                      ? 'text'
                      : 'password'
                  }
                  placeholder={
                    isLogin
                      ? 'Enter your password'
                      : 'Create your password'
                  }
                  autoComplete={
                    isLogin
                      ? 'current-password'
                      : 'new-password'
                  }
                  required
                  minLength={isLogin ? undefined : 6}
                  disabled={isSubmitting}
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                >

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword((prev) => !prev)
                    }
                    aria-label={
                      showPassword
                        ? 'Hide password'
                        : 'Show password'
                    }
                    aria-pressed={showPassword}
                    className="
                      absolute right-3.5
                      top-1/2 -translate-y-1/2
                      text-[#62685E]
                      hover:text-[#254638]
                      transition-colors
                      p-1 rounded
                    "
                  >

                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}

                  </button>

                </InputField>

                {!isLogin && (
                  <p className="text-xs text-[#62685E]">
                    Minimum 6 characters. A longer, unique
                    password is recommended.
                  </p>
                )}


                {/* Company Name */}

                {mode === 'REGISTER_CLIENT' && (

                  <InputField
                    id="tm-company"
                    label="Company name"
                    icon={Building2}
                    type="text"
                    placeholder="Your company or organization"
                    autoComplete="organization"
                    required
                    disabled={isSubmitting}
                    value={companyName}
                    onChange={(e) =>
                      setCompanyName(e.target.value)
                    }
                  />

                )}


                {/* Freelancer Skills */}

                {mode === 'REGISTER_FREELANCER' && (

                  <div className="space-y-2">

                    <InputField
                      id="tm-skills"
                      label="Professional skills"
                      icon={Code2}
                      type="text"
                      placeholder="React, Node.js, UI/UX Design"
                      required
                      disabled={isSubmitting}
                      aria-describedby="tm-skills-help"
                      value={skills}
                      onChange={(e) =>
                        setSkills(e.target.value)
                      }
                    />

                    <p
                      id="tm-skills-help"
                      className="text-xs text-[#62685E]"
                    >
                      Separate each skill using a comma.
                    </p>

                    {/* Dynamic Skills Preview */}

                    {skills.trim() && (

                      <div className="flex flex-wrap gap-1.5">

                        {skills
                          .split(',')
                          .map((skill) => skill.trim())
                          .filter(Boolean)
                          .map((skill, index) => (

                            <span
                              key={`${skill}-${index}`}
                              className="
                                inline-flex items-center
                                px-2 py-1
                                rounded-lg
                                bg-[#E8EEE7]
                                text-[#38634D]
                                border border-[#DDE5DA]
                                text-[11px] font-medium
                                break-all
                              "
                            >
                              {skill}
                            </span>

                          ))}

                      </div>

                    )}

                  </div>

                )}

              </div>


              {/* Registration Trust Message */}

              {!isLogin && (

                <div
                  className="
                    flex items-start gap-2.5
                    bg-[#F1F2EC]
                    border border-[#DEDCD4]
                    rounded-lg p-3
                  "
                >

                  <ShieldCheck
                    className="
                      w-4 h-4 mt-0.5
                      text-[#38634D] shrink-0
                    "
                  />

                  <p
                    className="
                      text-[11px]
                      text-[#62685E]
                      leading-relaxed
                    "
                  >
                    Professional credibility grows through
                    your recorded work and verified
                    commitments. New accounts start without
                    an established reputation.
                  </p>

                </div>

              )}


              {/* Animated Submit Button */}

              <button
                type="submit"
                disabled={isSubmitting}
                className="
                  tm-auth-submit
                  w-full min-h-[46px]
                  flex items-center justify-center
                  gap-2
                  bg-[#254638]
                  hover:bg-[#19382B]
                  text-white
                  rounded-lg
                  font-medium text-sm
                  disabled:opacity-65
                  disabled:cursor-not-allowed
                  mt-2
                "
              >

                {isSubmitting ? (

                  <>
                    <Loader2
                      className="w-4 h-4 animate-spin"
                    />

                    {isLogin
                      ? 'Signing in...'
                      : 'Creating your account...'}
                  </>

                ) : (

                  <>
                    {isLogin
                      ? 'Sign In'
                      : 'Register & Continue'}

                    <ArrowRight
                      className="w-4 h-4"
                      strokeWidth={1.8}
                    />
                  </>

                )}

              </button>

            </form>


            {/* Switch Account Mode */}

            <div
              className="
                flex flex-wrap items-center
                justify-center gap-1.5
                mt-5 text-xs
              "
            >

              <span className="text-[#62685E]">

                {isLogin
                  ? 'New to TrustMesh?'
                  : 'Already have an account?'}

              </span>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={() =>
                  changeMode(
                    isLogin
                      ? role === 'CLIENT'
                        ? 'REGISTER_CLIENT'
                        : 'REGISTER_FREELANCER'
                      : 'LOGIN'
                  )
                }
                className="
                  inline-flex items-center gap-1
                  text-[#38634D] font-semibold
                  hover:underline
                  underline-offset-4
                "
              >

                {isLogin
                  ? 'Create an account'
                  : 'Sign in'}

                <ArrowUpRight
                  className="w-3 h-3"
                />

              </button>

            </div>


            {/* Professional Footer */}

            <div
              className="
                mt-7 pt-5
                border-t border-[#DEDCD4]
              "
            >

              <div
                className="
                  flex justify-center items-center
                  gap-2
                "
              >

                <CheckCircle2
                  className="
                    w-4 h-4
                    text-[#38634D]
                  "
                  strokeWidth={1.7}
                />

                <p className="text-xs text-[#62685E]">
                  Built for transparent collaboration.
                </p>

              </div>


              {/* Preserve Original Development Session Note */}

              {import.meta.env?.DEV && (

                <p
                  className="
                    mt-3
                    text-[10px] text-[#62685E]
                    text-center leading-relaxed
                  "
                >
                  Development mode: Use separate browser profiles for independent client and freelancer sessions.
                </p>

              )}

            </div>

          </div>

        </section>

      </div>

    </div>
  );
}
