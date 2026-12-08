import React from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { 
  Wrench, 
  MapPin, 
  ShieldCheck, 
  Users, 
  Recycle, 
  HeartHandshake, 
  Award,
  ArrowRight
} from 'lucide-react';
import { HYDERABAD_LOCALITIES } from '../data/hyderabadLocalities';

export const AboutPage: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      
      {/* Hero Section */}
      <div className="max-w-3xl space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E2EF9E] text-[#343D11] text-xs font-bold uppercase tracking-wider">
          <MapPin className="w-3.5 h-3.5" />
          Hyderabad, Telangana, India
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-[#242721] tracking-tight leading-tight">
          Empowering Local Repair Craft & Sustainable Reuse in Hyderabad
        </h1>
        <p className="text-base sm:text-lg text-[#64685E] leading-relaxed">
          <strong>FixLocal</strong> is Hyderabad's neighborhood repair marketplace. We connect residents across Kukatpally, Madhapur, Banjara Hills, Gachibowli, Dilsukhnagar, and 22+ localities with vetted, trustworthy repair professionals.
        </p>
      </div>

      {/* Mission Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Card className="space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#E2EF9E] text-[#343D11] flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-[#242721]">Supporting Local Livelihoods</h3>
          <p className="text-xs sm:text-sm text-[#64685E] leading-relaxed">
            From neighborhood electricians in KPHB to AC technicians in Hitech City, we empower independent repair workers with digital visibility, verified badges, and direct customer bookings.
          </p>
        </Card>

        <Card className="space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#53564E] text-[#E2EF9E] flex items-center justify-center">
            <Recycle className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-[#242721]">Promoting Circular Reuse</h3>
          <p className="text-xs sm:text-sm text-[#64685E] leading-relaxed">
            Disposing of a fan, laptop, or mixer because of a single failed component generates avoidable e-waste. We make repairing items convenient, transparent, and economical.
          </p>
        </Card>

        <Card className="space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#E8EAE3] text-[#53564E] flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-[#242721]">Transparent Pricing in ₹</h3>
          <p className="text-xs sm:text-sm text-[#64685E] leading-relaxed">
            No hidden costs. Repairers specify visiting charges (typically ₹150–₹300) and provide itemized quotations for labour and spare parts before physical work begins.
          </p>
        </Card>
      </div>

      {/* Coverage Across Hyderabad */}
      <div className="bg-white rounded-3xl p-8 sm:p-12 border border-[#E2E5DC] space-y-6">
        <div className="space-y-2">
          <Badge variant="accent">22 Localities Served</Badge>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#242721]">
            Our Hyderabad Service Network
          </h2>
          <p className="text-sm text-[#64685E]">
            Verified technicians available for doorstep home service and workshop drop-off across all major zones:
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {HYDERABAD_LOCALITIES.map((loc, idx) => (
            <Link
              key={idx}
              to={`/repairers?city=${loc.name}`}
              className="p-3 rounded-xl bg-[#F7F8F5] hover:bg-[#E2EF9E]/40 border border-[#E2E5DC] text-center transition-all group"
            >
              <div className="text-xs font-bold text-[#242721] group-hover:text-[#343D11]">{loc.name}</div>
              <div className="text-[10px] text-[#8E9287]">{loc.zone} Zone</div>
            </Link>
          ))}
        </div>
      </div>

      {/* Call to Action */}
      <div className="bg-[#53564E] text-white rounded-3xl p-10 sm:p-14 text-center space-y-6 shadow-xl">
        <h2 className="text-2xl sm:text-3xl font-extrabold">Are you a repair technician in Hyderabad?</h2>
        <p className="text-sm text-[#DDE0D7] max-w-xl mx-auto">
          Join our verified partner network to receive daily repair inquiries, manage service prices, and build local trust.
        </p>
        <div className="flex flex-wrap justify-center gap-4 pt-2">
          <Link to="/register?role=repairer">
            <Button variant="accent" size="lg" icon={<Award className="w-4 h-4" />}>
              Become a Repair Partner
            </Button>
          </Link>
          <Link to="/repairers">
            <Button variant="outline" size="lg" className="border-white/40 text-white hover:bg-white/10">
              Browse Repair Specialists
            </Button>
          </Link>
        </div>
      </div>

    </div>
  );
};
