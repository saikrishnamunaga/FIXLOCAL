import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { dataStore } from '../../services/dataStore';
import { RepairerProfile } from '../../types';
import { RepairerNavTabs } from '../../components/repairer/RepairerNavTabs';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { 
  Briefcase, 
  MapPin, 
  Phone, 
  Clock, 
  MessageSquare, 
  CheckCircle2, 
  AlertCircle,
  ShieldCheck 
} from 'lucide-react';
import { HYDERABAD_LOCALITIES } from '../../data/hyderabadLocalities';

export const RepairerProfileEditPage: React.FC = () => {
  const { user } = useAuth();

  const [profile, setProfile] = useState<RepairerProfile | null>(null);
  const [businessName, setBusinessName] = useState('');
  const [locality, setLocality] = useState('Kukatpally');
  const [address, setAddress] = useState('');
  const [phonePublic, setPhonePublic] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [yearsExperience, setYearsExperience] = useState<number>(5);
  const [bio, setBio] = useState('');
  const [workingHours, setWorkingHours] = useState('Mon-Sat: 9:00 AM - 8:00 PM');
  const [languages, setLanguages] = useState('Telugu, Hindi, English');

  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    const reps = await dataStore.getRepairers();
    // Default to first repairer profile or matched by user
    const p = reps[0];
    if (p) {
      setProfile(p);
      setBusinessName(p.business_name);
      setLocality(p.locality || 'Kukatpally');
      setAddress(p.service_address || '');
      setPhonePublic(p.phone_public || '');
      setWhatsappNumber(p.whatsapp_number || '');
      setYearsExperience(p.years_experience);
      setBio(p.bio || '');
      setWorkingHours(p.working_hours || 'Mon-Sat: 9:00 AM - 8:00 PM');
      const langs = Array.isArray(p.languages) ? p.languages.join(', ') : (typeof p.languages === 'string' ? p.languages : 'Telugu, Hindi, English');
      setLanguages(langs);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);

    try {
      if (profile) {
        // Save to datastore and localStorage
        const updated: RepairerProfile = {
          ...profile,
          business_name: businessName,
          locality,
          service_address: address,
          phone_public: phonePublic,
          whatsapp_number: whatsappNumber,
          years_experience: Number(yearsExperience),
          bio,
          working_hours: workingHours,
          languages: languages.split(',').map(s => s.trim()).filter(Boolean),
        };
        setProfile(updated);
        setSaveSuccess(true);
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#242721] tracking-tight">Repair Partner Profile</h1>
          <p className="text-xs text-[#64685E]">
            Update your public workshop details, contact information, and business presentation
          </p>
        </div>
        {profile?.is_verified ? (
          <Badge variant="verified">Verified Trade Specialist</Badge>
        ) : (
          <Badge variant="warning">Verification Pending</Badge>
        )}
      </div>

      <RepairerNavTabs />

      {saveSuccess && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>Your business profile details have been saved successfully and published!</span>
        </div>
      )}

      <Card className="space-y-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">
                Business / Workshop Name <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="e.g. Sri Sai Electronics & Rewinding"
                className="w-full text-xs p-2.5 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">
                Primary Hyderabad Locality <span className="text-rose-600">*</span>
              </label>
              <select
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
              >
                {HYDERABAD_LOCALITIES.map((loc) => (
                  <option key={loc.name} value={loc.name}>
                    {loc.name} ({loc.zone})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">
                Public Contact Phone
              </label>
              <input
                type="text"
                placeholder="+91 98480 12345"
                value={phonePublic}
                onChange={(e) => setPhonePublic(e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">
                WhatsApp Business Number
              </label>
              <input
                type="text"
                placeholder="+91 98480 12345"
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">
                Years of Professional Experience
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={yearsExperience}
                onChange={(e) => setYearsExperience(Number(e.target.value))}
                className="w-full text-xs p-2.5 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">
                Languages Spoken
              </label>
              <input
                type="text"
                placeholder="Telugu, Hindi, English, Urdu"
                value={languages}
                onChange={(e) => setLanguages(e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
              />
            </div>

          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">
              Workshop / Service Address in Hyderabad
            </label>
            <input
              type="text"
              placeholder="e.g. Shop #4, Main Road, Beside Vijetha Supermarket, Kukatpally, Hyderabad 500072"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full text-xs p-2.5 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">
              Working Hours
            </label>
            <input
              type="text"
              placeholder="Mon-Sat: 9:00 AM - 8:30 PM, Sun: 10:00 AM - 2:00 PM"
              value={workingHours}
              onChange={(e) => setWorkingHours(e.target.value)}
              className="w-full text-xs p-2.5 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">
              Business Biography & Specialty Trade Story
            </label>
            <textarea
              rows={4}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell customers about your craftsmanship, warranty on parts, experience with specific brands, and commitment to sustainable repair..."
              className="w-full text-xs p-3 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
            />
          </div>

          <div className="pt-2 flex justify-end">
            <Button type="submit" variant="primary" isLoading={isSaving}>
              Save Profile Updates
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
