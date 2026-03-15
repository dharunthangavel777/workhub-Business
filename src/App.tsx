import TopNavbar from "@/components/TopNavbar";
import Footer from "@/components/Footer";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/sonner";
import Index from "@/pages/Index";
import JobHub from "@/pages/JobHub";
import FreelanceHub from "@/pages/FreelanceHub";
import Profile from "@/pages/Profile";
import EditProfile from "@/pages/EditProfile";
import Settings from "@/pages/Settings";
import Premium from "@/pages/Premium";
import CreateJob from "@/pages/CreateJob";
import JobDetails from "@/pages/JobDetails";
import TalentProfile from "@/pages/TalentProfile";
import CreateProject from "@/pages/CreateProject";
import ProjectDetails from "@/pages/ProjectDetails";
import TalentDiscovery from "@/pages/TalentDiscovery";
import Messages from "@/pages/Messages";
import EnterpriseAnalytics from "@/pages/EnterpriseAnalytics";
import Login from "@/pages/Login";
import BecomeOwner from "@/pages/BecomeOwner";
import NotFound from "@/pages/NotFound";
import { HashRouter as Router, Routes, Route, useLocation, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { DashboardProvider } from "@/context/DashboardContext";

const queryClient = new QueryClient();

import { useDashboard } from "@/context/DashboardContext";
import { toast } from "sonner";
import { useNotifications } from "./hooks/useNotifications";

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user: firebaseUser, loading: authLoading, logout } = useAuth();
  const { user: profile, loading: dashboardLoading } = useDashboard();
  const location = useLocation();

  if (authLoading || dashboardLoading) {
    return (
      <div className="min-h-screen bg-[#F8F9FE] flex items-center justify-center">
        <div className="size-10 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (!firebaseUser) {
    return <Navigate to="/login" replace />;
  }

  // Strict check for banned users
  if (profile?.isBanned) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center border border-red-100">
          <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Account permanently banned</h1>
          <p className="text-slate-600 mb-8">
            Your access to the Qwok platform has been restricted due to a violation of our terms of service or community guidelines.
          </p>
          <button 
            onClick={() => logout()}
            className="w-full py-3 px-4 bg-slate-900 text-white rounded-xl font-semibold hover:bg-slate-800 transition-colors"
          >
            Sign out
          </button>
        </div>
      </div>
    );
  }

  // Allow admins, business owners, or approved requests
  const isAuthorized =
    profile?.role === 'businessOwner' ||
    profile?.role === 'admin' ||
    profile?.ownerRequestStatus === 'approved';

  // If they are on the become-owner page, let them through regardless of role
  // as long as they are authenticated (to allow them to apply)
  if (location.pathname === "/become-owner") {
    return <>{children}</>;
  }

  if (!isAuthorized) {
    // Instead of signing out, we'll just redirect to the become-owner page
    // This allows them to see their application status or apply
    toast.error("Access Restricted: Business Owner clearance required for this section.");
    return <Navigate to="/become-owner" replace />;
  }

  return <>{children}</>;
};

const AppContent = () => {
  const location = useLocation();
  const { user: firebaseUser } = useAuth();
  useNotifications(firebaseUser?.uid);
  const showNavbar = location.pathname !== "/login";
  const showFooter = location.pathname !== "/login";

  return (
    <div className="min-h-screen w-full bg-background flex flex-col">
      {showNavbar && <TopNavbar />}
      <main className="flex-1 w-full relative">
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route path="/" element={<ProtectedRoute><Index /></ProtectedRoute>} />
          <Route path="/talents/jobs" element={<ProtectedRoute><JobHub /></ProtectedRoute>} />
          <Route path="/talents/jobs/create" element={<ProtectedRoute><CreateJob /></ProtectedRoute>} />
          <Route path="/talents/jobs/:id" element={<ProtectedRoute><JobDetails /></ProtectedRoute>} />
          <Route path="/talents/profile/:userId" element={<ProtectedRoute><TalentProfile /></ProtectedRoute>} />
          <Route path="/talents/freelance" element={<ProtectedRoute><FreelanceHub /></ProtectedRoute>} />
          <Route path="/talents/freelance/create" element={<ProtectedRoute><CreateProject /></ProtectedRoute>} />
          <Route path="/talents/freelance/:id" element={<ProtectedRoute><ProjectDetails /></ProtectedRoute>} />
          <Route path="/talents/discovery" element={<ProtectedRoute><TalentDiscovery /></ProtectedRoute>} />
          <Route path="/messages" element={<ProtectedRoute><Messages /></ProtectedRoute>} />
          <Route path="/analytics" element={<ProtectedRoute><EnterpriseAnalytics /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/edit-profile" element={<ProtectedRoute><EditProfile /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
          <Route path="/become-owner" element={<ProtectedRoute><BecomeOwner /></ProtectedRoute>} />
          <Route path="/premium" element={<ProtectedRoute><Premium /></ProtectedRoute>} />

          <Route path="*" element={<ProtectedRoute><NotFound /></ProtectedRoute>} />
        </Routes>
      </main>
      {showFooter && <Footer />}
      <Toaster position="top-center" />
    </div>
  );
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          <DashboardProvider>
            <AppContent />
          </DashboardProvider>
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
