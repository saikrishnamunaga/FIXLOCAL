import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { INITIAL_CATEGORIES, INITIAL_REPAIRERS, INITIAL_METRICS } from '../services/mockData';
import { HYDERABAD_LOCALITIES } from '../data/hyderabadLocalities';
import { 
  Wrench, 
  Search, 
  MapPin, 
  Sparkles, 
  ArrowRight, 
  ShieldCheck, 
  Star, 
  CheckCircle2, 
  Recycle, 
  TrendingUp, 
  Users, 
  Leaf,
  ChevronRight,
  Zap,
  Droplets,
  Hammer,
  Wind,
  RotateCw,
  Smartphone,
  Laptop,
  Bike,
  Scissors,
  IndianRupee,
  Clock,
  Briefcase
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [searchItem, setSearchItem] = useState('');
  const [selectedLocality, setSelectedLocality] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchItem) params.append('search', searchItem);
    if (selectedLocality) params.append('city', selectedLocality);
    navigate(`/repairers?${params.toString()}`);
  };

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'Zap': return <Zap className="w-6 h-6" />;
      case 'Droplets': return <Droplets className="w-6 h-6" />;
      case 'Hammer': return <Hammer className="w-6 h-6" />;
      case 'Wind': return <Wind className="w-6 h-6" />;
      case 'RotateCw': return <RotateCw className="w-6 h-6" />;
      case 'Smartphone': return <Smartphone className="w-6 h-6" />;
      case 'Laptop': return <Laptop className="w-6 h-6" />;
      case 'Bike': return <Bike className="w-6 h-6" />;
      case 'Scissors': return <Scissors className="w-6 h-6" />;
      default: return <Wrench className="w-6 h-6" />;
    }
  };

  return (
    <div className="space-y-24 pb-24 overflow-hidden">
      
      {/* 1. HERO SECTION */}
      <section className="relative pt-8 sm:pt-14 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-8">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#E2EF9E] text-[#343D11] text-xs font-bold tracking-wider uppercase shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-[#343D11] animate-ping" />
                <span>REPAIR &bull; REUSE &bull; REPEAT</span>
              </div>

              {/* Headline */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#242721] tracking-tight leading-[1.12]">
                Give Your Broken Things a{' '}
                <span className="relative inline-block text-[#53564E] underline decoration-[#E2EF9E] decoration-wavy decoration-3 underline-offset-8">
                  Second Life.
                </span>
              </h1>

              {/* Description */}
              <p className="text-lg sm:text-xl text-[#64685E] max-w-xl leading-relaxed">
                Find trusted local repair professionals in Hyderabad. Compare services, explore estimated prices and get your items repaired instead of replacing them.
              </p>

              {/* Primary Actions */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link to="/repairers">
                  <Button variant="primary" size="lg" icon={<Wrench className="w-4 h-4 text-[#E2EF9E]" />}>
                    Find a Repairer
                  </Button>
                </Link>
                <Link to="/requests/new">
                  <Button variant="accent" size="lg" icon={<ArrowRight className="w-4 h-4" />}>
                    Request a Repair
                  </Button>
                </Link>
              </div>

              {/* Trust statement & Hyderabad coverage */}
              <div className="pt-6 border-t border-[#E2E5DC] flex flex-wrap items-center gap-6 sm:gap-10 text-xs text-[#64685E]">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#E2EF9E]/60 flex items-center justify-center text-[#3E4B18]">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-[#242721] block">Verified Hyderabad Workers</span>
                    <span>Identity & skill audited</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-white border border-[#E2E5DC] flex items-center justify-center text-[#53564E]">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-[#242721] block">22 Localities Served</span>
                    <span>Kukatpally, Madhapur, Banjara Hills & more</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Hero Visual */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                <div className="absolute -inset-4 bg-gradient-to-tr from-[#E2EF9E]/40 to-[#53564E]/20 rounded-3xl blur-2xl -z-10" />

                <div className="rounded-3xl overflow-hidden border-4 border-white shadow-2xl relative aspect-4/5 bg-[#53564E]">
                  <img
                    src="https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80"
                    alt="Artisan technician repairing domestic electronics in workshop"
                    className="w-full h-full object-cover object-center filter saturate-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#242721]/80 via-transparent to-transparent" />
                  
                  {/* Floating Overlay Badge */}
                  <div className="absolute bottom-6 left-6 right-6 bg-white/95 backdrop-blur-md rounded-2xl p-4 border border-[#E2E5DC] shadow-lg flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-[#53564E] text-[#E2EF9E] flex items-center justify-center">
                        <Sparkles className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="text-xs uppercase font-bold text-[#64685E]">AI Damage Identification</div>
                        <div className="text-sm font-bold text-[#242721]">Instant Repair Estimator</div>
                      </div>
                    </div>
                    <Link to="/ai-repair">
                      <span className="w-8 h-8 rounded-full bg-[#E2EF9E] flex items-center justify-center text-[#3E4B18] hover:scale-105 transition-transform">
                        <ArrowRight className="w-4 h-4" />
                      </span>
                    </Link>
                  </div>
                </div>

                {/* Floating Rating Card */}
                <div className="absolute -top-6 -left-6 bg-white rounded-2xl p-3 shadow-xl border border-[#E2E5DC] hidden sm:flex items-center gap-3">
                  <div className="flex -space-x-2">
                    <img className="w-8 h-8 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100" alt="Customer" />
                    <img className="w-8 h-8 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100" alt="Repairer" />
                    <img className="w-8 h-8 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100" alt="Repairer" />
                  </div>
                  <div>
                    <div className="flex items-center text-amber-500 text-xs">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <Star className="w-3.5 h-3.5 fill-current" />
                    </div>
                    <span className="text-[11px] font-bold text-[#242721]">4.9 / 5 Hyderabad Rating</span>
                  </div>
                </div>

              </div>
            </div>

          </div>

          {/* HYDERABAD SEARCH BAR WIDGET */}
          <div className="mt-12 max-w-4xl mx-auto">
            <form
              onSubmit={handleSearchSubmit}
              className="bg-white rounded-3xl p-3 sm:p-4 shadow-xl border border-[#E2E5DC] grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
            >
              {/* Service Input */}
              <div className="sm:col-span-5 flex items-center gap-3 px-3 py-2 border-b sm:border-b-0 sm:border-r border-[#E8EAE3]">
                <Search className="w-5 h-5 text-[#8E9287] shrink-0" />
                <input
                  type="text"
                  placeholder="Search service (e.g. Electrician, AC repair, Fan, Plumber)"
                  value={searchItem}
                  onChange={(e) => setSearchItem(e.target.value)}
                  className="w-full text-sm bg-transparent focus:outline-none placeholder-[#8E9287] text-[#242721]"
                />
              </div>

              {/* Hyderabad Locality Selector */}
              <div className="sm:col-span-4 flex items-center gap-3 px-3 py-2 border-b sm:border-b-0 sm:border-r border-[#E8EAE3]">
                <MapPin className="w-5 h-5 text-[#8E9287] shrink-0" />
                <select
                  value={selectedLocality}
                  onChange={(e) => setSelectedLocality(e.target.value)}
                  className="w-full text-sm bg-transparent focus:outline-none text-[#242721] cursor-pointer"
                >
                  <option value="">All Hyderabad Localities</option>
                  {HYDERABAD_LOCALITIES.map((loc, i) => (
                    <option key={i} value={loc.name}>
                      {loc.name} ({loc.zone})
                    </option>
                  ))}
                </select>
              </div>

              {/* Find Repairer CTA */}
              <div className="sm:col-span-3">
                <Button type="submit" variant="primary" className="w-full">
                  Find Repairer
                </Button>
              </div>
            </form>
          </div>

        </div>
      </section>


      {/* 2. POPULAR REPAIR CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <div className="text-xs font-bold text-[#53564E] uppercase tracking-wider mb-2">Explore By Specialty</div>
            <h2 className="text-3xl font-extrabold text-[#242721] tracking-tight">Popular Repair Categories in Hyderabad</h2>
          </div>
          <Link to="/categories" className="text-sm font-semibold text-[#53564E] hover:text-[#242721] flex items-center gap-1 group">
            <span>View all service categories</span>
            <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {INITIAL_CATEGORIES.slice(0, 8).map((cat) => (
            <Link
              key={cat.id}
              to={`/repairers?category=${cat.slug}`}
              className="group block"
            >
              <Card hoverEffect className="h-full flex flex-col justify-between transition-all group-hover:border-[#53564E]">
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#E8EAE3] text-[#53564E] group-hover:bg-[#E2EF9E] group-hover:text-[#343D11] transition-colors flex items-center justify-center">
                    {getCategoryIcon(cat.icon_name)}
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-bold text-[#8E9287] tracking-wider mb-1">
                      {cat.group || 'Local Service'}
                    </div>
                    <h3 className="text-lg font-bold text-[#242721] group-hover:text-[#53564E] transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-[#64685E] mt-1.5 line-clamp-2 leading-relaxed">
                      {cat.description}
                    </p>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-[#E8EAE3] flex items-center justify-between text-xs text-[#8E9287]">
                  <span className="font-medium">{cat.active_repairers_count} Active Pros</span>
                  <span className="text-[#53564E] font-bold group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                    Book &rarr;
                  </span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>


      {/* 3. HOW FIXLOCAL WORKS IN THREE STEPS */}
      <section className="bg-white py-20 border-y border-[#E2E5DC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="px-3.5 py-1 rounded-full bg-[#E8EAE3] text-[#53564E] text-xs font-bold tracking-wider uppercase">
              Simple &bull; Transparent &bull; Doorstep Ready
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#242721] tracking-tight">
              How FixLocal Works in Three Steps
            </h2>
            <p className="text-base text-[#64685E]">
              We take the hassle out of finding reliable local technicians so you can restore items quickly.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Step 1 */}
            <div className="relative rounded-3xl p-8 bg-[#F7F8F5] border border-[#E2E5DC] space-y-5">
              <div className="w-12 h-12 rounded-2xl bg-[#53564E] text-white text-lg font-bold flex items-center justify-center shadow-sm">
                01
              </div>
              <h3 className="text-xl font-bold text-[#242721]">Select Service & Locality</h3>
              <p className="text-sm text-[#64685E] leading-relaxed">
                Choose the service category you need and specify your Hyderabad locality (e.g. Madhapur, Kukatpally, Gachibowli). Upload a photo or problem description.
              </p>
              <div className="pt-2 text-xs font-semibold text-[#53564E] flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#8E9287]" />
                Doorstep home service or workshop visit
              </div>
            </div>

            {/* Step 2 */}
            <div className="relative rounded-3xl p-8 bg-[#F7F8F5] border border-[#E2E5DC] space-y-5">
              <div className="w-12 h-12 rounded-2xl bg-[#E2EF9E] text-[#343D11] text-lg font-bold flex items-center justify-center shadow-sm">
                02
              </div>
              <h3 className="text-xl font-bold text-[#242721]">Compare Transparent Quotes</h3>
              <p className="text-sm text-[#64685E] leading-relaxed">
                Nearby vetted technicians review your request and send formal quotations with separate visiting charges (₹150–₹300) and itemized labour estimates.
              </p>
              <div className="pt-2 text-xs font-semibold text-[#53564E] flex items-center gap-1.5">
                <IndianRupee className="w-4 h-4 text-[#8E9287]" />
                Clear price breakdown before starting
              </div>
            </div>

            {/* Step 3 */}
            <div className="relative rounded-3xl p-8 bg-[#F7F8F5] border border-[#E2E5DC] space-y-5">
              <div className="w-12 h-12 rounded-2xl bg-[#53564E] text-[#E2EF9E] text-lg font-bold flex items-center justify-center shadow-sm">
                03
              </div>
              <h3 className="text-xl font-bold text-[#242721]">Repair, Test & Make It Last</h3>
              <p className="text-sm text-[#64685E] leading-relaxed">
                Approve your quote, get your item fixed and tested, pay transparently, and receive a verified circular warranty certificate diverting waste from municipal dumping.
              </p>
              <div className="pt-2 text-xs font-semibold text-[#53564E] flex items-center gap-1.5">
                <Recycle className="w-4 h-4 text-[#8E9287]" />
                Landfill diverted & tracked
              </div>
            </div>
          </div>

          <div className="mt-12 text-center">
            <Link to="/how-it-works">
              <Button variant="outline" size="md">
                Learn More About The Workflow &rarr;
              </Button>
            </Link>
          </div>
        </div>
      </section>


      {/* 4. FEATURED HYDERABAD REPAIR PROFESSIONALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <div className="text-xs font-bold text-[#53564E] uppercase tracking-wider mb-2">Vetted Hyderabad Pros</div>
            <h2 className="text-3xl font-extrabold text-[#242721] tracking-tight">Featured Repair Professionals</h2>
          </div>
          <Link to="/repairers" className="text-sm font-semibold text-[#53564E] hover:text-[#242721] flex items-center gap-1">
            <span>Explore all directory pros</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {INITIAL_REPAIRERS.slice(0, 3).map((rep) => (
            <Card key={rep.id} hoverEffect className="flex flex-col justify-between">
              <div>
                {/* Header */}
                <div className="flex items-start gap-4 mb-4">
                  <img
                    src={rep.profile_image}
                    alt={rep.business_name}
                    className="w-16 h-16 rounded-2xl object-cover border border-[#E2E5DC] shrink-0"
                  />
                  <div>
                    <h3 className="text-base font-bold text-[#242721] line-clamp-1">{rep.business_name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      {rep.is_verified && <Badge variant="verified" size="sm">Verified</Badge>}
                      <div className="flex items-center text-xs font-semibold text-[#242721]">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500 mr-1" />
                        {rep.rating} <span className="text-[#8E9287] ml-0.5 font-normal">({rep.review_count})</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-[#64685E] mt-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#8E9287]" />
                      <span>{rep.locality}, Hyderabad</span>
                    </div>
                  </div>
                </div>

                {/* Bio snippet */}
                <p className="text-xs text-[#64685E] line-clamp-2 leading-relaxed mb-4">
                  {rep.bio}
                </p>

                {/* Skills tags */}
                <div className="flex flex-wrap gap-1.5 mb-6">
                  {rep.skills.slice(0, 3).map((skill, i) => (
                    <span key={i} className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-[#F0F1EB] text-[#53564E]">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Card Footer */}
              <div className="pt-4 border-t border-[#E8EAE3] flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#8E9287] block">Visiting Charge</span>
                  <span className="text-base font-extrabold text-[#242721]">₹{rep.visiting_charge || 150}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Link to={`/repairers/${rep.id}`}>
                    <Button variant="outline" size="sm">
                      Profile
                    </Button>
                  </Link>
                  <Link to={`/requests/new?repairer_id=${rep.id}`}>
                    <Button variant="accent" size="sm">
                      Book Service
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>


      {/* 5. WHY CHOOSE FIXLOCAL */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#53564E] text-white rounded-3xl p-8 sm:p-14 shadow-2xl relative overflow-hidden">
          <div className="absolute -right-20 -bottom-20 w-80 h-80 rounded-full bg-[#E2EF9E]/10 blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-6">
              <span className="px-3.5 py-1 rounded-full bg-[#E2EF9E] text-[#343D11] text-xs font-bold uppercase tracking-wider">
                Why FixLocal Hyderabad
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
                Trusted local repairs, transparent prices, zero middlemen markup.
              </h2>
              <p className="text-sm sm:text-base text-[#DDE0D7] leading-relaxed">
                Large booking aggregators take up to 30% commission from local workers. FixLocal puts you in direct contact with independent electricians, mechanics, and technicians across Hyderabad with verified credentials and fair visiting charges.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="bg-[#42453E] p-4 rounded-2xl border border-[#6E7268]/40">
                  <div className="text-2xl font-black text-[#E2EF9E] mb-1">₹150–₹300</div>
                  <div className="text-xs text-[#DDE0D7]">Standard transparent visiting charges across Hyderabad localities.</div>
                </div>

                <div className="bg-[#42453E] p-4 rounded-2xl border border-[#6E7268]/40">
                  <div className="text-2xl font-black text-[#E2EF9E] mb-1">100% Direct</div>
                  <div className="text-xs text-[#DDE0D7]">Direct phone & WhatsApp coordination with your assigned technician.</div>
                </div>
              </div>

              <div className="pt-2">
                <Link to="/about">
                  <Button variant="accent" size="md" icon={<CheckCircle2 className="w-4 h-4" />}>
                    Learn More About Our Mission
                  </Button>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/15 flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#E2EF9E] text-[#343D11] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white">Verified Worker Profiles</h4>
                  <p className="text-xs text-[#DDE0D7] mt-1 leading-relaxed">
                    Every partner undergoes shop verification, experience auditing, and locality background checks before listing.
                  </p>
                </div>
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/15 flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#E2EF9E] text-[#343D11] flex items-center justify-center shrink-0">
                  <IndianRupee className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white">Itemized Quotations</h4>
                  <p className="text-xs text-[#DDE0D7] mt-1 leading-relaxed">
                    Technicians submit separated visiting fee, labour fee, and spare parts estimates. You approve before work starts.
                  </p>
                </div>
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/15 flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#E2EF9E] text-[#343D11] flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white">Supports Neighborhood Economy</h4>
                  <p className="text-xs text-[#DDE0D7] mt-1 leading-relaxed">
                    Keeps service earnings inside your community, supporting local families and maintaining artisan repair traditions.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* 6. HOW AI HELPS IDENTIFY REPAIR CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#E2EF9E]/40 border-2 border-[#D5E583] rounded-3xl p-8 sm:p-12 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#D5E583] text-xs font-bold text-[#343D11]">
                <Sparkles className="w-3.5 h-3.5 text-[#343D11]" />
                FixLocal AI Diagnostic Assistant
              </div>
              <h2 className="text-3xl font-extrabold text-[#242721] tracking-tight">
                Not sure what's broken? Let AI assist your diagnosis.
              </h2>
              <p className="text-sm sm:text-base text-[#53564E] leading-relaxed max-w-2xl">
                Upload a photo of your damaged fan, appliance, mobile screen, or bike. Our visual inspection assistant identifies likely repair categories, highlights safety warnings (mains voltage, batteries), and recommends questions to ask your technician.
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                <Link to="/ai-repair">
                  <Button variant="primary" size="md" icon={<Sparkles className="w-4 h-4 text-[#E2EF9E]" />}>
                    Try AI Diagnostic Now
                  </Button>
                </Link>
                <Link to="/requests/new">
                  <Button variant="outline" size="md">
                    Manual Booking Form
                  </Button>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-4 bg-white rounded-2xl p-6 border border-[#E2E5DC] shadow-md space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-[#64685E] pb-2 border-b border-[#E8EAE3]">
                <span>Sample AI Detection</span>
                <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-bold">95% Match</span>
              </div>
              <div className="space-y-1">
                <div className="text-sm font-bold text-[#242721]">Ceiling Fan Motor Sputtering</div>
                <div className="text-xs text-[#64685E]">Category: Electrician / Fan Repair</div>
              </div>
              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] leading-tight">
                <strong>Safety Notice:</strong> Turn off main MCB before touching ceiling canopy wiring.
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* 7. SUSTAINABILITY & SDG SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-[#53564E]">
            Circular Economy & United Nations SDGs
          </span>
          <h2 className="text-3xl font-extrabold text-[#242721] tracking-tight">
            Measurable Sustainability in Hyderabad
          </h2>
          <p className="text-sm text-[#64685E]">
            Every repaired appliance or device keeps valuable materials out of Hyderabad's Jawaharnagar dumpyard.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card hoverEffect className="space-y-4 border-t-4 border-t-[#A21942]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black px-2.5 py-1 rounded bg-[#A21942] text-white">SDG 8</span>
              <span className="text-xs font-bold text-[#242721]">Decent Work</span>
            </div>
            <h3 className="text-base font-bold text-[#242721]">Local Livelihoods</h3>
            <p className="text-xs text-[#64685E] leading-relaxed">
              Empowering independent technicians with steady customer bookings and transparent pricing in ₹.
            </p>
            <div className="pt-2 border-t border-[#E8EAE3] text-xs font-bold text-[#53564E]">
              {INITIAL_METRICS.sdg_indicators.sdg8_livelihoods_supported}+ Technicians supported
            </div>
          </Card>

          <Card hoverEffect className="space-y-4 border-t-4 border-t-[#F36D25]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black px-2.5 py-1 rounded bg-[#F36D25] text-white">SDG 9</span>
              <span className="text-xs font-bold text-[#242721]">Circular Innovation</span>
            </div>
            <h3 className="text-base font-bold text-[#242721]">Modular Diagnostics</h3>
            <p className="text-xs text-[#64685E] leading-relaxed">
              Using AI telemetry to diagnose individual component faults instead of discarding full assemblies.
            </p>
            <div className="pt-2 border-t border-[#E8EAE3] text-xs font-bold text-[#53564E]">
              {INITIAL_METRICS.sdg_indicators.sdg9_circular_innovation_repairs}+ Items repaired
            </div>
          </Card>

          <Card hoverEffect className="space-y-4 border-t-4 border-t-[#FD9D24]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black px-2.5 py-1 rounded bg-[#FD9D24] text-white">SDG 11</span>
              <span className="text-xs font-bold text-[#242721]">Sustainable Cities</span>
            </div>
            <h3 className="text-base font-bold text-[#242721]">Urban Resilience</h3>
            <p className="text-xs text-[#64685E] leading-relaxed">
              Decentralized repair hubs reduce city hauling loads and extend life of transit & household tools.
            </p>
            <div className="pt-2 border-t border-[#E8EAE3] text-xs font-bold text-[#53564E]">
              22 Hyderabad zones active
            </div>
          </Card>

          <Card hoverEffect className="space-y-4 border-t-4 border-t-[#BF8B2E]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black px-2.5 py-1 rounded bg-[#BF8B2E] text-white">SDG 12</span>
              <span className="text-xs font-bold text-[#242721]">Responsible Use</span>
            </div>
            <h3 className="text-base font-bold text-[#242721]">Waste Prevention</h3>
            <p className="text-xs text-[#64685E] leading-relaxed">
              Averting electronic and consumer equipment disposal in favor of durable restoration.
            </p>
            <div className="pt-2 border-t border-[#E8EAE3] text-xs font-bold text-[#53564E]">
              {INITIAL_METRICS.estimated_waste_diverted_kg} kg waste diverted
            </div>
          </Card>
        </div>
      </section>


      {/* 8. CUSTOMER TESTIMONIALS */}
      <section className="bg-white py-20 border-y border-[#E2E5DC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#53564E]">Community Reviews</span>
            <h2 className="text-3xl font-extrabold text-[#242721] tracking-tight">Verified Feedback from Hyderabad Residents</h2>
            <p className="text-xs text-[#8E9287]">Only customers with completed bookings on FixLocal can post feedback.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card variant="neutral" className="space-y-4">
              <div className="flex items-center gap-1 text-amber-500">
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
              </div>
              <p className="text-xs sm:text-sm text-[#42453E] italic leading-relaxed">
                "Our living room ceiling fan in KPHB was making a grinding noise. Sri Sai Electricals arrived in 45 minutes, replaced the capacitor and bearings for ₹380 total. Saved buying a new ₹2,500 fan!"
              </p>
              <div className="pt-2 flex items-center gap-3">
                <img
                  src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80"
                  alt="Reviewer"
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div>
                  <div className="text-xs font-bold text-[#242721]">Priya Sharma</div>
                  <div className="text-[11px] text-[#64685E]">Kukatpally, Hyderabad &bull; Havells Fan</div>
                </div>
              </div>
            </Card>

            <Card variant="neutral" className="space-y-4">
              <div className="flex items-center gap-1 text-amber-500">
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
              </div>
              <p className="text-xs sm:text-sm text-[#42453E] italic leading-relaxed">
                "AC was leaking water into my bedroom in Madhapur. Telangana Cool Point did high-pressure jet pump cleaning and pipe clearing for ₹650. Transparent quotation and genuine technician."
              </p>
              <div className="pt-2 flex items-center gap-3">
                <img
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80"
                  alt="Reviewer"
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div>
                  <div className="text-xs font-bold text-[#242721]">Karthik Reddy</div>
                  <div className="text-[11px] text-[#64685E]">Madhapur, Hyderabad &bull; Daikin Split AC</div>
                </div>
              </div>
            </Card>

            <Card variant="neutral" className="space-y-4">
              <div className="flex items-center gap-1 text-amber-500">
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
              </div>
              <p className="text-xs sm:text-sm text-[#42453E] italic leading-relaxed">
                "Fixed the broken teakwood hinge and sliding rail on my heritage wardrobe in Banjara Hills. Excellent craftsmanship and very respectful work. Highly recommended."
              </p>
              <div className="pt-2 flex items-center gap-3">
                <img
                  src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&auto=format&fit=crop&q=80"
                  alt="Reviewer"
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div>
                  <div className="text-xs font-bold text-[#242721]">Farida Begum</div>
                  <div className="text-[11px] text-[#64685E]">Banjara Hills, Hyderabad &bull; Furniture</div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>


      {/* 9. BECOME A REPAIR PARTNER CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#E2EF9E] text-[#343D11] rounded-3xl p-10 sm:p-14 shadow-lg border border-[#D5E583] flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl">
            <span className="px-3 py-1 rounded-full bg-white/70 text-xs font-bold uppercase tracking-wider text-[#343D11]">
              Technician Partner Network
            </span>
            <h2 className="text-3xl font-extrabold tracking-tight text-[#242721]">
              Are you an electrician, plumber, or mechanic in Hyderabad?
            </h2>
            <p className="text-sm text-[#53564E] leading-relaxed">
              Join FixLocal as a verified partner. Set your own visiting charges, receive doorstep booking inquiries, and grow your local neighborhood reputation with 0% platform commission.
            </p>
          </div>

          <div className="shrink-0 flex flex-col sm:flex-row gap-3">
            <Link to="/register?role=repairer">
              <Button variant="primary" size="lg" icon={<Briefcase className="w-4 h-4 text-[#E2EF9E]" />}>
                Become a Repair Partner
              </Button>
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
};
