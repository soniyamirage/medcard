import { useState, useEffect, useCallback } from 'react';
import {
  Clock,
  Search,
  CheckCircle,
  XCircle,
  RefreshCw,
  Users,
  ChevronDown,
  ChevronUp,
  Mail,
  Phone,
  MapPin,
  Calendar,
  AlertCircle,
  Loader2,
  FileText,
  CreditCard,
  User,
  Heart,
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

export default function SubscriberVerificationPage() {
  const [statusFilter, setStatusFilter] = useState('PENDING');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [subscribers, setSubscribers] = useState([]);
  const [counts, setCounts] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [expandedRow, setExpandedRow] = useState(null);
  const [actionModal, setActionModal] = useState({ open: false, type: null, item: null });
  const [remarks, setRemarks] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [detailModal, setDetailModal] = useState({ open: false, item: null });

  const fetchSubscribers = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (search.trim()) params.append('search', search.trim());

      const res = await api.get(`/admin/subscriber-verifications/?${params.toString()}`);
      setSubscribers(res.data.results || []);
      setCounts(res.data.counts || { total: 0, pending: 0, approved: 0, rejected: 0 });
    } catch (err) {
      console.error('Error fetching subscriber verifications:', err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    fetchSubscribers();
  }, [fetchSubscribers]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchSubscribers();
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  const handleAction = async (action) => {
    if (!actionModal.item) return;
    setActionLoading(true);
    try {
      const { item } = actionModal;
      await api.post(`/admin/verify-subscriber/${item.subscriber_code}/`, { action, remarks });
      setActionModal({ open: false, type: null, item: null });
      setRemarks('');
      fetchSubscribers();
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
              <Users className="w-7 h-7 text-green-600" />
              Subscriber Verification
            </h1>
            <p className="text-gray-500 mt-1">
              Review and approve or reject new subscriber registrations. On approval, subscriber must complete payment to activate their account (no email is sent).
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
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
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
          <div className="bg-blue-50 rounded-xl border border-blue-200 p-4 text-center">
            <p className="text-2xl font-bold text-blue-700">{counts.payment_pending || 0}</p>
            <p className="text-xs text-blue-600 mt-1">Awaiting Payment</p>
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
                placeholder="Search by name, email, phone, code..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full sm:w-80 pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
            >
              {statusOptions.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>

            <button
              onClick={fetchSubscribers}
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
            <Loader2 className="w-8 h-8 text-green-600 animate-spin" />
          </div>
        )}

        {/* Subscribers Table */}
        {!loading && subscribers.length > 0 && (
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
                  {subscribers.map((subscriber) => {
                    const StatusIcon = STATUS_ICONS[subscriber.verification_status] || Clock;
                    const isExpanded = expandedRow === subscriber.subscriber_code;
                    return (
                      <SubscriberRow
                        key={subscriber.subscriber_code}
                        subscriber={subscriber}
                        isExpanded={isExpanded}
                        StatusIcon={StatusIcon}
                        onToggle={() => setExpandedRow(isExpanded ? null : subscriber.subscriber_code)}
                        onApprove={() => openActionModal('APPROVED', subscriber)}
                        onReject={() => openActionModal('REJECTED', subscriber)}
                        onViewDetail={() => setDetailModal({ open: true, item: subscriber })}
                      />
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && subscribers.length === 0 && (
          <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-600">No subscriber registrations found</h3>
            <p className="text-gray-400 mt-1">
              {statusFilter === 'PENDING'
                ? 'All subscriber registrations have been reviewed. Great job!'
                : 'No records match your current filters.'}
            </p>
          </div>
        )}

        {/* Action Modal */}
        <Modal
          isOpen={actionModal.open}
          onClose={() => { setActionModal({ open: false, type: null, item: null }); setRemarks(''); }}
          title={actionModal.type === 'APPROVED' ? 'Approve Subscriber' : 'Reject Subscriber'}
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
                  {actionModal.type === 'APPROVED' ? 'Approve' : 'Reject'} this subscriber?
                </span>
              </div>
              <p className="text-sm text-gray-600">
                <strong>Name:</strong> {actionModal.item?.name}<br />
                <strong>Code:</strong> {actionModal.item?.subscriber_code}<br />
                <strong>Plan:</strong> {actionModal.item?.plan} ({actionModal.item?.plan_code})<br />
                <strong>Email:</strong> {actionModal.item?.email}
              </p>
            </div>

            {actionModal.type === 'APPROVED' && (
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700">
                <strong>Note:</strong> On approval, the subscriber&apos;s payment status will be set to &quot;Pending&quot;. <strong>No email will be sent.</strong> The subscriber must complete payment through the payment page to activate their account.
                <ul className="mt-1 ml-4 list-disc">
                  <li>Subscriber must pay via Razorpay to activate</li>
                  <li>Account will only become active after successful payment</li>
                  <li>Activation email with plan documents will be sent after payment</li>
                </ul>
              </div>
            )}

            {actionModal.type === 'REJECTED' && (
              <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg text-sm text-orange-700">
                <strong>Note:</strong> The subscriber will be notified via email about the rejection with the reason provided below.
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
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none resize-none"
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
          title="Subscriber Application Details"
          size="lg"
        >
          {detailModal.item && (
            <SubscriberDetailView subscriber={detailModal.item} />
          )}
        </Modal>
      </div>
    </AdminLayout>
  );
}

/* ==================== Subscriber Row Component ==================== */
function SubscriberRow({ subscriber, isExpanded, StatusIcon, onToggle, onApprove, onReject, onViewDetail }) {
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
          <div>
            <span className="text-sm font-medium text-gray-700">{subscriber.plan || '—'}</span>
            {subscriber.plan_code && (
              <p className="text-xs text-gray-400">{subscriber.plan_code}</p>
            )}
            {subscriber.plan_price > 0 && (
              <p className="text-xs text-green-600 font-medium">INR {subscriber.plan_price.toLocaleString()}</p>
            )}
          </div>
        </td>
        <td className="px-4 py-3 text-sm text-gray-600">
          <div className="flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            {[subscriber.city, subscriber.state].filter(Boolean).join(', ') || '—'}
          </div>
        </td>
        <td className="px-4 py-3 text-sm text-gray-500">
          <div className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {subscriber.created_on ? new Date(subscriber.created_on).toLocaleDateString() : '—'}
          </div>
        </td>
        <td className="px-4 py-3">
          <div className="space-y-1">
            <Badge variant={STATUS_COLORS[subscriber.verification_status] || 'secondary'} size="sm">
              <StatusIcon className="w-3 h-3 mr-1" />
              {subscriber.verification_status}
            </Badge>
            {subscriber.verification_status === 'APPROVED' && (
              <Badge
                variant={subscriber.activation_status === 'ACTIVE' ? 'success' : subscriber.payment_status === 'PENDING' ? 'warning' : 'secondary'}
                size="sm"
              >
                <CreditCard className="w-3 h-3 mr-1" />
                {subscriber.activation_status === 'ACTIVE' ? 'PAID & ACTIVE' : 'PAYMENT PENDING'}
              </Badge>
            )}
          </div>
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
                <span className="text-gray-400 text-xs uppercase tracking-wide">Plan</span>
                <p className="font-medium text-gray-700">{subscriber.plan || '—'} ({subscriber.plan_code})</p>
              </div>
              <div>
                <span className="text-gray-400 text-xs uppercase tracking-wide">Duration</span>
                <p className="font-medium text-gray-700">{subscriber.plan_duration || '—'}</p>
              </div>
              <div>
                <span className="text-gray-400 text-xs uppercase tracking-wide">Family Count</span>
                <p className="font-medium text-gray-700">{subscriber.family_count || '—'}</p>
              </div>
              <div>
                <span className="text-gray-400 text-xs uppercase tracking-wide">Gender</span>
                <p className="font-medium text-gray-700">{getGenderLabel(subscriber.gender)}</p>
              </div>
              <div>
                <span className="text-gray-400 text-xs uppercase tracking-wide">DOB</span>
                <p className="font-medium text-gray-700">{subscriber.dob || '—'}</p>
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

/* ==================== Subscriber Detail View ==================== */
function SubscriberDetailView({ subscriber }) {
  return (
    <div className="space-y-6">
      {/* Status Banner */}
      <div className={`p-4 rounded-lg flex items-center gap-3 ${
        subscriber.verification_status === 'PENDING' ? 'bg-yellow-50 border border-yellow-200' :
        subscriber.verification_status === 'APPROVED' ? 'bg-green-50 border border-green-200' :
        'bg-red-50 border border-red-200'
      }`}>
        {subscriber.verification_status === 'PENDING' && <Clock className="w-5 h-5 text-yellow-600" />}
        {subscriber.verification_status === 'APPROVED' && <CheckCircle className="w-5 h-5 text-green-600" />}
        {subscriber.verification_status === 'REJECTED' && <XCircle className="w-5 h-5 text-red-600" />}
        <div>
          <p className="font-semibold text-sm">Status: {subscriber.verification_status}</p>
          <p className="text-xs text-gray-500">
            Applied: {subscriber.created_on ? new Date(subscriber.created_on).toLocaleString() : 'N/A'}
            {subscriber.verified_on && <> | Verified: {new Date(subscriber.verified_on).toLocaleString()}</>}
          </p>
        </div>
      </div>

      {/* Personal Information */}
      <div>
        <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
          <User className="w-4 h-4" /> Personal Information
        </h4>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><span className="text-gray-400">First Name</span><p className="font-medium">{subscriber.firstname || '—'}</p></div>
          <div><span className="text-gray-400">Middle Name</span><p className="font-medium">{subscriber.middlename || '—'}</p></div>
          <div><span className="text-gray-400">Last Name</span><p className="font-medium">{subscriber.lastname || '—'}</p></div>
          <div><span className="text-gray-400">Gender</span><p className="font-medium">{getGenderLabel(subscriber.gender)}</p></div>
          <div><span className="text-gray-400">Email</span><p className="font-medium">{subscriber.email || '—'}</p></div>
          <div><span className="text-gray-400">Mobile</span><p className="font-medium">{subscriber.mobile || '—'}</p></div>
          <div><span className="text-gray-400">Date of Birth</span><p className="font-medium">{subscriber.dob || '—'}</p></div>
          <div><span className="text-gray-400">Family Members</span><p className="font-medium">{subscriber.family_count || '—'}</p></div>
        </div>
      </div>

      {/* Plan Information */}
      <div>
        <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
          <CreditCard className="w-4 h-4" /> Subscription Plan
        </h4>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><span className="text-gray-400">Plan</span><p className="font-medium">{subscriber.plan || '—'}</p></div>
          <div><span className="text-gray-400">Plan Code</span><p className="font-medium">{subscriber.plan_code || '—'}</p></div>
          <div><span className="text-gray-400">Duration</span><p className="font-medium">{subscriber.plan_duration || '—'}</p></div>
          <div><span className="text-gray-400">Price</span><p className="font-medium text-green-700">{subscriber.plan_price ? `INR ${subscriber.plan_price.toLocaleString()}` : '—'}</p></div>
          <div><span className="text-gray-400">Start Date</span><p className="font-medium">{subscriber.plan_start_date || '—'}</p></div>
          <div><span className="text-gray-400">Expiry Date</span><p className="font-medium">{subscriber.plan_expiry_date || '—'}</p></div>
        </div>
      </div>

      {/* Location */}
      <div>
        <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
          <MapPin className="w-4 h-4" /> Location
        </h4>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><span className="text-gray-400">Address 1</span><p className="font-medium">{subscriber.address1 || '—'}</p></div>
          <div><span className="text-gray-400">Address 2</span><p className="font-medium">{subscriber.address2 || '—'}</p></div>
          <div><span className="text-gray-400">Landmark</span><p className="font-medium">{subscriber.landmark || '—'}</p></div>
          <div><span className="text-gray-400">City</span><p className="font-medium">{subscriber.city || '—'}</p></div>
          <div><span className="text-gray-400">State</span><p className="font-medium">{subscriber.state || '—'}</p></div>
        </div>
      </div>

      {/* Verification Remarks */}
      {subscriber.verification_remarks && (
        <div>
          <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Admin Remarks</h4>
          <div className="p-3 bg-gray-50 rounded-lg border border-gray-200 text-sm text-gray-700">
            {subscriber.verification_remarks}
          </div>
        </div>
      )}
    </div>
  );
}
