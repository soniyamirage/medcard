import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import DashboardPage from './pages/subscriber/DashboardPage';
import SubscriberPage from './pages/subscriber/SubscriberPage';
import ProfilePage from './pages/subscriber/ProfilePage';
import SubscriberSignup from './pages/subscriber/SubscriberSignup';
import ProviderRegisterPage from './pages/provider/ProviderRegisterPage';
import ProviderPaymentPage from './pages/provider/ProviderPaymentPage';
import SubscriberPaymentPage from './pages/subscriber/SubscriberPaymentPage';
import ProviderPublicProfilePage from './pages/subscriber/ProviderPublicProfilePage';
import ProviderDashboardPage from './pages/provider/ProviderDashboardPage';
import ProviderProfilePage from './pages/provider/ProviderProfilePage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import PrivateRoute from './auth/PrivateRoute';
import { AdminRoute, ProviderRoute, SubscriberRoute } from './auth/RoleBasedRoute';
import Login from './auth/Login';
import Register from './auth/Register';
import AdminForgotPasswordPage from './pages/admin/AdminForgotPasswordPage';
import AdminResetPasswordPage from './pages/admin/AdminResetPasswordPage';
import AdminVerifyEmailPage from './pages/admin/AdminVerifyEmailPage';

// Admin Master Pages
import Settings from './pages/masters/Settings';
import Activities from './pages/masters/Activities';
import ModuleMst from './pages/masters/ModuleMst';
import SubmoduleMst from './pages/masters/SubmoduleMst';
import Countries from './pages/masters/Countries';
import States from './pages/masters/States';
import Districts from './pages/masters/Districts';
import Cities from './pages/masters/Cities';
import ProviderTypeMst from './pages/masters/ProviderType';
import ProviderCategoryMst from './pages/masters/ProviderCategory';
import ProviderSubcategoryMst from './pages/masters/ProviderSubcategory';
import ProviderSuperSubcategoryMst from './pages/masters/ProviderSuperSubcategory';
import ProviderQualificationMst from './pages/masters/ProviderQualification';
import AdminProviders from './pages/masters/AdminProviders';
import AdminSubscribers from './pages/masters/AdminSubscribers';
import SubscriptionPlansMaster from './pages/masters/SubscriptionPlansMaster';
import ProviderPlansMaster from './pages/masters/ProviderPlansMaster';
import VerificationPage from './pages/admin/VerificationPage';
import ProviderVerificationPage from './pages/admin/ProviderVerificationPage';
import SubscriberVerificationPage from './pages/admin/SubscriberVerificationPage';

