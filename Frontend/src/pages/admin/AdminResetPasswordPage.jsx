import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Lock,
  ArrowLeft,
  Plus,
  User,
  Stethoscope,
  ShieldCheck,
  BadgeCheck,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertTriangle,
  Loader2
} from 'lucide-react';
import api from '../../utils/domain';

const AdminResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Token validation
  const [tokenValid, setTokenValid] = useState(null);
  const [tokenError, setTokenError] = useState('');
  const [tokenEmail, setTokenEmail] = useState('');

  useEffect(() => {
    if (!token) {
      setTokenValid(false);
      setTokenError('No reset token provided. Please request a new password reset link.');
      return;
    }

    const validateToken = async () => {
      try {
        const res = await api.get(`admin/validate-reset-token/?token=${encodeURIComponent(token)}`);
        if (res.data.valid) {
          setTokenValid(true);
          setTokenEmail(res.data.email || '');
        } else {
          setTokenValid(false);
          setTokenError(res.data.error || 'Invalid reset link.');
        }
      } catch (err) {
        setTokenValid(false);
        setTokenError(
          err.response?.data?.error || 'Invalid or expired reset link. Please request a new one.'
        );
      }
    };

    validateToken();
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsLoading(true);

    try {
      await api.post('admin/reset-password/', {
        token,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });
      setSuccess(true);
    } catch (err) {
      setError(
        err.response?.data?.error ||
        'Something went wrong. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Shared left panel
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
            Set New<br />Password
          </h1>
          <p className="text-base text-teal-100/80 leading-relaxed max-w-sm">
            Choose a strong password to secure your admin account.
            Your new password should be at least 6 characters long.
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

  // Loading state
  if (tokenValid === null) {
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
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <Loader2 className="w-10 h-10 text-teal-600 animate-spin mx-auto mb-4" />
              <p className="text-slate-500 text-sm">Validating your reset link...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Invalid token
  if (tokenValid === false) {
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
              <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-red-50 flex items-center justify-center">
                <AlertTriangle className="w-8 h-8 text-red-500" />
              </div>
              <h2 className="text-[1.5rem] font-bold text-slate-900 mb-2">
                Invalid Reset Link
              </h2>
              <p className="text-sm text-slate-500 mb-6 leading-relaxed max-w-xs mx-auto">
                {tokenError}
              </p>
              <Link
                to="/admin/forgot-password"
                className="inline-flex items-center justify-center gap-2 h-11 px-6
                           bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold rounded-xl
                           shadow-lg shadow-teal-700/20 transition-all"
              >
                Request New Link
              </Link>
              <div className="mt-4">
                <Link
                  to="/admin/login"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-teal-600 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Sign In
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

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
          <div className="w-full max-w-[420px]">
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-teal-600 transition-colors mb-8"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Sign In
            </Link>

            {!success ? (
              <>
                <div className="mb-8">
                  <h2 className="text-[1.7rem] font-bold text-slate-900 mb-1.5">
                    Set New Password
                  </h2>
                  <p className="text-[0.9rem] text-slate-500">
                    {tokenEmail
                      ? <>Create a new password for <span className="font-semibold text-slate-700">{tokenEmail}</span>.</>
                      : 'Create a strong new password for your admin account.'}
                  </p>
                </div>

                <form className="space-y-5" onSubmit={handleSubmit}>
                  {error && (
                    <div className="p-3.5 rounded-xl border bg-red-50 border-red-200 text-red-700">
                      <p className="text-sm font-medium">{error}</p>
                    </div>
                  )}

                  {/* New Password */}
                  <div className="space-y-1.5">
                    <label className="block text-sm font-semibold text-slate-700">
                      New Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Lock className="w-[18px] h-[18px] text-slate-400" />
                      </div>
                      <input
                        type={showNewPassword ? 'text' : 'password'}
                        placeholder="Min. 6 characters"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                        className="w-full h-12 pl-11 pr-12 rounded-xl border border-slate-200 bg-slate-50/50
                                   text-sm text-slate-900 placeholder:text-slate-400
                                   focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20
                                   focus:outline-none transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                      >
                        {showNewPassword ? <EyeOff className="w-[18px] h-[18px]" /> : <Eye className="w-[18px] h-[18px]" />}
                      </button>
                    </div>
                  </div>

                  {/* Confirm Password */}
                  <div className="space-y-1.5">
                    <label className="block text-sm font-semibold text-slate-700">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Lock className="w-[18px] h-[18px] text-slate-400" />
                      </div>
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        placeholder="Re-enter your password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        className="w-full h-12 pl-11 pr-12 rounded-xl border border-slate-200 bg-slate-50/50
                                   text-sm text-slate-900 placeholder:text-slate-400
                                   focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20
                                   focus:outline-none transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                      >
                        {showConfirmPassword ? <EyeOff className="w-[18px] h-[18px]" /> : <Eye className="w-[18px] h-[18px]" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full h-12 flex items-center justify-center gap-2
                               bg-teal-700 hover:bg-teal-800 active:scale-[0.99]
                               text-white text-[15px] font-semibold rounded-xl
                               shadow-lg shadow-teal-700/20
                               disabled:opacity-60 disabled:cursor-not-allowed
                               transition-all duration-200"
                  >
                    {isLoading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      'Reset Password'
                    )}
                  </button>
                </form>
              </>
            ) : (
              <div className="text-center py-6">
                <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-teal-50 flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8 text-teal-600" />
                </div>
                <h2 className="text-[1.5rem] font-bold text-slate-900 mb-2">
                  Password Reset!
                </h2>
                <p className="text-sm text-slate-500 mb-6 max-w-xs mx-auto leading-relaxed">
                  Your admin password has been reset successfully. You can now sign in with your new password.
                </p>
                <Link
                  to="/admin/login"
                  className="inline-flex items-center justify-center gap-2 h-11 px-8
                             bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold rounded-xl
                             shadow-lg shadow-teal-700/20 transition-all"
                >
                  Sign In to Dashboard
                </Link>
              </div>
            )}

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

export default AdminResetPasswordPage;
