import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import {
  Plus,
  User,
  Stethoscope,
  ShieldCheck,
  BadgeCheck,
  CheckCircle2,
  AlertTriangle,
  Loader2
} from 'lucide-react';
import api from '../../utils/domain';
import { useAuth } from '../../auth/AuthContext';

const AdminVerifyEmailPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const navigate = useNavigate();
  const { login } = useAuth();

  const [status, setStatus] = useState('loading'); // loading | success | error
  const [message, setMessage] = useState('');
  const [username, setUsername] = useState('');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('No verification token provided.');
      return;
    }

    const verifyEmail = async () => {
      try {
        const res = await api.get(`admin/verify-email/?token=${encodeURIComponent(token)}`);
        if (res.data.valid) {
          setStatus('success');
          setMessage(res.data.message || 'Email verified successfully!');
          setUsername(res.data.username || '');

          // Auto-login if tokens returned
          if (res.data.access && res.data.refresh && login) {
            login(res.data.access, res.data.refresh, res.data.username, 'admin');
          }
        } else {
          setStatus('error');
          setMessage(res.data.error || 'Verification failed.');
        }
      } catch (err) {
        setStatus('error');
        setMessage(
          err.response?.data?.error || 'Invalid or expired verification link.'
        );
      }
    };

    verifyEmail();
  }, [token, login]);

  const LeftPanel = () => (
    <div className="hidden lg:flex lg:w-[48%] relative overflow-hidden bg-teal-700">
      <div
        className="absolute inset-0 z-0 opacity-[0.08]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
        }}
      />
      <div className="relative z-10 flex flex-col justify-between w-full p-10 text-white">
        <div className="flex items-center gap-2.5">
          <div className="bg-white/20 backdrop-blur-sm p-2 rounded-lg">
            <Plus className="w-6 h-6 text-white" strokeWidth={3} />
          </div>
          <span className="text-xl font-bold tracking-tight">MedCard</span>
        </div>
        <div className="max-w-lg -mt-8">
          <h1 className="text-[2.75rem] font-bold leading-[1.15] mb-5">
            Email<br />Verification
          </h1>
          <p className="text-base text-teal-100/80 leading-relaxed max-w-sm">
            Verifying your email address to activate your admin account securely.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex -space-x-2">
            <div className="w-9 h-9 rounded-full bg-teal-600 border-2 border-teal-700 flex items-center justify-center">
              <User className="w-4 h-4 text-teal-200" />
            </div>
            <div className="w-9 h-9 rounded-full bg-teal-600 border-2 border-teal-700 flex items-center justify-center">
              <Stethoscope className="w-4 h-4 text-teal-200" />
            </div>
            <div className="w-9 h-9 rounded-full bg-teal-600 border-2 border-teal-700 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-teal-200" />
            </div>
          </div>
          <span className="text-sm font-medium text-teal-100/90">
            Trusted by 5,000+ medical institutions
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen">
      <LeftPanel />

      <div className="w-full lg:w-[52%] flex flex-col bg-white">
        <div className="flex justify-end items-center px-8 py-5">
          <div className="flex items-center gap-1.5 text-sm font-medium text-slate-700">
            MedCard Admin
            <BadgeCheck className="w-4.5 h-4.5 text-teal-600 fill-teal-600 stroke-white" />
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center px-8 sm:px-12 md:px-20 pb-8">
          <div className="w-full max-w-[420px] text-center">
            {status === 'loading' && (
              <>
                <Loader2 className="w-12 h-12 text-teal-600 animate-spin mx-auto mb-5" />
                <h2 className="text-[1.5rem] font-bold text-slate-900 mb-2">
                  Verifying Email...
                </h2>
                <p className="text-sm text-slate-500">
                  Please wait while we verify your email address.
                </p>
              </>
            )}

            {status === 'success' && (
              <>
                <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-teal-50 flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8 text-teal-600" />
                </div>
                <h2 className="text-[1.5rem] font-bold text-slate-900 mb-2">
                  Email Verified!
                </h2>
                <p className="text-sm text-slate-500 mb-6 max-w-xs mx-auto leading-relaxed">
                  {message}
                </p>
                <button
                  onClick={() => navigate('/admin/dashboard')}
                  className="inline-flex items-center justify-center gap-2 h-11 px-8
                             bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold rounded-xl
                             shadow-lg shadow-teal-700/20 transition-all"
                >
                  Go to Dashboard
                </button>
                <div className="mt-4">
                  <Link
                    to="/admin/login"
                    className="text-sm font-semibold text-slate-500 hover:text-teal-600 transition-colors"
                  >
                    Or sign in manually
                  </Link>
                </div>
              </>
            )}

            {status === 'error' && (
              <>
                <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-red-50 flex items-center justify-center">
                  <AlertTriangle className="w-8 h-8 text-red-500" />
                </div>
                <h2 className="text-[1.5rem] font-bold text-slate-900 mb-2">
                  Verification Failed
                </h2>
                <p className="text-sm text-slate-500 mb-6 max-w-xs mx-auto leading-relaxed">
                  {message}
                </p>
                <Link
                  to="/admin/register"
                  className="inline-flex items-center justify-center gap-2 h-11 px-8
                             bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold rounded-xl
                             shadow-lg shadow-teal-700/20 transition-all"
                >
                  Register Again
                </Link>
                <div className="mt-4">
                  <Link
                    to="/admin/login"
                    className="text-sm font-semibold text-slate-500 hover:text-teal-600 transition-colors"
                  >
                    Back to Sign In
                  </Link>
                </div>
              </>
            )}

            {/* Footer */}
            <div className="mt-12 text-center">
              <p className="text-xs text-slate-400 leading-relaxed">
                Protected by 256-bit SSL encryption.
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Need help?{' '}
                <Link to="#" className="text-teal-600 hover:text-teal-700 font-medium transition-colors">
                  Contact Support
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminVerifyEmailPage;
