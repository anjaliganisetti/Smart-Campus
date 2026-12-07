import React from 'react';
import { GraduationCap, MapPin, Phone, Mail, Globe, ArrowRight, ShieldCheck } from 'lucide-react';

interface FooterProps {
  setCurrentPage: (page: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ setCurrentPage }) => {
  return (
    <footer className="bg-gradient-to-br from-blue-950 via-gray-900 to-indigo-950 text-white pt-16 pb-12 border-t border-blue-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Column 1: About */}
          <div>
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                <GraduationCap className="w-6 h-6" />
              </div>
              <span className="text-xl font-extrabold tracking-tight">SMART CAMPUS</span>
            </div>
            <p className="text-gray-300 text-sm leading-relaxed mb-6">
              St. Xavier Institute of Technology & Engineering is dedicated to fostering world-class technical education, breakthrough research, innovation, and ethical leadership.
            </p>
            <div className="flex items-center space-x-2 text-xs text-amber-400 font-semibold bg-blue-900/40 px-3 py-1.5 rounded-lg border border-blue-800 w-fit">
              <ShieldCheck className="w-4 h-4" />
              <span>NAAC A++ Accredited & UGC Autonomous</span>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="text-base font-bold uppercase tracking-wider text-amber-400 mb-6 border-b border-blue-900 pb-2">
              Quick Links
            </h3>
            <ul className="space-y-3 text-sm">
              {[
                { id: 'about', label: 'About College' },
                { id: 'departments', label: 'Academic Departments' },
                { id: 'faculty', label: 'Faculty Directory' },
                { id: 'students', label: 'Student Portal' },
                { id: 'placements', label: 'Placement Records' },
                { id: 'facilities', label: 'Campus Facilities' },
              ].map(link => (
                <li key={link.id}>
                  <button
                    onClick={() => {
                      setCurrentPage(link.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-gray-300 hover:text-white flex items-center space-x-2 transition group"
                  >
                    <ArrowRight className="w-3.5 h-3.5 text-blue-500 group-hover:translate-x-1 transition" />
                    <span>{link.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Departments */}
          <div>
            <h3 className="text-base font-bold uppercase tracking-wider text-amber-400 mb-6 border-b border-blue-900 pb-2">
              B.Tech Programs
            </h3>
            <ul className="space-y-3 text-sm text-gray-300">
              <li className="hover:text-white cursor-pointer" onClick={() => setCurrentPage('departments')}>Computer Science & Engineering</li>
              <li className="hover:text-white cursor-pointer" onClick={() => setCurrentPage('departments')}>Artificial Intelligence & ML</li>
              <li className="hover:text-white cursor-pointer" onClick={() => setCurrentPage('departments')}>Electronics & Communication</li>
              <li className="hover:text-white cursor-pointer" onClick={() => setCurrentPage('departments')}>Electrical & Electronics</li>
              <li className="hover:text-white cursor-pointer" onClick={() => setCurrentPage('departments')}>Mechanical Engineering</li>
              <li className="hover:text-white cursor-pointer" onClick={() => setCurrentPage('departments')}>Civil Engineering</li>
            </ul>
          </div>

          {/* Column 4: Contact Info */}
          <div>
            <h3 className="text-base font-bold uppercase tracking-wider text-amber-400 mb-6 border-b border-blue-900 pb-2">
              Contact Us
            </h3>
            <ul className="space-y-4 text-sm text-gray-300">
              <li className="flex items-start space-x-3">
                <MapPin className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                <span>Smart Campus Boulevard, Knowledge Park III, Tech City, Hyderabad - 500032</span>
              </li>
              <li className="flex items-center space-x-3">
                <Phone className="w-5 h-5 text-blue-400 shrink-0" />
                <span>+91 (040) 2345-6789 / 90</span>
              </li>
              <li className="flex items-center space-x-3">
                <Mail className="w-5 h-5 text-blue-400 shrink-0" />
                <span>info@smartcampus.edu.in</span>
              </li>
              <li className="flex items-center space-x-3">
                <Globe className="w-5 h-5 text-blue-400 shrink-0" />
                <span>www.smartcampus.edu.in</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-blue-900/80 pt-8 mt-8 flex flex-col md:flex-row items-center justify-between text-xs text-gray-400">
          <p>© {new Date().getFullYear()} St. Xavier Institute of Technology & Engineering (Smart Campus). All rights reserved.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <span className="hover:text-white cursor-pointer" onClick={() => setCurrentPage('admin')}>Admin Portal</span>
            <span>Privacy Policy</span>
            <span>Terms of Use</span>
            <span>Mandatory Disclosure</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
