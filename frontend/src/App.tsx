import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { ProtectedRoute } from './components/common/ProtectedRoute';

// Public Pages
import { HomePage } from './pages/HomePage';
import { FindRepairersPage } from './pages/FindRepairersPage';
import { RepairerProfilePage } from './pages/RepairerProfilePage';
import { AIRepairPage } from './pages/AIRepairPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { AboutPage } from './pages/AboutPage';
import { SustainabilityPage } from './pages/SustainabilityPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { VerifyEmailPage } from './pages/VerifyEmailPage';

// Customer Protected Pages
import { NewRequestPage } from './pages/NewRequestPage';
import { CustomerDashboardPage } from './pages/CustomerDashboardPage';
import { CustomerProfilePage } from './pages/customer/CustomerProfilePage';
import { CustomerBookingsPage } from './pages/customer/CustomerBookingsPage';
import { CustomerFavouritesPage } from './pages/customer/CustomerFavouritesPage';
import { CustomerNotificationsPage } from './pages/customer/CustomerNotificationsPage';
import { CustomerReviewsPage } from './pages/customer/CustomerReviewsPage';

// Repairer Protected Pages
import { RepairerDashboardPage } from './pages/RepairerDashboardPage';
import { RepairerProfileEditPage } from './pages/repairer/RepairerProfileEditPage';
import { RepairerServicesPage } from './pages/repairer/RepairerServicesPage';
import { RepairerPricingPage } from './pages/repairer/RepairerPricingPage';
import { RepairerRequestsPage } from './pages/repairer/RepairerRequestsPage';
import { RepairerBookingsPage } from './pages/repairer/RepairerBookingsPage';
import { RepairerReviewsPage } from './pages/repairer/RepairerReviewsPage';

// Admin Protected Pages
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminRepairersPage } from './pages/admin/AdminRepairersPage';
import { AdminVerificationsPage } from './pages/admin/AdminVerificationsPage';
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';

export function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen flex flex-col bg-[#F0F1EB] text-[#242721] selection:bg-[#E2EF9E] selection:text-[#3E4B18]">
          <Navbar />
          <main className="flex-1">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/repairers" element={<FindRepairersPage />} />
              <Route path="/find-repairers" element={<FindRepairersPage />} />
              <Route path="/repairers/:id" element={<RepairerProfilePage />} />
              <Route path="/repairer/:id" element={<RepairerProfilePage />} />
              <Route path="/categories" element={<CategoriesPage />} />
              <Route path="/how-it-works" element={<HowItWorksPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/sustainability" element={<SustainabilityPage />} />
              <Route path="/ai-repair" element={<AIRepairPage />} />
              
              {/* Authentication Routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/verify-email" element={<VerifyEmailPage />} />

              {/* Customer Protected Routes */}
              <Route
                path="/requests/new"
                element={
                  <ProtectedRoute allowedRoles={['customer']}>
                    <NewRequestPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/customer/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['customer']}>
                    <CustomerDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/customer/profile"
                element={
                  <ProtectedRoute allowedRoles={['customer']}>
                    <CustomerProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/customer/bookings"
                element={
                  <ProtectedRoute allowedRoles={['customer']}>
                    <CustomerBookingsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/customer/favourites"
                element={
                  <ProtectedRoute allowedRoles={['customer']}>
                    <CustomerFavouritesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/customer/notifications"
                element={
                  <ProtectedRoute allowedRoles={['customer']}>
                    <CustomerNotificationsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/customer/reviews"
                element={
                  <ProtectedRoute allowedRoles={['customer']}>
                    <CustomerReviewsPage />
                  </ProtectedRoute>
                }
              />
              {/* Customer legacy redirect */}
              <Route path="/dashboard/customer" element={<Navigate to="/customer/dashboard" replace />} />

              {/* Repairer Protected Routes */}
              <Route
                path="/repairer/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['repairer']}>
                    <RepairerDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/repairer/profile/edit"
                element={
                  <ProtectedRoute allowedRoles={['repairer']}>
                    <RepairerProfileEditPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/repairer/services"
                element={
                  <ProtectedRoute allowedRoles={['repairer']}>
                    <RepairerServicesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/repairer/pricing"
                element={
                  <ProtectedRoute allowedRoles={['repairer']}>
                    <RepairerPricingPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/repairer/requests"
                element={
                  <ProtectedRoute allowedRoles={['repairer']}>
                    <RepairerRequestsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/repairer/bookings"
                element={
                  <ProtectedRoute allowedRoles={['repairer']}>
                    <RepairerBookingsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/repairer/reviews"
                element={
                  <ProtectedRoute allowedRoles={['repairer']}>
                    <RepairerReviewsPage />
                  </ProtectedRoute>
                }
              />
              {/* Repairer legacy redirect */}
              <Route path="/dashboard/repairer" element={<Navigate to="/repairer/dashboard" replace />} />

              {/* Admin Protected Routes */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminUsersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/repairers"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminRepairersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/verifications"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminVerificationsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/categories"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminCategoriesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/reports"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminReportsPage />
                  </ProtectedRoute>
                }
              />
              {/* Admin legacy redirect */}
              <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />

              {/* Catch-all */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
