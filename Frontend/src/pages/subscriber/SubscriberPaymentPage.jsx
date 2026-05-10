import React, { useEffect, useState, useCallback } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import {
  CheckCircle,
  XCircle,
  CreditCard,
  Shield,
  Clock,
  AlertTriangle,
  Loader2,
  ArrowLeft,
  Heart,
  Mail,
  Calendar,
  BadgeCheck,
  Lock,
  User,
} from "lucide-react";
import api from "../../utils/domain";

const SubscriberPaymentPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Extract secure token from URL instead of insecure query parameters
  const token = searchParams.get("token") || "";

  const [loading, setLoading] = useState(true);
  const [tokenValidated, setTokenValidated] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [subscriberData, setSubscriberData] = useState(null);
  const [error, setError] = useState("");
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [paymentResult, setPaymentResult] = useState(null);

  // Validate secure token and fetch subscriber data
  const validateTokenAndFetchData = useCallback(async () => {
    if (!token) {
      setError("No secure token provided. Please use the link from your email.");
      setLoading(false);
      return;
    }

    try {
      // First validate the token and get subscriber data
      const res = await api.get(`subscriber/payment/validate-token/`, {
        params: { token },
      });

      if (res.data.valid) {
        setSubscriberData(res.data);
        setTokenValidated(true);
        // Token remains valid for 30 days — no consumption needed

        // If already active, show success
        if (res.data.activation_status === "ACTIVE") {
          setPaymentSuccess(true);
          setPaymentResult({
            message: "Your account is already active!",
            subscriber_code: res.data.subscriber_code,
          });
        }

        // If not approved yet
        if (res.data.verification_status === "PENDING") {
          setError("Your registration is still pending admin approval. Please wait for approval before making payment.");
        } else if (res.data.verification_status === "REJECTED") {
          setError("Your registration has been rejected. Please contact support.");
        }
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

  const handlePayment = async () => {
    setPaymentLoading(true);
    setError("");

    // Get subscriber_code and plan_code from validated token data
    const subscriberCode = subscriberData?.subscriber_code;
    const planCode = subscriberData?.plan_code || subscriberData?.plan_info?.plan_code;

    if (!subscriberCode) {
      setError("Invalid session. Please use a valid payment link.");
      setPaymentLoading(false);
      return;
    }

    try {
      // 1. Load Razorpay script
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        setError("Failed to load payment gateway. Please check your internet connection.");
        setPaymentLoading(false);
        return;
      }

      // 2. Create payment order
      const orderRes = await api.post("subscriber/payment/create-order/", {
        subscriber_code: subscriberCode,
        plan_code: planCode,
      });

      const { order_id, key, amount, currency } = orderRes.data;

      // 3. Open Razorpay checkout
      const options = {
        key: key,
        amount: amount,
        currency: currency || "INR",
        name: "Medcard Healthcare",
        description: `Subscription Payment - ${subscriberData?.plan_info?.plan_name || "Plan"}`,
        order_id: order_id,
        handler: async (response) => {
          try {
            // 4. Verify payment on server
            const verifyRes = await api.post("subscriber/payment/verify/", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              subscriber_code: subscriberCode,
            });

            if (verifyRes.data.status === "success") {
              setPaymentSuccess(true);
              setPaymentResult(verifyRes.data);
            } else {
              setError(verifyRes.data.message || "Payment verification incomplete. Please contact support.");
            }
          } catch (verifyErr) {
            console.error("Payment verification error:", verifyErr);
            setError("Payment verification failed. If money was deducted, please contact support.");
          } finally {
            setPaymentLoading(false);
          }
        },
        modal: {
          ondismiss: () => {
            setPaymentLoading(false);
            setError("Payment was cancelled. You can try again.");
          },
        },
        prefill: {
          name: subscriberData?.name || "",
          email: subscriberData?.email || "",
        },
        theme: {
          color: "#198754",
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (response) => {
        setPaymentLoading(false);
        setError(`Payment failed: ${response.error?.description || "Unknown error"}. Please try again.`);
      });
      rzp.open();
    } catch (err) {
      console.error("Payment initiation error:", err);
      setError(err.response?.data?.error || "Failed to initiate payment. Please try again.");
      setPaymentLoading(false);
    }
  };

  // ==================== RENDER STATES ====================

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-green-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600 font-medium">Validating your payment link...</p>
        </div>
      </div>
    );
  }

  // Error state (no subscriber data)
  if (error && !subscriberData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <XCircle className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Unable to Process Payment</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <div className="space-y-3">
            <Link
              to="/subscriber/login"
              className="block w-full px-4 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
            >
              Go to Login
            </Link>
            <Link
              to="/"
              className="block w-full px-4 py-3 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Payment success state
  if (paymentSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 flex items-center justify-center p-4">
        <div className="max-w-lg w-full bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Success header */}
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-8 text-center text-white">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-10 h-10" />
            </div>
            <h1 className="text-2xl font-bold">Payment Successful!</h1>
            <p className="text-green-100 mt-2">Your Medcard account is now active</p>
          </div>

          <div className="p-8">
            <div className="bg-green-50 border border-green-200 rounded-xl p-6 mb-6">
              <h3 className="font-semibold text-green-800 mb-3 flex items-center gap-2">
                <BadgeCheck className="w-5 h-5" />
                Account Details
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subscriber ID:</span>
                  <span className="font-medium text-green-700">{subscriberData?.subscriber_code}</span>
                </div>
                {subscriberData?.plan_info && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Plan:</span>
                      <span className="font-medium">{subscriberData.plan_info.plan_name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Amount Paid:</span>
                      <span className="font-medium">INR {subscriberData.plan_info.total_amount?.toLocaleString()}</span>
                    </div>
                  </>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600">Status:</span>
                  <span className="font-bold text-green-600">ACTIVE</span>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
              <p className="text-sm text-blue-700">
                <strong>A welcome email</strong> with your login details and plan documents has been sent to your registered email address.
              </p>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => navigate("/subscriber/login")}
                className="w-full px-4 py-3 bg-green-600 text-white rounded-xl font-medium hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Login to Your Account
              </button>
              <Link
                to="/"
                className="block w-full px-4 py-3 bg-gray-100 text-gray-700 rounded-xl text-center font-medium hover:bg-gray-200 transition-colors"
              >
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Main payment page (subscriber approved, awaiting payment)
  const planInfo = subscriberData?.plan_info;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Back link */}
        <Link
          to="/"
          className="inline-flex items-center text-gray-500 hover:text-gray-700 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Home
        </Link>

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
            <Heart className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Complete Your Payment</h1>
          <p className="text-gray-600 mt-2">
            Your registration has been approved! Pay now to activate your Medcard membership.
          </p>
        </div>

        {/* Error banner */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-red-700 font-medium">Payment Issue</p>
              <p className="text-sm text-red-600 mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* Subscriber info card */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden mb-6">
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-6 text-white">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center">
                <User className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-xl font-bold">{subscriberData?.name || "Subscriber"}</h2>
                <p className="text-green-100 text-sm flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5" />
                  {subscriberData?.email}
                </p>
              </div>
              <div className="ml-auto text-right">
                <p className="text-green-100 text-xs">Subscriber ID</p>
                <p className="font-mono font-bold">{subscriberData?.subscriber_code}</p>
              </div>
            </div>
          </div>

          {/* Status badges */}
          <div className="p-6 border-b border-gray-100">
            <div className="flex flex-wrap gap-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                <CheckCircle className="w-3.5 h-3.5" /> Registration Approved
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">
                <Clock className="w-3.5 h-3.5" /> Payment Pending
              </span>
            </div>
          </div>

          {/* Plan details */}
          {planInfo && (
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-green-600" />
                Plan Details
              </h3>
              <div className="bg-gray-50 rounded-xl p-5 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Plan</span>
                  <span className="font-semibold text-gray-900">{planInfo.plan_name}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Duration</span>
                  <span className="font-medium text-gray-700">{planInfo.duration_months} months</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Price</span>
                  <span className="text-gray-700">INR {planInfo.price?.toLocaleString()}</span>
                </div>
                {planInfo.discount_percentage > 0 && (
                  <div className="flex justify-between items-center text-green-600">
                    <span>Discount ({planInfo.discount_percentage}%)</span>
                    <span>- INR {((planInfo.price * planInfo.discount_percentage) / 100).toLocaleString()}</span>
                  </div>
                )}
                <hr className="border-gray-200" />
                <div className="flex justify-between items-center text-lg">
                  <span className="font-bold text-gray-900">Total Amount</span>
                  <span className="font-bold text-green-600">INR {planInfo.total_amount?.toLocaleString()}</span>
                </div>
              </div>
            </div>
          )}

          {/* Payment button */}
          <div className="p-6 bg-gray-50">
            <button
              onClick={handlePayment}
              disabled={paymentLoading || subscriberData?.verification_status !== "APPROVED"}
              className="w-full px-6 py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-bold text-lg hover:from-green-700 hover:to-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 shadow-lg hover:shadow-xl"
            >
              {paymentLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Processing Payment...
                </>
              ) : (
                <>
                  <Lock className="w-5 h-5" />
                  Pay INR {planInfo?.total_amount?.toLocaleString() || "0"} &amp; Activate Account
                </>
              )}
            </button>
            <div className="flex items-center justify-center gap-2 mt-4 text-xs text-gray-500">
              <Shield className="w-3.5 h-3.5" />
              Secured by Razorpay. Your payment details are encrypted.
            </div>
          </div>
        </div>

        {/* Help section */}
        <div className="text-center text-sm text-gray-500 mt-8">
          <p>
            Having trouble? Contact us at{" "}
            <a href="mailto:support@medcard.com" className="text-green-600 hover:underline">
              support@medcard.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SubscriberPaymentPage;
