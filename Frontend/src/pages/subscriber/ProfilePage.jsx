import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Home,
  Search,
  Calendar,
  User,
  Wallet,
  CreditCard,
  MapPin,
  Mail,
  Phone,
  Edit2,
  Save,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card, { CardHeader } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { useAuth } from '../../auth/AuthContext';
import { getSubscriberProfile, updateSubscriberProfile } from '../../services/subscriberApi';
import { getGenderLabel } from '../../utils/enums';

const navigation = [
  { name: 'Dashboard', path: '/dashboard', icon: Home },
  { name: 'Find Providers', path: '/dashboard/providers', icon: Search },
  { name: 'Appointments', path: '/dashboard/appointments', icon: Calendar },
  { name: 'My Card', path: '/dashboard/card', icon: CreditCard },
  { name: 'Wallet', path: '/dashboard/wallet', icon: Wallet },
  { name: 'Profile', path: '/dashboard/profile', icon: User },
];

export default function ProfilePage() {
  const { subscriberData, token, updateSubscriberData } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});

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
    if (!isAuthenticated()) {
      navigate('/subscriber/login');
      return;
    }

    const subscriber = getSubscriberInfo();
    if (!subscriber) {
      navigate('/subscriber/login');
      return;
    }

    const fetchProfile = async () => {
      try {
        setLoading(true);
        const data = await getSubscriberProfile(subscriber.subscriber_code);
        setProfile(data);
        setFormData({
          subscriber_firstname: data.firstname || '',
          subscriber_middlename: data.middlename || '',
          subscriber_lastname: data.lastname || '',
          email: data.email || '',
          mobile: data.mobile || '',
          address1: data.address1 || '',
          address2: data.address2 || '',
          landmark: data.landmark || '',
        });
        setError(null);
      } catch (err) {
        console.error('Failed to fetch profile:', err);
        setError('Failed to load profile data.');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    const subscriber = getSubscriberInfo();
    if (!subscriber) return;
    try {
      setSaving(true);
      const updatedData = await updateSubscriberProfile(
        subscriber.subscriber_code,
        formData
      );
      setProfile({ ...profile, ...updatedData });
      updateSubscriberData({ ...subscriber, ...formData });
      setIsEditing(false);
      setError(null);
    } catch (err) {
      console.error('Failed to update profile:', err);
      setError('Failed to save changes. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout navigation={navigation} userType="subscriber">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
          <span className="ml-2 text-secondary-600">Loading profile...</span>
        </div>
      </DashboardLayout>
    );
  }

  if (error && !profile) {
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
  
  const planInfo = profile?.plan_info || {};

  return (
    <DashboardLayout navigation={navigation} userType="subscriber">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-secondary-900 mb-2">
              My Profile
            </h1>
            <p className="text-secondary-600">
              Manage your personal information and subscription
            </p>
          </div>
          {!isEditing ? (
            <Button variant="outline" onClick={() => setIsEditing(true)}>
              <Edit2 className="w-4 h-4 mr-2" />
              Edit Profile
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setIsEditing(false)}>
                Cancel
              </Button>
              <Button variant="primary" onClick={handleSave} loading={saving}>
                <Save className="w-4 h-4 mr-2" />
                Save Changes
              </Button>
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-md">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Profile Card */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader title="Personal Information" />
              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  label="First Name"
                  name="subscriber_firstname"
                  value={formData.subscriber_firstname}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                />
                <Input
                  label="Middle Name"
                  name="subscriber_middlename"
                  value={formData.subscriber_middlename}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                />
                <Input
                  label="Last Name"
                  name="subscriber_lastname"
                  value={formData.subscriber_lastname}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                />
                <Input
                  label="Date of Birth"
                  value={profile?.dob || 'Not set'}
                  disabled
                />
                <Input
                  label="Gender"
                  value={getGenderLabel(profile?.gender)}
                  disabled
                />
              </div>
            </Card>

            <Card>
              <CardHeader title="Contact Information" />
              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  label="Email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  icon={<Mail className="w-4 h-4" />}
                />
                <Input
                  label="Mobile"
                  name="mobile"
                  value={formData.mobile}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  icon={<Phone className="w-4 h-4" />}
                />
              </div>
            </Card>

            <Card>
              <CardHeader title="Address" />
              <div className="space-y-4">
                <Input
                  label="Address Line 1"
                  name="address1"
                  value={formData.address1}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  icon={<MapPin className="w-4 h-4" />}
                />
                <Input
                  label="Address Line 2"
                  name="address2"
                  value={formData.address2}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                />
                <Input
                  label="Landmark"
                  name="landmark"
                  value={formData.landmark}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                />
                <div className="grid md:grid-cols-3 gap-4">
                  <Input
                    label="City"
                    value={profile?.city_name || profile?.city_code || 'N/A'}
                    disabled
                  />
                  <Input
                    label="State"
                    value={profile?.state_name || profile?.state_code || 'N/A'}
                    disabled
                  />
                  <Input
                    label="Country"
                    value={profile?.country_name || profile?.country_code || 'N/A'}
                    disabled
                  />
                </div>
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Subscription Card */}
            <Card className="bg-gradient-to-br from-primary-50 to-primary-100 border-primary-200">
              <div className="text-center">
                <Badge variant="primary" className="mb-4">
                  {planInfo?.plan_name || profile?.subscription_plan_code || 'N/A'}
                </Badge>
                <h3 className="text-lg font-semibold text-secondary-900 mb-2">
                  Subscription Details
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-secondary-600">Plan Code</span>
                    <span className="font-medium">{profile?.subscription_plan_code || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-secondary-600">Start Date</span>
                    <span className="font-medium">{profile?.plan_start_date || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-secondary-600">Expiry Date</span>
                    <span className="font-medium">{profile?.plan_expiry_date || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-secondary-600">Family Members</span>
                    <span className="font-medium">{profile?.family_count || 0}</span>
                  </div>
                </div>
              </div>
            </Card>

            {/* Subscriber Code Card */}
            <Card>
              <CardHeader title="Subscriber ID" />
              <div className="text-center">
                <p className="text-2xl font-mono font-bold text-primary-600">
                  {profile?.subscriber_code}
                </p>
                <p className="text-sm text-secondary-500 mt-2">
                  Use this ID for all transactions
                </p>
              </div>
            </Card>

            {/* Card Status */}
            <Card>
              <CardHeader title="Card Status" />
              <div className="text-center">
                <Badge 
                  variant={profile?.card_status === 1 ? 'success' : 'warning'}
                  className="text-lg px-4 py-2"
                >
                  {profile?.card_status === 1 ? 'Active' : 'Pending'}
                </Badge>
              </div>
            </Card>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}
