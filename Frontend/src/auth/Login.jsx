import { useState } from "react";
import api from "../utils/domain";
import { Navigate, useNavigate, Link } from "react-router-dom";
import { useAuth } from "./AuthContext";
import {
  Eye,
  EyeOff,
  User,
  Lock,
  ShieldCheck,
  Plus,
  Stethoscope,
  ArrowRight,
  BadgeCheck
} from "lucide-react";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, token, userRole, isAdminSessionValid } = useAuth();
  const navigate = useNavigate();

  // If already authenticated as admin with a valid session, skip the login page
  if (token && userRole === "admin" && isAdminSessionValid()) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await api.post("admin-login/", { username, password });
      const { access, refresh, username: resUser } = res.data;

      if (login) {
        login(access, refresh, resUser, 'admin');
      }

      navigate("/admin/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Left Section - Teal branding panel */}
      <div className="hidden lg:flex lg:w-[48%] relative overflow-hidden bg-teal-700">
        {/* Grid pattern overlay */}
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

        <div className="relative z-10 flex flex-col justify-between w-full p-8 text-white">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="bg-white/20 backdrop-blur-sm p-2 rounded-lg">
              <Plus className="w-6 h-6 text-white" strokeWidth={3} />
            </div>
            <span className="text-xl font-bold tracking-tight">MedCard</span>
          </div>

          {/* Main heading */}
          <div className="max-w-lg">
            <h1 className="text-[2.25rem] xl:text-[2.75rem] font-bold leading-[1.15] mb-3">
              Secure<br />
              Administrative<br />
              Portal
            </h1>
            <p className="text-sm xl:text-base text-teal-100/80 leading-relaxed max-w-sm">
              Manage medical records, verify credentials, and oversee healthcare operations with industry-leading security and efficiency.
            </p>
          </div>

          {/* Trust badges */}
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

      {/* Right Section - Login Form */}
      <div className="w-full lg:w-[52%] flex flex-col bg-white overflow-y-auto">
        {/* Top bar */}
        <div className="flex justify-end items-center px-8 py-3 shrink-0">
          <div className="flex items-center gap-1.5 text-sm font-medium text-slate-700">
            MedCard Admin
            <BadgeCheck className="w-4.5 h-4.5 text-teal-600 fill-teal-600 stroke-white" />
          </div>
        </div>

        {/* Form area */}
        <div className="flex-1 flex items-center justify-center px-8 sm:px-12 md:px-20 py-4">
          <div className="w-full max-w-[420px]">
            {/* Header */}
            <div className="mb-5">
              <h2 className="text-[1.5rem] xl:text-[1.7rem] font-bold text-slate-900 mb-1">
                Sign In to Dashboard
              </h2>
              <p className="text-[0.85rem] text-slate-500">
                Enter your credentials to access the administrative portal.
              </p>
            </div>

            {/* Form */}
            <form className="space-y-4" onSubmit={handleSubmit}>
              {error && (
                <div className="p-3.5 rounded-xl border bg-red-50 border-red-200 text-red-700">
                  <p className="text-sm font-medium">{error}</p>
                </div>
              )}

              {/* Email / Username */}
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-slate-700">
                  Email or Username
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <User className="w-[18px] h-[18px] text-slate-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="e.g. admin@medcard.com"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    className="w-full h-11 pl-11 pr-4 rounded-xl border border-slate-200 bg-slate-50/50 
                               text-sm text-slate-900 placeholder:text-slate-400
                               focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 
                               focus:outline-none transition-all"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-semibold text-slate-700">
                    Password
                  </label>
                  <Link
                    to="/admin/forgot-password"
                    className="text-[13px] font-semibold text-teal-600 hover:text-teal-700 transition-colors"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Lock className="w-[18px] h-[18px] text-slate-400" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full h-11 pl-11 pr-12 rounded-xl border border-slate-200 bg-slate-50/50 
                               text-sm text-slate-900 placeholder:text-slate-400
                               focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 
                               focus:outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="w-[18px] h-[18px]" />
                    ) : (
                      <Eye className="w-[18px] h-[18px]" />
                    )}
                  </button>
                </div>
              </div>

              {/* Keep me signed in */}
              <label className="flex items-center gap-2.5 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={keepSignedIn}
                  onChange={(e) => setKeepSignedIn(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-teal-600 
                             focus:ring-teal-500 cursor-pointer transition-all"
                />
                <span className="text-sm text-slate-600 group-hover:text-slate-800 transition-colors select-none">
                  Keep me signed in
                </span>
              </label>

              {/* Submit button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 flex items-center justify-center gap-2 
                           bg-teal-700 hover:bg-teal-800 active:scale-[0.99]
                           text-white text-[15px] font-semibold rounded-xl
                           shadow-lg shadow-teal-700/20 
                           disabled:opacity-60 disabled:cursor-not-allowed
                           transition-all duration-200"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    Sign In to Dashboard
                    <ArrowRight className="w-4.5 h-4.5" />
                  </>
                )}
              </button>
            </form>

            {/* Create Account link */}
            <p className="mt-4 text-center text-sm text-slate-500">
              Don't have an account?{' '}
              <Link
                to="/admin/register"
                className="font-semibold text-teal-600 hover:text-teal-700 transition-colors"
              >
                Create Account
              </Link>
            </p>

            {/* Footer */}
            <div className="mt-6 text-center">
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

export default Login;
