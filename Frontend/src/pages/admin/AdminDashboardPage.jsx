import { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Users,
  Stethoscope,
  FileCheck,
  Settings,
  TrendingUp,
  UserCheck,
  Calendar,
  DollarSign,
  Clock,
  CheckCircle,
  XCircle,
  Globe,
  Layers,
  Box,
  Activity,
  CreditCard,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import AdminLayout from './AdminLayout';
import StatCard from '../../components/ui/StatCard';
import Card, { CardHeader } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import api from '../../utils/domain';

export default function AdminDashboardPage() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/admin/dashboard-stats/');
      setDashboardData(response.data);
    } catch (err) {
      console.error('Error fetching dashboard stats:', err);
      setError(err.response?.data?.error || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <Loader2 className="w-12 h-12 text-primary-600 animate-spin mx-auto mb-4" />
            <p className="text-secondary-600">Loading dashboard data...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  // Error state
  if (error) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <AlertCircle className="w-12 h-12 text-error-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-secondary-900 mb-2">
              Failed to Load Dashboard
            </h3>
            <p className="text-secondary-600 mb-4">{error}</p>
            <Button onClick={fetchDashboardStats} variant="primary">
              Retry
            </Button>
          </div>
        </div>
      </AdminLayout>
    );
  }

  // No data state
  if (!dashboardData) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <p className="text-secondary-600">No dashboard data available</p>
        </div>
      </AdminLayout>
    );
  }

  const { stats, revenueOverview, subscriptionDistribution, pendingApprovals, recentActivity, platformStats } = dashboardData;

  // Calculate total revenue for last 7 days
  const totalLastWeekRevenue = revenueOverview.subscriptionRevenue + 
                                 revenueOverview.providerCommissions + 
                                 revenueOverview.otherIncome;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-secondary-900 mb-2">Admin Dashboard</h1>
          <p className="text-secondary-600">
            Platform overview and management controls
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Subscribers"
            value={stats.totalSubscribers.value.toLocaleString()}
            change={stats.totalSubscribers.change}
            changeType={stats.totalSubscribers.growth >= 0 ? "positive" : "negative"}
            icon={Users}
            iconColor="bg-primary-100 text-primary-600"
          />
          <StatCard
            title="Active Providers"
            value={stats.activeProviders.value.toString()}
            change={stats.activeProviders.change}
            changeType={stats.activeProviders.growth >= 0 ? "positive" : "neutral"}
            icon={Stethoscope}
            iconColor="bg-success-100 text-success-600"
          />
          <StatCard
            title="Total Revenue"
            value={`$${(stats.totalRevenue.value / 1000).toFixed(1)}K`}
            change={stats.totalRevenue.change}
            changeType={stats.totalRevenue.growth >= 0 ? "positive" : "negative"}
            icon={DollarSign}
            iconColor="bg-warning-100 text-warning-600"
          />
          <StatCard
            title="Pending Approvals"
            value={stats.pendingApprovals.value.toString()}
            change={stats.pendingApprovals.change}
            changeType="neutral"
            icon={FileCheck}
            iconColor="bg-error-100 text-error-600"
          />
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader title="Revenue Overview" subtitle="Last 7 days" />
            <div className="space-y-4">
              {[
                { 
                  label: 'Subscription Revenue', 
                  amount: `$${revenueOverview.subscriptionRevenue.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`, 
                  percentage: totalLastWeekRevenue > 0 ? (revenueOverview.subscriptionRevenue / totalLastWeekRevenue) * 100 : 0 
                },
                { 
                  label: 'Provider Commissions', 
                  amount: `$${revenueOverview.providerCommissions.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`, 
                  percentage: totalLastWeekRevenue > 0 ? (revenueOverview.providerCommissions / totalLastWeekRevenue) * 100 : 0 
                },
                { 
                  label: 'Other Income', 
                  amount: `$${revenueOverview.otherIncome.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`, 
                  percentage: totalLastWeekRevenue > 0 ? (revenueOverview.otherIncome / totalLastWeekRevenue) * 100 : 0 
                },
              ].map((item, index) => (
                <div key={index}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-secondary-700">
                      {item.label}
                    </span>
                    <span className="text-sm font-semibold text-secondary-900">
                      {item.amount}
                    </span>
                  </div>
                  <div className="w-full bg-secondary-200 rounded-full h-2">
                    <div
                      className="bg-primary-600 h-2 rounded-full transition-all"
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Subscription Distribution"
              subtitle="Current active plans"
            />
            <div className="space-y-4">
              {subscriptionDistribution.length > 0 ? (
                subscriptionDistribution.map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full ${
                        index === 0 ? 'bg-primary-600' : 
                        index === 1 ? 'bg-success-600' : 
                        'bg-warning-600'
                      }`} />
                      <span className="text-sm font-medium text-secondary-700">
                        {item.plan}
                      </span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold text-secondary-900">
                        {item.count.toLocaleString()}
                      </div>
                      <div className="text-xs text-secondary-500">
                        {item.percentage}%
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-sm text-secondary-500 text-center py-4">
                  No subscription data available
                </div>
              )}
            </div>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card className="h-full flex flex-col">
              <CardHeader
                title="Pending Provider Approvals"
                subtitle="Review and verify new providers"
                action={
                  <Button size="sm" variant="outline">
                    View All
                  </Button>
                }
              />

              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 flex-1">
                {pendingApprovals.length > 0 ? (
                  pendingApprovals.map((provider) => (
                    <div
                      key={provider.id}
                      className="flex items-center justify-between p-4 border border-secondary-200 rounded-lg hover:border-primary-300 transition-colors"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                          <Stethoscope className="w-6 h-6 text-primary-600" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-secondary-900 mb-1">
                            {provider.name}
                          </h4>
                          <p className="text-sm text-secondary-600">
                            {provider.specialty}
                          </p>
                          <div className="flex items-center space-x-3 mt-1">
                            <span className="text-xs text-secondary-500 flex items-center">
                              <Clock className="w-3 h-3 mr-1" />
                              {provider.submittedDate}
                            </span>
                            {provider.documentsComplete ? (
                              <Badge variant="success" size="sm">
                                Documents Complete
                              </Badge>
                            ) : (
                              <Badge variant="warning" size="sm">
                                Pending Documents
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">
                          <XCircle className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="primary">
                          <CheckCircle className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-sm text-secondary-500 text-center py-8">
                    No pending provider approvals
                  </div>
                )}
              </div>
            </Card>
          </div>

          <div>
            <Card className="h-full flex flex-col">
              <CardHeader title="Recent Activity" />
              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 flex-1">
                {recentActivity.length > 0 ? (
                  recentActivity.map((activity, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <div
                        className={`
                          w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0
                          ${
                            activity.type === 'subscription'
                              ? 'bg-primary-100'
                              : activity.type === 'provider'
                              ? 'bg-success-100'
                              : 'bg-warning-100'
                          }
                        `}
                      >
                        {activity.type === 'subscription' ? (
                          <UserCheck
                            className={`w-4 h-4 ${
                              activity.type === 'subscription'
                                ? 'text-primary-600'
                                : 'text-secondary-600'
                            }`}
                          />
                        ) : activity.type === 'provider' ? (
                          <Stethoscope className="w-4 h-4 text-success-600" />
                        ) : (
                          <Calendar className="w-4 h-4 text-warning-600" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-secondary-900">
                          {activity.message}
                        </p>
                        <p className="text-xs text-secondary-600 mt-0.5">
                          {activity.user}
                        </p>
                        <p className="text-xs text-secondary-500 mt-0.5">
                          {activity.time}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-sm text-secondary-500 text-center py-4">
                    No recent activity
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <Card className="text-center p-6">
            <TrendingUp className="w-12 h-12 text-primary-600 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-secondary-900 mb-2">
              {platformStats.uptime}%
            </h3>
            <p className="text-sm text-secondary-600">Platform Uptime</p>
          </Card>

          <Card className="text-center p-6">
            <Users className="w-12 h-12 text-success-600 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-secondary-900 mb-2">
              {platformStats.avgRating}/5
            </h3>
            <p className="text-sm text-secondary-600">Avg. User Rating</p>
          </Card>

          <Card className="text-center p-6">
            <Layers className="w-12 h-12 text-warning-600 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-secondary-900 mb-2">
              {platformStats.modules + platformStats.submodules + platformStats.activities}
            </h3>
            <p className="text-sm text-secondary-600">Total System Components</p>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
