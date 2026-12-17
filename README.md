# Forma — Creator Login & Booking Studio

A responsive React + Vite + Tailwind CSS frontend implementing the complete **Creator Registration & Login** flow and **Bookings** workspace.

## Features Implemented

### 1. Creator Registration & Login (`/`, `/login`, `/onboarding/*`)
- **Landing Page (`/`)**: Minimalist product entry with navigation to Creator Login, Dashboard, and Public Booking Flow.
- **Sign in or Sign up (`/login`)**:
  - Email entry routing to **Existing Account** (password + visibility toggle + Forgot Password) or **New Account** (password creation + strength checklist + confirm password).
  - **Continue with Google** & **Continue with Phone** (country code selector + 6-digit OTP verification with auto-advance, paste support, resend timer, and error state testing via `000000`).
  - **Forgot Password Flow**: Email confirmation + new password reset.
  - **Validation & Failure States**: Invalid email, incorrect password, password strength fallback, incorrect OTP code, taken username (`admin`, `alex`, `taken`), missing profile picture warning, image >5 MB size error, and crop upload retry.
- **Profile Completion & Crop Photo (`/onboarding/profile`)**: Avatar upload with interactive zoom/offset cropper, handle validation, and 2-step bio setup.
- **Creator Website Preview & Customize (`/onboarding/website`)**: Split live preview with accent color swatches, headline/bio editing, and section visibility toggles.

### 2. Bookings Workspace (`/dashboard/*` & `/book/:handle`)
- **Bookings Dashboard (`/dashboard/bookings`)**: KPI summary strip, status filter tabs (`All`, `Upcoming`, `Pending`, `Completed`, `Cancelled`), search, onboarding setup banner, dark booking-link share card, **Reschedule** slide-over drawer, and **Cancel Booking** modal with reason validation.
- **Availability (`/dashboard/availability`)**: Weekly recurring schedule toggles, time dropdowns, split intervals, copy-to-weekdays, timezone & buffer preferences, **Add Unavailable Date** modal, and **Unsaved Changes** navigation guard.
- **Calendar Sync (`/dashboard/calendar`)**: Connect, configure conflict sync preferences, and disconnect Google, Outlook, and Apple Calendars.
- **Public Booking Flow (`/book/:handle`)**: Multi-step client checkout (Session -> Date & Time honoring creator availability & blocked dates -> Attendee Details -> Booking Confirmation + `.ics` calendar download) preserving entered data across steps.

## Tech Stack
- React 19 + TypeScript
- Vite
- Tailwind CSS v4
- React Router DOM
- Lucide React

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Vercel Deployment
`vercel.json` is included with SPA rewrite rules so all client-side routes (`/login`, `/dashboard/bookings`, `/book/:handle`, etc.) resolve cleanly on reload.
