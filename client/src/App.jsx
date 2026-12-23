
import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';

import Home from './Pages/Home';
import Navbar from './Components/Navbar';
import Footer from './Components/Footer';
import About from './Pages/About';
import Register from './Pages/Register';
import Login from './Pages/Login';

// Applicant pages
import ApplicantDashboard from './Pages/Applicant/ApplicantDashboard';
import MyApplicationDetails from './Pages/Applicant/MyApplicationDetails';
import Consent from './Pages/Applicant/Consent';
import ApplicationProcess from './Pages/Applicant/ApplicationProcess';

// Clerk pages
import ClerkDashboard from './Pages/Clerk/ClerkDashboard';

// Board pages
import BoardDashboard from './Pages/Board/BoardDashboard';
import BoardApprovedApplications from './Pages/Board/BoardApprovedApplications';
import BoardRejectedApplications from './Pages/Board/BoardRejectedApplications';

// Admin pages
import AdminDashboard from './Pages/Admin/AdminDashboard';
import SchoolManagement from './Pages/Admin/SchoolManagement';
import ApplicationManagement from './Pages/Admin/ApplicationManagement';
import CycleManagement from './Pages/Admin/CycleManagement';
import ApplicationLeaderboard from './Pages/Admin/ApplicationLeaderboard';
import DisbursementManagement from './Pages/Admin/DisbursementManagement';

import HowItWorks from './Pages/HowItWorks';
import Eligibility from './Pages/Eligibility';
import RequiredDocuments from './Pages/RequiredDocuments';
import FAQs from './Pages/FAQs';
import Contact from './Pages/Contact';

import { AuthProvider } from './Context/authcontext';
import ProtectedRoute from './Components/Auth/ProtectedRoute';

// Handle navigation to sections using URL hashes.
const ScrollToHash = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    const sectionId = decodeURIComponent(hash.slice(1));

    const frame = window.requestAnimationFrame(() => {
      const section = document.getElementById(sectionId);

      section?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [pathname, hash]);

  return null;
};

const App = () => {
  const location = useLocation();

  const isAdminRoute = location.pathname.startsWith('/admin-dashboard');

  return (
    <AuthProvider>
      <ScrollToHash />

      {!isAdminRoute && <Navbar />}

      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/privacy-notice" element={<Consent />} />

        {/* Applicant-only routes */}
        <Route element={<ProtectedRoute allowedRoles={['applicant']} />}>
          <Route
            path="/applicant-dashboard"
            element={<ApplicantDashboard />}
          />
          <Route
            path="/my-application"
            element={<MyApplicationDetails />}
          />
        </Route>

        {/* Clerk-only routes */}
        <Route element={<ProtectedRoute allowedRoles={['clerk']} />}>
          <Route
            path="/clerk-dashboard"
            element={<ClerkDashboard />}
          />
        </Route>

        {/* Board-only routes */}
        <Route element={<ProtectedRoute allowedRoles={['board']} />}>
          <Route
            path="/board-dashboard"
            element={<BoardDashboard />}
          />
          <Route
            path="/board-dashboard/applications"
            element={<BoardDashboard />}
          />
          <Route
            path="/board-dashboard/approved"
            element={<BoardApprovedApplications />}
          />
          <Route
            path="/board-dashboard/rejected"
            element={<BoardRejectedApplications />}
          />
        </Route>

        {/* Admin-only routes */}
        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route
            path="/admin-dashboard"
            element={<AdminDashboard />}
          />
          <Route
            path="/admin-dashboard/schools"
            element={<SchoolManagement />}
          />
          <Route
            path="/admin-dashboard/applications"
            element={<ApplicationManagement />}
          />
          <Route
            path="/admin-dashboard/cycles"
            element={<CycleManagement />}
          />
          <Route
            path="/admin-dashboard/leaderboard"
            element={<ApplicationLeaderboard />}
          />
          <Route
            path="/admin-dashboard/disbursements"
            element={<DisbursementManagement />}
          />
        </Route>

        {/* Public information routes */}
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/eligibility" element={<Eligibility />} />
        <Route path="/application-process" element={<ApplicationProcess />} />
        <Route path="/required-documents" element={<RequiredDocuments />} />
        <Route path="/faqs" element={<FAQs />} />
        <Route path="/contact" element={<Contact />} />
      </Routes>

      {!isAdminRoute && <Footer />}
    </AuthProvider>
  );
};

export default App;
