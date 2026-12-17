import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  AvailabilitySettings,
  BookingCheckoutDraft,
  BookingRecord,
  CalendarIntegration,
  CreatorProfile,
  ServiceOffering,
} from '../types/app';

const STORAGE_KEY = 'forma_creator_workspace_v1';

export const DEFAULT_AVATAR = '/src/assets/images/creator_avatar_portrait_1797482306317.jpg';
export const DEFAULT_COVER = '/src/assets/images/creator_studio_cover_1797482306391.jpg';

const INITIAL_PROFILE: CreatorProfile = {
  firstName: 'Maya',
  lastName: 'Lin',
  username: 'maya-lin',
  email: 'maya@forma.so',
  phone: '+1 415 890 2310',
  bio: 'Design Director & Product Mentor helping founders ship clearer interfaces, design systems, and high-converting onboarding flows.',
  role: 'Product Design Director',
  avatarUrl: DEFAULT_AVATAR,
  coverUrl: DEFAULT_COVER,
  accentColor: '#5B3DF5',
  headline: 'Design systems, product critiques & 1:1 founder office hours.',
  showServices: true,
  showTestimonials: true,
  showBookingBanner: true,
};

const INITIAL_SERVICES: ServiceOffering[] = [
  {
    id: 'svc-portfolio',
    title: '1:1 Portfolio & Product Critique',
    durationMinutes: 30,
    price: 75,
    description: 'Live teardown of your portfolio, Figma flows, or product onboarding with actionable next steps.',
    format: 'Google Meet',
    enabled: true,
  },
  {
    id: 'svc-strategy',
    title: 'Design System & Strategy Deep Dive',
    durationMinutes: 60,
    price: 150,
    description: 'Comprehensive architecture review of component tokens, responsive layouts, and team handoff.',
    format: 'Google Meet',
    enabled: true,
  },
  {
    id: 'svc-intro',
    title: 'Quick Intro & Advisory Sync',
    durationMinutes: 15,
    price: 0,
    description: 'Short discovery conversation for advisory retainers or upcoming product sprints.',
    format: 'Google Meet',
    enabled: true,
  },
];

const INITIAL_BOOKINGS: BookingRecord[] = [
  {
    id: 'BK-4821',
    clientName: 'Rohan Deshmukh',
    clientEmail: 'rohan@northstar.io',
    serviceId: 'svc-strategy',
    serviceTitle: 'Design System & Strategy Deep Dive',
    date: '2026-12-18',
    time: '10:00 AM',
    timezone: 'America/Los_Angeles',
    durationMinutes: 60,
    price: 150,
    status: 'Pending',
    notes: 'Reviewing our multi-brand token migration before Q1 launch.',
    meetingLink: 'https://meet.forma.so/bk-4821',
  },
  {
    id: 'BK-4819',
    clientName: 'Elena Rostova',
    clientEmail: 'elena@kinetix.design',
    serviceId: 'svc-portfolio',
    serviceTitle: '1:1 Portfolio & Product Critique',
    date: '2026-12-19',
    time: '02:00 PM',
    timezone: 'America/Los_Angeles',
    durationMinutes: 30,
    price: 75,
    status: 'Confirmed',
    notes: 'Looking for feedback on my fintech case study narrative.',
    meetingLink: 'https://meet.forma.so/bk-4819',
  },
  {
    id: 'BK-4814',
    clientName: 'Marcus Vance',
    clientEmail: 'marcus@verve.build',
    serviceId: 'svc-portfolio',
    serviceTitle: '1:1 Portfolio & Product Critique',
    date: '2026-12-21',
    time: '11:30 AM',
    timezone: 'America/Los_Angeles',
    durationMinutes: 30,
    price: 75,
    status: 'Confirmed',
    notes: 'Walkthrough of our checkout and booking flow redesign.',
    meetingLink: 'https://meet.forma.so/bk-4814',
  },
  {
    id: 'BK-4792',
    clientName: 'Priya Nair',
    clientEmail: 'priya@atelier.co',
    serviceId: 'svc-strategy',
    serviceTitle: 'Design System & Strategy Deep Dive',
    date: '2026-12-10',
    time: '09:30 AM',
    timezone: 'America/Los_Angeles',
    durationMinutes: 60,
    price: 150,
    status: 'Completed',
    notes: 'Completed Q4 onboarding audit.',
    meetingLink: 'https://meet.forma.so/bk-4792',
  },
  {
    id: 'BK-4780',
    clientName: 'Devon Brooks',
    clientEmail: 'devon@signalhq.com',
    serviceId: 'svc-intro',
    serviceTitle: 'Quick Intro & Advisory Sync',
    date: '2026-12-08',
    time: '03:00 PM',
    timezone: 'America/Los_Angeles',
    durationMinutes: 15,
    price: 0,
    status: 'Cancelled',
    cancelReason: 'Team offsite moved to Tuesday afternoon.',
    meetingLink: 'https://meet.forma.so/bk-4780',
  },
];

