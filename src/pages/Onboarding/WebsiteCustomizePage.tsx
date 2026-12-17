import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, Check, ExternalLink, Monitor, Smartphone, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../utils/validation';

const THEME_SWATCHES = [
  { name: 'Indigo', color: '#5B3DF5' },
  { name: 'Charcoal', color: '#141518' },
  { name: 'Terracotta', color: '#EA580C' },
  { name: 'Crimson', color: '#DC2626' },
  { name: 'Teal', color: '#0D9488' },
];

export const WebsiteCustomizePage: React.FC = () => {
  const navigate = useNavigate();
  const { profile, updateProfile, services, setHasCompletedSetup } = useApp();
  const [viewportMode, setViewportMode] = useState<'web' | 'mobile'>('web');

  const handlePublish = () => {
    setHasCompletedSetup(true);
    navigate('/dashboard/bookings');
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col">
      {/* Top Bar */}
      <header className="bg-white border-b border-neutral-200 px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/onboarding/profile')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 hover:text-[#141518] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>
          <span className="h-4 w-px bg-neutral-200" />
          <h1 className="font-display text-sm sm:text-base font-bold text-[#141518]">
            Creator Website Preview &amp; Customize
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate(`/book/${profile.username}`)}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#141518] bg-white border border-neutral-200 rounded-lg hover:bg-neutral-50 transition-colors cursor-pointer"
          >
            <span>Preview Booking Flow</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handlePublish}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#5B3DF5] rounded-lg hover:bg-[#4C2EE0] transition-colors whitespace-nowrap cursor-pointer"
          >
            Publish &amp; Open Bookings
          </button>
        </div>
      </header>

      {/* Main Split matching Figma "Creator Website (Preview + Customize)" */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Live Browser Preview Frame (Web & Mobile Switcher) */}
          <div className="lg:col-span-8 flex justify-center">
            <div
              className={`w-full bg-white border border-neutral-200 rounded-2xl shadow-[0_12px_36px_rgba(20,21,24,0.06)] overflow-hidden transition-all ${
                viewportMode === 'mobile' ? 'max-w-[390px]' : ''
              }`}
            >
              {/* Browser Bar */}
              <div className="px-4 py-2.5 border-b border-neutral-200 bg-neutral-50 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-neutral-300" />
                  <span className="w-2.5 h-2.5 rounded-full bg-neutral-300" />
                  <span className="w-2.5 h-2.5 rounded-full bg-neutral-300" />
                </div>
                <span className="text-xs font-mono text-neutral-500 truncate">
                  forma.so/{profile.username}
                </span>
                <div className="flex items-center gap-1 p-0.5 bg-neutral-200/70 rounded-lg shrink-0">
                  <button
                    type="button"
                    onClick={() => setViewportMode('web')}
                    aria-label="Web view"
                    className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                      viewportMode === 'web'
                        ? 'bg-white text-[#141518] shadow-xs'
                        : 'text-neutral-500 hover:text-[#141518]'
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewportMode('mobile')}
                    aria-label="Mobile view"
                    className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                      viewportMode === 'mobile'
                        ? 'bg-white text-[#141518] shadow-xs'
                        : 'text-neutral-500 hover:text-[#141518]'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Creator Storefront Preview Content */}
              <div className={`${viewportMode === 'mobile' ? 'p-5 space-y-5' : 'p-6 sm:p-8 space-y-6'}`}>
                {/* Hero Split */}
                <div
                  className={`grid gap-6 items-stretch ${
                    viewportMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-12'
                  }`}
                >
                  <div className={viewportMode === 'mobile' ? '' : 'sm:col-span-5'}>
                    <div
                      className={`rounded-xl overflow-hidden border border-neutral-200 bg-neutral-100 ${
                        viewportMode === 'mobile' ? 'h-44' : 'h-52 sm:h-full min-h-[210px]'
                      }`}
                    >
                      <img
                        src={profile.coverUrl}
                        alt="Creator studio cover"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>

                  <div
                    className={`${
                      viewportMode === 'mobile' ? '' : 'sm:col-span-7'
                    } flex flex-col justify-between`}
                  >
                    <div>
                      <div className="flex items-center gap-3">
                        <img
                          src={profile.avatarUrl}
                          alt={`${profile.firstName} ${profile.lastName}`}
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded-full object-cover border border-neutral-200"
                        />
                        <div>
                          <h2 className="font-display text-lg font-bold text-[#141518]">
                            {profile.firstName} {profile.lastName}
                          </h2>
                          <p className="text-xs text-neutral-500">
                            {profile.role} · @{profile.username}
                          </p>
                        </div>
                      </div>

                      <p className="mt-4 font-display text-xl font-bold text-[#141518] leading-snug text-balance">
                        {profile.headline}
                      </p>
                      <p className="mt-2 text-sm text-neutral-600 leading-relaxed">{profile.bio}</p>
                    </div>

                    {profile.showBookingBanner && (
                      <div
                        className="mt-5 p-4 rounded-xl text-white flex items-center justify-between gap-4"
                        style={{ backgroundColor: profile.accentColor }}
                      >
                        <div>
                          <p className="text-xs font-medium text-white/80">1:1 Office Hours</p>
                          <p className="text-sm font-semibold mt-0.5">
                            Reserve a live session slot
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => navigate(`/book/${profile.username}`)}
                          className="px-3.5 py-2 text-xs font-semibold bg-white text-[#141518] rounded-lg hover:bg-neutral-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Book a call
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Services Section */}
                {profile.showServices && (
                  <div className="pt-5 border-t border-neutral-200">
                    <h3 className="font-display text-sm font-semibold text-[#141518] mb-3">
                      1:1 Sessions &amp; Advisory
                    </h3>
                    <div
                      className={`grid gap-3 ${
                        viewportMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-3'
                      }`}
                    >
                      {services
                        .filter((s) => s.enabled)
                        .map((svc) => (
                          <div
                            key={svc.id}
                            className="p-4 rounded-xl border border-neutral-200 bg-neutral-50/70 flex flex-col justify-between"
                          >
                            <div>
                              <p className="text-sm font-semibold text-[#141518] leading-snug">
                                {svc.title}
                              </p>
                              <p className="text-xs text-neutral-500 mt-1.5 line-clamp-2">
                                {svc.description}
                              </p>
                            </div>
                            <div className="mt-4 pt-3 border-t border-neutral-200/80 flex items-center justify-between">
                              <span className="text-xs font-mono text-neutral-600 tabular-nums">
                                {svc.durationMinutes} min · {formatCurrency(svc.price)}
                              </span>
                              <button
                                type="button"
                                onClick={() => navigate(`/book/${profile.username}`)}
                                className="text-xs font-semibold hover:underline cursor-pointer"
                                style={{ color: profile.accentColor }}
                              >
                                Book →
                              </button>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                {/* Testimonial Section */}
                {profile.showTestimonials && (
                  <div className="pt-5 border-t border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <blockquote className="text-sm text-neutral-600 italic">
                      &ldquo;Maya pinpointed three structural bottlenecks in our onboarding flow in
                      30 minutes. Worth every minute.&rdquo;
                    </blockquote>
                    <p className="text-xs font-medium text-neutral-500 shrink-0">
                      — Elena Rostova, Kinetix Design
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right: Customize Panel */}
          <aside className="lg:col-span-4 bg-white border border-neutral-200 rounded-2xl p-6 space-y-5">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#5B3DF5]" />
                <h2 className="font-display text-base font-bold text-[#141518]">Customize</h2>
              </div>
              <p className="text-xs text-neutral-500 mt-1">
                Changes update your public creator and booking pages immediately.
              </p>
            </div>

            {/* Theme Color Swatches */}
            <div>
              <p className="text-xs font-semibold text-neutral-700 mb-2.5">Theme Accent Color</p>
              <div className="flex items-center gap-2.5">
                {THEME_SWATCHES.map((swatch) => {
                  const active = profile.accentColor.toLowerCase() === swatch.color.toLowerCase();
                  return (
                    <button
                      key={swatch.color}
                      type="button"
                      onClick={() => updateProfile({ accentColor: swatch.color })}
                      aria-label={`Select ${swatch.name} theme`}
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition-transform cursor-pointer ${
                        active ? 'ring-2 ring-offset-2 ring-[#141518] scale-105' : 'hover:scale-105'
                      }`}
                      style={{ backgroundColor: swatch.color }}
                    >
                      {active && <Check className="w-4 h-4 text-white" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Headline */}
            <div>
              <label htmlFor="site-headline" className="block text-xs font-semibold text-neutral-700 mb-1.5">
                Hero Headline
              </label>
              <input
                id="site-headline"
                type="text"
                value={profile.headline}
                onChange={(e) => updateProfile({ headline: e.target.value })}
                className="w-full h-10 px-3 text-sm rounded-xl border border-neutral-200 bg-white focus:outline-none focus:border-[#5B3DF5]"
              />
            </div>

            {/* Bio */}
            <div>
              <label htmlFor="site-bio" className="block text-xs font-semibold text-neutral-700 mb-1.5">
                About Bio
              </label>
              <textarea
                id="site-bio"
                rows={3}
                value={profile.bio}
                onChange={(e) => updateProfile({ bio: e.target.value })}
                className="w-full p-3 text-sm rounded-xl border border-neutral-200 bg-white focus:outline-none focus:border-[#5B3DF5] resize-none"
              />
            </div>

            {/* Section Visibility Checkboxes */}
            <div className="pt-2 border-t border-neutral-100 space-y-2.5">
              <p className="text-xs font-semibold text-neutral-700">Visible Sections</p>

              <label className="flex items-center justify-between text-sm text-neutral-700 cursor-pointer">
                <span>1:1 Booking Banner</span>
                <input
                  type="checkbox"
                  checked={profile.showBookingBanner}
                  onChange={(e) => updateProfile({ showBookingBanner: e.target.checked })}
                  className="w-4 h-4 accent-[#5B3DF5] rounded cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between text-sm text-neutral-700 cursor-pointer">
                <span>Session Offerings Grid</span>
                <input
                  type="checkbox"
                  checked={profile.showServices}
                  onChange={(e) => updateProfile({ showServices: e.target.checked })}
                  className="w-4 h-4 accent-[#5B3DF5] rounded cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between text-sm text-neutral-700 cursor-pointer">
                <span>Client Testimonials</span>
                <input
                  type="checkbox"
                  checked={profile.showTestimonials}
                  onChange={(e) => updateProfile({ showTestimonials: e.target.checked })}
                  className="w-4 h-4 accent-[#5B3DF5] rounded cursor-pointer"
                />
              </label>
            </div>

            <div className="pt-3 flex flex-col gap-2">
              <button
                type="button"
                onClick={handlePublish}
                className="w-full h-11 rounded-xl text-sm font-semibold text-white bg-[#5B3DF5] hover:bg-[#4C2EE0] transition-colors cursor-pointer"
              >
                Publish &amp; Open Bookings
              </button>
              <button
                type="button"
                onClick={() => navigate(`/book/${profile.username}`)}
                className="w-full h-10 rounded-xl text-xs font-semibold text-[#141518] bg-white border border-neutral-200 hover:bg-neutral-50 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Open Public Booking Page</span>
              </button>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
};
