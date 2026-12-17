import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Camera, Upload, X, ZoomIn, RefreshCw } from 'lucide-react';
import { DEFAULT_AVATAR, useApp } from '../../context/AppContext';
import { validateUsername } from '../../utils/validation';

export const ProfileCompletionPage: React.FC = () => {
  const navigate = useNavigate();
  const { profile, updateProfile } = useApp();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [step, setStep] = useState<1 | 2>(1);
  const [firstName, setFirstName] = useState(profile.firstName);
  const [lastName, setLastName] = useState(profile.lastName);
  const [username, setUsername] = useState(profile.username);
  const [role, setRole] = useState(profile.role);
  const [bio, setBio] = useState(profile.bio);

  const [avatarPreview, setAvatarPreview] = useState<string>(profile.avatarUrl || '');
  const [hasUploadedCustomAvatar, setHasUploadedCustomAvatar] = useState<boolean>(
    Boolean(profile.avatarUrl)
  );
  const [noPhotoWarningDismissed, setNoPhotoWarningDismissed] = useState(false);

  // Crop modal state
  const [cropSource, setCropSource] = useState<string | null>(null);
  const [cropZoom, setCropZoom] = useState(1.1);
  const [cropOffsetY, setCropOffsetY] = useState(0);
  const [uploadFailed, setUploadFailed] = useState(false);

  // Errors
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [firstNameError, setFirstNameError] = useState<string | null>(null);
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [noPhotoWarning, setNoPhotoWarning] = useState(false);

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAvatarError(null);
    setNoPhotoWarning(false);
    setUploadFailed(false);
    const file = e.target.files?.[0];
    if (!file) return;

    // Figma failure state: Image size too large error (>5MB)
    if (file.size > 5 * 1024 * 1024) {
      setAvatarError('Image size is too large. Please upload a file under 5 MB.');
      e.target.value = '';
      return;
    }

    if (!file.type.startsWith('image/')) {
      setAvatarError('Please select a PNG, JPG, or WebP image.');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCropSource(reader.result);
        setCropZoom(1.1);
        setCropOffsetY(0);
      }
    };
    reader.onerror = () => {
      setAvatarError('Could not read the selected file. Please try again.');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveCrop = () => {
    if (!cropSource) return;
    if (uploadFailed) {
      // Retry cleared
      setUploadFailed(false);
    }
    setAvatarPreview(cropSource);
    setHasUploadedCustomAvatar(true);
    setNoPhotoWarning(false);
    updateProfile({ avatarUrl: cropSource });
    setCropSource(null);
  };

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setFirstNameError(null);
    setUsernameError(null);

    let hasErr = false;
    if (!firstName.trim()) {
      setFirstNameError('First name is required.');
      hasErr = true;
    }
    const uErr = validateUsername(username);
    if (uErr) {
      setUsernameError(uErr);
      hasErr = true;
    }
    if (hasErr) return;

    // Figma state: No profile picture uploaded warning (first attempt when cleared)
    if (!hasUploadedCustomAvatar && !noPhotoWarningDismissed) {
      setNoPhotoWarning(true);
      return;
    }

    updateProfile({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      username: username.trim().toLowerCase(),
      avatarUrl: avatarPreview || DEFAULT_AVATAR,
    });
    setStep(2);
  };

  const handleStep2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      role: role.trim() || 'Creator & Advisor',
      bio: bio.trim(),
    });
    navigate('/onboarding/website');
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] flex flex-col">
      {/* Subtle top progress */}
      <header className="px-6 pt-5 flex items-center justify-between max-w-4xl w-full mx-auto">
        <button
          type="button"
          onClick={() => (step === 2 ? setStep(1) : navigate('/login'))}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 hover:text-[#141518] bg-white border border-neutral-200 rounded-lg px-3 py-1.5 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{step === 2 ? 'Previous step' : 'Back'}</span>
        </button>

        <span className="text-xs font-mono text-neutral-500 tabular-nums">
          Step {step} of 2
        </span>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-[440px] bg-white border border-neutral-200 rounded-2xl shadow-[0_20px_50px_rgba(20,21,24,0.08)] p-7 sm:p-8">
          {step === 1 ? (
            <div>
              <div className="text-center mb-6">
                <h1 className="font-display text-xl font-bold text-[#141518]">
                  Complete your profile
                </h1>
                <p className="text-sm text-neutral-500 mt-1">
                  Add your photo and public handle for your booking page
                </p>
              </div>

              {/* Avatar Upload Trigger */}
              <div className="flex flex-col items-center mb-5">
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className={`w-20 h-20 rounded-full border-2 flex items-center justify-center overflow-hidden bg-neutral-100 transition-colors cursor-pointer ${
                      avatarError || noPhotoWarning
                        ? 'border-red-400'
                        : 'border-neutral-200 hover:border-[#141518]'
                    }`}
                    aria-label="Upload profile photo"
                  >
                    {avatarPreview ? (
                      <img
                        src={avatarPreview}
                        alt="Profile avatar"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Upload className="w-5 h-5 text-neutral-400" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="Change avatar"
                    className="absolute -bottom-0.5 -right-0.5 w-7 h-7 rounded-full bg-[#141518] text-white border-2 border-white flex items-center justify-center hover:bg-neutral-800 transition-colors cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5" />
                  </button>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelected}
                  className="hidden"
                />

                <div className="mt-2.5 flex items-center gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setCropSource(avatarPreview || DEFAULT_AVATAR);
                      setUploadFailed(false);
                    }}
                    className="font-medium text-neutral-600 hover:text-[#141518] underline underline-offset-2 cursor-pointer"
                  >
                    Crop photo
                  </button>
                  {avatarPreview && (
                    <button
                      type="button"
                      onClick={() => {
                        setAvatarPreview('');
                        setHasUploadedCustomAvatar(false);
                        setNoPhotoWarningDismissed(false);
                      }}
                      className="text-neutral-400 hover:text-red-600 cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>

                {avatarError && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-red-600 text-center">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{avatarError}</span>
                  </p>
                )}

                {noPhotoWarning && (
                  <div className="mt-3 w-full p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span>
                        No profile picture uploaded. Upload one above or continue with a default
                        avatar.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setNoPhotoWarningDismissed(true);
                        setNoPhotoWarning(false);
                        setAvatarPreview(DEFAULT_AVATAR);
                      }}
                      className="font-semibold underline shrink-0 cursor-pointer"
                    >
                      Skip
                    </button>
                  </div>
                )}
              </div>

              <form onSubmit={handleStep1Submit} noValidate className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="first-name" className="block text-xs font-medium text-neutral-700 mb-1.5">
                      First name
                    </label>
                    <input
                      id="first-name"
                      type="text"
                      value={firstName}
                      onChange={(e) => {
                        setFirstName(e.target.value);
                        setFirstNameError(null);
                      }}
                      placeholder="Maya"
                      className={`w-full h-11 px-3.5 text-sm rounded-xl border bg-white focus:outline-none ${
                        firstNameError
                          ? 'border-red-500 focus:border-red-600'
                          : 'border-neutral-200 focus:border-[#141518]'
                      }`}
                    />
                    {firstNameError && (
                      <p className="mt-1 text-xs text-red-600">{firstNameError}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="last-name" className="block text-xs font-medium text-neutral-700 mb-1.5">
                      Last name
                    </label>
                    <input
                      id="last-name"
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Lin"
                      className="w-full h-11 px-3.5 text-sm rounded-xl border border-neutral-200 bg-white focus:outline-none focus:border-[#141518]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="username" className="block text-xs font-medium text-neutral-700 mb-1.5">
                    Username
                  </label>
                  <div
                    className={`flex items-center h-11 rounded-xl border bg-white overflow-hidden focus-within:border-[#141518] ${
                      usernameError ? 'border-red-500 focus-within:border-red-600' : 'border-neutral-200'
                    }`}
                  >
                    <span className="pl-3.5 pr-1 text-sm text-neutral-400 select-none">
                      forma.so/
                    </span>
                    <input
                      id="username"
                      type="text"
                      value={username}
                      onChange={(e) => {
                        setUsername(e.target.value.toLowerCase());
                        setUsernameError(null);
                      }}
                      placeholder="maya-lin"
                      className="flex-1 h-full pr-3.5 text-sm focus:outline-none bg-transparent"
                    />
                  </div>
                  {usernameError ? (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{usernameError}</span>
                    </p>
                  ) : (
                    <p className="mt-1.5 text-xs text-neutral-400">
                      Try &quot;admin&quot; or &quot;alex&quot; to test taken-username error state
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full h-11 rounded-xl text-sm font-semibold bg-[#141518] text-white hover:bg-neutral-800 transition-colors cursor-pointer"
                >
                  Continue
                </button>
              </form>
            </div>
          ) : (
            <div>
              <div className="text-center mb-6">
                <h1 className="font-display text-xl font-bold text-[#141518]">
                  Finish your creator card
                </h1>
                <p className="text-sm text-neutral-500 mt-1">
                  Tell visitors what you help with in 1:1 sessions
                </p>
              </div>

              <div className="flex flex-col items-center mb-6">
                <img
                  src={avatarPreview || DEFAULT_AVATAR}
                  alt={`${firstName} ${lastName}`}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-full object-cover border border-neutral-200"
                />
                <p className="mt-2 text-sm font-semibold text-[#141518]">
                  {firstName} {lastName}
                </p>
                <p className="text-xs text-neutral-400 font-mono">@{username}</p>
              </div>

              <form onSubmit={handleStep2Submit} className="space-y-4">
                <div>
                  <label htmlFor="creator-role" className="block text-xs font-medium text-neutral-700 mb-1.5">
                    Role or Specialty
                  </label>
                  <input
                    id="creator-role"
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="Product Design Director"
                    className="w-full h-11 px-3.5 text-sm rounded-xl border border-neutral-200 bg-white focus:outline-none focus:border-[#5B3DF5]"
                  />
                </div>

                <div>
                  <label htmlFor="creator-bio" className="block text-xs font-medium text-neutral-700 mb-1.5">
                    Short bio
                  </label>
                  <textarea
                    id="creator-bio"
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Share your background and what clients can book time for..."
                    className="w-full p-3.5 text-sm rounded-xl border border-neutral-200 bg-white focus:outline-none focus:border-[#5B3DF5] resize-none"
                  />
                </div>

                {/* Indigo CTA matching Figma Profile Completion (Creator 2/02) */}
                <button
                  type="submit"
                  className="w-full h-11 rounded-xl text-sm font-semibold bg-[#5B3DF5] text-white hover:bg-[#4C2EE0] transition-colors cursor-pointer"
                >
                  Continue to Website Preview
                </button>
              </form>
            </div>
          )}
        </div>
      </main>

      {/* Crop Photo Modal matching Figma "Crop Photo" + "Picture uploading failed" */}
      {cropSource && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="crop-modal-title"
        >
          <div className="w-full max-w-[380px] bg-white rounded-2xl border border-neutral-200 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between">
              <h2 id="crop-modal-title" className="font-display text-base font-semibold text-[#141518]">
                Crop photo
              </h2>
              <button
                type="button"
                onClick={() => setCropSource(null)}
                aria-label="Close crop modal"
                className="text-neutral-400 hover:text-[#141518] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5">
              {uploadFailed ? (
                <div className="h-56 rounded-xl bg-neutral-100 border border-red-200 flex flex-col items-center justify-center text-center p-4">
                  <AlertCircle className="w-7 h-7 text-red-500 mb-2" />
                  <p className="text-sm font-semibold text-[#141518]">Picture upload failed</p>
                  <p className="text-xs text-neutral-500 mt-1">
                    Network interrupted while processing image.
                  </p>
                  <button
                    type="button"
                    onClick={() => setUploadFailed(false)}
                    className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#141518] rounded-lg hover:bg-neutral-800 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Retry upload</span>
                  </button>
                </div>
              ) : (
                <>
                  <div className="relative h-60 rounded-xl bg-neutral-900 overflow-hidden flex items-center justify-center">
                    <img
                      src={cropSource}
                      alt="Crop preview"
                      referrerPolicy="no-referrer"
                      style={{
                        transform: `scale(${cropZoom}) translateY(${cropOffsetY}px)`,
                      }}
                      className="w-full h-full object-cover transition-transform duration-75"
                    />
                    {/* Circular crop overlay mask */}
                    <div
                      className="pointer-events-none absolute inset-0 flex items-center justify-center"
                      aria-hidden="true"
                    >
                      <div className="w-44 h-44 rounded-full border-2 border-white shadow-[0_0_0_9999px_rgba(0,0,0,0.48)]" />
                    </div>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div className="flex items-center gap-3">
                      <ZoomIn className="w-4 h-4 text-neutral-500 shrink-0" />
                      <input
                        type="range"
                        min={1}
                        max={2.2}
                        step={0.05}
                        value={cropZoom}
                        onChange={(e) => setCropZoom(parseFloat(e.target.value))}
                        aria-label="Zoom"
                        className="flex-1 accent-[#141518] cursor-pointer"
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-neutral-500">
                      <span>Vertical offset</span>
                      <input
                        type="range"
                        min={-30}
                        max={30}
                        step={1}
                        value={cropOffsetY}
                        onChange={(e) => setCropOffsetY(parseInt(e.target.value, 10))}
                        aria-label="Vertical position"
                        className="w-40 accent-[#141518] cursor-pointer"
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="mt-5 flex items-center justify-between gap-2.5">
                <button
                  type="button"
                  onClick={() => setUploadFailed(true)}
                  className="text-xs text-neutral-400 hover:text-neutral-600 cursor-pointer"
                >
                  Test error
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCropSource(null)}
                    className="px-4 py-2 text-xs font-semibold text-neutral-700 bg-white border border-neutral-200 rounded-lg hover:bg-neutral-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveCrop}
                    disabled={uploadFailed}
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#141518] rounded-lg hover:bg-neutral-800 disabled:opacity-40 cursor-pointer"
                  >
                    Save photo
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