const INITIAL_AVAILABILITY: AvailabilitySettings = {
  timezone: 'America/Los_Angeles',
  bufferMinutes: 15,
  minNoticeHours: 4,
  weeklyHours: [
    {
      day: 'Monday',
      shortDay: 'Mon',
      enabled: true,
      intervals: [{ id: 'mon-1', start: '09:00 AM', end: '05:00 PM' }],
    },
    {
      day: 'Tuesday',
      shortDay: 'Tue',
      enabled: true,
      intervals: [{ id: 'tue-1', start: '09:00 AM', end: '05:00 PM' }],
    },
    {
      day: 'Wednesday',
      shortDay: 'Wed',
      enabled: true,
      intervals: [{ id: 'wed-1', start: '10:00 AM', end: '06:00 PM' }],
    },
    {
      day: 'Thursday',
      shortDay: 'Thu',
      enabled: true,
      intervals: [{ id: 'thu-1', start: '09:00 AM', end: '05:00 PM' }],
    },
    {
      day: 'Friday',
      shortDay: 'Fri',
      enabled: true,
      intervals: [{ id: 'fri-1', start: '09:00 AM', end: '03:00 PM' }],
    },
    {
      day: 'Saturday',
      shortDay: 'Sat',
      enabled: false,
      intervals: [{ id: 'sat-1', start: '10:00 AM', end: '02:00 PM' }],
    },
    {
      day: 'Sunday',
      shortDay: 'Sun',
      enabled: false,
      intervals: [{ id: 'sun-1', start: '10:00 AM', end: '02:00 PM' }],
    },
  ],
  overrides: [
    {
      id: 'ov-1',
      date: '2026-12-25',
      unavailable: true,
      reason: 'Winter Holiday',
    },
  ],
};

const INITIAL_CALENDARS: CalendarIntegration[] = [
  {
    id: 'google',
    name: 'Google Calendar',
    email: 'maya@forma.so',
    connected: true,
    syncConflicts: true,
    addNewEvents: true,
    lastSynced: '2 mins ago',
  },
  {
    id: 'outlook',
    name: 'Microsoft Outlook',
    email: '',
    connected: false,
    syncConflicts: false,
    addNewEvents: false,
  },
  {
    id: 'apple',
    name: 'Apple iCloud Calendar',
    email: '',
    connected: false,
    syncConflicts: false,
    addNewEvents: false,
  },
];

const INITIAL_DRAFT: BookingCheckoutDraft = {
  serviceId: INITIAL_SERVICES[0].id,
  date: '2026-12-22',
  time: '10:00 AM',
  timezone: 'America/Los_Angeles',
  clientName: '',
  clientEmail: '',
  notes: '',
};

