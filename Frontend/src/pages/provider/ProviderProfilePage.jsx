import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Home,
  User,
  Calendar,
  CreditCard,
  Users,
  MapPin,
  Mail,
  Phone,
  Edit2,
  Save,
  Loader2,
  AlertCircle,
  Building2,
  Briefcase,
  Award,
  Clock,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card, { CardHeader } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { useAuth } from '../../auth/AuthContext';
import { getProviderProfile, validateProviderSession, updateProviderProfile } from '../../services/providerApi';
import { getGenderLabel } from '../../utils/enums';

const navigation = [
  { name: 'Dashboard', path: '/provider/dashboard', icon: Home },
  { name: 'Appointments', path: '/provider/appointments', icon: Calendar },
  { name: 'Patients', path: '/provider/patients', icon: Users },
  { name: 'Billing', path: '/provider/billing', icon: CreditCard },
  { name: 'Profile', path: '/provider/profile', icon: User },
];

export default function ProviderProfilePage() {
  const { token, userRole, providerData, isActiveProvider, logout, updateProviderData } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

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
    const initializeProfile = async () => {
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

        // Fetch profile data
        const profileData = await getProviderProfile(providerData.provider_code);
        setProfile(profileData);

        // Update provider data in context if it's different
        if (JSON.stringify(profileData) !== JSON.stringify(providerData)) {
          updateProviderData(profileData);
        }

      } catch (err) {
        console.error('Failed to load profile:', err);
        
        // Handle specific authentication errors  
        if (err.message.includes('Authentication') || err.message.includes('not active') || err.message.includes('not verified')) {
          logout();
          return;
        }
        
        setError(err.message || 'Failed to load profile data. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    initializeProfile();
  }, [navigate, token, userRole, providerData]);

  // Handle profile saving
  const handleSaveProfile = async (updatedData) => {
    try {
      setIsSaving(true);
      const savedProfile = await updateProviderProfile(providerData.provider_code, updatedData);
      setProfile(savedProfile);
      updateProviderData(savedProfile);
      setIsEditing(false);
      setError(null);
    } catch (err) {
      console.error('Failed to save profile:', err);
      setError(err.message || 'Failed to save profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout navigation={navigation} userType="provider">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
          <span className="ml-2 text-secondary-600">Loading profile...</span>
        </div>
      </DashboardLayout>
    );
  }

  if (error && !profile) {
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

  const planInfo = profile?.plan_info || {};

  return (
    <DashboardLayout navigation={navigation} userType="provider">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-secondary-900 mb-2">
              My Profile
            </h1>
            <p className="text-secondary-600">
              View and manage your professional information
            </p>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-md">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Personal Information */}
            <Card>
              <CardHeader title="Personal Information" />
              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  label="First Name"
                  value={profile?.firstname || ''}
                  disabled
                />
                <Input
                  label="Middle Name"
                  value={profile?.middlename || ''}
                  disabled
                />
                <Input
                  label="Last Name"
                  value={profile?.lastname || ''}
                  disabled
                />
                <Input
                  label="Gender"
                  value={getGenderLabel(profile?.gender)}
                  disabled
                />
                <Input
                  label="Date of Birth"
                  value={profile?.dob || 'Not set'}
                  disabled
                />
              </div>
            </Card>

            {/* Professional Information */}
            <Card>
              <CardHeader title="Professional Information" />
              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  label="Facility Name"
                  value={profile?.facility_name || ''}
                  disabled
                  icon={<Building2 className="w-4 h-4" />}
                />
                <Input
                  label="Provider Type"
                  value={profile?.provider_type_name || profile?.provider_type_code || ''}
                  disabled
                  icon={<Briefcase className="w-4 h-4" />}
                />
                <Input
                  label="Category"
                  value={profile?.provider_cat_name || profile?.provider_cat_code || ''}
                  disabled
                />
                <Input
                  label="Subcategory"
                  value={profile?.provider_subcat_name || profile?.provider_subcat_code || ''}
                  disabled
                />
                <Input
                  label="Qualifications"
                  value={profile?.qualifications || ''}
                  disabled
                  icon={<Award className="w-4 h-4" />}
                />
                <Input
                  label="Years of Experience"
                  value={profile?.years_of_experience != null ? String(profile.years_of_experience) : ''}
                  disabled
                  icon={<Clock className="w-4 h-4" />}
                />
                <Input
                  label="License Number"
                  value={profile?.registration_license_no || ''}
                  disabled
                />
                <Input
                  label="Registration Authority"
                  value={profile?.registration_authority || ''}
                  disabled
                />
              </div>
            </Card>

            {/* Contact Information */}
            <Card>
              <CardHeader title="Contact Information" />
              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  label="Email"
                  value={profile?.email || ''}
                  disabled
                  icon={<Mail className="w-4 h-4" />}
                />
                <Input
                  label="Mobile"
                  value={profile?.mobile_no || ''}
                  disabled
                  icon={<Phone className="w-4 h-4" />}
                />
              </div>
            </Card>

            {/* Address */}
            <Card>
              <CardHeader title="Address" />
              <div className="space-y-4">
                <Input
                  label="Address Line 1"
                  value={profile?.address1 || ''}
                  disabled
                  icon={<MapPin className="w-4 h-4" />}
                />
                <Input
                  label="Address Line 2"
                  value={profile?.address2 || ''}
                  disabled
                />
                <Input
                  label="Landmark"
                  value={profile?.landmark || ''}
                  disabled
                />
                <div className="grid md:grid-cols-3 gap-4">
                  <Input
                    label="City"
                    value={profile?.city_name || profile?.city_code || ''}
                    disabled
                  />
                  <Input
                    label="District"
                    value={profile?.district_name || profile?.district_code || ''}
                    disabled
                  />
                  <Input
                    label="State"
                    value={profile?.state_name || profile?.state_code || ''}
                    disabled
                  />
                </div>
                <Input
                  label="Country"
                  value={profile?.country_name || profile?.country_code || ''}
                  disabled
                />
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Subscription Card */}
            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
              <div className="text-center">
                <Badge variant="primary" className="mb-4">
                  {planInfo?.plan_name || profile?.provider_plan_code || 'No Plan'}
                </Badge>
                <h3 className="text-lg font-semibold text-secondary-900 mb-2">
                  Subscription Details
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-secondary-600">Plan Code</span>
                    <span className="font-medium">{profile?.provider_plan_code || '—'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-secondary-600">Start Date</span>
                    <span className="font-medium">{profile?.plan_start_date || '—'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-secondary-600">Expiry Date</span>
                    <span className="font-medium">{profile?.plan_expiry_date || '—'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-secondary-600">Billing</span>
                    <span className="font-medium">{profile?.billing_status || 'Unknown'}</span>
                  </div>
                </div>
              </div>
            </Card>

            {/* Provider Code Card */}
            <Card>
              <CardHeader title="Provider ID" />
              <div className="text-center">
                <p className="text-2xl font-mono font-bold text-blue-600">
                  {profile?.provider_code}
                </p>
                <p className="text-sm text-secondary-500 mt-2">
                  Your unique provider identifier
                </p>
              </div>
            </Card>

            {/* Status Cards */}
            <Card>
              <CardHeader title="Account Status" />
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-secondary-600">Verification</span>
                  <Badge
                    variant={profile?.verification_status === 'APPROVED' ? 'success' : 'warning'}
                  >
                    {profile?.verification_status || 'Unknown'}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-secondary-600">Activation</span>
                  <Badge
                    variant={profile?.activation_status === 'ACTIVE' ? 'success' : 'warning'}
                  >
                    {profile?.activation_status || 'Unknown'}
                  </Badge>
                </div>
              </div>
            </Card>

            {/* Facility Card */}
            <Card>
              <CardHeader title="Facility" />
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Building2 className="w-6 h-6 text-blue-600" />
                </div>
                <h4 className="font-semibold text-secondary-900">
                  {profile?.facility_name || 'Facility Name Not Set'}
                </h4>
                <p className="text-sm text-secondary-500 mt-1">
                  {profile?.provider_cat_name || ''}
                </p>
                {profile?.city_name && (
                  <div className="flex items-center justify-center text-sm text-secondary-500 mt-2">
                    <MapPin className="w-4 h-4 mr-1" />
                    {profile.city_name}{profile.state_name ? `, ${profile.state_name}` : ''}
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
