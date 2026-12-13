// react-router-dom imports
import { Route, Routes, useLocation } from 'react-router-dom';

// pages and components imports 
import Header from './components/Header';
import Footer from './components/Footer';
import MainPage from './pages/MainPage';
import DashboardPage from './pages/DashboardPage';
import DocsPage from './pages/DocsPage';
import CasesPage from './pages/CasesPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import AppLayout from './components/AppLayout';

//pages for the authenticated app routes
import OverviewDashboard from './pages/app/OverviewDashboard';
import DevicesPage from './pages/app/DevicesPage';
import AnalyticsPage from './pages/app/AnalyticsPage';
import AutomationPage from './pages/app/AutomationPage';
import AlertsPage from './pages/app/AlertsPage';
import UsersPage from './pages/app/UsersPage';
import SettingsPage from './pages/app/SettingsPage';

import './index.css';

export default function App() {
  const location = useLocation();
  const isAppRoute = location.pathname.startsWith('/app');

  return (
    <div className="app-container">
      {!isAppRoute && <Header />}
      
      <Routes>
        {/* Marketing Routes */}
        <Route path="/" element={<MainPage />} />
        <Route path="/sandbox" element={<DashboardPage />} />
        <Route path="/docs" element={<DocsPage />} />
        <Route path="/cases" element={<CasesPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        
        {/* Authenticated App Routes */}
        <Route path="/app/overview" element={<AppLayout><OverviewDashboard /></AppLayout>} />
        <Route path="/app/devices" element={<AppLayout><DevicesPage /></AppLayout>} />
        <Route path="/app/overview" element={<AppLayout><OverviewDashboard /></AppLayout>} />
        <Route path="/app/devices" element={<AppLayout><DevicesPage /></AppLayout>} />
        <Route path="/app/analytics" element={<AppLayout><AnalyticsPage /></AppLayout>} />
        <Route path="/app/automation" element={<AppLayout><AutomationPage /></AppLayout>} />
        <Route path="/app/alerts" element={<AppLayout><AlertsPage /></AppLayout>} />
        <Route path="/app/users" element={<AppLayout><UsersPage /></AppLayout>} />
        <Route path="/app/settings" element={<AppLayout><SettingsPage /></AppLayout>} />
        
      </Routes>

      {!isAppRoute && <Footer />}
    </div>
  );
}