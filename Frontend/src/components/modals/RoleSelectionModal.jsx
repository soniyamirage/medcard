import React from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Stethoscope, ArrowRight } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';

export default function RoleSelectionModal({ isOpen, onClose, mode = 'register' }) {
  const navigate = useNavigate();

  const handleRoleSelect = (role) => {
    onClose();
    if (mode === 'register') {
      if (role === 'provider') {
        navigate('/provider/register');
      } else {
        navigate('/subscriber/signup');
      }
    } else {
      // mode === 'login'
      navigate('/login');
    }
  };

  const isLogin = mode === 'login';

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title={isLogin ? "Sign In to MEDCARD" : "Get Started with MEDCARD"}
    >
      <div className="space-y-6">
        <p className="text-secondary-600 text-center mb-8">
          {isLogin 
            ? "Choose your account type to continue to your dashboard." 
            : "Select how you would like to use our platform to continue."}
        </p>

        <div className="grid grid-cols-1 gap-4">
          <button
            onClick={() => handleRoleSelect('subscriber')}
            className="group flex items-center p-6 bg-white border-2 border-secondary-100 rounded-xl hover:border-primary-500 hover:bg-primary-50 transition-all text-left"
          >
            <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mr-4 group-hover:bg-primary-200 transition-colors">
              <User className="w-6 h-6 text-primary-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-secondary-900 mb-1">Healthcare Subscriber</h3>
              <p className="text-sm text-secondary-500">
                {isLogin ? "Access your subscriptions and health card." : "Find affordable healthcare services and manage subscriptions."}
              </p>
            </div>
            <ArrowRight className="w-5 h-5 text-secondary-300 group-hover:text-primary-600 transition-colors" />
          </button>

          <button
            onClick={() => handleRoleSelect('provider')}
            className="group flex items-center p-6 bg-white border-2 border-secondary-100 rounded-xl hover:border-primary-500 hover:bg-primary-50 transition-all text-left"
          >
            <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mr-4 group-hover:bg-primary-200 transition-colors">
              <Stethoscope className="w-6 h-6 text-primary-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-secondary-900 mb-1">Medical Provider</h3>
              <p className="text-sm text-secondary-500">
                {isLogin ? "Manage your practice and patient bookings." : "Offer medical services and reach more patients."}
              </p>
            </div>
            <ArrowRight className="w-5 h-5 text-secondary-300 group-hover:text-primary-600 transition-colors" />
          </button>
        </div>

        <div className="pt-4 text-center">
          <p className="text-sm text-secondary-500">
            {isLogin ? (
              <>
                Don't have an account?{' '}
                <button
                  onClick={() => {
                    onClose();
                    navigate('/'); // Go to landing where they can "Get Started"
                  }}
                  className="text-primary-600 font-medium hover:underline"
                >
                  Register Now
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  onClick={() => {
                    onClose();
                    // trigger login modal instead of navigate?
                    // navigate handles it if we reuse the modal state
                    navigate('/login');
                  }}
                  className="text-primary-600 font-medium hover:underline"
                >
                  Sign In
                </button>
              </>
            )}
          </p>
        </div>
      </div>
    </Modal>
  );
}
