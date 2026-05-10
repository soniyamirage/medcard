import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  Lock, 
  User, 
  ShieldCheck,
  Building2,
  Phone,
  Eye,
  EyeOff,
  ShieldPlus,
  CheckCircle2,
  Home,
  ArrowLeft
} from 'lucide-react';
import api from '../utils/domain';
import { useAuth } from '../auth/AuthContext';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

const LoginPage = () => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [verificationStatus, setVerificationStatus] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Determine initial role from URL path
  const getInitialRole = () => {
    if (location.pathname.includes('provider')) return 'provider';
    return 'subscriber';
  };
  const [selectedRole, setSelectedRole] = useState(getInitialRole);

  const handleRoleSwitch = (role) => {
    setSelectedRole(role);
    setError('');
    setVerificationStatus(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setVerificationStatus(null);
    
    try {
      if (selectedRole === 'subscriber') {
        // Subscriber login with email/phone
        const res = await api.post("subscriber-login/", { 
          identifier, 
          password 
        });
        
        const { access, refresh, subscriber } = res.data;
        
        if (login && subscriber) {
          const username = subscriber.email || subscriber.subscriber_code;
          login(access, refresh, username, 'subscriber', subscriber);
          navigate('/dashboard');
        }
      } else {
        // Provider login with email/phone
        const res = await api.post("provider-login/", { 
          identifier, 
          password 
        });
        
        const { access, refresh, provider } = res.data;
        
        if (login && provider) {
          const username = provider.email || provider.provider_code;
          login(access, refresh, username, 'provider', null, provider);
          navigate('/provider/dashboard');
        }
      }
    } catch (err) {
      const verification_status = err.response?.data?.verification_status;
      const activation_status = err.response?.data?.activation_status;
      const status = err.response?.data?.status;
      
      if (status === 'payment_pending' && selectedRole === 'subscriber') {
        const subCode = err.response?.data?.subscriber_code;
        setVerificationStatus('PAYMENT_PENDING');
        setError(subCode 
          ? `PAYMENT_LINK:${subCode}` 
          : 'Payment verification required. Please complete your payment to activate your account.');
      } else if (status === 'payment_pending' && selectedRole === 'provider') {
        setVerificationStatus('PAYMENT_PENDING');
        setError('Payment verification required. Please complete your payment setup to activate your account.');
      } else if (verification_status === 'PENDING') {
        setVerificationStatus('PENDING');
        setError('Your account is pending verification. You will receive an email once your registration is approved by admin.');
      } else if (verification_status === 'REJECTED') {
        setVerificationStatus('REJECTED');
        setError(err.response?.data?.error || 'Your registration has been rejected. Please contact support.');
      } else if (activation_status) {
        setVerificationStatus('INACTIVE');
        setError(err.response?.data?.error || 'Your account is not yet activated. Please complete the payment/activation process.');
      } else {
        setVerificationStatus(null);
        setError(
          err.response?.data?.error || 
          err.response?.data?.detail || 
          'Invalid credentials. Please check your email/phone and password.'
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-white">
      {/* Left Section - Background Image and Marketing */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-slate-900">
        {/* Background Image with Overlay */}
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center opacity-60 scale-105"
          style={{ 
            backgroundImage: `url('https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=1964&auto=format&fit=crop')`,
            filter: 'brightness(0.7)'
          }}
        />
        
        {/* Gradient Overlay for better text readability */}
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
              Your Health,<br />Simplified.
            </h1>
            <p className="text-xl text-teal-50/90 leading-relaxed mb-8">
              Access your medical records, prescriptions, and care plans in one secure dashboard. Designed for your well-being.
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

      {/* Right Section - Login Form */}
      <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-8 sm:p-12 md:p-16">
        <div className="w-full max-w-md">
          {/* Back to Home Button */}
          <Link 
            to="/" 
            className="inline-flex items-center gap-2 mb-6 text-slate-600 hover:text-primary-600 font-semibold transition-colors group"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span>Back to Home</span>
          </Link>

          {/* Header */}
          <div className="mb-10">
            <h2 className="text-3xl font-bold text-slate-900 mb-2">Welcome Back</h2>
            <p className="text-slate-500">Please enter your details to sign in.</p>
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

          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className={`p-4 rounded-xl border ${
                verificationStatus === 'PENDING' 
                  ? 'bg-yellow-50 border-yellow-200 text-yellow-800' 
                  : verificationStatus === 'REJECTED'
                    ? 'bg-red-50 border-red-200 text-red-800'
                    : verificationStatus === 'PAYMENT_PENDING'
                      ? 'bg-blue-50 border-blue-200 text-blue-800'
                      : 'bg-red-50 border-red-200 text-red-800'
              }`}>
                <div className="flex gap-3">
                  <ShieldCheck className="w-5 h-5 flex-shrink-0" />
                  <div className="text-sm font-medium">
                    {verificationStatus === 'PAYMENT_PENDING' && error.startsWith('PAYMENT_LINK:') ? (
                      <>
                        <p className="mb-2">Your registration is approved! Please complete payment to activate your account.</p>
                        <Link
                          to={`/subscriber/payment?subscriber_code=${error.replace('PAYMENT_LINK:', '')}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 transition-colors"
                        >
                          Complete Payment →
                        </Link>
                      </>
                    ) : (
                      <p>{error}</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-slate-700">
                Email or Phone Number
              </label>
              <Input
                type="text"
                placeholder="name@example.com"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full h-12 bg-slate-50/50 border-slate-200 focus:bg-white transition-all"
                required
              />
            </div>

            <div className="space-y-1.5 relative">
              <label className="block text-sm font-semibold text-slate-700">
                Password
              </label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-12 bg-slate-50/50 border-slate-200 focus:bg-white transition-all pr-12"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-600 transition-all cursor-pointer"
                />
                <span className="text-sm text-slate-600 group-hover:text-slate-900 transition-colors">Remember me</span>
              </label>
              <Link to="/forgot-password" className="text-sm font-semibold text-primary-600 hover:text-primary-700 transition-colors">
                Forgot password?
              </Link>
            </div>

            <Button
              type="submit"
              fullWidth
              loading={isLoading}
              className="h-12 text-base font-bold bg-primary-600 hover:bg-primary-700 shadow-lg shadow-teal-600/20 active:scale-[0.98] transition-all rounded-xl mt-4"
            >
              Sign In
            </Button>
          </form>

          <p className="mt-8 text-center text-slate-600">
            Don't have an account?{' '}
            <Link 
              to={selectedRole === 'subscriber' ? "/subscriber/signup" : "/provider/register"} 
              className="font-bold text-primary-600 hover:text-primary-700 transition-colors"
            >
              Sign up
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

export default LoginPage;
