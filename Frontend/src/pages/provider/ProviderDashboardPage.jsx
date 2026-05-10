import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Home,
  User,
  Calendar,
  CreditCard,
  Activity,
  MapPin,
  Clock,
  CheckCircle,
  AlertCircle,
  Loader2,
  Building2,
  Users,
  Star,
  Wallet,
  Briefcase,
  Settings,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatCard from '../../components/ui/StatCard';
import Card, { CardHeader } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { useAuth } from '../../auth/AuthContext';
import { getProviderDashboard, validateProviderSession } from '../../services/providerApi';

const navigation = [
  { name: 'Dashboard', path: '/provider/dashboard', icon: Home },
  { name: 'Appointments', path: '/provider/appointments', icon: Calendar },
  { name: 'Patients', path: '/provider/patients', icon: Users },
  { name: 'Billing', path: '/provider/billing', icon: CreditCard },
  { name: 'Profile', path: '/provider/profile', icon: User },
];

export default function ProviderDashboardPage() {
  const { token, userRole, providerData, isActiveProvider, logout } = useAuth();
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Enhanced authentication check
  const checkAuthentication = () => {
    // Check if user is logged in with provider role
    if (!token || userRole !== 'provider') {
      console.log('Not authenticated as provider');
      navigate('/provider/login');
      return false;
    }

    // Check if provider data exists
    if (!providerData) {
      console.log('No provider data found');
      navigate('/provider/login');
      return false;
    }

    // Check if provider account is active
    if (!isActiveProvider()) {
      console.log('Provider account not active');
      setError('Your account is not active. Please contact support or complete the activation process.');
      return false;
    }

    return true;
  };

  useEffect(() => {
    const initializeDashboard = async () => {
      try {
        setLoading(true);
        setError(null);

        // Check authentication first
        if (!checkAuthentication()) {
          return;
        }

        // Validate session and get fresh provider data
        const sessionProvider = validateProviderSession();
        if (!sessionProvider) {
          navigate('/provider/login');
          return;
        }

        // Fetch dashboard data
        const data = await getProviderDashboard(providerData.provider_code);
        setDashboardData(data);

      } catch (err) {
        console.error('Failed to load dashboard:', err);
        
        // Handle specific authentication errors
        if (err.message.includes('Authentication') || err.message.includes('not active') || err.message.includes('not verified')) {
          logout();
          return;
        }
        
        setError(err.message || 'Failed to load dashboard data. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    initializeDashboard();
  }, [navigate, token, userRole, providerData]);

  const currentProvider = dashboardData?.provider || providerData;

  if (loading) {
    return (
      <DashboardLayout navigation={navigation} userType="provider">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
          <span className="ml-2 text-secondary-600">Loading dashboard...</span>
        </div>
      </DashboardLayout>
    );
  }

  if (error && !currentProvider) {
    return (
      <DashboardLayout navigation={navigation} userType="provider">
        <div className="flex flex-col items-center justify-center h-64">
          <AlertCircle className="w-12 h-12 text-error-500 mb-4" />
          <p className="text-secondary-600 text-center">{error}</p>
          <div className="flex gap-2 mt-4">
            <Button onClick={() => window.location.reload()}>
              Retry
            </Button>
            {error.includes('account') && (
              <Button variant="outline" onClick={() => logout()}>
                Login Again
              </Button>
            )}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const provider = currentProvider;
  const subscription = dashboardData?.subscription || {};
  const stats = dashboardData?.stats || {};
  const appointments = dashboardData?.appointments || [];
  const planInfo = subscription.plan_info || provider?.plan_info || {};

  // Format provider name
  const providerName = provider?.full_name ||
    `${provider?.firstname || ''} ${provider?.lastname || ''}`.trim() ||
    'Provider';

  // Determine plan status
  const isPlanActive = subscription.is_active !== false;
  const daysUntilExpiry = subscription.days_until_expiry;

  return (
    <DashboardLayout navigation={navigation} userType="provider">
      <div className="space-y-6">
        {/* Welcome header */}
        <div>
          <h1 className="text-3xl font-bold text-secondary-900 mb-2">
            Welcome back, {providerName.split(' ')[0] || 'Provider'}
          </h1>
          <p className="text-secondary-600">
            {provider?.facility_name && (
              <span className="font-medium">{provider.facility_name}</span>
            )}
            {provider?.facility_name && ' — '}
            Here's your practice overview for today
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Subscription Plan"
            value={planInfo?.plan_name || subscription.plan_code || 'No Plan'}
            icon={isPlanActive ? CheckCircle : AlertCircle}
            iconColor={isPlanActive ? "bg-success-100 text-success-600" : "bg-warning-100 text-warning-600"}
          />
          <StatCard
            title="Total Patients"
            value={stats.total_patients || 0}
            icon={Users}
            iconColor="bg-primary-100 text-primary-600"
          />
          <StatCard
            title="Appointments"
            value={stats.total_appointments || 0}
            icon={Calendar}
            iconColor="bg-warning-100 text-warning-600"
          />
          <StatCard
            title="Days Until Renewal"
            value={daysUntilExpiry !== null && daysUntilExpiry !== undefined ? daysUntilExpiry : '—'}
            change={subscription.expiry_date ? `Expires: ${subscription.expiry_date}` : null}
            changeType={daysUntilExpiry && daysUntilExpiry < 30 ? "negative" : "neutral"}
            icon={Clock}
            iconColor="bg-success-100 text-success-600"
          />
        </div>

        {/* Main content grid */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Appointments section */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader
                title="Upcoming Appointments"
                subtitle="Your scheduled patient visits"
              />

              {appointments.length > 0 ? (
                <div className="space-y-4">
                  {appointments.map((appointment, index) => (
                    <div
                      key={index}
                      className="flex items-start justify-between p-4 border border-secondary-200 rounded-lg hover:border-primary-300 transition-colors"
                    >
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h4 className="font-semibold text-secondary-900">
                            {appointment.patient_name || 'Patient'}
                          </h4>
                          <Badge
                            variant={appointment.status === 'confirmed' ? 'success' : 'warning'}
                            size="sm"
                          >
                            {appointment.status}
                          </Badge>
                        </div>
                        <div className="flex flex-wrap gap-4 text-sm text-secondary-600">
                          <div className="flex items-center space-x-1">
                            <Clock className="w-4 h-4" />
                            <span>{appointment.date}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Activity className="w-4 h-4" />
                            <span>{appointment.type || 'Consultation'}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2 ml-4">
                        <Button size="sm" variant="primary">
                          View
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Calendar className="w-12 h-12 mx-auto text-secondary-300 mb-4" />
                  <p className="text-secondary-600">No upcoming appointments</p>
                  <p className="text-sm text-secondary-400 mt-1">Appointments will appear here once patients book visits</p>
                </div>
              )}
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader title="Quick Actions" />
              <div className="space-y-3">
                <Button
                  variant="primary"
                  fullWidth
                  className="justify-start"
                  onClick={() => navigate('/provider/profile')}
                >
                  <User className="w-5 h-5 mr-3" />
                  View Profile
                </Button>
                <Button variant="outline" fullWidth className="justify-start">
                  <Calendar className="w-5 h-5 mr-3" />
                  Manage Schedule
                </Button>
                <Button variant="outline" fullWidth className="justify-start">
                  <CreditCard className="w-5 h-5 mr-3" />
                  Billing & Payments
                </Button>
              </div>
            </Card>

            {/* Subscription Info */}
            <Card>
              <CardHeader title="Your Subscription" />
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-secondary-700">Plan</span>
                    <span className="text-sm font-semibold text-secondary-900">
                      {planInfo?.plan_name || subscription.plan_code || 'No Plan'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-secondary-700">Billing</span>
                    <span className="text-sm font-semibold text-secondary-900">
                      {subscription.billing_status || 'Unknown'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-secondary-700">Status</span>
                    <Badge variant={isPlanActive ? 'success' : 'warning'} size="sm">
                      {isPlanActive ? 'Active' : 'Expired'}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-secondary-700">Renewal</span>
                    <span className="text-sm font-semibold text-secondary-900">
                      {subscription.expiry_date || '—'}
                    </span>
                  </div>
                </div>
                <Button variant="outline" fullWidth size="sm">
                  Manage Subscription
                </Button>
              </div>
            </Card>

            {/* Practice Info */}
            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Building2 className="w-6 h-6 text-white" />
                </div>
                <h4 className="font-semibold text-secondary-900 mb-1">
                  {provider?.facility_name || 'Your Practice'}
                </h4>
                <p className="text-sm text-secondary-600 mb-2">
                  {provider?.provider_type_name || provider?.provider_cat_name || ''}
                </p>
                {provider?.city_name && (
                  <div className="flex items-center justify-center text-sm text-secondary-500">
                    <MapPin className="w-4 h-4 mr-1" />
                    {provider.city_name}
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
