import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { LandingPage } from './pages/Landing/LandingPage';
import { AuthFlowPage } from './pages/Login/AuthFlowPage';
import { ProfileCompletionPage } from './pages/Onboarding/ProfileCompletionPage';
import { WebsiteCustomizePage } from './pages/Onboarding/WebsiteCustomizePage';
import { BookingsDashboardPage } from './pages/Booking/BookingsDashboardPage';
import { AvailabilityPage } from './pages/Booking/AvailabilityPage';
import { CalendarSyncPage } from './pages/Booking/CalendarSyncPage';
import { PublicBookingPage } from './pages/Booking/PublicBookingPage';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<AuthFlowPage />} />
          <Route path="/onboarding/profile" element={<ProfileCompletionPage />} />
          <Route path="/onboarding/website" element={<WebsiteCustomizePage />} />
          <Route path="/dashboard/bookings" element={<BookingsDashboardPage />} />
          <Route path="/dashboard/availability" element={<AvailabilityPage />} />
          <Route path="/dashboard/calendar" element={<CalendarSyncPage />} />
          <Route path="/book/:handle" element={<PublicBookingPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
