import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Shield,
  Users,
  Calendar,
  TrendingUp,
  Check,
  Heart,
  Stethoscope,
  BadgeCheck,
  Clock,
  DollarSign,
  FileText,
  ArrowRight,
} from 'lucide-react';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import RoleSelectionModal from '../components/modals/RoleSelectionModal';

export default function LandingPage() {
  const navigate = useNavigate();
  const [modalState, setModalState] = useState({ isOpen: false, mode: 'register' });

  const openModal = (mode) => {
    setModalState({ isOpen: true, mode });
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <section className="pt-20 pb-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-primary-50 to-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center px-3 py-2 bg-primary-100 rounded-full text-primary-700 text-xs sm:text-sm font-medium mb-4 sm:mb-6">
              <BadgeCheck className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
              Trusted Healthcare Platform
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-secondary-900 leading-tight mb-4 sm:mb-6">
              Affordable Healthcare
              <span className="text-primary-600"> Made Simple</span>
            </h1>
            <p className="text-sm sm:text-base md:text-lg lg:text-xl text-secondary-600 mb-6 sm:mb-8 lg:mb-10 leading-relaxed">
              Connect with verified medical providers and access quality healthcare services
              at discounted rates through our subscription platform.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 w-full sm:w-auto">
              <Button 
                size="lg" 
                className="px-6 sm:px-8 w-full sm:w-auto"
                onClick={() => openModal('register')}
              >
                Get Started Today
                <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 ml-2" />
              </Button>
              <a href="#how-it-works" className="w-full sm:w-auto">
                <Button size="lg" variant="outline" className="px-6 sm:px-8 w-full">
                  Learn More
                </Button>
              </a>
            </div>
          </div>

          <div className="mt-10 sm:mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary-600 mb-1 sm:mb-2">100+</div>
              <div className="text-xs sm:text-sm text-secondary-600">Verified Providers</div>
            </div>
            <div className="text-center">
              <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary-600 mb-1 sm:mb-2">10K+</div>
              <div className="text-xs sm:text-sm text-secondary-600">Active Members</div>
            </div>
            <div className="text-center">
              <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary-600 mb-1 sm:mb-2">90%</div>
              <div className="text-xs sm:text-sm text-secondary-600">Uptime</div>
            </div>
            <div className="text-center">
              <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary-600 mb-1 sm:mb-2">40%</div>
              <div className="text-xs sm:text-sm text-secondary-600">Avg. Savings</div>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="py-12 sm:py-16 md:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10 sm:mb-12 md:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-secondary-900 mb-3 sm:mb-4">
              How MEDCARD Works
            </h2>
            <p className="text-sm sm:text-base md:text-lg lg:text-xl text-secondary-600 max-w-2xl mx-auto">
              Simple, transparent, and designed for your healthcare needs
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
            <Card padding="lg" hover className="text-center">
              <div className="w-12 sm:w-14 md:w-16 h-12 sm:h-14 md:h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6">
                <Users className="w-6 sm:w-7 md:w-8 h-6 sm:h-7 md:h-8 text-primary-600" />
              </div>
              <h3 className="text-lg sm:text-xl font-semibold text-secondary-900 mb-2 sm:mb-3">
                1. Choose Your Plan
              </h3>
              <p className="text-sm sm:text-base text-secondary-600 leading-relaxed">
                Select a subscription plan that fits your healthcare needs and budget.
                Monthly or annual options available.
              </p>
            </Card>

            <Card padding="lg" hover className="text-center">
              <div className="w-12 sm:w-14 md:w-16 h-12 sm:h-14 md:h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6">
                <Stethoscope className="w-6 sm:w-7 md:w-8 h-6 sm:h-7 md:h-8 text-primary-600" />
              </div>
              <h3 className="text-lg sm:text-xl font-semibold text-secondary-900 mb-2 sm:mb-3">
                2. Find Providers
              </h3>
              <p className="text-sm sm:text-base text-secondary-600 leading-relaxed">
                Browse our network of verified healthcare providers. Search by specialty,
                location, or service type.
              </p>
            </Card>

            <Card padding="lg" hover className="text-center">
              <div className="w-12 sm:w-14 md:w-16 h-12 sm:h-14 md:h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6">
                <Calendar className="w-6 sm:w-7 md:w-8 h-6 sm:h-7 md:h-8 text-primary-600" />
              </div>
              <h3 className="text-lg sm:text-xl font-semibold text-secondary-900 mb-2 sm:mb-3">
                3. Book & Save
              </h3>
              <p className="text-sm sm:text-base text-secondary-600 leading-relaxed">
                Schedule appointments and access services at discounted member rates.
                Track everything in your dashboard.
              </p>
            </Card>
          </div>
        </div>
      </section>

      <section id="for-users" className="py-12 sm:py-16 md:py-20 px-4 sm:px-6 lg:px-8 bg-secondary-50">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-8 sm:gap-10 md:gap-12 items-center">
            <div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-secondary-900 mb-4 sm:mb-6">
                Benefits for Subscribers
              </h2>
              <p className="text-sm sm:text-base md:text-lg text-secondary-600 mb-6 sm:mb-8">
                Access quality healthcare without breaking the bank. Our platform connects
                you with trusted providers at member-exclusive rates.
              </p>

              <div className="space-y-3 sm:space-y-4">
                {[
                  'Discounted rates on medical services',
                  'Wide network of verified providers',
                  'Easy appointment scheduling',
                  'Digital health card',
                  'Transparent pricing',
                  'Priority booking slots',
                  'Family plan options',
                  '24/7 customer support',
                ].map((benefit, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="flex-shrink-0 w-5 sm:w-6 h-5 sm:h-6 bg-primary-100 rounded-full flex items-center justify-center mt-0.5 flex-shrink-0">
                      <Check className="w-3 sm:w-4 h-3 sm:h-4 text-primary-600" />
                    </div>
                    <span className="text-sm sm:text-base text-secondary-700">{benefit}</span>
                  </div>
                ))}
              </div>

              <Button 
                size="lg" 
                className="mt-6 sm:mt-8 w-full sm:w-auto"
                onClick={() => navigate('/subscriber/signup')}
              >
                Start Your Subscription
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <Card padding="lg">
                <DollarSign className="w-6 sm:w-8 h-6 sm:h-8 text-primary-600 mb-3 sm:mb-4" />
                <h4 className="font-semibold text-secondary-900 mb-2 text-sm sm:text-base">Save Money</h4>
                <p className="text-xs sm:text-sm text-secondary-600">
                  Average 40% savings on healthcare services
                </p>
              </Card>
              <Card padding="lg">
                <Clock className="w-6 sm:w-8 h-6 sm:h-8 text-primary-600 mb-3 sm:mb-4" />
                <h4 className="font-semibold text-secondary-900 mb-2 text-sm sm:text-base">Save Time</h4>
                <p className="text-xs sm:text-sm text-secondary-600">
                  Quick booking and streamlined processes
                </p>
              </Card>
              <Card padding="lg">
                <Shield className="w-6 sm:w-8 h-6 sm:h-8 text-primary-600 mb-3 sm:mb-4" />
                <h4 className="font-semibold text-secondary-900 mb-2 text-sm sm:text-base">Verified Care</h4>
                <p className="text-xs sm:text-sm text-secondary-600">
                  All providers are thoroughly vetted
                </p>
              </Card>
              <Card padding="lg">
                <FileText className="w-6 sm:w-8 h-6 sm:h-8 text-primary-600 mb-3 sm:mb-4" />
                <h4 className="font-semibold text-secondary-900 mb-2 text-sm sm:text-base">Transparency</h4>
                <p className="text-xs sm:text-sm text-secondary-600">
                  Clear pricing and service details
                </p>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <section id="for-providers" className="py-12 sm:py-16 md:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-8 sm:gap-10 md:gap-12 items-center">
            <div className="order-2 lg:order-1">
              <div className="bg-gradient-to-br from-primary-50 to-primary-100 rounded-2xl p-6 sm:p-8 border border-primary-200">
                <h3 className="text-xl sm:text-2xl font-bold text-secondary-900 mb-4 sm:mb-6">
                  Why Providers Choose MEDCARD
                </h3>
                <ul className="space-y-3 sm:space-y-4">
                  <li className="flex items-start space-x-3">
                    <TrendingUp className="w-4 sm:w-5 h-4 sm:h-5 text-primary-600 mt-1 flex-shrink-0" />
                    <div>
                      <div className="font-semibold text-secondary-900 text-sm sm:text-base">Grow Your Practice</div>
                      <div className="text-xs sm:text-sm text-secondary-700">
                        Access thousands of potential patients
                      </div>
                    </div>
                  </li>
                  <li className="flex items-start space-x-3">
                    <Calendar className="w-4 sm:w-5 h-4 sm:h-5 text-primary-600 mt-1 flex-shrink-0" />
                    <div>
                      <div className="font-semibold text-secondary-900 text-sm sm:text-base">Streamlined Bookings</div>
                      <div className="text-xs sm:text-sm text-secondary-700">
                        Automated appointment management
                      </div>
                    </div>
                  </li>
                  <li className="flex items-start space-x-3">
                    <BadgeCheck className="w-4 sm:w-5 h-4 sm:h-5 text-primary-600 mt-1 flex-shrink-0" />
                    <div>
                      <div className="font-semibold text-secondary-900 text-sm sm:text-base">Enhanced Credibility</div>
                      <div className="text-xs sm:text-sm text-secondary-700">
                        Verified badge and trusted platform
                      </div>
                    </div>
                  </li>
                  <li className="flex items-start space-x-3">
                    <DollarSign className="w-4 sm:w-5 h-4 sm:h-5 text-primary-600 mt-1 flex-shrink-0" />
                    <div>
                      <div className="font-semibold text-secondary-900 text-sm sm:text-base">Predictable Revenue</div>
                      <div className="text-xs sm:text-sm text-secondary-700">
                        Steady flow of member patients
                      </div>
                    </div>
                  </li>
                </ul>
              </div>
            </div>

            <div className="order-1 lg:order-2">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-secondary-900 mb-4 sm:mb-6">
                Join Our Provider Network
              </h2>
              <p className="text-sm sm:text-base md:text-lg text-secondary-600 mb-6 sm:mb-8">
                Expand your reach and grow your practice with MEDCARD. Join hundreds of
                verified healthcare providers serving our member community.
              </p>

              <div className="bg-white border-2 border-primary-200 rounded-xl p-4 sm:p-6 mb-6 sm:mb-8">
                <h4 className="font-semibold text-secondary-900 mb-3 sm:mb-4 text-sm sm:text-base">
                  Provider Verification Process
                </h4>
                <ol className="space-y-2 sm:space-y-3 text-secondary-700">
                  <li className="flex items-start space-x-3">
                    <span className="flex-shrink-0 w-5 sm:w-6 h-5 sm:h-6 bg-primary-600 text-white rounded-full flex items-center justify-center text-xs sm:text-sm font-semibold flex-shrink-0">
                      1
                    </span>
                    <span className="text-xs sm:text-sm">Submit credentials and documentation</span>
                  </li>
                  <li className="flex items-start space-x-3">
                    <span className="flex-shrink-0 w-5 sm:w-6 h-5 sm:h-6 bg-primary-600 text-white rounded-full flex items-center justify-center text-xs sm:text-sm font-semibold flex-shrink-0">
                      2
                    </span>
                    <span className="text-xs sm:text-sm">Verification and compliance review</span>
                  </li>
                  <li className="flex items-start space-x-3">
                    <span className="flex-shrink-0 w-5 sm:w-6 h-5 sm:h-6 bg-primary-600 text-white rounded-full flex items-center justify-center text-xs sm:text-sm font-semibold flex-shrink-0">
                      3
                    </span>
                    <span className="text-xs sm:text-sm">Profile setup and service listing</span>
                  </li>
                  <li className="flex items-start space-x-3">
                    <span className="flex-shrink-0 w-5 sm:w-6 h-5 sm:h-6 bg-primary-600 text-white rounded-full flex items-center justify-center text-xs sm:text-sm font-semibold flex-shrink-0">
                      4
                    </span>
                    <span className="text-xs sm:text-sm">Go live and start accepting patients</span>
                  </li>
                </ol>
              </div>

              <Button 
                size="lg"
                className="w-full sm:w-auto"
                onClick={() => navigate('/provider/register')}
              >
                Apply as Provider
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section id="pricing" className="py-12 sm:py-16 md:py-20 px-4 sm:px-6 lg:px-8 bg-secondary-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10 sm:mb-12 md:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-secondary-900 mb-3 sm:mb-4">
              Simple, Transparent Pricing
            </h2>
            <p className="text-sm sm:text-base md:text-lg lg:text-xl text-secondary-600 max-w-2xl mx-auto">
              Choose the plan that works best for you. All plans include access to our full
              provider network.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 max-w-5xl mx-auto">
            <Card padding="lg" className="relative">
              <div className="text-center mb-6">
                <h3 className="text-lg sm:text-xl font-semibold text-secondary-900 mb-2">Individual</h3>
                <div className="flex items-baseline justify-center">
                  <span className="text-3xl sm:text-4xl font-bold text-secondary-900">$29</span>
                  <span className="text-secondary-600 ml-2 text-sm">/month</span>
                </div>
              </div>
              <ul className="space-y-2 sm:space-y-3 mb-6 sm:mb-8">
                {[
                  'Single member coverage',
                  'Access to all providers',
                  'Up to 40% discount',
                  'Digital health card',
                  'Priority booking',
                  'Email support',
                ].map((feature, index) => (
                  <li key={index} className="flex items-start space-x-2">
                    <Check className="w-4 sm:w-5 h-4 sm:h-5 text-primary-600 flex-shrink-0 mt-0.5" />
                    <span className="text-secondary-700 text-xs sm:text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
              <Button 
                variant="outline" 
                fullWidth
                onClick={() => openModal('register')}
              >
                Get Started
              </Button>
            </Card>

            <Card padding="lg" className="relative border-2 border-primary-500 shadow-large">
              <div className="absolute -top-3 sm:-top-4 left-1/2 transform -translate-x-1/2">
                <span className="bg-primary-600 text-white px-3 sm:px-4 py-1 rounded-full text-xs sm:text-sm font-semibold">
                  Most Popular
                </span>
              </div>
              <div className="text-center mb-6">
                <h3 className="text-lg sm:text-xl font-semibold text-secondary-900 mb-2">Family</h3>
                <div className="flex items-baseline justify-center">
                  <span className="text-3xl sm:text-4xl font-bold text-secondary-900">$79</span>
                  <span className="text-secondary-600 ml-2 text-sm">/month</span>
                </div>
              </div>
              <ul className="space-y-2 sm:space-y-3 mb-6 sm:mb-8">
                {[
                  'Up to 5 family members',
                  'Access to all providers',
                  'Up to 45% discount',
                  'Digital health cards',
                  'Priority booking',
                  'Phone & email support',
                  'Family health tracking',
                ].map((feature, index) => (
                  <li key={index} className="flex items-start space-x-2">
                    <Check className="w-4 sm:w-5 h-4 sm:h-5 text-primary-600 flex-shrink-0 mt-0.5" />
                    <span className="text-secondary-700 text-xs sm:text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
              <Button 
                fullWidth
                onClick={() => openModal('register')}
              >
                Get Started
              </Button>
            </Card>

            <Card padding="lg" className="relative">
              <div className="text-center mb-6">
                <h3 className="text-lg sm:text-xl font-semibold text-secondary-900 mb-2">Corporate</h3>
                <div className="flex items-baseline justify-center">
                  <span className="text-3xl sm:text-4xl font-bold text-secondary-900">Custom</span>
                </div>
              </div>
              <ul className="space-y-2 sm:space-y-3 mb-6 sm:mb-8">
                {[
                  'Unlimited employees',
                  'Dedicated account manager',
                  'Custom discount rates',
                  'Branded health cards',
                  'Analytics dashboard',
                  '24/7 priority support',
                  'API integration',
                ].map((feature, index) => (
                  <li key={index} className="flex items-start space-x-2">
                    <Check className="w-4 sm:w-5 h-4 sm:h-5 text-primary-600 flex-shrink-0 mt-0.5" />
                    <span className="text-secondary-700 text-xs sm:text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
              <Button variant="outline" fullWidth>
                Contact Sales
              </Button>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 md:py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-primary-600 to-primary-700 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <div className="w-12 sm:w-16 h-12 sm:h-16 mx-auto mb-4 sm:mb-6" aria-hidden="true" />
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 sm:mb-6">
            Ready to Transform Your Healthcare Experience?
          </h2>
          <p className="text-sm sm:text-base md:text-lg lg:text-xl text-primary-100 mb-6 sm:mb-8 md:mb-10">
            Join thousands of members who are saving money and accessing quality healthcare
            through MEDCARD.
          </p>
          {/* Call-to-action buttons removed per request */}
        </div>
      </section>

      <Footer />

      <RoleSelectionModal 
        isOpen={modalState.isOpen} 
        mode={modalState.mode}
        onClose={() => setModalState({ ...modalState, isOpen: false })} 
      />
    </div>
  );
}
