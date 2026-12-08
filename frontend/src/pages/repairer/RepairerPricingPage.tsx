import React, { useState, useEffect } from 'react';
import { dataStore } from '../../services/dataStore';
import { RepairerProfile } from '../../types';
import { RepairerNavTabs } from '../../components/repairer/RepairerNavTabs';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { DollarSign, CheckCircle2, MapPin, Truck, Home, Store } from 'lucide-react';

export const RepairerPricingPage: React.FC = () => {
  const [profile, setProfile] = useState<RepairerProfile | null>(null);
  const [startingPrice, setStartingPrice] = useState<number>(200);
  const [visitingCharge, setVisitingCharge] = useState<number>(150);
  const [serviceRadiusKm, setServiceRadiusKm] = useState<number>(12);
  const [homeServiceAvailable, setHomeServiceAvailable] = useState<boolean>(true);
  const [shopServiceAvailable, setShopServiceAvailable] = useState<boolean>(true);
  const [isAvailableNow, setIsAvailableNow] = useState<boolean>(true);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const reps = await dataStore.getRepairers();
    const p = reps[0];
    if (p) {
      setProfile(p);
      setStartingPrice(p.starting_price || 200);
      setVisitingCharge(p.visiting_charge || 150);
      setServiceRadiusKm(p.service_radius_km || 12);
      setHomeServiceAvailable(p.home_service_available ?? true);
      setShopServiceAvailable(p.shop_service_available ?? true);
      setIsAvailableNow(p.is_available ?? true);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (profile) {
      profile.starting_price = Number(startingPrice);
      profile.visiting_charge = Number(visitingCharge);
      profile.service_radius_km = Number(serviceRadiusKm);
      profile.home_service_available = homeServiceAvailable;
      profile.shop_service_available = shopServiceAvailable;
      profile.is_available = isAvailableNow;
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2500);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#242721] tracking-tight">Pricing & Service Coverage</h1>
          <p className="text-xs text-[#64685E]">
            Configure your diagnostic fees, doorstep visit charges, and Hyderabad travel range
          </p>
        </div>
        <Button variant="primary" onClick={handleSave}>
          Save Pricing Rules
        </Button>
      </div>

      <RepairerNavTabs />

      {saveSuccess && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>Pricing and radius settings have been saved!</span>
        </div>
      )}

      <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Pricing Rates */}
        <Card className="space-y-4">
          <h3 className="text-sm font-bold text-[#242721] flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-[#53564E]" /> Standard Rates (INR ₹)
          </h3>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">
              Starting Diagnostic Charge (₹)
            </label>
            <input
              type="number"
              min={0}
              step={50}
              value={startingPrice}
              onChange={(e) => setStartingPrice(Number(e.target.value))}
              className="w-full text-xs p-2.5 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
            />
            <span className="text-[10px] text-[#8E9287]">Credited toward full repair invoice if customer proceeds.</span>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">
              Doorstep Visiting Charge (₹)
            </label>
            <input
              type="number"
              min={0}
              step={50}
              value={visitingCharge}
              onChange={(e) => setVisitingCharge(Number(e.target.value))}
              className="w-full text-xs p-2.5 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
            />
            <span className="text-[10px] text-[#8E9287]">Fixed visit fee for home inspections within Hyderabad radius.</span>
          </div>
        </Card>

        {/* Coverage & Availability */}
        <Card className="space-y-4">
          <h3 className="text-sm font-bold text-[#242721] flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#53564E]" /> Service Radius & Mode
          </h3>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label className="font-bold text-[#53564E] uppercase tracking-wider block">
                Travel Coverage Radius
              </label>
              <span className="font-bold text-[#242721]">{serviceRadiusKm} km</span>
            </div>
            <input
              type="range"
              min={2}
              max={35}
              value={serviceRadiusKm}
              onChange={(e) => setServiceRadiusKm(Number(e.target.value))}
              className="w-full accent-[#53564E]"
            />
            <span className="text-[10px] text-[#8E9287]">Customers within this radius from your workshop can request on-site repair.</span>
          </div>

          <div className="space-y-3 pt-2 border-t border-[#E8EAE3]">
            <label className="flex items-center gap-2 text-xs font-medium text-[#242721] cursor-pointer">
              <input
                type="checkbox"
                checked={homeServiceAvailable}
                onChange={(e) => setHomeServiceAvailable(e.target.checked)}
                className="rounded border-[#C8CCC1] text-[#53564E] focus:ring-[#53564E] w-4 h-4 cursor-pointer"
              />
              <span className="flex items-center gap-1.5">
                <Home className="w-3.5 h-3.5 text-[#53564E]" /> Home / Doorstep Visits Available
              </span>
            </label>

            <label className="flex items-center gap-2 text-xs font-medium text-[#242721] cursor-pointer">
              <input
                type="checkbox"
                checked={shopServiceAvailable}
                onChange={(e) => setShopServiceAvailable(e.target.checked)}
                className="rounded border-[#C8CCC1] text-[#53564E] focus:ring-[#53564E] w-4 h-4 cursor-pointer"
              />
              <span className="flex items-center gap-1.5">
                <Store className="w-3.5 h-3.5 text-[#53564E]" /> Customer Drop-off at Workshop Available
              </span>
            </label>

            <label className="flex items-center gap-2 text-xs font-medium text-[#242721] cursor-pointer">
              <input
                type="checkbox"
                checked={isAvailableNow}
                onChange={(e) => setIsAvailableNow(e.target.checked)}
                className="rounded border-[#C8CCC1] text-[#53564E] focus:ring-[#53564E] w-4 h-4 cursor-pointer"
              />
              <span className="text-emerald-700 font-bold">
                Accepting New Requests This Week (Available)
              </span>
            </label>
          </div>
        </Card>

      </form>
    </div>
  );
};
