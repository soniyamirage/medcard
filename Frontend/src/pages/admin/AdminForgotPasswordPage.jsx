import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Mail,
  ArrowLeft,
  Plus,
  User,
  Stethoscope,
  ShieldCheck,
  BadgeCheck,
  Send,
  CheckCircle2
} from 'lucide-react';
import api from '../../utils/domain';

const AdminForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess(false);

    try {
      await api.post('admin/forgot-password/', { email });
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
    <div className="flex min-h-screen">
      {/* Left Section - Teal branding panel */}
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
              Reset Your<br />
              Password
            </h1>
            <p className="text-base text-teal-100/80 leading-relaxed max-w-sm">
              No worries — we'll send a secure, time-limited reset link to your
              registered admin email address. The link expires in 30 minutes.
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

      {/* Right Section */}
      <div className="w-full lg:w-[52%] flex flex-col bg-white">
        <div className="flex justify-end items-center px-8 py-5">
          <div className="flex items-center gap-1.5 text-sm font-medium text-slate-700">
            MedCard Admin
            <BadgeCheck className="w-4.5 h-4.5 text-teal-600 fill-teal-600 stroke-white" />
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center px-8 sm:px-12 md:px-20 pb-8">
          <div className="w-full max-w-[420px]">
            {/* Back link */}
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
                    Forgot Password
                  </h2>
                  <p className="text-[0.9rem] text-slate-500">
                    Enter your admin email address and we'll send you a secure reset link.
                  </p>
                </div>

                <form className="space-y-5" onSubmit={handleSubmit}>
                  {error && (
                    <div className="p-3.5 rounded-xl border bg-red-50 border-red-200 text-red-700">
                      <p className="text-sm font-medium">{error}</p>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="block text-sm font-semibold text-slate-700">
                      Email Address
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Mail className="w-[18px] h-[18px] text-slate-400" />
                      </div>
                      <input
                        type="email"
                        placeholder="admin@medcard.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="w-full h-12 pl-11 pr-4 rounded-xl border border-slate-200 bg-slate-50/50
                                   text-sm text-slate-900 placeholder:text-slate-400
                                   focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20
                                   focus:outline-none transition-all"
                      />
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
                      <>
                        <Send className="w-4 h-4" />
                        Send Reset Link
                      </>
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
                  Check Your Email
                </h2>
                <p className="text-sm text-slate-500 mb-6 max-w-xs mx-auto leading-relaxed">
                  If an admin account exists for <span className="font-semibold text-slate-700">{email}</span>,
                  we've sent a password reset link. It will expire in 30 minutes.
                </p>
                <Link
                  to="/admin/login"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-teal-600 hover:text-teal-700 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Return to Sign In
                </Link>
              </div>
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

export default AdminForgotPasswordPage;
