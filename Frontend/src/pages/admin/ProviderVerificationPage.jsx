import { useState, useEffect, useCallback } from 'react';
import {
  ShieldCheck,
  Clock,
  Search,
  CheckCircle,
  XCircle,
  Filter,
  RefreshCw,
  Stethoscope,
  ChevronDown,
  ChevronUp,
  Mail,
  Phone,
  MapPin,
  Building2,
  Calendar,
  AlertCircle,
  Loader2,
  FileText,
  Award,
  Briefcase,
  User,
} from 'lucide-react';
import AdminLayout from './AdminLayout';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import api from '../../utils/domain';
import { getGenderLabel } from '../../utils/enums';

const STATUS_COLORS = {
  PENDING: 'warning',
  APPROVED: 'success',
  REJECTED: 'error',
};

const STATUS_ICONS = {
  PENDING: Clock,
  APPROVED: CheckCircle,
  REJECTED: XCircle,
};

export default function ProviderVerificationPage() {
  const [statusFilter, setStatusFilter] = useState('PENDING');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [providers, setProviders] = useState([]);
  const [counts, setCounts] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [expandedRow, setExpandedRow] = useState(null);
  const [actionModal, setActionModal] = useState({ open: false, type: null, item: null });
  const [remarks, setRemarks] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [detailModal, setDetailModal] = useState({ open: false, item: null });

  const fetchProviders = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (search.trim()) params.append('search', search.trim());

      const res = await api.get(`/admin/provider-verifications/?${params.toString()}`);
      setProviders(res.data.results || []);
      setCounts(res.data.counts || { total: 0, pending: 0, approved: 0, rejected: 0 });
    } catch (err) {
      console.error('Error fetching provider verifications:', err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    fetchProviders();
  }, [fetchProviders]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProviders();
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  const handleAction = async (action) => {
    if (!actionModal.item) return;
    setActionLoading(true);
    try {
      const { item } = actionModal;
      await api.post(`/admin/verify-provider/${item.provider_code}/`, { action, remarks });
      setActionModal({ open: false, type: null, item: null });
      setRemarks('');
      fetchProviders();
    } catch (err) {
      console.error('Verification action failed:', err);
      alert(err.response?.data?.error || 'Action failed. Please try again.');
    } finally {
      setActionLoading(false);
    }
  };

  const openActionModal = (type, item) => {
    setActionModal({ open: true, type, item });
    setRemarks('');
  };

  const statusOptions = [
    { value: 'PENDING', label: 'Pending', color: 'text-yellow-600' },
    { value: 'APPROVED', label: 'Approved', color: 'text-green-600' },
    { value: 'REJECTED', label: 'Rejected', color: 'text-red-600' },
    { value: 'all', label: 'All Statuses', color: 'text-gray-600' },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Stethoscope className="w-7 h-7 text-blue-600" />
              Provider Verification
            </h1>
            <p className="text-gray-500 mt-1">
              Review and approve provider applications. Providers are fully activated after approval AND successful payment setup.
            </p>
          </div>
          {counts.pending > 0 && statusFilter === 'PENDING' && (
            <div className="flex items-center gap-2 bg-yellow-50 border border-yellow-200 rounded-lg px-4 py-2">
              <AlertCircle className="w-5 h-5 text-yellow-600" />
              <span className="text-yellow-800 font-medium">{counts.pending} pending approval{counts.pending > 1 ? 's' : ''}</span>
            </div>
          )}
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl border border-gray-200 p-4 text-center">
            <p className="text-2xl font-bold text-gray-900">{counts.total}</p>
            <p className="text-xs text-gray-500 mt-1">Total Applications</p>
          </div>
          <div className="bg-yellow-50 rounded-xl border border-yellow-200 p-4 text-center cursor-pointer hover:shadow-md transition" onClick={() => setStatusFilter('PENDING')}>
            <p className="text-2xl font-bold text-yellow-700">{counts.pending}</p>
            <p className="text-xs text-yellow-600 mt-1">Pending Review</p>
          </div>
          <div className="bg-green-50 rounded-xl border border-green-200 p-4 text-center cursor-pointer hover:shadow-md transition" onClick={() => setStatusFilter('APPROVED')}>
            <p className="text-2xl font-bold text-green-700">{counts.approved}</p>
            <p className="text-xs text-green-600 mt-1">Approved</p>
          </div>
          <div className="bg-red-50 rounded-xl border border-red-200 p-4 text-center cursor-pointer hover:shadow-md transition" onClick={() => setStatusFilter('REJECTED')}>
            <p className="text-2xl font-bold text-red-700">{counts.rejected}</p>
            <p className="text-xs text-red-600 mt-1">Rejected</p>
          </div>
        </div>

        {/* Search + Filter */}
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="flex gap-3 items-center w-full">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, email, facility, code..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full sm:w-80 pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            >
              {statusOptions.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>

            <button
              onClick={fetchProviders}
              className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 text-gray-500 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex justify-center items-center py-16">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
          </div>
        )}

        {/* Providers Table */}
        {!loading && providers.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Provider</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Facility</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Contact</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Category</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Registered</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {providers.map((provider) => {
                    const StatusIcon = STATUS_ICONS[provider.verification_status] || Clock;
                    const isExpanded = expandedRow === provider.provider_code;
                    return (
                      <ProviderRow
                        key={provider.provider_code}
                        provider={provider}
                        isExpanded={isExpanded}
                        StatusIcon={StatusIcon}
                        onToggle={() => setExpandedRow(isExpanded ? null : provider.provider_code)}
                        onApprove={() => openActionModal('APPROVED', provider)}
                        onReject={() => openActionModal('REJECTED', provider)}
                        onViewDetail={() => setDetailModal({ open: true, item: provider })}
                      />
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && providers.length === 0 && (
          <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
            <Stethoscope className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-600">No provider registrations found</h3>
            <p className="text-gray-400 mt-1">
              {statusFilter === 'PENDING'
                ? 'All provider registrations have been reviewed. Great job!'
                : 'No records match your current filters.'}
            </p>
          </div>
        )}

        {/* Action Modal */}
        <Modal
          isOpen={actionModal.open}
          onClose={() => { setActionModal({ open: false, type: null, item: null }); setRemarks(''); }}
          title={actionModal.type === 'APPROVED' ? 'Approve Provider' : 'Reject Provider'}
          size="md"
        >
          <div className="space-y-4">
            <div className={`p-4 rounded-lg ${actionModal.type === 'APPROVED' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
              <div className="flex items-center gap-2 mb-2">
                {actionModal.type === 'APPROVED'
                  ? <CheckCircle className="w-5 h-5 text-green-600" />
                  : <XCircle className="w-5 h-5 text-red-600" />
                }
                <span className={`font-semibold ${actionModal.type === 'APPROVED' ? 'text-green-800' : 'text-red-800'}`}>
                  {actionModal.type === 'APPROVED' ? 'Approve' : 'Reject'} this provider?
                </span>
              </div>
              <p className="text-sm text-gray-600">
                <strong>Name:</strong> {actionModal.item?.name}<br />
                <strong>Code:</strong> {actionModal.item?.provider_code}<br />
                <strong>Facility:</strong> {actionModal.item?.facility_name}<br />
                <strong>Email:</strong> {actionModal.item?.email}
              </p>
            </div>

            {actionModal.type === 'APPROVED' && (
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700">
                <strong>Note:</strong> On approval, the provider will receive an email with instructions to complete payment setup. Their account will be fully activated only after successful payment configuration.
              </div>
            )}

            {actionModal.type === 'REJECTED' && (
              <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg text-sm text-orange-700">
                <strong>Note:</strong> The provider will be notified via email about the rejection with the reason provided below.
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Remarks {actionModal.type === 'REJECTED' ? '(recommended)' : '(optional)'}
              </label>
              <textarea
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder={actionModal.type === 'APPROVED'
                  ? 'Any notes for this approval...'
                  : 'Please provide a reason for rejection...'}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => { setActionModal({ open: false, type: null, item: null }); setRemarks(''); }}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                disabled={actionLoading}
              >
                Cancel
              </button>
              <button
                onClick={() => handleAction(actionModal.type)}
                disabled={actionLoading}
                className={`px-6 py-2 text-sm font-medium text-white rounded-lg flex items-center gap-2 ${
                  actionModal.type === 'APPROVED'
                    ? 'bg-green-600 hover:bg-green-700'
                    : 'bg-red-600 hover:bg-red-700'
                } disabled:opacity-50`}
              >
                {actionLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                {actionModal.type === 'APPROVED' ? 'Approve & Send Email' : 'Reject & Notify'}
              </button>
            </div>
          </div>
        </Modal>

        {/* Detail Modal */}
        <Modal
          isOpen={detailModal.open}
          onClose={() => setDetailModal({ open: false, item: null })}
          title="Provider Application Details"
          size="lg"
        >
          {detailModal.item && (
            <ProviderDetailView provider={detailModal.item} />
          )}
        </Modal>
      </div>
    </AdminLayout>
  );
}

/* ==================== Provider Row Component ==================== */
function ProviderRow({ provider, isExpanded, StatusIcon, onToggle, onApprove, onReject, onViewDetail }) {
  return (
    <>
      <tr className="hover:bg-gray-50 transition-colors">
        <td className="px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center">
              <Stethoscope className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <p className="font-medium text-gray-900 text-sm">{provider.name}</p>
              <p className="text-xs text-gray-400">{provider.provider_code}</p>
            </div>
          </div>
        </td>
        <td className="px-4 py-3 text-sm text-gray-700">
          <div className="flex items-center gap-1">
            <Building2 className="w-3 h-3 text-gray-400" />
            {provider.facility_name}
          </div>
        </td>
        <td className="px-4 py-3">
          <div className="text-sm">
            <div className="flex items-center gap-1 text-gray-600">
              <Mail className="w-3 h-3" /> {provider.email}
            </div>
            {provider.mobile && (
              <div className="flex items-center gap-1 text-gray-400 text-xs mt-0.5">
                <Phone className="w-3 h-3" /> {provider.mobile}
              </div>
            )}
          </div>
        </td>
        <td className="px-4 py-3 text-sm text-gray-600">{provider.category || provider.provider_type}</td>
        <td className="px-4 py-3 text-sm text-gray-500">
          <div className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {provider.created_on ? new Date(provider.created_on).toLocaleDateString() : '—'}
          </div>
        </td>
        <td className="px-4 py-3">
          <Badge variant={STATUS_COLORS[provider.verification_status] || 'secondary'} size="sm">
            <StatusIcon className="w-3 h-3 mr-1" />
            {provider.verification_status}
          </Badge>
        </td>
        <td className="px-4 py-3 text-right">
          <div className="flex items-center justify-end gap-1">
            <button
              onClick={onViewDetail}
              className="p-1.5 rounded-md text-blue-600 hover:bg-blue-50 transition-colors"
              title="View Full Details"
            >
              <FileText className="w-4 h-4" />
            </button>
            {provider.verification_status === 'PENDING' && (
              <>
                <button
                  onClick={onApprove}
                  className="p-1.5 rounded-md text-green-600 hover:bg-green-50 transition-colors"
                  title="Approve"
                >
                  <CheckCircle className="w-4 h-4" />
                </button>
                <button
                  onClick={onReject}
                  className="p-1.5 rounded-md text-red-600 hover:bg-red-50 transition-colors"
                  title="Reject"
                >
                  <XCircle className="w-4 h-4" />
                </button>
              </>
            )}
            <button
              onClick={onToggle}
              className="p-1.5 rounded-md text-gray-400 hover:bg-gray-100 transition-colors"
              title="Quick View"
            >
              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>
        </td>
      </tr>
      {isExpanded && (
        <tr>
          <td colSpan={7} className="px-4 py-4 bg-gray-50">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-gray-400 text-xs uppercase tracking-wide">Type</span>
                <p className="font-medium text-gray-700">{provider.provider_type || '—'}</p>
              </div>
              <div>
                <span className="text-gray-400 text-xs uppercase tracking-wide">Qualifications</span>
                <p className="font-medium text-gray-700">{provider.qualifications || '—'}</p>
              </div>
              <div>
                <span className="text-gray-400 text-xs uppercase tracking-wide">Experience</span>
                <p className="font-medium text-gray-700">{provider.years_of_experience ? `${provider.years_of_experience} years` : '—'}</p>
              </div>
              <div>
                <span className="text-gray-400 text-xs uppercase tracking-wide">Location</span>
                <p className="font-medium text-gray-700 flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {[provider.city, provider.state].filter(Boolean).join(', ') || '—'}
                </p>
              </div>
              <div>
                <span className="text-gray-400 text-xs uppercase tracking-wide">License No</span>
                <p className="font-medium text-gray-700">{provider.registration_license_no || '—'}</p>
              </div>
              <div>
                <span className="text-gray-400 text-xs uppercase tracking-wide">Gender</span>
                <p className="font-medium text-gray-700">{getGenderLabel(provider.gender)}</p>
              </div>
              <div>
                <span className="text-gray-400 text-xs uppercase tracking-wide">Verified On</span>
                <p className="font-medium text-gray-700">
                  {provider.verified_on ? new Date(provider.verified_on).toLocaleString() : '—'}
                </p>
              </div>
              <div>
                <span className="text-gray-400 text-xs uppercase tracking-wide">Subcategory</span>
                <p className="font-medium text-gray-700">{provider.subcategory || '—'}</p>
              </div>
              {provider.verification_remarks && (
                <div className="col-span-full">
                  <span className="text-gray-400 text-xs uppercase tracking-wide">Remarks</span>
                  <p className="font-medium text-gray-700">{provider.verification_remarks}</p>
                </div>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

/* ==================== Provider Detail View ==================== */
function ProviderDetailView({ provider }) {
  return (
    <div className="space-y-6">
      {/* Status Banner */}
      <div className={`p-4 rounded-lg flex items-center gap-3 ${
        provider.verification_status === 'PENDING' ? 'bg-yellow-50 border border-yellow-200' :
        provider.verification_status === 'APPROVED' ? 'bg-green-50 border border-green-200' :
        'bg-red-50 border border-red-200'
      }`}>
        {provider.verification_status === 'PENDING' && <Clock className="w-5 h-5 text-yellow-600" />}
        {provider.verification_status === 'APPROVED' && <CheckCircle className="w-5 h-5 text-green-600" />}
        {provider.verification_status === 'REJECTED' && <XCircle className="w-5 h-5 text-red-600" />}
        <div>
          <p className="font-semibold text-sm">Status: {provider.verification_status}</p>
          <p className="text-xs text-gray-500">
            Applied: {provider.created_on ? new Date(provider.created_on).toLocaleString() : 'N/A'}
            {provider.verified_on && <> | Verified: {new Date(provider.verified_on).toLocaleString()}</>}
          </p>
        </div>
      </div>

      {/* Personal Information */}
      <div>
        <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
          <User className="w-4 h-4" /> Personal Information
        </h4>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><span className="text-gray-400">First Name</span><p className="font-medium">{provider.firstname || '—'}</p></div>
          <div><span className="text-gray-400">Middle Name</span><p className="font-medium">{provider.middlename || '—'}</p></div>
          <div><span className="text-gray-400">Last Name</span><p className="font-medium">{provider.lastname || '—'}</p></div>
          <div><span className="text-gray-400">Gender</span><p className="font-medium">{getGenderLabel(provider.gender)}</p></div>
          <div><span className="text-gray-400">Email</span><p className="font-medium">{provider.email || '—'}</p></div>
          <div><span className="text-gray-400">Mobile</span><p className="font-medium">{provider.mobile || '—'}</p></div>
          <div><span className="text-gray-400">Date of Birth</span><p className="font-medium">{provider.dob || '—'}</p></div>
        </div>
      </div>

      {/* Professional Information */}
      <div>
        <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
          <Briefcase className="w-4 h-4" /> Professional Information
        </h4>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><span className="text-gray-400">Facility Name</span><p className="font-medium">{provider.facility_name || '—'}</p></div>
          <div><span className="text-gray-400">Provider Type</span><p className="font-medium">{provider.provider_type || '—'}</p></div>
          <div><span className="text-gray-400">Category</span><p className="font-medium">{provider.category || '—'}</p></div>
          <div><span className="text-gray-400">Subcategory</span><p className="font-medium">{provider.subcategory || '—'}</p></div>
          <div><span className="text-gray-400">Qualifications</span><p className="font-medium">{provider.qualifications || '—'}</p></div>
          <div><span className="text-gray-400">Years of Experience</span><p className="font-medium">{provider.years_of_experience || '—'}</p></div>
          <div><span className="text-gray-400">License No</span><p className="font-medium">{provider.registration_license_no || '—'}</p></div>
          <div><span className="text-gray-400">Registration Authority</span><p className="font-medium">{provider.registration_authority || '—'}</p></div>
        </div>
      </div>

      {/* Location */}
      <div>
        <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
          <MapPin className="w-4 h-4" /> Location
        </h4>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><span className="text-gray-400">Address 1</span><p className="font-medium">{provider.address1 || '—'}</p></div>
          <div><span className="text-gray-400">Address 2</span><p className="font-medium">{provider.address2 || '—'}</p></div>
          <div><span className="text-gray-400">Landmark</span><p className="font-medium">{provider.landmark || '—'}</p></div>
          <div><span className="text-gray-400">City</span><p className="font-medium">{provider.city || '—'}</p></div>
          <div><span className="text-gray-400">State</span><p className="font-medium">{provider.state || '—'}</p></div>
        </div>
      </div>

      {/* Verification Remarks */}
      {provider.verification_remarks && (
        <div>
          <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Admin Remarks</h4>
          <div className="p-3 bg-gray-50 rounded-lg border border-gray-200 text-sm text-gray-700">
            {provider.verification_remarks}
          </div>
        </div>
      )}
    </div>
  );
}
