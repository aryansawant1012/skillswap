import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { SocketProvider } from './contexts/SocketContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { AppLayout } from './components/layout/AppLayout';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { ExplorePage } from './pages/explore/ExplorePage';
import { MentorDirectoryPage } from './pages/explore/MentorDirectoryPage';
import { PublicMentorProfilePage } from './pages/profile/PublicMentorProfilePage';
import { ProfilePage } from './pages/profile/ProfilePage';
import { WalletPage } from './pages/wallet/WalletPage';
import { SessionsPage } from './pages/sessions/SessionsPage';
import { ChatPage } from './pages/chat/ChatPage';
import { NotificationsPage } from './pages/notifications/NotificationsPage';
import { LeaderboardPage } from './pages/leaderboard/LeaderboardPage';
import { CommunityPage } from './pages/community/CommunityPage';
import { AIToolsPage } from './pages/ai/AIToolsPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { VerifyCertificatePage } from './pages/verify/VerifyCertificatePage';
import { WorkshopsPage } from './pages/workshops/WorkshopsPage';
import { MockInterviewPage } from './pages/interview/MockInterviewPage';
import { CirclesPage } from './pages/circles/CirclesPage';
import { AssessmentsPage } from './pages/assessments/AssessmentsPage';
import { TermsPage } from './pages/legal/TermsPage';
import { PrivacyPolicyPage } from './pages/legal/PrivacyPolicyPage';
import { CookiePolicyPage } from './pages/legal/CookiePolicyPage';
import { ProtectedRoute } from './routes/ProtectedRoute';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000,
    },
  },
});

const AppRoutes: React.FC = () => {
  const { user, logout, wallet } = useAuth();

  const layoutUser = user
    ? {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        walletBalance: wallet?.balance ?? 50,
      }
    : null;

  return (
    <Routes>
      <Route element={<AppLayout user={layoutUser} onLogout={logout} />}>
        {/* Public Routes */}
        <Route path="/" element={user ? <Navigate to="/dashboard" replace /> : <HomePage />} />
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/mentors" element={<MentorDirectoryPage />} />
        <Route path="/mentors/:id" element={<PublicMentorProfilePage />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route path="/workshops" element={<WorkshopsPage />} />
        <Route path="/circles" element={<CirclesPage />} />
        <Route path="/assessments" element={<AssessmentsPage />} />
        <Route path="/mock-interview" element={<MockInterviewPage />} />
        <Route path="/verify" element={<VerifyCertificatePage />} />
        <Route path="/verify/:code" element={<VerifyCertificatePage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/privacy" element={<PrivacyPolicyPage />} />
        <Route path="/cookies" element={<CookiePolicyPage />} />
        <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
        <Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <RegisterPage />} />

        {/* Protected Authenticated Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/sessions"
          element={
            <ProtectedRoute>
              <SessionsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/chat"
          element={
            <ProtectedRoute>
              <ChatPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <NotificationsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/wallet"
          element={
            <ProtectedRoute>
              <WalletPage />
            </ProtectedRoute>
          }
        />

        {/* Administrator Governance - Protected & Role-Guarded */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />

        <Route path="/ai-tools" element={<AIToolsPage />} />
        <Route path="/ai/:tool" element={<AIToolsPage />} />
        <Route path="/ai/mentor-match" element={<AIToolsPage />} />
        <Route path="/ai/career-roadmap" element={<AIToolsPage />} />
        <Route path="/ai/resume-analyzer" element={<AIToolsPage />} />
        <Route path="/ai/skillbot" element={<AIToolsPage />} />
        <Route path="/ai-coach" element={<MockInterviewPage />} />
        <Route path="/challenges" element={<AssessmentsPage />} />

        <Route path="/community" element={<CommunityPage />} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <SocketProvider>
            <BrowserRouter>
              <AppRoutes />
            </BrowserRouter>
          </SocketProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;
