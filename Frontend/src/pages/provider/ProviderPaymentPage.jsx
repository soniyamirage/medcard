import React, { useEffect, useState, useCallback } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import {
  CheckCircle,
  XCircle,
  CreditCard,
  Shield,
  Star,
  Crown,
  Clock,
  AlertTriangle,
  Loader2,
  ArrowLeft,
  Sparkles,
  Building2,
  Mail,
  Calendar,
  BadgeCheck,
  Lock,} from "lucide-react";
import api from "../../utils/domain";

const PLAN_ICONS = {
  BASIC: Shield,
  PROFESSIONAL: Star,
  PREMIUM: Crown,
  DEFAULT: CreditCard,
};

const getPlanStyle = (planIdentifier) => {
  const id = (planIdentifier || "").toUpperCase();
  if (id.includes("BASIC")) return "BASIC";
  if (id.includes("PROFESSIONAL")) return "PROFESSIONAL";
  if (id.includes("PREMIUM")) return "PREMIUM";
  return "DEFAULT";
};

const ProviderPaymentPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  // Extract secure token from URL instead of insecure query parameters
  const token = searchParams.get("token") || "";
  
  const [loading, setLoading] = useState(true);
  const [tokenValidated, setTokenValidated] = useState(false);
  const [setupLoading, setSetupLoading] = useState(false);
  const [providerData, setProviderData] = useState(null);
  const [error, setError] = useState("");
  const [setupSuccess, setSetupSuccess] = useState(false);
  const [setupResult, setSetupResult] = useState(null);
  const [billingCycle, setBillingCycle] = useState("ANNUAL");

  // Validate secure token and fetch provider data
  const validateTokenAndFetchData = useCallback(async () => {
    if (!token) {
      setError("No secure token provided. Please use the link from your email.");
      setLoading(false);
      return;
    }

    try {
      // First validate the token and get provider data
      const res = await api.get(`provider/payment/validate-token/`, {
        params: { token },
      });
      
      if (res.data.valid) {
        setProviderData(res.data);
        setTokenValidated(true);
        // Token remains valid for 30 days — no consumption needed
      } else {
        setError(res.data.error || "Invalid or expired token.");
      }
    } catch (err) {
      const msg =
        err.response?.data?.error ||
        "Failed to validate payment token. Please request a new link.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    validateTokenAndFetchData();
  }, [validateTokenAndFetchData]);

  // Load Razorpay checkout script
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleSetupMandate = async () => {
    setSetupLoading(true);
    setError("");

    try {
      // 1. Load Razorpay script
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        setError("Failed to load payment gateway. Please check your internet connection.");
        setSetupLoading(false);
        return;
      }

      // 2. Create subscription on backend using validated provider data + payment token
      const subRes = await api.post(`provider/subscription/create/`, {
        provider_code: providerData.provider_code,
        plan_code: providerData.plan_code,
        billing_cycle: billingCycle,
        token: token,
      });

      const { subscription_id, key, provider_name, provider_email, plan_name, trial_end_date } =
        subRes.data;

      // 3. Open Razorpay checkout in subscription mode
      const options = {
        key,
        subscription_id,
        name: "Medcard Healthcare",
        description: `${plan_name} Plan – Set Up Payment Method`,
        handler: async (response) => {
          // 4. Confirm mandate setup on backend
          try {
            const callbackRes = await api.post(`provider/subscription/callback/`, {
              razorpay_subscription_id: response.razorpay_subscription_id,
              razorpay_payment_id: response.razorpay_payment_id || "",
              razorpay_signature: response.razorpay_signature || "",
            });

            setSetupSuccess(true);
            setSetupResult({
              ...callbackRes.data,
              trial_end_date: trial_end_date || callbackRes.data?.trial_end_date,
            });
          } catch (verifyErr) {
            setError(
              verifyErr.response?.data?.error ||
                "Payment method verification failed. Please contact support."
            );
          } finally {
            setSetupLoading(false);
          }
        },
        prefill: {
          name: provider_name || "",
          email: provider_email || "",
        },
        theme: {
          color: "#1976d2",
        },
        modal: {
          ondismiss: () => {
            setSetupLoading(false);
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.on("payment.failed", (response) => {
        setError(
          `Payment method setup failed: ${response.error?.description || "Unknown error"}. Please try again.`
        );
        setSetupLoading(false);
      });
      razorpay.open();
    } catch (err) {
      const msg =
        err.response?.data?.error ||
        "Failed to initiate payment setup. Please try again.";
      setError(msg);
      setSetupLoading(false);
    }
  };

  // === RENDER STATES ===

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600 text-lg">Validating secure payment link...</p>
          <p className="text-gray-500 text-sm mt-2">Please wait while we verify your access token</p>
        </div>
      </div>
    );
  }

  if (error && !tokenValidated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <XCircle className="w-10 h-10 text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Invalid Payment Link</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <div className="space-y-3">
            <p className="text-sm text-gray-500">This may happen if:</p>
            <ul className="text-xs text-gray-500 space-y-1 text-left">
              <li>• The link has expired (links are valid for 7 days)</li>
              <li>• The token has already been used</li>
              <li>• The link is malformed or incomplete</li>
            </ul>
          </div>
          <Link
            to="/"
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors mt-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  // === MANDATE SETUP SUCCESS ===
  if (setupSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 flex items-center justify-center px-4">
        <div className="max-w-lg w-full bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-8 text-center text-white">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-12 h-12" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Payment Method Set Up!</h1>
            <p className="opacity-90">Your 1-year free trial is now active</p>
          </div>
          <div className="p-8">
            <div className="bg-green-50 border border-green-200 rounded-xl p-6 mb-6">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500">Provider Code</p>
                  <p className="font-bold text-gray-900">
                    {setupResult?.provider_code || providerData?.provider_code}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500">Status</p>
                  <p className="font-bold text-green-600">FREE TRIAL ACTIVE</p>
                </div>
                <div>
                  <p className="text-gray-500">Plan</p>
                  <p className="font-bold text-gray-900">{providerData?.plan_name}</p>
                </div>
                <div>
                  <p className="text-gray-500">Free Trial Until</p>
                  <p className="font-bold text-gray-900">
                    {setupResult?.trial_end_date
                      ? new Date(setupResult.trial_end_date).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                      : "N/A"}
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 text-center">
              <p className="text-blue-700 font-medium flex items-center justify-center gap-2">
                <Sparkles className="w-4 h-4" />
                Enjoy all features free for 1 year! Billing starts only after trial ends.
              </p>
            </div>
            <p className="text-gray-600 text-center mb-6 text-sm">
              A confirmation email has been sent to your registered email address. Your account
              will be automatically billed after the free trial period ends.
            </p>
            <div className="flex gap-3">
              <Link
                to="/"
                className="flex-1 text-center px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
              >
                Home
              </Link>
              <Link
                to="/provider/login"
                className="flex-1 text-center px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Login to Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // === PROVIDER NOT APPROVED YET ===
  if (providerData?.verification_status !== "APPROVED") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-amber-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Clock className="w-10 h-10 text-yellow-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Verification Pending</h2>
          <p className="text-gray-600 mb-2">
            Your registration is currently{" "}
            <span className="font-semibold text-yellow-600">
              {providerData?.verification_status || "PENDING"}
            </span>
            .
          </p>
          <p className="text-gray-500 text-sm mb-6">
            Payment method setup will be available once your registration is approved by our admin
            team. You&apos;ll receive an email notification once approved.
          </p>
          <Link
            to="/"
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  // === MANDATE ALREADY SET UP – TRIAL ACTIVE ===
  if (providerData?.mandate_done && !providerData?.trial_expired) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 flex items-center justify-center px-4">
        <div className="max-w-lg w-full bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-8 text-center text-white">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <BadgeCheck className="w-12 h-12" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Account Active!</h1>
            <p className="opacity-90">Your free trial is running</p>
          </div>
          <div className="p-8">
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-6">
              <div className="flex items-center gap-3 mb-4">
                {(() => {
                  const Icon =
                    PLAN_ICONS[getPlanStyle(providerData?.plan_name)] || PLAN_ICONS.DEFAULT;
                  return <Icon className="w-8 h-8 text-blue-600" />;
                })()}
                <div>
                  <h3 className="font-bold text-gray-900">{providerData.plan_name} Plan</h3>
                  <p className="text-sm text-blue-600 font-medium">
                    Free trial – {providerData.free_trial_months || 12} months
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500">Provider Code</p>
                  <p className="font-bold text-gray-900">{providerData.provider_code}</p>
                </div>
                <div>
                  <p className="text-gray-500">Status</p>
                  <p className="font-bold text-green-600">FREE TRIAL ACTIVE</p>
                </div>
                <div>
                  <p className="text-gray-500">Active Since</p>
                  <p className="font-bold text-gray-900">
                    {providerData.plan_start_date
                      ? new Date(providerData.plan_start_date).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                      : "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500">Free Until</p>
                  <p className="font-bold text-gray-900">
                    {providerData.plan_expiry_date
                      ? new Date(providerData.plan_expiry_date).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                      : "N/A"}
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6 text-center">
              <p className="text-green-700 font-medium flex items-center justify-center gap-2">
                <Sparkles className="w-4 h-4" />
                Enjoy all features during your free trial! Billing starts automatically after trial
                ends.
              </p>
            </div>
            <div className="flex gap-3">
              <Link
                to="/"
                className="flex-1 text-center px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
              >
                Home
              </Link>
              <Link
                to="/provider/login"
                className="flex-1 text-center px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Login to Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // === SUBSCRIPTION ACTIVE (post-trial, paid) ===
  if (providerData?.billing_status === "ACTIVE") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Subscription Active</h2>
          <p className="text-gray-600 mb-6">
            Your {providerData.plan_name} plan is active and billing is up to date. No further
            action needed.
          </p>
          <div className="flex gap-3">
            <Link
              to="/"
              className="flex-1 text-center px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50"
            >
              Home
            </Link>
            <Link
              to="/provider/login"
              className="flex-1 text-center px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700"
            >
              Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // === SUSPENDED ===
  if (providerData?.billing_status === "SUSPENDED") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertTriangle className="w-10 h-10 text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Account Suspended</h2>
          <p className="text-gray-600 mb-6">
            Your subscription payment failed. Please update your payment method or contact support
            to reactivate your account.
          </p>
          <Link
            to="/"
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Contact Support
          </Link>
        </div>
      </div>
    );
  }

  // === DEACTIVATED ===
  if (providerData?.billing_status === "DEACTIVATED") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-slate-100 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
            <XCircle className="w-10 h-10 text-gray-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Account Deactivated</h2>
          <p className="text-gray-600 mb-6">
            Your subscription has been cancelled. Please contact support if you wish to reactivate.
          </p>
          <Link
            to="/"
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  // === MANDATE SETUP PAGE (main state: PENDING_MANDATE) ===
  const planStyle = getPlanStyle(providerData?.plan_name || providerData?.plan_code);
  const PlanIcon = PLAN_ICONS[planStyle] || PLAN_ICONS.DEFAULT;
  const monthlyPrice = providerData?.monthly_price || 0;
  const annualPrice = providerData?.annual_price || 0;
  const selectedPrice = billingCycle === "MONTHLY" ? monthlyPrice : annualPrice;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center space-x-2 mb-4">
            <span className="text-3xl font-bold tracking-tight text-gray-900">MEDCARD</span>
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Set Up Payment Method</h1>
          <p className="text-gray-600 mt-2">Start your 1-year free trial</p>
        </div>

        {/* Provider Info Card */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-6">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center">
                <Building2 className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-xl font-bold">{providerData?.provider_name}</h2>
                <p className="opacity-90 text-sm">{providerData?.facility_name}</p>
                <div className="flex items-center gap-3 mt-1 text-sm opacity-80">
                  <span className="flex items-center gap-1">
                    <Mail className="w-3 h-3" /> {providerData?.email}
                  </span>
                  <span>•</span>
                  <span>{providerData?.provider_code}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6">
            {/* Plan Details */}
            <div className="flex items-center gap-4 mb-6 p-4 bg-gray-50 rounded-xl">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <PlanIcon className="w-6 h-6 text-blue-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-gray-900 text-lg">
                  {providerData?.plan_name} Plan
                </h3>
                {providerData?.plan_description && (
                  <p className="text-gray-500 text-sm">{providerData.plan_description}</p>
                )}
              </div>
            </div>

            {/* Free Trial Banner */}
            <div className="bg-green-50 border border-green-200 rounded-xl p-5 mb-6">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Sparkles className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="font-bold text-green-800 text-lg">
                    1-Year Free Trial Included!
                  </p>
                  <p className="text-green-700 text-sm mt-1">
                    Set up your payment method now and enjoy{" "}
                    <strong>{providerData?.free_trial_months || 12} months</strong> of free access.
                    You will <strong>not be charged today</strong>. Automatic billing begins only
                    after your trial ends.
                  </p>
                </div>
              </div>
            </div>

            {/* How it works */}
            <div className="mb-6 p-4 bg-blue-50 rounded-xl border border-blue-100">
              <h4 className="font-bold text-blue-900 mb-3 flex items-center gap-2">
                <Lock className="w-4 h-4" />
                How it works
              </h4>
              <div className="space-y-2 text-sm text-blue-800">
                <div className="flex items-start gap-2">
                  <span className="font-bold text-blue-600 mt-0.5">1.</span>
                  <p>Set up your Card or UPI mandate (no charge today)</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold text-blue-600 mt-0.5">2.</span>
                  <p>Your 1-year free trial starts immediately</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold text-blue-600 mt-0.5">3.</span>
                  <p>
                    After trial ends,{" "}
                    {selectedPrice > 0
                      ? `₹${selectedPrice.toLocaleString()}/${
                          billingCycle === "MONTHLY" ? "month" : "year"
                        } is charged automatically`
                      : "billing begins automatically"}
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold text-blue-600 mt-0.5">4.</span>
                  <p>Cancel anytime before trial ends for no charge</p>
                </div>
              </div>
            </div>

            {/* Billing Cycle Toggle */}
            {monthlyPrice > 0 && annualPrice > 0 && (
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Post-Trial Billing Cycle
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setBillingCycle("MONTHLY")}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${
                      billingCycle === "MONTHLY"
                        ? "border-blue-500 bg-blue-50 ring-2 ring-blue-200"
                        : "border-gray-200 hover:border-blue-300"
                    }`}
                  >
                    <p className="font-bold text-gray-900">Monthly</p>
                    <p className="text-2xl font-bold text-blue-600 mt-1">
                      ₹{monthlyPrice.toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-500">per month after trial</p>
                  </button>
                  <button
                    onClick={() => setBillingCycle("ANNUAL")}
                    className={`p-4 rounded-xl border-2 text-left transition-all relative ${
                      billingCycle === "ANNUAL"
                        ? "border-blue-500 bg-blue-50 ring-2 ring-blue-200"
                        : "border-gray-200 hover:border-blue-300"
                    }`}
                  >
                    {monthlyPrice > 0 &&
                      annualPrice > 0 &&
                      monthlyPrice * 12 > annualPrice && (
                        <span className="absolute -top-2.5 right-3 bg-green-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                          Save ₹{(monthlyPrice * 12 - annualPrice).toLocaleString()}
                        </span>
                      )}
                    <p className="font-bold text-gray-900">Annual</p>
                    <p className="text-2xl font-bold text-blue-600 mt-1">
                      ₹{annualPrice.toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-500">per year after trial</p>
                  </button>
                </div>
              </div>
            )}

            {/* Summary */}
            <div className="bg-gray-50 rounded-xl p-5 mb-6">
              <h4 className="font-bold text-gray-900 mb-3">Summary</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">{providerData?.plan_name} Plan</span>
                  <span className="text-gray-900">
                    {billingCycle === "MONTHLY" ? "Monthly" : "Annual"} billing
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Provider</span>
                  <span className="text-gray-900">{providerData?.provider_code}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Free trial</span>
                  <span className="text-green-600 font-medium">
                    {providerData?.free_trial_months || 12} months
                  </span>
                </div>
                <hr className="my-2" />
                <div className="flex justify-between text-lg font-bold">
                  <span>Due Today</span>
                  <span className="text-green-600">₹0 (Free)</span>
                </div>
                {selectedPrice > 0 && (
                  <div className="flex justify-between text-sm text-gray-500">
                    <span>After trial</span>
                    <span>
                      ₹{selectedPrice.toLocaleString()}/{billingCycle === "MONTHLY" ? "mo" : "yr"}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-start gap-3">
                <XCircle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            {/* Setup Button */}
            <button
              onClick={handleSetupMandate}
              disabled={setupLoading}
              className="w-full py-4 px-8 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-xl font-bold text-lg hover:from-blue-700 hover:to-indigo-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 shadow-lg shadow-blue-200"
            >
              {setupLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Setting up...
                </>
              ) : (
                <>
                  <CreditCard className="w-5 h-5" />
                  Set Up Payment Method & Start Free Trial
                </>
              )}
            </button>

            <p className="text-center text-xs text-gray-400 mt-4 flex items-center justify-center gap-1">
              <Lock className="w-3 h-3" />
              Secured by Razorpay. No charge during your free trial.
            </p>
          </div>
        </div>

        {/* Back Link */}
        <p className="text-center text-gray-500 text-sm">
          <Link to="/" className="text-blue-600 hover:underline font-medium">
            ← Back to Home
          </Link>
        </p>
      </div>
    </div>
  );
};

export default ProviderPaymentPage;