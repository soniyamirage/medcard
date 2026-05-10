import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Home,
  Search,
  Calendar,
  User,
  Wallet,
  CreditCard,
  Activity,
  MapPin,
  Clock,
  CheckCircle,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatCard from '../../components/ui/StatCard';
import Card, { CardHeader } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { useAuth } from '../../auth/AuthContext';
import { getSubscriberDashboard } from '../../services/subscriberApi';

const navigation = [
  { name: 'Dashboard', path: '/dashboard', icon: Home },
  { name: 'Find Providers', path: '/dashboard/providers', icon: Search },
  { name: 'Appointments', path: '/dashboard/appointments', icon: Calendar },
  { name: 'My Card', path: '/dashboard/card', icon: CreditCard },
  { name: 'Wallet', path: '/dashboard/wallet', icon: Wallet },
  { name: 'Profile', path: '/dashboard/profile', icon: User },
];

export default function DashboardPage() {
  const { subscriberData, token } = useAuth();
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Get subscriber data from context or localStorage
  const getSubscriberInfo = () => {
    if (subscriberData) return subscriberData;
    const stored = localStorage.getItem('subscriber_data');
    return stored ? JSON.parse(stored) : null;
  };

  const isAuthenticated = () => {
    return token || localStorage.getItem('access_token');
  };

  useEffect(() => {
    // Redirect if not logged in - check both context and localStorage
    if (!isAuthenticated()) {
      navigate('/subscriber/login');
      return;
    }

    const subscriber = getSubscriberInfo();
    if (!subscriber) {
      navigate('/subscriber/login');
      return;
    }

    const fetchDashboardData = async () => {
      const subscriber = getSubscriberInfo();
      try {
        setLoading(true);
        const data = await getSubscriberDashboard(subscriber.subscriber_code);
        setDashboardData(data);
        setError(null);
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err);
        setError('Failed to load dashboard data. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [navigate]);

  // Get current subscriber info for rendering
  const currentSubscriber = getSubscriberInfo();

  if (loading) {
    return (
      <DashboardLayout navigation={navigation} userType="subscriber">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
          <span className="ml-2 text-secondary-600">Loading dashboard...</span>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout navigation={navigation} userType="subscriber">
        <div className="flex flex-col items-center justify-center h-64">
          <AlertCircle className="w-12 h-12 text-error-500 mb-4" />
          <p className="text-secondary-600">{error}</p>
          <Button onClick={() => window.location.reload()} className="mt-4">
            Retry
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  const subscriber = dashboardData?.subscriber || currentSubscriber;
  const subscription = dashboardData?.subscription || {};
  const stats = dashboardData?.stats || {};
  const appointments = dashboardData?.appointments || [];
  const planInfo = subscription.plan_info || currentSubscriber?.plan_info || {};

  // Format subscriber name
  const subscriberName = subscriber?.full_name || 
    `${subscriber?.firstname || ''} ${subscriber?.lastname || ''}`.trim() || 
    'Subscriber';

  // Determine subscription status
  const isSubscriptionActive = subscription.is_active !== false;
  const daysUntilExpiry = subscription.days_until_expiry;

  return (
    <DashboardLayout navigation={navigation} userType="subscriber">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-secondary-900 mb-2">
            Welcome back, {subscriberName.split(' ')[0]}
          </h1>
          <p className="text-secondary-600">
            Here's your healthcare overview for today
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Active Subscription"
            value={planInfo?.plan_name || subscription.plan_code || 'N/A'}
            icon={isSubscriptionActive ? CheckCircle : AlertCircle}
            iconColor={isSubscriptionActive ? "bg-success-100 text-success-600" : "bg-warning-100 text-warning-600"}
          />
          <StatCard
            title="Total Savings"
            value={`₹${stats.total_savings?.toLocaleString() || 0}`}
            change={stats.total_paid ? `₹${stats.total_paid.toLocaleString()} paid` : null}
            changeType="neutral"
            icon={Wallet}
            iconColor="bg-primary-100 text-primary-600" 
          />
          <StatCard
            title="Family Members"
            value={subscription.family_count || 0}
            change={subscription.free_member_limit ? `of ${subscription.free_member_limit} allowed` : null}
            changeType="neutral"
            icon={User}
            iconColor="bg-warning-100 text-warning-600"
          />
          <StatCard
            title="Days Until Renewal"
            value={daysUntilExpiry !== null ? daysUntilExpiry : 'N/A'}
            change={subscription.expiry_date ? `Expires: ${subscription.expiry_date}` : null}
            changeType={daysUntilExpiry && daysUntilExpiry < 30 ? "negative" : "neutral"}
            icon={Calendar}
            iconColor="bg-success-100 text-success-600"
          />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader
                title="Upcoming Appointments"
                subtitle="Your scheduled healthcare visits"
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
                            {appointment.provider}
                          </h4>
                          <Badge
                            variant={
                              appointment.status === 'confirmed' ? 'success' : 'warning'
                            }
                            size="sm"
                          >
                            {appointment.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-secondary-600 mb-3">
                          {appointment.specialty}
                        </p>
                        <div className="flex flex-wrap gap-4 text-sm text-secondary-600">
                          <div className="flex items-center space-x-1">
                            <Clock className="w-4 h-4" />
                            <span>{appointment.date}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <MapPin className="w-4 h-4" />
                            <span>{appointment.location}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2 ml-4">
                        <Button size="sm" variant="outline">
                          Reschedule
                        </Button>
                        <Button size="sm" variant="primary">
                          View Details
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Calendar className="w-12 h-12 mx-auto text-secondary-300 mb-4" />
                  <p className="text-secondary-600">No upcoming appointments</p>
                  <Button 
                    variant="primary" 
                    size="sm" 
                    className="mt-4"
                    onClick={() => navigate('/dashboard/providers')}
                  >
                    Find a Provider
                  </Button>
                </div>
              )}

              {appointments.length > 0 && (
                <div className="mt-6">
                  <Button variant="outline" fullWidth>
                    View All Appointments
                  </Button>
                </div>
              )}
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader title="Quick Actions" />
              <div className="space-y-3">
                <Button 
                  variant="primary" 
                  fullWidth 
                  className="justify-start"
                  onClick={() => navigate('/dashboard/providers')}
                >
                  <Search className="w-5 h-5 mr-3" />
                  Find Provider
                </Button>
                <Button variant="outline" fullWidth className="justify-start">
                  <Calendar className="w-5 h-5 mr-3" />
                  Book Appointment
                </Button>
                <Button variant="outline" fullWidth className="justify-start">
                  <CreditCard className="w-5 h-5 mr-3" />
                  View My Card
                </Button>
              </div>
            </Card>

            <Card>
              <CardHeader title="Your Subscription" />
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-secondary-700">
                      Plan
                    </span>
                    <span className="text-sm font-semibold text-secondary-900">
                      {planInfo?.plan_name || subscription.plan_code || 'N/A'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-secondary-700">
                      Members
                    </span>
                    <span className="text-sm font-semibold text-secondary-900">
                      {subscription.family_count || 0} of {subscription.free_member_limit || 'N/A'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-secondary-700">
                      Status
                    </span>
                    <Badge variant={isSubscriptionActive ? 'success' : 'warning'} size="sm">
                      {isSubscriptionActive ? 'Active' : 'Expired'}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-secondary-700">
                      Renewal
                    </span>
                    <span className="text-sm font-semibold text-secondary-900">
                      {subscription.expiry_date || 'N/A'}
                    </span>
                  </div>
                </div>
                <Button variant="outline" fullWidth size="sm">
                  Manage Subscription
                </Button>
              </div>
            </Card>

            <Card className="bg-gradient-to-br from-primary-50 to-primary-100 border-primary-200">
              <div className="text-center">
                <div className="w-12 h-12 bg-primary-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Wallet className="w-6 h-6 text-white" />
                </div>
                <h4 className="font-semibold text-secondary-900 mb-2">
                  Total Savings
                </h4>
                <p className="text-3xl font-bold text-primary-600 mb-4">
                  ₹{stats.total_savings?.toLocaleString() || 0}
                </p>
                <p className="text-sm text-secondary-700">
                  You've saved this much with MEDCARD
                </p>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
