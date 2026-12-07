import React, { useState, useRef, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

import {
  Search,
  ShieldCheck,
  ArrowRight,
  Info,
  AlertCircle,
  Loader2,
  X,
  Users,
} from 'lucide-react';

import toast from 'react-hot-toast';

import { profileService } from '../services/profileService';

import ReputationCard from '../components/reputation/ReputationCard';
import FreelancerCarousel from '../components/reputation/FreelancerCarousel';

export default function ExploreLookupPage() {
  const [searchParams] = useSearchParams();
  const [tmCode, setTmCode] = useState(() => searchParams.get('tmCode') || '');
  const [reputationData, setReputationData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const paramCode = searchParams.get('tmCode');
    if (paramCode && paramCode.trim()) {
      const code = paramCode.trim();
      setTmCode(code);
      setLoading(true);
      setError('');
      setReputationData(null);
      profileService
        .lookupClientByTmCode(code)
        .then((data) => setReputationData(data))
        .catch((err) => {
          const status = err.response?.status;
          let msg = err.response?.data?.message || 'Client not found or network error.';
          if (status === 404) msg = `No client found with TM-Code "${code}".`;
          else if (status === 429) msg = 'Rate limit exceeded. Please wait before trying again.';
          else if (status === 403) msg = 'Client Lookup is restricted to freelancer accounts.';
          setError(msg);
          toast.error(msg);
        })
        .finally(() => setLoading(false));
    }
  }, [searchParams]);

  const pending = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
    };
  }, []);

  // ==========================================================
  // CLIENT REPUTATION LOOKUP
  // ==========================================================

  const handleLookup = async (e) => {
    e.preventDefault();

    if (pending.current) return;

    const code = tmCode.trim();

    if (!code) {
      toast.error('Please enter a Client TM-Code.');
      return;
    }

    pending.current = true;

    setLoading(true);
    setError('');
    setReputationData(null);

    try {
      const res =
        await profileService.lookupClientByTmCode(code);

      if (!mounted.current) return;

      if (!res.data) {
        throw new Error('No reputation record available.');
      }

      setReputationData(res.data);

      toast.success('Reputation record retrieved');

    } catch (err) {
      if (!mounted.current) return;

      setReputationData(null);

      const status = err.response?.status;

      let message;

      if (status === 404) {
        message =
          'No client was found with this TM-Code.';
      } else if (status === 401) {
        message =
          'Your session may have expired. Please sign in again.';
      } else if (status === 403) {
        message =
          'Client Lookup is restricted to freelancer accounts.';
      } else {
        message =
          'Unable to retrieve the reputation record. Please check the code and try again.';
      }

      setError(message);
      toast.error(message);

    } finally {
      pending.current = false;

      if (mounted.current) {
        setLoading(false);
      }
    }
  };

  // ==========================================================
  // RESET SEARCH
  // ==========================================================

  const resetLookup = () => {
    if (pending.current) return;

    setTmCode('');
    setReputationData(null);
    setError('');
  };

  // ==========================================================
  // CLIENT LOOKUP INTERFACE
  // ==========================================================

  return (
    <div
      className="
        min-h-screen
        bg-[#FAF9F5]
        text-[#292D27]
      "
    >
      <style>{`
        @keyframes tmLookupEnter {
          from {
            opacity: 0;
            transform: translateY(6px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .tm-lookup-enter {
          animation: tmLookupEnter 250ms ease-out both;
        }

        @media (prefers-reduced-motion: reduce) {
          .tm-lookup-enter {
            animation: none;
          }
        }
      `}</style>

      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 lg:py-12 space-y-8">

        {/* PAGE HEADING */}

        <section className="tm-lookup-enter border-b border-[#DEDCD4] pb-6">

          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">

            <span className="text-xs uppercase tracking-[0.18em] font-semibold text-[#80632F]">
              Professional reputation
            </span>

            <span className="inline-flex items-center gap-2 text-xs font-medium text-[#38634D] bg-[#E8EEE7] border border-[#D5DCCD] rounded-md px-3 py-2">
              <ShieldCheck size={15} />
              Freelancer workspace
            </span>

          </div>

          <h1 className="font-serif text-4xl sm:text-5xl tracking-tight text-[#20392C]">
            Client Lookup
          </h1>

          <p className="mt-3 text-sm sm:text-base text-[#535A50] max-w-2xl leading-relaxed">
            Understand who you are working with before
            making your next professional commitment.
          </p>

        </section>

        {/* LOOKUP SECTION */}

        <section
          className="
            tm-lookup-enter
            grid grid-cols-1
            lg:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)]
            gap-5
          "
        >

          {/* SEARCH PANEL */}

          <div className="bg-white border border-[#DEDCD4] rounded-lg p-6 sm:p-8">

            <div className="flex items-start gap-4">

              <div className="w-12 h-12 rounded-md shrink-0 bg-[#E7E9DF] text-[#254638] flex items-center justify-center">
                <Search size={23} strokeWidth={1.6} />
              </div>

              <div>

                <p className="text-xs uppercase tracking-wider text-[#80632F]">
                  Client identification
                </p>

                <h2 className="font-serif text-2xl sm:text-3xl text-[#254638] mt-1">
                  Verify client reputation
                </h2>

              </div>

            </div>

            <p className="mt-5 text-sm leading-relaxed text-[#535A50]">
              Before accepting a contract, enter your
              client's TrustMesh Code to inspect their
              historical payment delays and dispute ratio.
            </p>

            <form
              onSubmit={handleLookup}
              className="mt-7 space-y-4"
            >

              <label
                htmlFor="client-tm-code"
                className="block text-sm font-medium text-[#292D27]"
              >
                Client TM-Code
              </label>

              <div className="flex flex-col sm:flex-row gap-3">

                <div className="relative flex-1 min-w-0">

                  <Search
                    size={17}
                    className="absolute left-4 top-4 text-[#62685E]"
                  />

                  <input
                    id="client-tm-code"
                    type="text"
                    required
                    autoComplete="off"
                    spellCheck={false}
                    disabled={loading}
                    placeholder="TM-XXXXXXXX"
                    value={tmCode}
                    onChange={(e) => {
                      setTmCode(e.target.value);
                      setReputationData(null);
                      setError('');
                    }}
                    className="
                      w-full
                      min-h-[48px]
                      bg-[#FAF9F5]
                      border border-[#C9CBC1]
                      rounded-md
                      pl-11 pr-10 py-3
                      font-mono text-sm
                      outline-none
                      focus:border-[#38634D]
                      focus:ring-2
                      focus:ring-[#E7E9DF]
                      disabled:opacity-60
                      transition-colors
                    "
                  />

                  {tmCode && !loading && (
                    <button
                      type="button"
                      onClick={resetLookup}
                      aria-label="Clear TM-Code"
                      className="absolute right-3 top-3.5 text-[#62685E] hover:text-[#254638]"
                    >
                      <X size={18} />
                    </button>
                  )}

                </div>

                <button
                  type="submit"
                  disabled={loading || !tmCode.trim()}
                  className="
                    inline-flex items-center
                    justify-center gap-2
                    bg-[#254638]
                    hover:bg-[#19382B]
                    text-white
                    px-5 py-3
                    rounded-md
                    text-sm font-semibold
                    disabled:opacity-50
                    disabled:cursor-not-allowed
                    transition-colors
                  "
                >
                  {loading ? (
                    <>
                      <Loader2
                        size={17}
                        className="motion-safe:animate-spin"
                      />
                      Inspecting...
                    </>
                  ) : (
                    <>
                      Inspect Client
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>

              </div>

              <p className="text-xs text-[#62685E]">
                Example:{' '}
                <code className="bg-[#F1F2EC] text-[#254638] px-2 py-1 rounded-sm">
                  TM-77704833
                </code>
              </p>

            </form>

            {error && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-3 rounded-md border border-[#E1C7BC] bg-[#F8EDEA] p-4 text-sm text-[#8B4C3D]"
              >
                <AlertCircle
                  size={18}
                  className="shrink-0 mt-0.5"
                />
                <p>{error}</p>
              </div>
            )}

          </div>

          {/* PROFESSIONAL INFORMATION PANEL */}

          <aside className="bg-[#254638] rounded-lg p-6 sm:p-8 text-[#FAF9F5]">

            <ShieldCheck
              size={30}
              strokeWidth={1.5}
              className="text-[#CFB780]"
            />

            <p className="mt-5 text-xs uppercase tracking-[0.15em] text-[#CFB780]">
              Mutual accountability
            </p>

            <h2 className="font-serif text-3xl leading-tight mt-2">
              Trust works both ways.
            </h2>

            <p className="mt-4 text-sm leading-relaxed text-[#DDE5DA]">
              A freelancer deserves the same transparency
              when evaluating a client as a client receives
              when evaluating professional talent.
            </p>

            <div className="border-t border-white/20 mt-6 pt-5 space-y-3">

              {[
                'Historical payment behaviour',
                'Recorded dispute ratio',
                'Documented collaboration history',
              ].map((item, index) => (
                <div
                  key={item}
                  className="flex items-center gap-3 text-sm"
                >
                  <span className="font-serif text-[#CFB780]">
                    0{index + 1}
                  </span>

                  <span>{item}</span>
                </div>
              ))}

            </div>

          </aside>

        </section>

        {/* REPUTATION RESULTS */}

        {loading ? (
          <section
            role="status"
            className="bg-white border border-[#DEDCD4] rounded-lg py-14 px-5 text-center"
          >

            <Loader2
              size={30}
              className="mx-auto text-[#254638] motion-safe:animate-spin"
            />

            <h3 className="font-serif text-xl text-[#254638] mt-4">
              Retrieving reputation record
            </h3>

            <p className="mt-2 text-sm text-[#62685E]">
              Checking available client information...
            </p>

          </section>

        ) : reputationData ? (

          <section className="tm-lookup-enter space-y-4">

            <div className="flex flex-wrap items-center justify-between gap-3">

              <div>
                <p className="text-xs text-[#80632F] uppercase tracking-wider">
                  Lookup results
                </p>

                <h2 className="font-serif text-3xl text-[#254638] mt-1">
                  Client reputation record
                </h2>
              </div>

              <button
                type="button"
                onClick={resetLookup}
                className="text-sm font-medium text-[#254638] border border-[#DEDCD4] rounded-md px-4 py-2 hover:bg-[#E7E9DF]"
              >
                New lookup
              </button>

            </div>

            <ReputationCard data={reputationData} />

          </section>

        ) : !error ? (

          <section className="border border-dashed border-[#C9CBC1] rounded-lg p-7 sm:p-10 text-center">

            <ShieldCheck
              size={29}
              strokeWidth={1.5}
              className="mx-auto text-[#80632F]"
            />

            <h3 className="mt-3 font-serif text-2xl text-[#254638]">
              Your next agreement starts with clarity.
            </h3>

            <p className="mt-2 text-sm text-[#62685E]">
              Enter a client TM-Code above to retrieve
              their available reputation record.
            </p>

          </section>

        ) : null}

        {/* TRANSPARENCY NOTICE */}

        <div className="flex items-start gap-3 bg-[#E8EEE7] border border-[#D5DCCD] rounded-md p-4">

          <Info
            size={19}
            className="text-[#38634D] shrink-0"
          />

          <p className="text-xs sm:text-sm text-[#535A50] leading-relaxed">
            Reputation records should support informed
            professional decisions. A limited record does
            not necessarily indicate an unreliable client.
            Always consider the agreement and circumstances
            of your collaboration.
          </p>

        </div>

        {/* EXISTING FREELANCER DISCOVERY */}

        <section className="border-t border-[#DEDCD4] pt-8 space-y-5">

          <div className="flex items-center gap-3">

            <div className="w-10 h-10 flex items-center justify-center bg-[#F4EADB] text-[#80632F] rounded-md">
              <Users size={20} />
            </div>

            <div>

              <h2 className="font-serif text-2xl text-[#254638]">
                Explore the network
              </h2>

              <p className="text-xs text-[#62685E] mt-1">
                Discover other independent professionals.
              </p>

            </div>

          </div>

          <FreelancerCarousel />

        </section>

      </div>

    </div>
  );
}