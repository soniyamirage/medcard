import { useState } from "react";
import api from "../utils/domain";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "./AuthContext";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Plus,
  Stethoscope,
  ShieldCheck,
  BadgeCheck,
  ArrowLeft,
  ArrowRight,
  CheckCircle2
} from "lucide-react";

const Register = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const res = await api.post("admin-register/", {
        username: form.username,
        email: form.email,
        password: form.password,
      });

      // If email verification is enabled, show verification sent screen
      if (res.data.verification_sent) {
        setEmailSent(true);
        setSuccess("Verification email sent! Check your inbox.");
        return;
      }

      setSuccess("Account created successfully! Signing in...");

      // Auto-login if tokens are returned
      if (res.data.access && res.data.refresh) {
        if (login) {
          login(res.data.access, res.data.refresh, form.username, 'admin');
        }
        setTimeout(() => navigate("/admin/dashboard"), 1500);
      } else {
        setTimeout(() => navigate("/admin/login"), 2000);
      }
    } catch (err) {
      console.error("Registration Error:", err.response?.data);
      setError(err.response?.data?.error || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden">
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

        <div className="relative z-10 flex flex-col justify-between w-full p-8 text-white">
          <div className="flex items-center gap-2.5">
            <div className="bg-white/20 backdrop-blur-sm p-2 rounded-lg">
              <Plus className="w-6 h-6 text-white" strokeWidth={3} />
            </div>
            <span className="text-xl font-bold tracking-tight">MedCard</span>
          </div>

          <div className="max-w-lg">
            <h1 className="text-[2.25rem] xl:text-[2.75rem] font-bold leading-[1.15] mb-3">
              Create Admin<br />Account
            </h1>
            <p className="text-sm xl:text-base text-teal-100/80 leading-relaxed max-w-sm">
              Join the MedCard administrative team. Set up your credentials
              and start managing healthcare operations securely.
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

      {/* Right Section - Register Form */}
      <div className="w-full lg:w-[52%] flex flex-col bg-white overflow-y-auto">
        <div className="flex justify-end items-center px-8 py-3 shrink-0">
          <div className="flex items-center gap-1.5 text-sm font-medium text-slate-700">
            MedCard Admin
            <BadgeCheck className="w-4.5 h-4.5 text-teal-600 fill-teal-600 stroke-white" />
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center px-8 sm:px-12 md:px-20 py-4">
          <div className="w-full max-w-[420px]">
            {/* Back link */}
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-teal-600 transition-colors mb-5"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Sign In
            </Link>

            {emailSent ? (
              /* Verification email sent screen */
              <div className="text-center py-4">
                <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-teal-50 flex items-center justify-center">
                  <CheckCircle2 className="w-7 h-7 text-teal-600" />
                </div>
                <h2 className="text-[1.35rem] font-bold text-slate-900 mb-2">
                  Verify Your Email
                </h2>
                <p className="text-sm text-slate-500 mb-6 max-w-xs mx-auto leading-relaxed">
                  We've sent a verification link to{' '}
                  <span className="font-semibold text-slate-700">{form.email}</span>.
                  Please check your inbox and click the link to activate your account.
                </p>
                <Link
                  to="/admin/login"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-teal-600 hover:text-teal-700 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Return to Sign In
                </Link>
              </div>
            ) : (
              <>
                <div className="mb-5">
                  <h2 className="text-[1.5rem] xl:text-[1.7rem] font-bold text-slate-900 mb-1">
                    Create Account
                  </h2>
                  <p className="text-[0.85rem] text-slate-500">
                    Set up your administrator credentials to get started.
                  </p>
                </div>

                <form className="space-y-3.5" onSubmit={handleSubmit}>
                  {error && (
                    <div className="p-3.5 rounded-xl border bg-red-50 border-red-200 text-red-700">
                      <p className="text-sm font-medium">{error}</p>
                    </div>
                  )}

                  {success && !emailSent && (
                    <div className="p-3.5 rounded-xl border bg-teal-50 border-teal-200 text-teal-700">
                      <p className="text-sm font-medium">{success}</p>
                    </div>
                  )}

                  {/* Username */}
                  <div className="space-y-1.5">
                    <label className="block text-sm font-semibold text-slate-700">
                      Username
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <User className="w-[18px] h-[18px] text-slate-400" />
                      </div>
                      <input
                        type="text"
                        name="username"
                        placeholder="Choose a username"
                        value={form.username}
                        onChange={handleChange}
                        required
                        className="w-full h-11 pl-11 pr-4 rounded-xl border border-slate-200 bg-slate-50/50
                                   text-sm text-slate-900 placeholder:text-slate-400
                                   focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20
                                   focus:outline-none transition-all"
                      />
                    </div>
                  </div>

                  {/* Email */}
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
                        name="email"
                        placeholder="admin@medcard.com"
                        value={form.email}
                        onChange={handleChange}
                        required
                        className="w-full h-11 pl-11 pr-4 rounded-xl border border-slate-200 bg-slate-50/50
                                   text-sm text-slate-900 placeholder:text-slate-400
                                   focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20
                                   focus:outline-none transition-all"
                      />
                    </div>
                  </div>

                  {/* Passwords side by side */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="block text-sm font-semibold text-slate-700">
                        Password
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                          <Lock className="w-[18px] h-[18px] text-slate-400" />
                        </div>
                        <input
                          type={showPassword ? "text" : "password"}
                          name="password"
                          placeholder="Min. 6 chars"
                          value={form.password}
                          onChange={handleChange}
                          required
                          className="w-full h-11 pl-11 pr-10 rounded-xl border border-slate-200 bg-slate-50/50
                                     text-sm text-slate-900 placeholder:text-slate-400
                                     focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20
                                     focus:outline-none transition-all"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-sm font-semibold text-slate-700">
                        Confirm
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                          <Lock className="w-[18px] h-[18px] text-slate-400" />
                        </div>
                        <input
                          type={showConfirm ? "text" : "password"}
                          name="confirmPassword"
                          placeholder="Re-enter"
                          value={form.confirmPassword}
                          onChange={handleChange}
                          required
                          className="w-full h-11 pl-11 pr-10 rounded-xl border border-slate-200 bg-slate-50/50
                                     text-sm text-slate-900 placeholder:text-slate-400
                                     focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20
                                     focus:outline-none transition-all"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirm(!showConfirm)}
                          className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                        >
                          {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>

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
                        Create Account
                        <ArrowRight className="w-4.5 h-4.5" />
                      </>
                    )}
                  </button>
                </form>

                <p className="mt-4 text-center text-sm text-slate-500">
                  Already have an account?{' '}
                  <Link
                    to="/admin/login"
                    className="font-semibold text-teal-600 hover:text-teal-700 transition-colors"
                  >
                    Sign In
                  </Link>
                </p>
              </>
            )}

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

export default Register;
