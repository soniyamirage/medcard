import { Heart, Mail, Phone, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-secondary-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <span className="text-2xl font-bold">MEDCARD</span>
            </div>
            <p className="text-secondary-400 text-sm leading-relaxed">
              Connecting verified healthcare providers with subscribers for accessible, affordable healthcare services.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Platform</h3>
            <ul className="space-y-2">
              <li>
                <a href="#how-it-works" className="text-secondary-400 hover:text-white transition-colors text-sm">
                  How It Works
                </a>
              </li>
              <li>
                <Link to="/providers" className="text-secondary-400 hover:text-white transition-colors text-sm">
                  For Providers
                </Link>
              </li>
              <li>
                <a href="#pricing" className="text-secondary-400 hover:text-white transition-colors text-sm">
                  Pricing
                </a>
              </li>
              <li>
                <Link to="/about" className="text-secondary-400 hover:text-white transition-colors text-sm">
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Legal</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/privacy" className="text-secondary-400 hover:text-white transition-colors text-sm">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="text-secondary-400 hover:text-white transition-colors text-sm">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/compliance" className="text-secondary-400 hover:text-white transition-colors text-sm">
                  HIPAA Compliance
                </Link>
              </li>
              <li>
                <Link to="/security" className="text-secondary-400 hover:text-white transition-colors text-sm">
                  Security
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Contact</h3>
            <ul className="space-y-3">
              <li className="flex items-start space-x-2 text-secondary-400 text-sm">
                <Mail className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>support@medcard.health</span>
              </li>
              <li className="flex items-start space-x-2 text-secondary-400 text-sm">
                <Phone className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>+91 91128 31986</span>
              </li>
              <li className="flex items-start space-x-2 text-secondary-400 text-sm">
                <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>SanPurnam Infotech Pvt. Ltd. 100 Feet-Kolhapur Road, S Square Appt, Sangli - 416416</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-secondary-800">
          <p className="text-center text-secondary-400 text-sm">
            © 2026 MEDCARD. All rights reserved. Healthcare Subscription Platform.
          </p>
        </div>
      </div>
    </footer>
  );
}
