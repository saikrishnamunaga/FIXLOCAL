import React from 'react';
import { Link } from 'react-router-dom';
import { Wrench, Mail, Phone, MapPin, Shield, ArrowRight, Award } from 'lucide-react';
import { HYDERABAD_LOCALITIES } from '../../data/hyderabadLocalities';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#32352E] text-[#E8EAE3] pt-16 pb-12 border-t border-[#40433C]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-[#40433C]">
          
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#E2EF9E] flex items-center justify-center text-[#3E4B18] shadow-sm">
                <Wrench className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
                  FixLocal
                  <span className="inline-block w-2 h-2 rounded-full bg-[#E2EF9E]"></span>
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider text-[#AAB0A2] -mt-1">
                  Hyderabad &bull; Repair It. Reuse It. Make It Last.
                </span>
              </div>
            </Link>

            <p className="text-sm text-[#AAB0A2] leading-relaxed max-w-sm">
              Connecting Hyderabad households across 22+ localities with skilled, verified local electricians, plumbers, carpenters, AC mechanics, electronics technicians, and tailors.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <div className="px-3 py-1.5 rounded-full bg-[#40433C] border border-[#53564E] text-xs font-medium text-[#E2EF9E] flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Active Across 22 Hyderabad Localities
              </div>
            </div>
          </div>

          {/* Quick Platform Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#E2EF9E]">Platform</h4>
            <ul className="space-y-2 text-sm text-[#C8CCC1]">
              <li>
                <Link to="/repairers" className="hover:text-white transition-colors">Find Local Repairers</Link>
              </li>
              <li>
                <Link to="/categories" className="hover:text-white transition-colors">Service Categories</Link>
              </li>
              <li>
                <Link to="/requests/new" className="hover:text-white transition-colors">Request a Repair</Link>
              </li>
              <li>
                <Link to="/ai-repair" className="hover:text-white transition-colors flex items-center gap-1">
                  AI Repair Diagnostic <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#E2EF9E]/20 text-[#E2EF9E]">AI</span>
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-white transition-colors">How It Works</Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">About FixLocal</Link>
              </li>
            </ul>
          </div>

          {/* Popular Localities */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#E2EF9E]">Hyderabad Hubs</h4>
            <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 text-xs text-[#C8CCC1]">
              {HYDERABAD_LOCALITIES.slice(0, 10).map((loc, i) => (
                <Link
                  key={i}
                  to={`/repairers?city=${loc.name}`}
                  className="hover:text-white transition-colors truncate"
                >
                  {loc.name}
                </Link>
              ))}
            </div>
            <Link to="/repairers" className="inline-block text-[11px] text-[#E2EF9E] hover:underline pt-1">
              View all 22 localities &rarr;
            </Link>
          </div>

          {/* Partner & Contact */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#E2EF9E]">Technicians</h4>
            <ul className="space-y-2 text-sm text-[#C8CCC1]">
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#AAB0A2] shrink-0" />
                <span>Hyderabad, Telangana, India</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#AAB0A2] shrink-0" />
                <span>support@fixlocal.in</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#AAB0A2] shrink-0" />
                <span>+91 40 2345 6789</span>
              </li>
              <li className="pt-2">
                <Link to="/register?role=repairer" className="inline-flex items-center gap-1.5 text-xs text-[#E2EF9E] font-semibold hover:underline">
                  <Award className="w-3.5 h-3.5" /> Become a Repair Partner &rarr;
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8E9287]">
          <p>&copy; {new Date().getFullYear()} FixLocal Platform. Made for Hyderabad, Telangana. Repair It. Reuse It. Make It Last.</p>
          <div className="flex items-center gap-6">
            <Link to="/how-it-works" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/how-it-works" className="hover:text-white transition-colors">Terms of Service</Link>
            <Link to="/sustainability" className="hover:text-white transition-colors">Sustainability & SDGs</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
