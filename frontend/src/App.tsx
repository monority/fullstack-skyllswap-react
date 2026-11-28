import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import { AuthProvider, useAuthContext } from './context/AuthContext';
import { AppDataProvider, useAppData } from './context/AppDataContext';

import { Header, Seo } from './components';
import DashboardLayout from './components/Layout/DashboardLayout';
import SectionLoader from './components/Layout/SectionLoader';
import LandingPage from './pages/LandingPage';
import HomePage from './pages/HomePage';
import SkillsPage from './pages/SkillsPage';
import ProfilePage from './pages/ProfilePage';

const MatchesPage = lazy(() => import('./pages/MatchesPage'));
const MessagingPage = lazy(() => import('./pages/MessagingPage'));

function AppShell() {
  const { currentUser, handleLogout } = useAuthContext();
  const { apiStatus } = useAppData();

  return (
    <>
      <Seo />
      <div className="page-wrapper">
        <Header
          apiStatus={apiStatus}
          user={currentUser}
          onLogout={handleLogout}
        />

        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route element={<DashboardLayout />}>
            <Route path="/home" element={<HomePage />} />
            <Route
              path="/matches"
              element={
                <Suspense fallback={<SectionLoader />}>
                  <MatchesPage />
                </Suspense>
              }
            />
            <Route path="/skills" element={<SkillsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route
              path="/messaging"
              element={
                <Suspense fallback={<SectionLoader />}>
                  <MessagingPage />
                </Suspense>
              }
            />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppDataProvider>
          <AppShell />
        </AppDataProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
