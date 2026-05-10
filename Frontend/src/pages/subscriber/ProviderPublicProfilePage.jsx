import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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
  Building2,
  Star,
  Briefcase,
  ArrowLeft,
  Loader2,
  AlertCircle,
  ShieldCheck,
  ExternalLink,
  Navigation,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { getPublicProviderProfile } from '../../services/subscriberApi';

const navigation = [
  { name: 'Dashboard', path: '/dashboard', icon: Home },
  { name: 'Find Providers', path: '/dashboard/providers', icon: Search },
  { name: 'Appointments', path: '/dashboard/appointments', icon: Calendar },
  { name: 'My Card', path: '/dashboard/card', icon: CreditCard },
  { name: 'Wallet', path: '/dashboard/wallet', icon: Wallet },
  { name: 'Profile', path: '/dashboard/profile', icon: User },
];

function buildMapEmbedUrl(latitude, longitude) {
  const latOffset = 0.006;
  const lngOffset = 0.008;
  const minLat = Math.max(latitude - latOffset, -90);
  const maxLat = Math.min(latitude + latOffset, 90);
  const minLng = Math.max(longitude - lngOffset, -180);
  const maxLng = Math.min(longitude + lngOffset, 180);

  return `https://www.openstreetmap.org/export/embed.html?bbox=${minLng}%2C${minLat}%2C${maxLng}%2C${maxLat}&layer=mapnik&marker=${latitude}%2C${longitude}`;
}

function buildMapPageUrl(latitude, longitude) {
  return `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=16/${latitude}/${longitude}`;
}

