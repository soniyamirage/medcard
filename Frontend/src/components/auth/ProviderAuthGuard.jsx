import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Loader2, Clock } from 'lucide-react';
import { useAuth } from '../../auth/AuthContext';
import { validateProviderSession } from '../../services/providerApi';
import Button from '../ui/Button';
import DashboardLayout from '../layout/DashboardLayout';

/**
 * ProviderAuthGuard - Protects provider routes and handles authentication states
 * @param {Object} props
 * @param {React.ReactNode} props.children - The protected content to render
 * @param {Array} props.navigation - Navigation items for the layout
 * @param {boolean} props.requiresActive - Whether the provider must be active (default: true)
 */
export default function ProviderAuthGuard({ 
  children, 
  navigation = [], 
  requiresActive = true 
}) {
  const { token, userRole, providerData, isActiveProvider, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [authStatus, setAuthStatus] = useState('checking');

  useEffect(() => {
    const checkProviderAuth = async () => {
      try {
        setLoading(true);
        setError(null);

        // Basic authentication check
        if (!token || userRole !== 'provider') {
          navigate('/provider/login');
          return;
        }

        if (!providerData) {
          navigate('/provider/login');
          return;
        }

        // Check if provider needs to be active
        if (requiresActive && !isActiveProvider()) {
          const status = providerData.activation_status;
          const verification = providerData.verification_status;

          let errorMessage = 'Your account access is restricted.';
          
          if (verification === 'PENDING') {
            errorMessage = 'Your account is pending admin verification. You will receive an email once approved.';
            setAuthStatus('pending_verification');
          } else if (verification === 'REJECTED') {
            errorMessage = 'Your registration has been rejected. Please contact support for assistance.';
            setAuthStatus('rejected');
          } else if (status === 'INACTIVE') {
            errorMessage = 'Your account is not activated. Please complete the payment/activation process.';
            setAuthStatus('inactive');
          } else if (status === 'SUSPENDED') {
            errorMessage = 'Your account has been suspended. Please contact support.';
            setAuthStatus('suspended');
          } else {
            setAuthStatus('error');
          }

          setError(errorMessage);
          setLoading(false);
          return;
        }

        // Validate session with backend
        const sessionProvider = validateProviderSession();
        if (!sessionProvider) {
          navigate('/provider/login');
          return;
        }

        setAuthStatus('authenticated');
        setLoading(false);

      } catch (err) {
        console.error('Provider auth check failed:', err);
        
        if (err.message.includes('Authentication') || 
            err.message.includes('not active') || 
            err.message.includes('not verified')) {
          logout();
          return;
        }
        
        setError('Unable to verify your account status. Please try again.');
        setAuthStatus('error');
        setLoading(false);
      }
    };

    checkProviderAuth();
  }, [token, userRole, providerData, navigate, logout, requiresActive, isActiveProvider]);

  // Loading state
  if (loading) {
    return (
      <DashboardLayout navigation={navigation} userType="provider">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
          <span className="ml-2 text-secondary-600">Verifying access...</span>
        </div>
      </DashboardLayout>
    );
  }

  // Error states
  if (authStatus !== 'authenticated') {
    const getStatusIcon = () => {
      switch (authStatus) {
        case 'pending_verification':
          return <Clock className="w-12 h-12 text-warning-500 mb-4" />;
        case 'rejected':
        case 'suspended':
          return <AlertCircle className="w-12 h-12 text-error-500 mb-4" />;
        case 'inactive':
          return <AlertCircle className="w-12 h-12 text-warning-500 mb-4" />;
        default:
          return <AlertCircle className="w-12 h-12 text-error-500 mb-4" />;
      }
    };

    const getActionButtons = () => {
      switch (authStatus) {
        case 'pending_verification':
          return (
            <div className="flex gap-2 mt-4">
              <Button variant="outline" onClick={() => logout()}>
                Back to Login
              </Button>
            </div>
          );
        case 'rejected':
          return (
            <div className="flex gap-2 mt-4">
              <Button onClick={() => window.open('mailto:support@medcard.com')}>
                Contact Support
              </Button>
              <Button variant="outline" onClick={() => logout()}>
                Back to Login
              </Button>
            </div>
          );
        case 'inactive':
          return (
            <div className="flex gap-2 mt-4">
              <Button onClick={() => navigate('/provider/payment')}>
                Complete Activation
              </Button>
              <Button variant="outline" onClick={() => logout()}>
                Back to Login
              </Button>
            </div>
          );
        case 'suspended':
          return (
            <div className="flex gap-2 mt-4">
              <Button onClick={() => window.open('mailto:support@medcard.com')}>
                Contact Support
              </Button>
              <Button variant="outline" onClick={() => logout()}>
                Back to Login
              </Button>
            </div>
          );
        default:
          return (
            <div className="flex gap-2 mt-4">
              <Button onClick={() => window.location.reload()}>
                Retry
              </Button>
              <Button variant="outline" onClick={() => logout()}>
                Back to Login
              </Button>
            </div>
          );
      }
    };

    return (
      <DashboardLayout navigation={navigation} userType="provider">
        <div className="flex flex-col items-center justify-center h-64 max-w-md mx-auto">
          {getStatusIcon()}
          <h3 className="text-lg font-semibold text-secondary-900 mb-2">
            Account Access Restricted
          </h3>
          <p className="text-secondary-600 text-center">{error}</p>
          {getActionButtons()}
        </div>
      </DashboardLayout>
    );
  }

  // Authenticated - render protected content
  return children;
}