interface AppContextValue {
  isAuthenticated: boolean;
  setIsAuthenticated: (val: boolean) => void;
  hasCompletedSetup: boolean;
  setHasCompletedSetup: (val: boolean) => void;
  profile: CreatorProfile;
  updateProfile: (patch: Partial<CreatorProfile>) => void;
  services: ServiceOffering[];
  toggleServiceEnabled: (id: string) => void;
  bookings: BookingRecord[];
  addBooking: (booking: Omit<BookingRecord, 'id' | 'meetingLink'>) => BookingRecord;
  acceptBooking: (id: string) => void;
  rescheduleBooking: (id: string, date: string, time: string, note?: string) => void;
  cancelBooking: (id: string, reason: string) => void;
  availability: AvailabilitySettings;
  updateAvailability: (next: AvailabilitySettings) => void;
  calendars: CalendarIntegration[];
  toggleCalendarConnect: (id: CalendarIntegration['id'], email?: string) => void;
  updateCalendarPref: (
    id: CalendarIntegration['id'],
    field: 'syncConflicts' | 'addNewEvents',
    value: boolean
  ) => void;
  checkoutDraft: BookingCheckoutDraft;
  updateCheckoutDraft: (patch: Partial<BookingCheckoutDraft>) => void;
  resetCheckoutDraft: () => void;
  logout: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return Boolean(parsed.isAuthenticated);
      }
    } catch {
      // ignore storage errors
    }
    return false;
  });

  const [hasCompletedSetup, setHasCompletedSetup] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return Boolean(JSON.parse(raw).hasCompletedSetup);
    } catch {
      // ignore
    }
    return false;
  });

  const [profile, setProfile] = useState<CreatorProfile>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw && JSON.parse(raw).profile) {
        return { ...INITIAL_PROFILE, ...JSON.parse(raw).profile };
      }
    } catch {
      // ignore
    }
    return INITIAL_PROFILE;
  });

  const [services, setServices] = useState<ServiceOffering[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw && Array.isArray(JSON.parse(raw).services)) {
        return JSON.parse(raw).services;
      }
    } catch {
      // ignore
    }
    return INITIAL_SERVICES;
  });

  const [bookings, setBookings] = useState<BookingRecord[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw && Array.isArray(JSON.parse(raw).bookings)) {
        return JSON.parse(raw).bookings;
      }
    } catch {
      // ignore
    }
    return INITIAL_BOOKINGS;
  });

  const [availability, setAvailability] = useState<AvailabilitySettings>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw && JSON.parse(raw).availability) {
        return JSON.parse(raw).availability;
      }
    } catch {
      // ignore
    }
    return INITIAL_AVAILABILITY;
  });

  const [calendars, setCalendars] = useState<CalendarIntegration[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw && Array.isArray(JSON.parse(raw).calendars)) {
        return JSON.parse(raw).calendars;
      }
    } catch {
      // ignore
    }
    return INITIAL_CALENDARS;
  });

  const [checkoutDraft, setCheckoutDraft] = useState<BookingCheckoutDraft>(INITIAL_DRAFT);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          isAuthenticated,
          hasCompletedSetup,
          profile,
          services,
          bookings,
          availability,
          calendars,
        })
      );
    } catch {
      // ignore quota errors
    }
  }, [isAuthenticated, hasCompletedSetup, profile, services, bookings, availability, calendars]);

  const toggleServiceEnabled = (id: string) => {
    setServices((prev) =>
      prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s))
    );
  };

  const updateProfile = (patch: Partial<CreatorProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  };

  const addBooking = (booking: Omit<BookingRecord, 'id' | 'meetingLink'>): BookingRecord => {
    const id = `BK-${Math.floor(4900 + Math.random() * 5000)}`;
    const newRecord: BookingRecord = {
      ...booking,
      id,
      meetingLink: `https://meet.forma.so/${id.toLowerCase()}`,
    };
    setBookings((prev) => [newRecord, ...prev]);
    return newRecord;
  };

  const acceptBooking = (id: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: 'Confirmed' } : b))
    );
  };

  const rescheduleBooking = (id: string, date: string, time: string, note?: string) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === id
          ? {
              ...b,
              date,
              time,
              status: 'Confirmed',
              notes: note ? `${b.notes ? b.notes + ' · ' : ''}Rescheduled: ${note}` : b.notes,
            }
          : b
      )
    );
  };

  const cancelBooking = (id: string, reason: string) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === id ? { ...b, status: 'Cancelled', cancelReason: reason } : b
      )
    );
  };

  const updateAvailability = (next: AvailabilitySettings) => {
    setAvailability(next);
  };

  const toggleCalendarConnect = (id: CalendarIntegration['id'], email?: string) => {
    setCalendars((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        if (c.connected) {
          return {
            ...c,
            connected: false,
            email: '',
            syncConflicts: false,
            addNewEvents: false,
            lastSynced: undefined,
          };
        }
        return {
          ...c,
          connected: true,
          email: email || profile.email || 'maya@forma.so',
          syncConflicts: true,
          addNewEvents: true,
          lastSynced: 'Just now',
        };
      })
    );
  };

  const updateCalendarPref = (
    id: CalendarIntegration['id'],
    field: 'syncConflicts' | 'addNewEvents',
    value: boolean
  ) => {
    setCalendars((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [field]: value } : c))
    );
  };

  const updateCheckoutDraft = (patch: Partial<BookingCheckoutDraft>) => {
    setCheckoutDraft((prev) => ({ ...prev, ...patch }));
  };

  const resetCheckoutDraft = () => {
    setCheckoutDraft({
      ...INITIAL_DRAFT,
      timezone: availability.timezone,
    });
  };

  const logout = () => {
    setIsAuthenticated(false);
  };

  return (
    <AppContext.Provider
      value={{
        isAuthenticated,
        setIsAuthenticated,
        hasCompletedSetup,
        setHasCompletedSetup,
        profile,
        updateProfile,
        services,
        toggleServiceEnabled,
        bookings,
        addBooking,
        acceptBooking,
        rescheduleBooking,
        cancelBooking,
        availability,
        updateAvailability,
        calendars,
        toggleCalendarConnect,
        updateCalendarPref,
        checkoutDraft,
        updateCheckoutDraft,
        resetCheckoutDraft,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