export default function ProviderPublicProfilePage() {
  const { providerCode } = useParams();
  const navigate = useNavigate();
  const [provider, setProvider] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const data = await getPublicProviderProfile(providerCode);
        setProvider(data);
        setError(null);
      } catch (err) {
        if (err.response?.status === 404) {
          setError('Provider not found or is no longer active.');
        } else {
          setError('Failed to load provider profile. Please try again.');
        }
      } finally {
        setLoading(false);
      }
    };

    if (providerCode) {
      fetchProfile();
    }
  }, [providerCode]);

  if (loading) {
    return (
      <DashboardLayout navigation={navigation} userType="subscriber">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-7 h-7 animate-spin text-primary-600" />
          <span className="ml-2.5 text-secondary-500 text-sm">Loading provider profile…</span>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout navigation={navigation} userType="subscriber">
        <div className="bg-white rounded-2xl border border-secondary-100 shadow-sm text-center py-14 px-6">
          <AlertCircle className="w-12 h-12 mx-auto text-error-500 mb-3" />
          <h3 className="text-lg font-semibold text-secondary-900 mb-1">Unable to Load Profile</h3>
          <p className="text-secondary-500 text-sm mb-4">{error}</p>
          <Button variant="outline" size="sm" onClick={() => navigate('/dashboard/providers')}>
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Providers
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  const fullAddress = [provider.address1, provider.address2, provider.landmark]
    .filter(Boolean)
    .join(', ');
  const location = [provider.city_name, provider.state_name].filter(Boolean).join(', ');
  const latitude = Number(provider.latitude);
  const longitude = Number(provider.longitude);
  const hasCoordinates = Number.isFinite(latitude) && Number.isFinite(longitude);
  const mapEmbedUrl = hasCoordinates ? buildMapEmbedUrl(latitude, longitude) : null;
  const mapPageUrl = hasCoordinates ? buildMapPageUrl(latitude, longitude) : null;

  return (
    <DashboardLayout navigation={navigation} userType="subscriber">
      <div className="space-y-6">
        {/* Back Button */}
        <button
          onClick={() => navigate('/dashboard/providers')}
          className="inline-flex items-center gap-1.5 text-sm text-secondary-500 hover:text-primary-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Providers
        </button>

        {/* Profile Header Card */}
        <div className="bg-white rounded-xl border border-secondary-100 shadow-sm overflow-hidden">
          {/* Top Banner */}
          <div className="h-24 bg-gradient-to-r from-primary-500 to-primary-700" />

          <div className="px-6 pb-6">
            {/* Avatar + Name Row */}
            <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4 -mt-10">
              <div className="flex-shrink-0 w-20 h-20 rounded-full bg-primary-100 border-4 border-white shadow-md flex items-center justify-center">
                <Building2 className="w-9 h-9 text-primary-600" />
              </div>
              <div className="flex-1 min-w-0 pt-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl font-bold text-secondary-900">{provider.facility_name || 'Medical Facility'}</h1>
                  {provider.verified && (
                    <Badge variant="success" size="sm" className="inline-flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" /> Verified
                    </Badge>
                  )}
                </div>
                {provider.name && (
                  <p className="text-sm text-secondary-500 mt-0.5">{provider.name.replace(/^Dr\.\s*/i, '')}</p>
                )}
                {(provider.category_name || provider.subcategory_name) && (
                  <p className="text-sm text-primary-600 font-medium mt-0.5">
                    {provider.category_name}
                    {provider.subcategory_name && ` · ${provider.subcategory_name}`}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Professional Info */}
          <div className="bg-white rounded-xl border border-secondary-100 shadow-sm p-5">
            <h2 className="text-sm font-semibold text-secondary-900 mb-4 flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-primary-500" />
              Professional Information
            </h2>
            <dl className="space-y-3 text-sm">
              {provider.qualifications && (
                <div>
                  <dt className="text-secondary-400 text-xs">Qualifications</dt>
                  <dd className="text-secondary-800 font-medium">{provider.qualifications}</dd>
                </div>
              )}
              {provider.registration_license_no && (
                <div>
                  <dt className="text-secondary-400 text-xs">Registration / License No.</dt>
                  <dd className="text-secondary-800 font-medium">{provider.registration_license_no}</dd>
                </div>
              )}
              {provider.years_of_experience != null && (
                <div>
                  <dt className="text-secondary-400 text-xs">Years of Experience</dt>
                  <dd className="text-secondary-800 font-medium">{provider.years_of_experience} years</dd>
                </div>
              )}
              {provider.category_name && (
                <div>
                  <dt className="text-secondary-400 text-xs">Category</dt>
                  <dd className="text-secondary-800 font-medium">{provider.category_name}</dd>
                </div>
              )}
              {provider.subcategory_name && (
                <div>
                  <dt className="text-secondary-400 text-xs">Specialization</dt>
                  <dd className="text-secondary-800 font-medium">{provider.subcategory_name}</dd>
                </div>
              )}
            </dl>
          </div>

          {/* Contact & Location */}
          <div className="bg-white rounded-xl border border-secondary-100 shadow-sm p-5">
            <h2 className="text-sm font-semibold text-secondary-900 mb-4 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary-500" />
              Contact & Location
            </h2>
            <dl className="space-y-3 text-sm">
              {provider.email && (
                <div className="flex items-start gap-2">
                  <Mail className="w-4 h-4 text-secondary-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <dt className="text-secondary-400 text-xs">Email</dt>
                    <dd>
                      <a href={`mailto:${provider.email}`} className="text-primary-600 hover:underline">
                        {provider.email}
                      </a>
                    </dd>
                  </div>
                </div>
              )}
              {provider.mobile && (
                <div className="flex items-start gap-2">
                  <Phone className="w-4 h-4 text-secondary-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <dt className="text-secondary-400 text-xs">Phone</dt>
                    <dd>
                      <a href={`tel:${provider.mobile}`} className="text-primary-600 hover:underline">
                        {provider.mobile}
                      </a>
                    </dd>
                  </div>
                </div>
              )}
              {fullAddress && (
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-secondary-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <dt className="text-secondary-400 text-xs">Address</dt>
                    <dd className="text-secondary-800">{fullAddress}</dd>
                  </div>
                </div>
              )}
              {location && (
                <div className="flex items-start gap-2">
                  <Star className="w-4 h-4 text-secondary-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <dt className="text-secondary-400 text-xs">City / State</dt>
                    <dd className="text-secondary-800 font-medium">{location}</dd>
                  </div>
                </div>
              )}
            </dl>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-secondary-100 shadow-sm p-5">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
            <div>
              <h2 className="text-sm font-semibold text-secondary-900 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-primary-500" />
                Clinic Location
              </h2>
              <p className="text-xs text-secondary-500 mt-1">
                {hasCoordinates
                  ? 'Interactive map centered on the provider location.'
                  : 'Map coordinates are unavailable. Address details are shown below.'}
              </p>
            </div>
            {mapPageUrl && (
              <a
                href={mapPageUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-sm text-primary-600 hover:text-primary-700 font-medium"
              >
                Open in Maps
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>

          {hasCoordinates ? (
            <div className="space-y-4">
              <div className="overflow-hidden rounded-xl border border-secondary-100 bg-secondary-50">
                <iframe
                  title={`Map showing ${provider.name}`}
                  src={mapEmbedUrl}
                  className="w-full h-[320px] border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>

              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 transition-colors shadow-sm"
              >
                <Navigation className="w-4 h-4" />
                Get Directions
              </a>

              <div className="grid sm:grid-cols-2 gap-3 text-sm">
                <div className="rounded-lg bg-secondary-50 border border-secondary-100 p-3">
                  <div className="text-xs text-secondary-400 mb-1">Address</div>
                  <div className="text-secondary-800 font-medium">
                    {fullAddress || 'Address not available'}
                  </div>
                  {location && <div className="text-secondary-500 mt-1">{location}</div>}
                </div>
                <div className="rounded-lg bg-secondary-50 border border-secondary-100 p-3">
                  <div className="text-xs text-secondary-400 mb-1">Coordinates</div>
                  <div className="text-secondary-800 font-medium">
                    {latitude.toFixed(6)}, {longitude.toFixed(6)}
                  </div>
                  <div className="text-secondary-500 mt-1">Marker is placed on the stored clinic location.</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-secondary-200 bg-secondary-50 p-4">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-primary-500 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold text-secondary-900 mb-1">Clinic address</div>
                  <div className="text-sm text-secondary-700">
                    {fullAddress || location || 'Location details are not available for this provider.'}
                  </div>
                  {fullAddress && location && (
                    <div className="text-xs text-secondary-500 mt-1">{location}</div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
