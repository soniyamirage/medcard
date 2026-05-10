import { useState, useEffect, useCallback } from 'react';
import {
  ShieldCheck,
  ShieldX,
  Clock,
  Search,
  CheckCircle,
  XCircle,
  Eye,
  Filter,
  RefreshCw,
  Users,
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
} from 'lucide-react';
import AdminLayout from './AdminLayout';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Modal from '../../components/ui/Modal';
import api from '../../utils/domain';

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

export default function VerificationPage() {
  const [activeTab, setActiveTab] = useState('all'); // all, provider, subscriber
  const [statusFilter, setStatusFilter] = useState('PENDING');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ providers: [], subscribers: [] });
  const [expandedRow, setExpandedRow] = useState(null);
  const [actionModal, setActionModal] = useState({ open: false, type: null, item: null, entityType: null });
  const [remarks, setRemarks] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchVerifications = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (activeTab !== 'all') params.append('type', activeTab);
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (search.trim()) params.append('search', search.trim());

      const res = await api.get(`/admin/pending-verifications/?${params.toString()}`);
      setData(res.data);
    } catch (err) {
      console.error('Error fetching verifications:', err);
    } finally {
      setLoading(false);
    }
  }, [activeTab, statusFilter, search]);

  useEffect(() => {
    fetchVerifications();
  }, [fetchVerifications]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchVerifications();
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  const handleAction = async (action) => {
    if (!actionModal.item) return;
    setActionLoading(true);
    try {
      const { item, entityType } = actionModal;
      const code = entityType === 'provider' ? item.provider_code : item.subscriber_code;
      const endpoint = entityType === 'provider'
        ? `/admin/verify-provider/${code}/`
        : `/admin/verify-subscriber/${code}/`;

      await api.post(endpoint, { action, remarks });

      setActionModal({ open: false, type: null, item: null, entityType: null });
      setRemarks('');
      fetchVerifications();
    } catch (err) {
      console.error('Verification action failed:', err);
      alert(err.response?.data?.error || 'Action failed. Please try again.');
    } finally {
      setActionLoading(false);
    }
  };

  const openActionModal = (type, item, entityType) => {
    setActionModal({ open: true, type, item, entityType });
    setRemarks('');
  };

  const totalPending = data.providers.filter(p => p.verification_status === 'PENDING').length
    + data.subscribers.filter(s => s.verification_status === 'PENDING').length;

  const tabs = [
    { id: 'all', label: 'All', icon: Filter },
    { id: 'provider', label: 'Providers', icon: Stethoscope },
    { id: 'subscriber', label: 'Subscribers', icon: Users },
  ];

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
              <ShieldCheck className="w-7 h-7 text-primary-600" />
              Registration Verification
            </h1>
            <p className="text-gray-500 mt-1">
              Review and approve new registrations. Providers are fully activated after approval AND successful payment setup.
            </p>
          </div>
          {totalPending > 0 && statusFilter === 'PENDING' && (
            <div className="flex items-center gap-2 bg-yellow-50 border border-yellow-200 rounded-lg px-4 py-2">
              <AlertCircle className="w-5 h-5 text-yellow-600" />
              <span className="text-yellow-800 font-medium">{totalPending} pending approval{totalPending > 1 ? 's' : ''}</span>
            </div>
          )}
        </div>

        {/* Tabs + Filters */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex bg-gray-100 rounded-lg p-1 gap-1">
            {tabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    activeTab === tab.id 
                      ? 'bg-white text-primary-700 shadow-sm' 
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex gap-3 items-center w-full sm:w-auto">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, email, code..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full sm:w-72 pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
            >
              {statusOptions.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>

            <button
              onClick={fetchVerifications}
              className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 text-gray-500 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-16">
            <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
          </div>
        )}

        {/* Content */}
        {!loading && (
          <div className="space-y-6">
            {/* Providers Section */}
            {(activeTab === 'all' || activeTab === 'provider') && data.providers.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <Stethoscope className="w-5 h-5 text-blue-600" />
                  Providers ({data.providers.length})
                </h2>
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
                        {data.providers.map((provider) => {
                          const StatusIcon = STATUS_ICONS[provider.verification_status] || Clock;
                          const isExpanded = expandedRow === `p-${provider.provider_code}`;
                          return (
                            <ProviderRow
                              key={provider.provider_code}
                              provider={provider}
                              isExpanded={isExpanded}
                              StatusIcon={StatusIcon}
                              onToggle={() => setExpandedRow(isExpanded ? null : `p-${provider.provider_code}`)}
                              onApprove={() => openActionModal('APPROVED', provider, 'provider')}
                              onReject={() => openActionModal('REJECTED', provider, 'provider')}
                            />
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Subscribers Section */}
            {(activeTab === 'all' || activeTab === 'subscriber') && data.subscribers.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <Users className="w-5 h-5 text-green-600" />
                  Subscribers ({data.subscribers.length})
                </h2>
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Subscriber</th>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Contact</th>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Plan</th>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Location</th>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Registered</th>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                          <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {data.subscribers.map((subscriber) => {
                          const StatusIcon = STATUS_ICONS[subscriber.verification_status] || Clock;
                          const isExpanded = expandedRow === `s-${subscriber.subscriber_code}`;
                          return (
                            <SubscriberRow
                              key={subscriber.subscriber_code}
                              subscriber={subscriber}
                              isExpanded={isExpanded}
                              StatusIcon={StatusIcon}
                              onToggle={() => setExpandedRow(isExpanded ? null : `s-${subscriber.subscriber_code}`)}
                              onApprove={() => openActionModal('APPROVED', subscriber, 'subscriber')}
                              onReject={() => openActionModal('REJECTED', subscriber, 'subscriber')}
                            />
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Empty State */}
            {data.providers.length === 0 && data.subscribers.length === 0 && (
              <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
                <ShieldCheck className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-600">No registrations found</h3>
                <p className="text-gray-400 mt-1">
                  {statusFilter === 'PENDING'
                    ? 'All registrations have been reviewed. Great job!'
                    : 'No records match your current filters.'}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Action Modal */}
        <Modal
          isOpen={actionModal.open}
          onClose={() => { setActionModal({ open: false, type: null, item: null, entityType: null }); setRemarks(''); }}
          title={actionModal.type === 'APPROVED' ? 'Approve Registration' : 'Reject Registration'}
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
                  {actionModal.type === 'APPROVED' ? 'Approve' : 'Reject'} this {actionModal.entityType}?
                </span>
              </div>
              <p className="text-sm text-gray-600">
                <strong>Name:</strong> {actionModal.item?.name}<br />
                <strong>Code:</strong> {actionModal.item?.provider_code || actionModal.item?.subscriber_code}<br />
                <strong>Email:</strong> {actionModal.item?.email}
              </p>
            </div>

            {actionModal.type === 'APPROVED' && (
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700">
                <strong>Note:</strong> An approval email will be sent upon approval. For providers, full activation occurs after successful payment setup.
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
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none resize-none"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => { setActionModal({ open: false, type: null, item: null, entityType: null }); setRemarks(''); }}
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
      </div>
    </AdminLayout>
  );
}

/* ==================== Provider Row Component ==================== */
function ProviderRow({ provider, isExpanded, StatusIcon, onToggle, onApprove, onReject }) {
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
        <td className="px-4 py-3 text-sm text-gray-700">{provider.facility_name}</td>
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
          {provider.created_on ? new Date(provider.created_on).toLocaleDateString() : '—'}
        </td>
        <td className="px-4 py-3">
          <Badge variant={STATUS_COLORS[provider.verification_status] || 'secondary'} size="sm">
            <StatusIcon className="w-3 h-3 mr-1" />
            {provider.verification_status}
          </Badge>
        </td>
        <td className="px-4 py-3 text-right">
          <div className="flex items-center justify-end gap-1">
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
              title="Details"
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
                <span className="text-gray-400 text-xs uppercase tracking-wide">Location</span>
                <p className="font-medium text-gray-700 flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {[provider.city, provider.state].filter(Boolean).join(', ') || '—'}
                </p>
              </div>
              <div>
                <span className="text-gray-400 text-xs uppercase tracking-wide">Verified On</span>
                <p className="font-medium text-gray-700">
                  {provider.verified_on ? new Date(provider.verified_on).toLocaleString() : '—'}
                </p>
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

/* ==================== Subscriber Row Component ==================== */
function SubscriberRow({ subscriber, isExpanded, StatusIcon, onToggle, onApprove, onReject }) {
  return (
    <>
      <tr className="hover:bg-gray-50 transition-colors">
        <td className="px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-green-100 flex items-center justify-center">
              <Users className="w-4 h-4 text-green-600" />
            </div>
            <div>
              <p className="font-medium text-gray-900 text-sm">{subscriber.name}</p>
              <p className="text-xs text-gray-400">{subscriber.subscriber_code}</p>
            </div>
          </div>
        </td>
        <td className="px-4 py-3">
          <div className="text-sm">
            <div className="flex items-center gap-1 text-gray-600">
              <Mail className="w-3 h-3" /> {subscriber.email}
            </div>
            {subscriber.mobile && (
              <div className="flex items-center gap-1 text-gray-400 text-xs mt-0.5">
                <Phone className="w-3 h-3" /> {subscriber.mobile}
              </div>
            )}
          </div>
        </td>
        <td className="px-4 py-3">
          <span className="text-sm font-medium text-gray-700">{subscriber.plan || '—'}</span>
          {subscriber.plan_code && (
            <p className="text-xs text-gray-400">{subscriber.plan_code}</p>
          )}
        </td>
        <td className="px-4 py-3 text-sm text-gray-600">
          {[subscriber.city, subscriber.state].filter(Boolean).join(', ') || '—'}
        </td>
        <td className="px-4 py-3 text-sm text-gray-500">
          {subscriber.created_on ? new Date(subscriber.created_on).toLocaleDateString() : '—'}
        </td>
        <td className="px-4 py-3">
          <Badge variant={STATUS_COLORS[subscriber.verification_status] || 'secondary'} size="sm">
            <StatusIcon className="w-3 h-3 mr-1" />
            {subscriber.verification_status}
          </Badge>
        </td>
        <td className="px-4 py-3 text-right">
          <div className="flex items-center justify-end gap-1">
            {subscriber.verification_status === 'PENDING' && (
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
              title="Details"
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
                <span className="text-gray-400 text-xs uppercase tracking-wide">Plan Code</span>
                <p className="font-medium text-gray-700">{subscriber.plan_code || '—'}</p>
              </div>
              <div>
                <span className="text-gray-400 text-xs uppercase tracking-wide">Location</span>
                <p className="font-medium text-gray-700 flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {[subscriber.city, subscriber.state].filter(Boolean).join(', ') || '—'}
                </p>
              </div>
              <div>
                <span className="text-gray-400 text-xs uppercase tracking-wide">Verified On</span>
                <p className="font-medium text-gray-700">
                  {subscriber.verified_on ? new Date(subscriber.verified_on).toLocaleString() : '—'}
                </p>
              </div>
              <div>
                <span className="text-gray-400 text-xs uppercase tracking-wide">Email</span>
                <p className="font-medium text-gray-700">{subscriber.email || '—'}</p>
              </div>
              {subscriber.verification_remarks && (
                <div className="col-span-full">
                  <span className="text-gray-400 text-xs uppercase tracking-wide">Remarks</span>
                  <p className="font-medium text-gray-700">{subscriber.verification_remarks}</p>
                </div>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
