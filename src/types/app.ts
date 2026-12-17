export type BookingStatus = 'Confirmed' | 'Pending' | 'Completed' | 'Cancelled';

export interface CreatorProfile {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  phone: string;
  bio: string;
  role: string;
  avatarUrl: string;
  coverUrl: string;
  accentColor: string;
  headline: string;
  showServices: boolean;
  showTestimonials: boolean;
  showBookingBanner: boolean;
}

export interface ServiceOffering {
  id: string;
  title: string;
  durationMinutes: number;
  price: number;
  description: string;
  format: string;
  enabled: boolean;
}

export interface BookingRecord {
  id: string;
  clientName: string;
  clientEmail: string;
  serviceId: string;
  serviceTitle: string;
  date: string; // YYYY-MM-DD
  time: string; // e.g., "10:00 AM"
  timezone: string;
  durationMinutes: number;
  price: number;
  status: BookingStatus;
  notes?: string;
  cancelReason?: string;
  meetingLink: string;
}

export interface TimeInterval {
  id: string;
  start: string;
  end: string;
}

export interface DayAvailability {
  day: string;
  shortDay: string;
  enabled: boolean;
  intervals: TimeInterval[];
}

export interface DateOverride {
  id: string;
  date: string; // YYYY-MM-DD
  unavailable: boolean;
  reason?: string;
}

export interface AvailabilitySettings {
  timezone: string;
  bufferMinutes: number;
  minNoticeHours: number;
  weeklyHours: DayAvailability[];
  overrides: DateOverride[];
}

export interface CalendarIntegration {
  id: 'google' | 'outlook' | 'apple';
  name: string;
  email: string;
  connected: boolean;
  syncConflicts: boolean;
  addNewEvents: boolean;
  lastSynced?: string;
}

export interface BookingCheckoutDraft {
  serviceId: string;
  date: string;
  time: string;
  timezone: string;
  clientName: string;
  clientEmail: string;
  notes: string;
}
