import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Home,
  Search,
  Calendar,
  User,
  Wallet,
  CreditCard,
  MapPin,
  Star,
  Stethoscope,
  Loader2,
  AlertCircle,
  Navigation,
  RefreshCw,
  ChevronDown,
  Phone,
  Mail,
  Building2,
  X,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { useAuth } from '../../auth/AuthContext';
import { getProviders, getProviderCategories, getCities } from '../../services/subscriberApi';

const navigation = [
  { name: 'Dashboard', path: '/dashboard', icon: Home },
  { name: 'Find Providers', path: '/dashboard/providers', icon: Search },
  { name: 'Appointments', path: '/dashboard/appointments', icon: Calendar },
  { name: 'My Card', path: '/dashboard/card', icon: CreditCard },
  { name: 'Wallet', path: '/dashboard/wallet', icon: Wallet },
  { name: 'Profile', path: '/dashboard/profile', icon: User },
];

const MIN_RADIUS = 1;
const MAX_RADIUS = 100;

export default function ProvidersPage() {
  const { subscriberData, token } = useAuth();
  const navigate = useNavigate();

  // Filter mode: 'city' | 'radius'
  const [filterMode, setFilterMode] = useState('city');

  // Pending (form) filter values – applied only on "Apply Filters"
  const [pendingSearch, setPendingSearch] = useState('');
  const [pendingCity, setPendingCity] = useState('');
  const [pendingRadius, setPendingRadius] = useState(10);

  // Applied (active) filter values – drive the API call
  const [appliedSearch, setAppliedSearch] = useState('');
  const [appliedCity, setAppliedCity] = useState('');
  const [appliedRadius, setAppliedRadius] = useState(null);

  // Provider data
  const [providers, setProviders] = useState([]);
  const [totalProviders, setTotalProviders] = useState(0);

  // Master data
  const [categories, setCategories] = useState([]);
  const [cities, setCities] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Location states (radius mode)
  const [userLocation, setUserLocation] = useState(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState(null);
  const [locationEnabled, setLocationEnabled] = useState(false);

  // UI states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const hasApplied = useRef(false);

  // Category searchable dropdown state
  const [catDropOpen, setCatDropOpen] = useState(false);
  const [catSearch, setCatSearch] = useState('');
  const catDropRef = useRef(null);

  // ── Click-outside to close category dropdown ─────────────────
  useEffect(() => {
    const handler = (e) => {
      if (catDropRef.current && !catDropRef.current.contains(e.target)) {
        setCatDropOpen(false);
        setCatSearch('');
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // ── Geolocation ─────────────────────────────────────────────
  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.');
      return;
    }
    setLocationLoading(true);
    setLocationError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocationEnabled(true);
        setLocationLoading(false);
      },
      (err) => {
        let msg = 'Unable to get your location.';
        if (err.code === err.PERMISSION_DENIED)
          msg = 'Location access denied. Please enable location in your browser settings.';
        else if (err.code === err.POSITION_UNAVAILABLE)
          msg = 'Location information unavailable.';
        else if (err.code === err.TIMEOUT)
          msg = 'Location request timed out.';
        setLocationError(msg);
        setLocationLoading(false);
        setLocationEnabled(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
    );
  }, []);

  // ── Master data ──────────────────────────────────────────────
  useEffect(() => {
    getProviderCategories()
      .then((data) => setCategories([{ code: 'All', name: 'All Categories' }, ...data]))
      .catch(() => setCategories([{ code: 'All', name: 'All Categories' }]));

    getCities({ only_with_providers: true })
      .then((data) => setCities(data))
      .catch(() => setCities([]));
  }, []);

  // ── Fetch providers ──────────────────────────────────────────
  const fetchProviders = useCallback(async () => {
    try {
      setLoading(true);
      const filters = {};

      if (selectedCategory !== 'All') filters.category = selectedCategory;
      if (appliedSearch) filters.search = appliedSearch;

      if (filterMode === 'city') {
        if (appliedCity) filters.city = appliedCity;
      } else {
        // Radius mode – needs location
        if (locationEnabled && userLocation) {
          filters.lat = userLocation.lat;
          filters.lng = userLocation.lng;
          if (appliedRadius) filters.radius = appliedRadius;
        }
      }

      const response = await getProviders(filters);

      if (Array.isArray(response)) {
        setProviders(response);
        setTotalProviders(response.length);
      } else {
        setProviders(response.results || response.providers || []);
        setTotalProviders(response.count || response.total || 0);
      }
      setError(null);
    } catch (err) {
      console.error('Failed to fetch providers:', err);
      setError('Failed to load providers. Please try again.');
      setProviders([]);
      setTotalProviders(0);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, appliedSearch, appliedCity, appliedRadius, filterMode, locationEnabled, userLocation]);

  // Initial load + whenever applied filters / category changes
  useEffect(() => {
    fetchProviders();
  }, [fetchProviders]);

  // ── Apply / Reset handlers ───────────────────────────────────
  const handleApplyFilters = () => {
    setAppliedSearch(pendingSearch);
    if (filterMode === 'city') {
      setAppliedCity(pendingCity);
      setAppliedRadius(null);
    } else {
      setAppliedCity('');
      setAppliedRadius(pendingRadius);
    }
  };

  const handleReset = () => {
    setPendingSearch('');
    setPendingCity('');
    setPendingRadius(10);
    setAppliedSearch('');
    setAppliedCity('');
    setAppliedRadius(null);
    setSelectedCategory('All');
    setLocationEnabled(false);
    setUserLocation(null);
    setLocationError(null);
  };

  const handleModeSwitch = (mode) => {
    setFilterMode(mode);
    // Reset pending values on mode switch
    setPendingSearch('');
    setPendingCity('');
    setPendingRadius(10);
  };

  // ── Format distance ────────────────────────────────────────
  const formatDistance = (distance) => {
    if (distance === null || distance === undefined) return null;
    if (distance < 1) return `${Math.round(distance * 1000)} m`;
    return `${distance.toFixed(1)} km`;
  };

  // Summary helpers
  const activeCityName = cities.find((c) => c.code === appliedCity)?.name;

  return (
    <DashboardLayout navigation={navigation} userType="subscriber">
      <div className="space-y-6">
        {/* Page Heading */}
        <div>
          <h1 className="text-xl font-bold text-secondary-900 mb-0.5">Find Healthcare Providers</h1>
          <p className="text-secondary-400 text-xs">Browse verified providers in our network and book appointments</p>
        </div>

        {/* ── Filter Panel ─────────────────────────────────────────── */}
        <div className="bg-white rounded-xl shadow-sm border border-secondary-100 p-4 space-y-3">

          {/* Mode Tabs */}
          <div className="inline-flex rounded-lg border border-secondary-200 bg-secondary-50 p-0.5 gap-0.5">
            <button
              onClick={() => handleModeSwitch('city')}
              className={`px-4 py-1 text-xs font-medium rounded-md transition-all ${
                filterMode === 'city'
                  ? 'bg-white text-primary-700 border border-secondary-200 shadow-sm'
                  : 'text-secondary-500 hover:text-secondary-700'
              }`}
            >
              By City
            </button>
            <button
              onClick={() => handleModeSwitch('radius')}
              className={`px-4 py-1 text-xs font-medium rounded-md transition-all ${
                filterMode === 'radius'
                  ? 'bg-white text-primary-700 border border-secondary-200 shadow-sm'
                  : 'text-secondary-500 hover:text-secondary-700'
              }`}
            >
              By Radius
            </button>
          </div>

          {/* Filter Inputs Row */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">

            {/* Search Input */}
            <div className="relative flex-1 min-w-0">
              <Stethoscope className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-secondary-400 pointer-events-none" />
              <input
                type="text"
                placeholder="e.g. Cardiologist"
                value={pendingSearch}
                onChange={(e) => setPendingSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleApplyFilters()}
                className="w-full pl-9 pr-3 py-2 text-sm border border-secondary-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 placeholder:text-secondary-400"
              />
            </div>

            {/* City Dropdown – shown in 'city' mode */}
            {filterMode === 'city' && (
              <div className="relative sm:w-52">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-secondary-400 pointer-events-none z-10" />
                <select
                  value={pendingCity}
                  onChange={(e) => setPendingCity(e.target.value)}
                  className="appearance-none w-full pl-9 pr-8 py-2 text-sm border border-secondary-200 rounded-lg bg-white text-secondary-700 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="">Select City</option>
                  {cities.map((city) => (
                    <option key={city.code} value={city.code}>
                      {city.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-secondary-400 pointer-events-none" />
              </div>
            )}

            {/* Radius Slider – shown in 'radius' mode */}
            {filterMode === 'radius' && (
              <div className="sm:w-64 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-secondary-500">Radius: <span className="font-semibold text-primary-700">{pendingRadius} km</span></span>
                  <button
                    type="button"
                    onClick={requestLocation}
                    disabled={locationLoading}
                    className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-md border transition-all ${
                      locationEnabled
                        ? 'bg-primary-50 text-primary-700 border-primary-200'
                        : 'bg-white text-secondary-500 border-secondary-200 hover:border-primary-300 hover:text-primary-600'
                    }`}
                  >
                    {locationLoading
                      ? <Loader2 className="w-3 h-3 animate-spin" />
                      : <Navigation className="w-3 h-3" />}
                    {locationEnabled ? 'Active' : 'Use Location'}
                  </button>
                </div>
                <input
                  type="range"
                  min={MIN_RADIUS}
                  max={MAX_RADIUS}
                  step={1}
                  value={pendingRadius}
                  onChange={(e) => setPendingRadius(Number(e.target.value))}
                  className="w-full h-1.5 rounded-full appearance-none cursor-pointer accent-primary-600 bg-secondary-200"
                />
                <div className="flex justify-between text-[10px] text-secondary-400">
                  <span>{MIN_RADIUS} km</span><span>{MAX_RADIUS} km</span>
                </div>
                {locationError && (
                  <p className="text-[10px] text-error-600 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3 flex-shrink-0" />{locationError}
                  </p>
                )}
              </div>
            )}

            {/* Apply Filters Button */}
            <button
              onClick={handleApplyFilters}
              className="flex-shrink-0 px-5 py-2 bg-primary-600 hover:bg-primary-700 active:bg-primary-800 text-white text-sm font-semibold rounded-lg transition-colors shadow-sm"
            >
              Apply Filters
            </button>

            {/* Reset Button */}
            <button
              onClick={handleReset}
              title="Reset all filters"
              className="flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-lg border border-secondary-200 bg-white text-secondary-400 hover:text-primary-600 hover:border-primary-300 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Category Searchable Dropdown */}
          {categories.length > 1 && (
            <div className="pt-1 border-t border-secondary-100">
              <div ref={catDropRef} className="relative inline-block w-full sm:w-56">
                {/* Trigger */}
                <button
                  type="button"
                  onClick={() => { setCatDropOpen((o) => !o); setCatSearch(''); }}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2 text-sm border rounded-lg bg-white transition-colors
                    border-secondary-200 hover:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <span className={selectedCategory === 'All' ? 'text-secondary-400' : 'text-secondary-800 font-medium'}>
                    {selectedCategory === 'All'
                      ? 'All Categories'
                      : categories.find((c) => c.code === selectedCategory)?.name ?? 'All Categories'}
                  </span>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    {selectedCategory !== 'All' && (
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => { e.stopPropagation(); setSelectedCategory('All'); setCatDropOpen(false); }}
                        onKeyDown={(e) => e.key === 'Enter' && (e.stopPropagation(), setSelectedCategory('All'), setCatDropOpen(false))}
                        className="text-secondary-400 hover:text-error-500 transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </span>
                    )}
                    <ChevronDown className={`w-3.5 h-3.5 text-secondary-400 transition-transform ${catDropOpen ? 'rotate-180' : ''}`} />
                  </div>
                </button>

                {/* Dropdown panel */}
                {catDropOpen && (
                  <div className="absolute z-50 mt-1 w-full bg-white border border-secondary-200 rounded-lg shadow-lg overflow-hidden">
                    {/* Search input */}
                    <div className="p-1.5 border-b border-secondary-100">
                      <div className="relative">
                        <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-secondary-400 pointer-events-none" />
                        <input
                          autoFocus
                          type="text"
                          placeholder="Search…"
                          value={catSearch}
                          onChange={(e) => setCatSearch(e.target.value)}
                          className="w-full pl-7 pr-2 py-1.5 text-xs border border-secondary-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        />
                      </div>
                    </div>
                    {/* Options list */}
                    <ul className="max-h-48 overflow-y-auto py-0.5">
                      {categories
                        .filter((c) =>
                          catSearch.trim() === '' ||
                          c.name.toLowerCase().includes(catSearch.toLowerCase())
                        )
                        .map((category) => (
                          <li key={category.code}>
                            <button
                              type="button"
                              onClick={() => { setSelectedCategory(category.code); setCatDropOpen(false); setCatSearch(''); }}
                              className={`w-full text-left px-3 py-1.5 text-xs transition-colors ${
                                selectedCategory === category.code
                                  ? 'bg-primary-50 text-primary-700 font-medium'
                                  : 'text-secondary-700 hover:bg-secondary-50'
                              }`}
                            >
                              {category.name}
                            </button>
                          </li>
                        ))}
                      {categories.filter((c) =>
                        catSearch.trim() === '' ||
                        c.name.toLowerCase().includes(catSearch.toLowerCase())
                      ).length === 0 && (
                        <li className="px-3 py-2 text-xs text-secondary-400 text-center">No categories found</li>
                      )}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Results Summary */}
        {!loading && !error && (
          <div className="flex items-center justify-between text-sm text-secondary-500">
            <span>
              <span className="font-semibold text-secondary-800">{totalProviders}</span>{' '}
              provider{totalProviders !== 1 ? 's' : ''} found
              {appliedCity && activeCityName ? ` in ${activeCityName}` : ''}
              {filterMode === 'radius' && appliedRadius && locationEnabled
                ? ` within ${appliedRadius} km`
                : ''}
            </span>
            {filterMode === 'radius' && locationEnabled && (
              <span className="inline-flex items-center gap-1 text-success-600 text-xs font-medium">
                <Navigation className="w-3.5 h-3.5" />
                Sorted by distance
              </span>
            )}
          </div>
        )}

        {/* Provider List */}
        {loading ? (
          <div className="flex items-center justify-center h-56">
            <Loader2 className="w-7 h-7 animate-spin text-primary-600" />
            <span className="ml-2.5 text-secondary-500 text-sm">Searching providers…</span>
          </div>
        ) : error ? (
          <div className="bg-white rounded-2xl border border-secondary-100 shadow-sm text-center py-14 px-6">
            <AlertCircle className="w-12 h-12 mx-auto text-error-500 mb-3" />
            <h3 className="text-lg font-semibold text-secondary-900 mb-1">Failed to load providers</h3>
            <p className="text-secondary-500 text-sm mb-4">{error}</p>
            <Button onClick={fetchProviders}>Retry</Button>
          </div>
        ) : providers.length === 0 ? (
          <div className="bg-white rounded-2xl border border-secondary-100 shadow-sm text-center py-14 px-6">
            <Search className="w-12 h-12 mx-auto text-secondary-300 mb-3" />
            <h3 className="text-lg font-semibold text-secondary-900 mb-1">No providers found</h3>
            <p className="text-secondary-500 text-sm mb-4">
              {filterMode === 'radius' && appliedRadius && locationEnabled
                ? `No providers found within ${appliedRadius} km. Try a larger radius.`
                : 'Try adjusting your filters or search terms.'}
            </p>
            <Button variant="outline" size="sm" onClick={handleReset}>Clear Filters</Button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {providers.map((provider, index) => (
              <div
                key={provider.provider_code || index}
                className="bg-white rounded-xl border border-secondary-100 shadow-sm hover:shadow-md hover:border-primary-200 transition-all p-4"
              >
                {/* Header */}
                <div className="flex items-start gap-3 mb-3">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-primary-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-secondary-900 truncate">
                          {provider.facility_name || 'Medical Facility'}
                        </h3>
                        <p className="text-xs text-secondary-500 truncate">
                          {(provider.provider_name || provider.name || 'Provider').replace(/^Dr\.\s*/i, '')}
                        </p>
                      </div>
                      {/* Distance or Verified badge */}
                      <div className="flex flex-col items-end gap-1 flex-shrink-0">
                        {provider.verified && (
                          <Badge variant="success" size="sm">Verified</Badge>
                        )}
                        {(provider.distance != null || provider.distance_km != null) && (
                          <Badge variant="primary" size="sm" className="inline-flex items-center">
                            <Navigation className="w-3 h-3 mr-1" />
                            {formatDistance(provider.distance_km ?? provider.distance)}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Details */}
                <div className="space-y-1 mb-3 text-xs text-secondary-600">
                  {(provider.category_name || provider.subcategory_name) && (
                    <div className="flex items-center gap-1">
                      <Star className="w-3 h-3 text-warning-400 flex-shrink-0" />
                      <span className="truncate">
                        {provider.category_name}
                        {provider.subcategory_name ? ` · ${provider.subcategory_name}` : ''}
                      </span>
                    </div>
                  )}
                  {provider.qualifications && (
                    <div className="text-primary-600 font-medium truncate">{provider.qualifications}</div>
                  )}
                  {(provider.address1 || provider.city_name) && (
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-secondary-400 flex-shrink-0" />
                      <span className="truncate">
                        {[provider.address1, provider.city_name].filter(Boolean).join(', ')}
                      </span>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-x-3 gap-y-0.5">
                    {provider.mobile_no && (
                      <a href={`tel:${provider.mobile_no}`} className="inline-flex items-center gap-1 hover:text-primary-600">
                        <Phone className="w-3 h-3" />{provider.mobile_no}
                      </a>
                    )}

                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1 text-xs" onClick={() => navigate(`/dashboard/providers/${provider.provider_code}`)}>View Profile</Button>
                  <Button variant="primary" size="sm" className="flex-1 text-xs" disabled={!provider.verified}>
                    Book
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
