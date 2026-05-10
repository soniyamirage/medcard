import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { 
  Lock, 
  ShieldPlus, 
  CheckCircle2, 
  ArrowLeft,
  Eye,
  EyeOff,
  ShieldCheck,
  AlertTriangle,
  Loader2
} from 'lucide-react';
import api from '../utils/domain';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const role = searchParams.get('role') || '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Token validation state
  const [tokenValid, setTokenValid] = useState(null); // null = loading, true = valid, false = invalid
  const [tokenError, setTokenError] = useState('');
  const [tokenEmail, setTokenEmail] = useState('');
  const [tokenRole, setTokenRole] = useState(role);

  // Validate token on mount
  useEffect(() => {
    if (!token) {
      setTokenValid(false);
      setTokenError('No reset token provided. Please request a new password reset link.');
      return;
    }

    const validateToken = async () => {
      try {
        const res = await api.get(`validate-reset-token/?token=${encodeURIComponent(token)}`);
        if (res.data.valid) {
          setTokenValid(true);
          setTokenEmail(res.data.email || '');
          setTokenRole(res.data.role || role);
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
  }, [token, role]);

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
      await api.post('reset-password/', {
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

  // Render loading state while validating token
  const renderContent = () => {
    if (tokenValid === null) {
      return (
        <div className="flex flex-col items-center justify-center py-16">
          <Loader2 className="w-10 h-10 text-primary-600 animate-spin mb-4" />
          <p className="text-slate-500 font-medium">Validating your reset link...</p>
        </div>
      );
    }

    if (tokenValid === false) {
      return (
        <div className="p-6 rounded-xl border bg-red-50 border-red-200 text-red-800">
          <div className="flex gap-3">
            <AlertTriangle className="w-6 h-6 flex-shrink-0 text-red-600" />
            <div>
              <p className="font-semibold mb-1">Invalid Reset Link</p>
              <p className="text-sm">{tokenError}</p>
            </div>
          </div>
          <div className="mt-6 flex gap-3">
            <Link
              to="/forgot-password"
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-bold hover:bg-primary-700 transition-colors"
            >
              Request New Link
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-4 py-2 bg-slate-200 text-slate-700 rounded-lg text-sm font-bold hover:bg-slate-300 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Sign In
            </Link>
          </div>
        </div>
      );
    }

    if (success) {
      return (
        <div className="p-6 rounded-xl border bg-green-50 border-green-200 text-green-800">
          <div className="flex gap-3">
            <CheckCircle2 className="w-6 h-6 flex-shrink-0 text-green-600" />
            <div>
              <p className="font-semibold mb-1">Password Reset Successful!</p>
              <p className="text-sm">
                Your password has been updated. You can now sign in with your new password.
              </p>
            </div>
          </div>
          <div className="mt-6">
            <Link
              to={tokenRole === 'provider' ? '/provider/login' : '/subscriber/login'}
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-bold hover:bg-primary-700 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Sign In Now
            </Link>
          </div>
        </div>
      );
    }

    return (
      <form className="space-y-6" onSubmit={handleSubmit}>
        {tokenEmail && (
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-sm text-slate-600">
              Resetting password for <span className="font-bold text-slate-800">{tokenEmail}</span>
              <span className="ml-2 px-2 py-0.5 text-xs font-semibold rounded-full bg-primary-100 text-primary-700 capitalize">{tokenRole}</span>
            </p>
          </div>
        )}

        {error && (
          <div className="p-4 rounded-xl border bg-red-50 border-red-200 text-red-800">
            <div className="flex gap-3">
              <ShieldCheck className="w-5 h-5 flex-shrink-0" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          </div>
        )}

        <div className="space-y-1.5 relative">
          <label className="block text-sm font-semibold text-slate-700">
            New Password
          </label>
          <div className="relative">
            <Input
              type={showNewPassword ? 'text' : 'password'}
              placeholder="••••••••"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full h-12 bg-slate-50/50 border-slate-200 focus:bg-white transition-all pr-12"
              required
              minLength={6}
            />
            <button
              type="button"
              onClick={() => setShowNewPassword(!showNewPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
            >
              {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <div className="space-y-1.5 relative">
          <label className="block text-sm font-semibold text-slate-700">
            Confirm New Password
          </label>
          <div className="relative">
            <Input
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full h-12 bg-slate-50/50 border-slate-200 focus:bg-white transition-all pr-12"
              required
              minLength={6}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
            >
              {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          {newPassword && confirmPassword && newPassword !== confirmPassword && (
            <p className="text-xs text-red-500 mt-1">Passwords do not match</p>
          )}
        </div>

        <Button
          type="submit"
          fullWidth
          loading={isLoading}
          className="h-12 text-base font-bold bg-primary-600 hover:bg-primary-700 shadow-lg shadow-teal-600/20 active:scale-[0.98] transition-all rounded-xl mt-4"
        >
          <Lock className="w-4 h-4 mr-2" />
          Reset Password
        </Button>
      </form>
    );
  };

  return (
    <div className="flex min-h-screen bg-white">
      {/* Left Section - Background Image and Marketing */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-slate-900">
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center opacity-60 scale-105"
          style={{ 
            backgroundImage: `url('https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=1964&auto=format&fit=crop')`,
            filter: 'brightness(0.7)'
          }}
        />
        <div className="absolute inset-0 z-10 bg-gradient-to-t from-teal-900/40 to-transparent" />

        <div className="relative z-20 flex flex-col justify-between w-full p-12 text-white">
          <div className="flex items-center gap-3">
            <div className="bg-primary-500 p-2 rounded-xl">
              <ShieldPlus className="w-8 h-8 text-white" />
            </div>
            <span className="text-2xl font-bold tracking-tight">MedCard</span>
          </div>

          <div className="max-w-xl">
            <h1 className="text-5xl font-extrabold leading-tight mb-6">
              Set a New<br />Password
            </h1>
            <p className="text-xl text-teal-50/90 leading-relaxed mb-8">
              Choose a strong password to keep your account secure. Use a combination of letters, numbers, and special characters.
            </p>
          </div>

          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2 text-sm font-medium">
              <CheckCircle2 className="w-5 h-5 text-primary-400" />
              <span>Secure Encryption</span>
            </div>
            <div className="flex items-center gap-2 text-sm font-medium">
              <CheckCircle2 className="w-5 h-5 text-primary-400" />
              <span>HIPAA Compliant</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Section - Reset Password Form */}
      <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-8 sm:p-12 md:p-16">
        <div className="w-full max-w-md">
          {/* Back to Login */}
          <Link 
            to="/login" 
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-primary-600 transition-colors mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Sign In
          </Link>

          {/* Header */}
          <div className="mb-10">
            <h2 className="text-3xl font-bold text-slate-900 mb-2">Set New Password</h2>
            <p className="text-slate-500">Create a strong password for your account.</p>
          </div>

          {renderContent()}

          <footer className="mt-16 text-center">
            <div className="flex flex-col items-center gap-4">
              <p className="text-xs text-slate-400">
                &copy; {new Date().getFullYear()} MedCard Healthcare Systems. All rights reserved.
              </p>
              <div className="flex gap-4 text-xs font-semibold text-slate-400">
                <Link to="#" className="hover:text-slate-600 transition-colors">Privacy Policy</Link>
                <Link to="#" className="hover:text-slate-600 transition-colors">Terms of Service</Link>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