function App() {
  return (
    <Router>
      <Routes>
        {/* ==================== PUBLIC ROUTES ==================== */}
        <Route path="/" element={<LandingPage />} />
        
        {/* Provider Public Routes - Registration, Login & Payment */}
        <Route path="/provider/register" element={<ProviderRegisterPage />} />
        <Route path="/provider/payment" element={<ProviderPaymentPage />} />
        <Route path="/provider/login" element={<LoginPage />} />
        
        {/* Subscriber Public Routes - Registration, Login & Payment */}
        <Route path="/subscriber/signup" element={<SubscriberSignup />} />
        <Route path="/subscriber/payment" element={<SubscriberPaymentPage />} />
        <Route path="/subscriber/login" element={<LoginPage />} />
        
        {/* Generic Login/Register (redirects to subscriber by default) */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<LoginPage />} />
        
        {/* Password Reset Routes */}
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* ==================== ADMIN AUTH ROUTES ==================== */}
        <Route path="/admin/login" element={<Login />} />
        <Route path="/admin/register" element={<Register />} />
        <Route path="/admin/forgot-password" element={<AdminForgotPasswordPage />} />
        <Route path="/admin/reset-password" element={<AdminResetPasswordPage />} />
        <Route path="/admin/verify-email" element={<AdminVerifyEmailPage />} />

        {/* ==================== PROTECTED ADMIN ROUTES ==================== */}
        <Route path="/admin" element={
          <AdminRoute>
            <Navigate to="/admin/dashboard" replace />
          </AdminRoute>
        } />
        <Route path="/admin/dashboard" element={
          <AdminRoute>
            <AdminDashboardPage />
          </AdminRoute>
        } />
        <Route path="/admin/verifications" element={
          <AdminRoute>
            <Navigate to="/admin/verify-providers" replace />
          </AdminRoute>
        } />
        <Route path="/admin/verify-providers" element={
          <AdminRoute>
            <ProviderVerificationPage />
          </AdminRoute>
        } />
        <Route path="/admin/verify-subscribers" element={
          <AdminRoute>
            <SubscriberVerificationPage />
          </AdminRoute>
        } />
        <Route path="/admin/settings" element={
          <AdminRoute>
            <Settings />
          </AdminRoute>
        } />
        <Route path="/admin/activities" element={
          <AdminRoute>
            <Activities />
          </AdminRoute>
        } />
        <Route path="/admin/modules" element={
          <AdminRoute>
            <ModuleMst />
          </AdminRoute>
        } />
        <Route path="/admin/submodules" element={
          <AdminRoute>
            <SubmoduleMst />
          </AdminRoute>
        } />
        <Route path="/admin/countries" element={
          <AdminRoute>
            <Countries />
          </AdminRoute>
        } />
        <Route path="/admin/states" element={
          <AdminRoute>
            <States />
          </AdminRoute>
        } />
        <Route path="/admin/districts" element={
          <AdminRoute>
            <Districts />
          </AdminRoute>
        } />
        <Route path="/admin/cities" element={
          <AdminRoute>
            <Cities />
          </AdminRoute>
        } />
        <Route path="/admin/provider-types" element={
          <AdminRoute>
            <ProviderTypeMst />
          </AdminRoute>
        } />
        <Route path="/admin/provider-categories" element={
          <AdminRoute>
            <ProviderCategoryMst />
          </AdminRoute>
        } />
        <Route path="/admin/provider-subcategories" element={
          <AdminRoute>
            <ProviderSubcategoryMst />
          </AdminRoute>
        } />
        <Route path="/admin/provider-super-subcategories" element={
          <AdminRoute>
            <ProviderSuperSubcategoryMst />
          </AdminRoute>
        } />
        <Route path="/admin/provider-qualifications" element={
          <AdminRoute>
            <ProviderQualificationMst />
          </AdminRoute>
        } />        
        <Route path="/admin/providers" element={
          <AdminRoute>
            <AdminProviders />
          </AdminRoute>
        } />
        <Route path="/admin/subscribers" element={
          <AdminRoute>
            <AdminSubscribers />
          </AdminRoute>
        } />
        <Route path="/admin/subscription-plans" element={
          <AdminRoute>
            <SubscriptionPlansMaster />
          </AdminRoute>
        } />
        <Route path="/admin/provider-plans" element={
          <AdminRoute>
            <ProviderPlansMaster />
          </AdminRoute>
        } />

        {/* ==================== PROTECTED PROVIDER ROUTES ==================== */}
        <Route path="/provider/dashboard" element={
          <ProviderRoute>
            <ProviderDashboardPage />
          </ProviderRoute>
        } />
        <Route path="/provider/profile" element={
          <ProviderRoute>
            <ProviderProfilePage />
          </ProviderRoute>
        } />
        <Route path="/provider/appointments" element={
          <ProviderRoute>
            <ProviderDashboardPage />
          </ProviderRoute>
        } />
        <Route path="/provider/patients" element={
          <ProviderRoute>
            <ProviderDashboardPage />
          </ProviderRoute>
        } />
        <Route path="/provider/billing" element={
          <ProviderRoute>
            <ProviderDashboardPage />
          </ProviderRoute>
        } />

        {/* ==================== PROTECTED SUBSCRIBER ROUTES ==================== */}
        <Route path="/dashboard" element={
          <SubscriberRoute>
            <DashboardPage />
          </SubscriberRoute>
        } />
        <Route path="/dashboard/providers" element={
          <SubscriberRoute>
            <SubscriberPage />
          </SubscriberRoute>
        } />
        <Route path="/dashboard/providers/:providerCode" element={
          <SubscriberRoute>
            <ProviderPublicProfilePage />
          </SubscriberRoute>
        } />
        <Route path="/dashboard/appointments" element={
          <SubscriberRoute>
            <DashboardPage />
          </SubscriberRoute>
        } />
        <Route path="/dashboard/card" element={
          <SubscriberRoute>
            <DashboardPage />
          </SubscriberRoute>
        } />
        <Route path="/dashboard/wallet" element={
          <SubscriberRoute>
            <DashboardPage />
          </SubscriberRoute>
        } />
        <Route path="/dashboard/profile" element={
          <SubscriberRoute>
            <ProfilePage />
          </SubscriberRoute>
        } />

      </Routes>
    </Router>
  );
}

export default App;
