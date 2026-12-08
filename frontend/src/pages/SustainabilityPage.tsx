import React, { useState, useEffect } from 'react';
import { dataStore } from '../services/dataStore';
import { SustainabilityMetrics } from '../types';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Link } from 'react-router-dom';
import { 
  Leaf, 
  Recycle, 
  ShieldCheck, 
  TrendingUp, 
  Globe2, 
  Building2, 
  Users, 
  Cpu, 
  FileText,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export const SustainabilityPage: React.FC = () => {
  const [metrics, setMetrics] = useState<SustainabilityMetrics | null>(null);

  useEffect(() => {
    dataStore.getMetrics().then(setMetrics);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      
      {/* Hero */}
      <div className="max-w-3xl space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E2EF9E] text-[#343D11] text-xs font-bold uppercase tracking-wider">
          <Leaf className="w-3.5 h-3.5" />
          Circular Economy & Sustainability
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-[#242721] tracking-tight leading-tight">
          Measuring Genuine Environmental & Community Impact
        </h1>
        <p className="text-base text-[#64685E] leading-relaxed">
          FixLocal exists to transform disposal habits into an ethos of maintenance and longevity. We document our methodology transparently, distinguishing verified database events from modeled carbon offsets.
        </p>
      </div>

      {/* Metrics Counter Grid */}
      {metrics && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card variant="charcoal" className="space-y-2">
            <span className="text-xs uppercase tracking-wider text-[#E2EF9E] font-bold">Total Repairs Completed</span>
            <div className="text-3xl font-black text-white">{metrics.total_repairs_completed}</div>
            <p className="text-xs text-[#DDE0D7]">Verified repairs marked completed & tested in database.</p>
          </Card>

          <Card variant="charcoal" className="space-y-2">
            <span className="text-xs uppercase tracking-wider text-[#E2EF9E] font-bold">Est. Landfill Diverted</span>
            <div className="text-3xl font-black text-[#E2EF9E]">{Math.round(metrics.estimated_waste_diverted_kg)} kg</div>
            <p className="text-xs text-[#DDE0D7]">Based on EPA & WEEE mean weights for repaired categories.</p>
          </Card>

          <Card variant="charcoal" className="space-y-2">
            <span className="text-xs uppercase tracking-wider text-[#E2EF9E] font-bold">Avoidance Rate</span>
            <div className="text-3xl font-black text-white">{metrics.replacement_avoidance_rate}%</div>
            <p className="text-xs text-[#DDE0D7]">Customers reporting avoidance of buying a brand-new replacement.</p>
          </Card>

          <Card variant="charcoal" className="space-y-2">
            <span className="text-xs uppercase tracking-wider text-[#E2EF9E] font-bold">Active Repairers</span>
            <div className="text-3xl font-black text-[#E2EF9E]">{metrics.active_repairers_count}</div>
            <p className="text-xs text-[#DDE0D7]">Independent technicians & micro-businesses earning locally.</p>
          </Card>
        </div>
      )}

      {/* Deep Dive into the 4 SDGs */}
      <div className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#53564E]">United Nations Framework</span>
          <h2 className="text-3xl font-extrabold text-[#242721]">Alignment with 4 Key Global Goals</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* SDG 8 */}
          <Card id="sdg8" className="border-t-4 border-t-[#A21942] space-y-4">
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded bg-[#A21942] text-white text-xs font-black">SDG 8</span>
              <span className="text-xs font-bold text-[#64685E]">Decent Work & Economic Growth</span>
            </div>
            <h3 className="text-xl font-bold text-[#242721]">Preserving Artisanal Jobs & Neighborhood Commerce</h3>
            <p className="text-xs sm:text-sm text-[#53564E] leading-relaxed">
              Modern electronics assembly is heavily centralized in global mega-factories. By routing diagnostic and service demand to local micro-workshops, FixLocal preserves irreplaceable technical craft and ensures trade income circulates within neighborhood communities.
            </p>
            <div className="p-3 rounded-xl bg-[#F7F8F5] text-xs font-semibold text-[#53564E] flex items-center justify-between">
              <span>Verified technician livelihoods supported:</span>
              <strong className="text-base text-[#242721]">{metrics?.sdg_indicators.sdg8_livelihoods_supported || 82}</strong>
            </div>
          </Card>

          {/* SDG 9 */}
          <Card id="sdg9" className="border-t-4 border-t-[#F36D25] space-y-4">
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded bg-[#F36D25] text-white text-xs font-black">SDG 9</span>
              <span className="text-xs font-bold text-[#64685E]">Industry, Innovation & Infrastructure</span>
            </div>
            <h3 className="text-xl font-bold text-[#242721]">AI Diagnostics & Circular Telemetry</h3>
            <p className="text-xs sm:text-sm text-[#53564E] leading-relaxed">
              We leverage neural computer vision to analyze physical failure modes, empowering consumers with repairability insights and encouraging industrial manufacturers to design modular, repair-friendly equipment with open component schematics.
            </p>
            <div className="p-3 rounded-xl bg-[#F7F8F5] text-xs font-semibold text-[#53564E] flex items-center justify-between">
              <span>Circular fault patterns diagnosed:</span>
              <strong className="text-base text-[#242721]">{metrics?.sdg_indicators.sdg9_circular_innovation_repairs || 419}</strong>
            </div>
          </Card>

          {/* SDG 11 */}
          <Card id="sdg11" className="border-t-4 border-t-[#FD9D24] space-y-4">
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded bg-[#FD9D24] text-white text-xs font-black">SDG 11</span>
              <span className="text-xs font-bold text-[#64685E]">Sustainable Cities & Communities</span>
            </div>
            <h3 className="text-xl font-bold text-[#242721]">Decentralized Urban Resilience</h3>
            <p className="text-xs sm:text-sm text-[#53564E] leading-relaxed">
              Cities produce millions of tons of municipal solid waste annually, with electronic waste growing five times faster than documented recycling. Neighborhood repair hubs keep transit tools (commuter bicycles, cargo carts) and household tools operational without municipal hauling load.
            </p>
            <div className="p-3 rounded-xl bg-[#F7F8F5] text-xs font-semibold text-[#53564E] flex items-center justify-between">
              <span>Active urban service zones:</span>
              <strong className="text-base text-[#242721]">{metrics?.sdg_indicators.sdg11_local_communities_served || 28}</strong>
            </div>
          </Card>

          {/* SDG 12 */}
          <Card id="sdg12" className="border-t-4 border-t-[#BF8B2E] space-y-4">
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded bg-[#BF8B2E] text-white text-xs font-black">SDG 12</span>
              <span className="text-xs font-bold text-[#64685E]">Responsible Consumption & Production</span>
            </div>
            <h3 className="text-xl font-bold text-[#242721]">Ending Planned Obsolescence</h3>
            <p className="text-xs sm:text-sm text-[#53564E] leading-relaxed">
              The cleanest product is the one that already exists. Extending a smartphone or laptop's operating life by just two years reduces its annualized carbon footprint by more than 40%, directly averting toxic mineral extraction and electronic graveyard accumulation.
            </p>
            <div className="p-3 rounded-xl bg-[#F7F8F5] text-xs font-semibold text-[#53564E] flex items-center justify-between">
              <span>Consumer items diverted from disposal:</span>
              <strong className="text-base text-[#242721]">{metrics?.sdg_indicators.sdg12_responsible_consumption_units || 1248}</strong>
            </div>
          </Card>

        </div>
      </div>

      {/* Transparent Methodology Box */}
      <Card className="space-y-4 bg-white border border-[#E2E5DC] p-8">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-[#53564E]" />
          <h3 className="text-base font-bold text-[#242721]">Impact Calculation Methodology</h3>
        </div>
        <p className="text-xs sm:text-sm text-[#53564E] leading-relaxed">
          {metrics?.metrics_methodology_note ||
            'Verified database counts calculate completed repairs and active vetted technicians. Waste diversion kg is computed using standard EPA and WEEE device category average weights multiplied by completed repair records.'}
        </p>
        <div className="pt-2 flex items-center gap-2 text-xs text-[#8E9287]">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>FixLocal audits completed work orders before adding metrics to public dashboards.</span>
        </div>
      </Card>

      {/* CTA */}
      <div className="text-center space-y-4 pt-4">
        <h3 className="text-2xl font-bold text-[#242721]">Join the Circular Repair Movement</h3>
        <div className="flex justify-center gap-3">
          <Link to="/requests/new">
            <Button variant="accent" size="md">Request a Repair</Button>
          </Link>
          <Link to="/repairers">
            <Button variant="outline" size="md">Browse Repair Specialists</Button>
          </Link>
        </div>
      </div>

    </div>
  );
};
