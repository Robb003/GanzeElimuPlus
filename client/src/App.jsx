import { Routes, Route } from 'react-router-dom';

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

import { AuthProvider } from './Context/authcontext';
import ProtectedRoute from './Components/Auth/ProtectedRoute';

const App = () => {
  return (
    <AuthProvider>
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
      </Routes>

      <Footer />
    </AuthProvider>
  );
};

export default App;
