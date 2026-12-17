
import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';

import Home from './Pages/Home';
import Navbar from './Components/Navbar';
import Footer from './Components/Footer';
import About from './Pages/About';
import Register from './Pages/Register';
import Login from './Pages/Login';
import ApplicantDashboard from './Pages/ApplicantDashboard';
import ClerkDashboard from './Pages/ClerkDashboard';
import BoardDashboard from './Pages/BoardDashboard';
import MyApplicationDetails from './Pages/MyApplicationDetails';
import BoardApprovedApplications from './Pages/BoardApprovedApplications';
import BoardRejectedApplications from './Pages/BoardRejectedApplications';
import Consent from './Pages/Consent';
import HowItWorks from './Pages/HowItWorks';
import Eligibility from './Pages/Eligibility';
import ApplicationProcess from './Pages/ApplicationProcess';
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
  return (
    <AuthProvider>
      <ScrollToHash />

      <Navbar />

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

        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/eligibility" element={<Eligibility />} />
        <Route path="/application-process" element={<ApplicationProcess />} />
        <Route path="/required-documents" element={<RequiredDocuments />} />
        <Route path="/faqs" element={<FAQs />} />
        <Route path="/contact" element={<Contact />} />
      </Routes>

      <Footer />
    </AuthProvider>
  );
};

export default App;
