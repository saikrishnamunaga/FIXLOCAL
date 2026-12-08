import React from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { 
  CheckCircle2, 
  HelpCircle, 
  Sparkles, 
  Wrench, 
  ShieldCheck, 
  ArrowRight, 
  Recycle, 
  Clock, 
  DollarSign, 
  FileCheck 
} from 'lucide-react';

export const HowItWorksPage: React.FC = () => {
  const faqs = [
    {
      q: 'How does FixLocal verify repair technicians?',
      a: 'Technicians undergo business identification verification, trade experience checks, and customer review auditing. Verified technicians carry the FixLocal verified shield badge.',
    },
    {
      q: 'Is the AI diagnostic safe for electrical appliances?',
      a: 'FixLocal AI flags safety warnings for any device with mains AC electricity, lithium-ion battery packs, or capacitors. We explicitly advise when high-voltage disassembly must be left to licensed professionals.',
    },
    {
      q: 'How do repair quotes and payments work?',
      a: 'Repairers submit transparent itemized quotes detailing parts cost, labor, and turnaround time. Customers approve quotes in their dashboard before physical repair begins.',
    },
    {
      q: 'What if an item is beyond economic repair?',
      a: 'If repair costs exceed 60-70% of a replacement, our AI and technicians recommend sustainable reuse options, parts salvage, or certified local e-waste donation partners.',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      
      {/* Header */}
      <div className="max-w-3xl space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E2EF9E] text-[#343D11] text-xs font-bold uppercase tracking-wider">
          <Wrench className="w-3.5 h-3.5" />
          Platform Guide
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-[#242721] tracking-tight">
          How FixLocal Works
        </h1>
        <p className="text-base text-[#64685E] leading-relaxed">
          A seamless, transparent bridge between conscious consumers and vetted neighborhood craftspeople. Here is how your repair journey unfolds from fault detection to lasting restoration.
        </p>
      </div>

      {/* Two Paths: For Customers vs For Repairers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Customer Path */}
        <Card variant="neutral" className="space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#53564E]">For Item Owners</span>
            <h2 className="text-2xl font-bold text-[#242721]">How to Get Items Repaired</h2>
          </div>

          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-2xl bg-white border border-[#E2E5DC] space-y-1">
              <div className="font-bold text-[#242721] text-sm flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#53564E] text-white flex items-center justify-center text-xs">1</span>
                Describe Damage or Run AI Diagnostic
              </div>
              <p className="text-[#64685E] pl-7">
                Snap a photo to get AI suggestions on fault symptoms, safety precautions, and sample technician questions.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-[#E2E5DC] space-y-1">
              <div className="font-bold text-[#242721] text-sm flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#53564E] text-white flex items-center justify-center text-xs">2</span>
                Compare Quotes on the Local Map
              </div>
              <p className="text-[#64685E] pl-7">
                Select nearby workshops by rating, turnaround days, and service options (workshop drop-off or pro pickup).
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-[#E2E5DC] space-y-1">
              <div className="font-bold text-[#242721] text-sm flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#53564E] text-white flex items-center justify-center text-xs">3</span>
                Track Progress & Leave a Review
              </div>
              <p className="text-[#64685E] pl-7">
                Follow real-time status updates (In Progress → Tested) and log verified waste diversion to your personal impact dashboard.
              </p>
            </div>
          </div>

          <div className="pt-2">
            <Link to="/requests/new">
              <Button variant="accent" size="md">Start Customer Request</Button>
            </Link>
          </div>
        </Card>

        {/* Repairer Path */}
        <Card variant="neutral" className="space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#53564E]">For Repair Specialists</span>
            <h2 className="text-2xl font-bold text-[#242721]">How to Grow Your Repair Practice</h2>
          </div>

          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-2xl bg-white border border-[#E2E5DC] space-y-1">
              <div className="font-bold text-[#242721] text-sm flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#E2EF9E] text-[#343D11] flex items-center justify-center text-xs font-bold">1</span>
                Create Verified Profile
              </div>
              <p className="text-[#64685E] pl-7">
                List your business location, repair specialties, service radius, and operating hours. Earn the verified trust badge.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-[#E2E5DC] space-y-1">
              <div className="font-bold text-[#242721] text-sm flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#E2EF9E] text-[#343D11] flex items-center justify-center text-xs font-bold">2</span>
                Receive Pre-Qualified Leads
              </div>
              <p className="text-[#64685E] pl-7">
                Incoming requests include detailed customer descriptions and photos. Send formal quotations with single clicks.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-[#E2E5DC] space-y-1">
              <div className="font-bold text-[#242721] text-sm flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#E2EF9E] text-[#343D11] flex items-center justify-center text-xs font-bold">3</span>
                Build Local Reputation
              </div>
              <p className="text-[#64685E] pl-7">
                Verified reviews boost your ranking on the local map and contribute to regional sustainability metrics.
              </p>
            </div>
          </div>

          <div className="pt-2">
            <Link to="/register?role=repairer">
              <Button variant="primary" size="md">Join as a Repairer</Button>
            </Link>
          </div>
        </Card>

      </div>

      {/* Frequently Asked Questions */}
      <div className="space-y-6 pt-6">
        <h2 className="text-2xl font-bold text-[#242721]">Frequently Asked Questions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {faqs.map((faq, idx) => (
            <Card key={idx} className="space-y-2">
              <h3 className="text-sm font-bold text-[#242721] flex items-start gap-2">
                <HelpCircle className="w-4 h-4 text-[#53564E] shrink-0 mt-0.5" />
                <span>{faq.q}</span>
              </h3>
              <p className="text-xs text-[#64685E] leading-relaxed pl-6">
                {faq.a}
              </p>
            </Card>
          ))}
        </div>
      </div>

    </div>
  );
};
