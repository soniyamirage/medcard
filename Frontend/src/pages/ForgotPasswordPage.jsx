import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Mail, 
  ShieldPlus, 
  CheckCircle2, 
  ArrowLeft,
  Send
} from 'lucide-react';
import api from '../utils/domain';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [selectedRole, setSelectedRole] = useState('subscriber');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleRoleSwitch = (role) => {
    setSelectedRole(role);
    setError('');
    setSuccess(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess(false);

    try {
      await api.post('forgot-password/', { email, role: selectedRole });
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
              Forgot Your<br />Password?
            </h1>
            <p className="text-xl text-teal-50/90 leading-relaxed mb-8">
              No worries! Enter your registered email and we'll send you a secure link to reset your password.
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

      {/* Right Section - Forgot Password Form */}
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
            <h2 className="text-3xl font-bold text-slate-900 mb-2">Reset Password</h2>
            <p className="text-slate-500">Enter your email to receive a password reset link.</p>
          </div>

          {/* Role Switcher */}
          <div className="p-1 mb-8 bg-slate-100 rounded-xl flex">
            <button
              onClick={() => handleRoleSwitch('subscriber')}
              className={`flex-1 py-2.5 px-4 rounded-lg font-semibold transition-all duration-300 ${
                selectedRole === 'subscriber'
                  ? 'bg-primary-600 text-white shadow-md'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Subscriber
            </button>
            <button
              onClick={() => handleRoleSwitch('provider')}
              className={`flex-1 py-2.5 px-4 rounded-lg font-semibold transition-all duration-300 ${
                selectedRole === 'provider'
                  ? 'bg-primary-600 text-white shadow-md'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Provider
            </button>
          </div>

          {success ? (
            <div className="p-6 rounded-xl border bg-green-50 border-green-200 text-green-800">
              <div className="flex gap-3">
                <CheckCircle2 className="w-6 h-6 flex-shrink-0 text-green-600" />
                <div>
                  <p className="font-semibold mb-1">Reset Link Sent!</p>
                  <p className="text-sm">
                    If an account with <span className="font-bold">{email}</span> exists, 
                    you will receive a password reset link shortly. Please check your inbox and spam folder.
                  </p>
                  <p className="text-sm mt-2 text-green-600">
                    The link will expire in 30 minutes.
                  </p>
                </div>
              </div>
              <div className="mt-6">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-bold hover:bg-primary-700 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Sign In
                </Link>
              </div>
            </div>
          ) : (
            <form className="space-y-6" onSubmit={handleSubmit}>
              {error && (
                <div className="p-4 rounded-xl border bg-red-50 border-red-200 text-red-800">
                  <div className="flex gap-3">
                    <Mail className="w-5 h-5 flex-shrink-0" />
                    <p className="text-sm font-medium">{error}</p>
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-slate-700">
                  Email Address
                </label>
                <Input
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-12 bg-slate-50/50 border-slate-200 focus:bg-white transition-all"
                  required
                />
              </div>

              <Button
                type="submit"
                fullWidth
                loading={isLoading}
                className="h-12 text-base font-bold bg-primary-600 hover:bg-primary-700 shadow-lg shadow-teal-600/20 active:scale-[0.98] transition-all rounded-xl mt-4"
              >
                <Send className="w-4 h-4 mr-2" />
                Send Reset Link
              </Button>
            </form>
          )}

          <p className="mt-8 text-center text-slate-600">
            Remember your password?{' '}
            <Link 
              to="/login"
              className="font-bold text-primary-600 hover:text-primary-700 transition-colors"
            >
              Sign in
            </Link>
          </p>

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

export default ForgotPasswordPage;
