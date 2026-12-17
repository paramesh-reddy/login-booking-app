import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Calendar, Clock, Globe, Check } from 'lucide-react';
import { BrandMark } from '../../components/common/BrandMark';
import { useApp } from '../../context/AppContext';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, profile } = useApp();

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#141518] flex flex-col">
      {/* Top Bar Contract: 3 zones separated cleanly */}
      <header className="sticky top-0 z-30 bg-[#FAFAFA]/90 backdrop-blur-md border-b border-neutral-200">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <Link
            to="/"
            className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-[#141518] whitespace-nowrap shrink-0"
          >
            <BrandMark size="sm" />
            <span>Forma</span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-neutral-600">
            <a
              href="#workflow"
              className="hover:text-[#141518] transition-colors whitespace-nowrap shrink-0"
            >
              Creator Flow
            </a>
            <a
              href="#bookings-preview"
              className="hover:text-[#141518] transition-colors whitespace-nowrap shrink-0"
            >
              Bookings
            </a>
            <Link
              to={`/book/${profile.username}`}
              className="hover:text-[#141518] transition-colors whitespace-nowrap shrink-0"
            >
              Public Page
            </Link>
            <Link
              to="/dashboard/availability"
              className="hover:text-[#141518] transition-colors whitespace-nowrap shrink-0"
            >
              Availability
            </Link>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            {isAuthenticated ? (
              <button
                onClick={() => navigate('/dashboard/bookings')}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#141518] rounded-lg hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open Dashboard
              </button>
            ) : (
              <button
                onClick={() => navigate('/login')}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#141518] rounded-lg hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign in
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Hero matching Figma Landing Frame */}
      <main className="flex-1">
        <section className="max-w-5xl mx-auto px-6 pt-16 pb-14 text-center">
          <p className="text-xs font-medium tracking-wide text-neutral-500 mb-4">
            Creator Onboarding · Custom Showcase · 1:1 Session Bookings
          </p>
          <h1 className="font-display text-4xl sm:text-5xl md:text-[52px] font-bold tracking-tight text-[#141518] leading-[1.1] max-w-3xl mx-auto text-balance">
            Launch your creator storefront and booking calendar in minutes.
          </h1>
          <p className="mt-5 text-base sm:text-lg text-neutral-600 max-w-2xl mx-auto leading-relaxed">
            One unified workspace for creator sign-up, profile customization, weekly availability,
            calendar sync, and effortless 1:1 session bookings.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => navigate('/login')}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#141518] rounded-xl hover:bg-neutral-800 transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => navigate(`/book/${profile.username}`)}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#141518] bg-white border border-neutral-200 rounded-xl hover:bg-neutral-50 transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Try Public Booking Flow</span>
            </button>
          </div>
        </section>

        {/* Product Showcase Preview Frame */}
        <section id="bookings-preview" className="max-w-5xl mx-auto px-6 pb-20">
          <div className="bg-white border border-neutral-200 rounded-2xl shadow-[0_12px_40px_rgba(20,21,24,0.06)] overflow-hidden">
            {/* Browser chrome */}
            <div className="px-4 py-3 border-b border-neutral-200 bg-neutral-50 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-neutral-300" />
                <span className="w-2.5 h-2.5 rounded-full bg-neutral-300" />
                <span className="w-2.5 h-2.5 rounded-full bg-neutral-300" />
              </div>
              <div className="text-xs font-mono text-neutral-500 bg-white border border-neutral-200 rounded-md px-3 py-1">
                forma.so/dashboard/bookings
              </div>
              <Link
                to="/dashboard/bookings"
                className="text-xs font-medium text-[#5B3DF5] hover:underline whitespace-nowrap"
              >
                Live Demo →
              </Link>
            </div>

            {/* Interactive Preview Split */}
            <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
              <div className="md:col-span-7 p-6 sm:p-8 border-b md:border-b-0 md:border-r border-neutral-200 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-5">
                    <img
                      src={profile.avatarUrl}
                      alt={`${profile.firstName} ${profile.lastName}`}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-full object-cover border border-neutral-200"
                    />
                    <div>
                      <h2 className="font-display text-lg font-semibold text-[#141518]">
                        {profile.firstName} {profile.lastName}
                      </h2>
                      <p className="text-xs text-neutral-500">
                        {profile.role} · @{profile.username}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-neutral-600 leading-relaxed mb-6">{profile.bio}</p>
                </div>

                <div id="workflow" className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200">
                    <Globe className="w-4 h-4 text-[#141518] mb-2" />
                    <p className="text-xs font-semibold text-[#141518]">Creator Auth</p>
                    <p className="text-xs text-neutral-500 mt-0.5">Email, Phone OTP & Profile</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200">
                    <Clock className="w-4 h-4 text-[#141518] mb-2" />
                    <p className="text-xs font-semibold text-[#141518]">Availability</p>
                    <p className="text-xs text-neutral-500 mt-0.5">Weekly rules & blockouts</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200">
                    <Calendar className="w-4 h-4 text-[#141518] mb-2" />
                    <p className="text-xs font-semibold text-[#141518]">1:1 Bookings</p>
                    <p className="text-xs text-neutral-500 mt-0.5">Reschedule & cancel flows</p>
                  </div>
                </div>
              </div>

              <div className="md:col-span-5 bg-[#141518] text-white p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-medium text-neutral-400">Included Flows</p>
                  <h3 className="font-display text-xl font-semibold mt-1.5">
                    Every screen from registration to booking confirmation
                  </h3>
                  <ul className="mt-5 space-y-2.5 text-sm text-neutral-300">
                    <li className="flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-[#8E79FF] shrink-0" />
                      <span>Sign in / Sign up via Email, Google, or Phone OTP</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-[#8E79FF] shrink-0" />
                      <span>Avatar upload & interactive photo cropper</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-[#8E79FF] shrink-0" />
                      <span>Live Creator Website preview & theme customizer</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-[#8E79FF] shrink-0" />
                      <span>Bookings dashboard, weekly hours & calendar sync</span>
                    </li>
                  </ul>
                </div>

                <div className="mt-8 pt-5 border-t border-white/10 flex flex-wrap gap-2.5">
                  <button
                    onClick={() => navigate('/login')}
                    className="px-4 py-2 text-xs font-semibold text-[#141518] bg-white rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer"
                  >
                    Start Registration Flow
                  </button>
                  <button
                    onClick={() => navigate('/dashboard/bookings')}
                    className="px-4 py-2 text-xs font-semibold text-white bg-white/10 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
                  >
                    Jump to Bookings
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
