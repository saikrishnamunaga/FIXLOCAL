import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { dataStore } from '../services/dataStore';
import { useAuth } from '../context/AuthContext';
import { RepairCategory, RepairerProfile, RepairRequest } from '../types';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { 
  Wrench, 
  UploadCloud, 
  MapPin, 
  CheckCircle2, 
  ArrowLeft, 
  ArrowRight, 
  Sparkles, 
  ShieldCheck, 
  Clock, 
  FileCheck,
  AlertCircle
} from 'lucide-react';

export const NewRequestPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [categories, setCategories] = useState<RepairCategory[]>([]);
  const [targetRepairer, setTargetRepairer] = useState<RepairerProfile | null>(null);

  // Form Step: 1 = Item Details, 2 = Location & Preferences, 3 = Review & Submit, 4 = Confirmation
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);

  // Form State
  const [itemName, setItemName] = useState(searchParams.get('item_name') || '');
  const [categoryId, setCategoryId] = useState<number>(
    searchParams.get('category_id') ? parseInt(searchParams.get('category_id')!, 10) : 1
  );
  const [itemAge, setItemAge] = useState<number | ''>('');
  const [damageDescription, setDamageDescription] = useState(searchParams.get('description') || '');
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [locationCity, setLocationCity] = useState('Hyderabad, Telangana');
  const [serviceType, setServiceType] = useState<'drop_off' | 'pickup' | 'on_site'>('drop_off');
  const [contactPreference, setContactPreference] = useState<'phone' | 'email' | 'chat'>('email');

  const [consentAcknowledged, setConsentAcknowledged] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [createdRequest, setCreatedRequest] = useState<RepairRequest | null>(null);

  useEffect(() => {
    const init = async () => {
      const cats = await dataStore.getCategories();
      setCategories(cats);

      const repIdParam = searchParams.get('repairer_id');
      if (repIdParam) {
        const rep = await dataStore.getRepairerById(parseInt(repIdParam, 10));
        if (rep) {
          setTargetRepairer(rep);
          setLocationCity(rep.service_city);
          if (rep.categories.length > 0) {
            setCategoryId(rep.categories[0].id);
          }
        }
      }
    };
    init();
  }, [searchParams]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmitRequest = async () => {
    if (!consentAcknowledged) {
      setSubmitError('Please check the safety and image data consent checkbox to continue.');
      return;
    }

    setSubmitError('');
    setIsSubmitting(true);
    try {
      const req = await dataStore.createRequest({
        customer_id: user?.id,
        customer_name: user?.full_name,
        customer_email: user?.email,
        customer_phone: user?.phone,
        category_id: categoryId,
        repairer_id: targetRepairer?.id,
        item_name: itemName,
        item_age_years: itemAge === '' ? undefined : Number(itemAge),
        damage_description: damageDescription,
        locality: targetRepairer?.locality,
        location_city: locationCity,
        service_type: serviceType,
        contact_preference: contactPreference,
        images: imagePreview
          ? [
              {
                id: Date.now(),
                request_id: 0,
                image_url: imagePreview,
                is_primary: true,
              },
            ]
          : [],
      });

      setCreatedRequest(req);
      setCurrentStep(4);
    } catch (err: any) {
      setSubmitError(err.response?.data?.detail || 'Failed to submit repair request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedCategoryObj = categories.find((c) => c.id === categoryId);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div>
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#53564E] hover:text-[#242721] mb-3">
          <ArrowLeft className="w-4 h-4" /> Cancel & Return Home
        </Link>
        <h1 className="text-3xl font-extrabold text-[#242721] tracking-tight">
          Request a Repair
        </h1>
        <p className="text-sm text-[#64685E] mt-1">
          {targetRepairer
            ? `Direct booking request for ${targetRepairer.business_name}`
            : 'Submit an open repair request to receive competitive quotes from verified local technicians.'}
        </p>
      </div>

      {/* Progress Stepper (Only shown during steps 1-3) */}
      {currentStep < 4 && (
        <div className="bg-white rounded-2xl p-4 border border-[#E2E5DC] flex items-center justify-between">
          {[
            { step: 1, label: 'Item Details' },
            { step: 2, label: 'Location & Service' },
            { step: 3, label: 'Review & Submit' },
          ].map((item, index) => (
            <div key={item.step} className="flex items-center gap-2 flex-1">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                  currentStep === item.step
                    ? 'bg-[#53564E] text-white shadow-xs'
                    : currentStep > item.step
                    ? 'bg-[#E2EF9E] text-[#343D11]'
                    : 'bg-[#F0F1EB] text-[#8E9287]'
                }`}
              >
                {currentStep > item.step ? <CheckCircle2 className="w-4 h-4" /> : item.step}
              </div>
              <span className={`text-xs font-semibold hidden sm:inline ${currentStep === item.step ? 'text-[#242721]' : 'text-[#8E9287]'}`}>
                {item.label}
              </span>
              {index < 2 && <div className="flex-1 h-0.5 bg-[#E8EAE3] mx-2 hidden sm:block" />}
            </div>
          ))}
        </div>
      )}

      {/* STEP 1: ITEM DETAILS */}
      {currentStep === 1 && (
        <Card className="space-y-6">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-[#242721]">Step 1: What needs fixing?</h2>
            <p className="text-xs text-[#64685E]">Provide item specifics and symptoms to help repairers estimate parts and labor accurately.</p>
          </div>

          <div className="space-y-4">
            {/* Item Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">
                Item Name, Brand & Model <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Sony WH-1000XM4 Headphones, KitchenAid Stand Mixer, Trek FX3"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                className="w-full text-xs p-3 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
              />
            </div>

            {/* Category Dropdown */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">
                Category <span className="text-rose-600">*</span>
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(parseInt(e.target.value, 10))}
                className="w-full text-xs p-3 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Item Age */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">
                Approximate Item Age (Years, Optional)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                placeholder="e.g. 3"
                value={itemAge}
                onChange={(e) => setItemAge(e.target.value === '' ? '' : parseInt(e.target.value, 10))}
                className="w-full text-xs p-3 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
              />
            </div>

            {/* Damage Description */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">
                Damage / Malfunction Description <span className="text-rose-600">*</span>
              </label>
              <textarea
                required
                rows={4}
                placeholder="Describe exactly what happened: how it failed, error codes, strange smells or sounds, whether liquid was spilled, etc."
                value={damageDescription}
                onChange={(e) => setDamageDescription(e.target.value)}
                className="w-full text-xs p-3 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
              />
            </div>

            {/* Photo Upload */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">
                Item Photo (Optional but recommended)
              </label>
              {imagePreview ? (
                <div className="relative rounded-2xl overflow-hidden border border-[#E2E5DC] max-h-48">
                  <img src={imagePreview} alt="Damage preview" className="w-full h-48 object-cover" />
                  <button
                    type="button"
                    onClick={() => setImagePreview(null)}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white text-xs cursor-pointer"
                  >
                    Change Photo
                  </button>
                </div>
              ) : (
                <label className="border-2 border-dashed border-[#C8CCC1] rounded-2xl p-6 text-center flex flex-col items-center justify-center gap-2 cursor-pointer bg-[#F7F8F5] hover:bg-[#F0F1EB]">
                  <UploadCloud className="w-6 h-6 text-[#8E9287]" />
                  <span className="text-xs font-bold text-[#242721]">Attach clear photo of the damage</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-[#E8EAE3] flex justify-end">
            <Button
              type="button"
              variant="primary"
              disabled={!itemName.trim() || !damageDescription.trim()}
              onClick={() => setCurrentStep(2)}
              icon={<ArrowRight className="w-4 h-4 text-[#E2EF9E]" />}
            >
              Continue to Step 2
            </Button>
          </div>
        </Card>
      )}

      {/* STEP 2: LOCATION & PREFERENCES */}
      {currentStep === 2 && (
        <Card className="space-y-6">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-[#242721]">Step 2: Location & Service Preferences</h2>
            <p className="text-xs text-[#64685E]">Specify your area and how you prefer to hand over your item to the technician.</p>
          </div>

          <div className="space-y-4">
            {/* City */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">
                Your City / Neighborhood <span className="text-rose-600">*</span>
              </label>
              <div className="relative flex items-center">
                <MapPin className="w-4 h-4 text-[#8E9287] absolute left-3.5" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Seattle, WA or Portland, OR"
                  value={locationCity}
                  onChange={(e) => setLocationCity(e.target.value)}
                  className="w-full text-xs pl-10 pr-3 py-3 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
                />
              </div>
            </div>

            {/* Service Type */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">
                Handover Preference
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: 'drop_off', title: 'Drop-off at Workshop', desc: 'Bring item directly to technician workshop' },
                  { id: 'pickup', title: 'Technician Pickup', desc: 'Technician picks up within service radius' },
                  { id: 'on_site', title: 'On-site Repair', desc: 'For heavy appliances or stationary furniture' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setServiceType(opt.id as any)}
                    className={`p-4 text-left rounded-2xl border text-xs transition-all cursor-pointer ${
                      serviceType === opt.id
                        ? 'border-[#53564E] bg-[#E2EF9E]/20 text-[#242721] font-bold shadow-xs'
                        : 'border-[#E2E5DC] bg-[#F7F8F5] text-[#64685E] hover:border-[#53564E]/30'
                    }`}
                  >
                    <div className="font-bold text-[#242721] mb-1">{opt.title}</div>
                    <div className="text-[11px] text-[#64685E]">{opt.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Contact Preference */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">
                Preferred Communication Channel
              </label>
              <div className="flex gap-4">
                {[
                  { id: 'email', label: 'Email Notifications' },
                  { id: 'phone', label: 'Phone Call / SMS' },
                  { id: 'chat', label: 'Platform Messaging' },
                ].map((c) => (
                  <label key={c.id} className="flex items-center gap-2 text-xs text-[#242721] font-medium cursor-pointer">
                    <input
                      type="radio"
                      name="contactPref"
                      checked={contactPreference === c.id}
                      onChange={() => setContactPreference(c.id as any)}
                      className="text-[#53564E] focus:ring-[#53564E]"
                    />
                    <span>{c.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E8EAE3] flex justify-between items-center">
            <Button type="button" variant="ghost" onClick={() => setCurrentStep(1)}>
              &larr; Back
            </Button>
            <Button
              type="button"
              variant="primary"
              disabled={!locationCity.trim()}
              onClick={() => setCurrentStep(3)}
              icon={<ArrowRight className="w-4 h-4 text-[#E2EF9E]" />}
            >
              Review Details
            </Button>
          </div>
        </Card>
      )}

      {/* STEP 3: REVIEW & SUBMIT */}
      {currentStep === 3 && (
        <Card className="space-y-6">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-[#242721]">Step 3: Review Your Repair Request</h2>
            <p className="text-xs text-[#64685E]">Verify your information before submitting to the FixLocal network.</p>
          </div>

          <div className="p-5 rounded-2xl bg-[#F7F8F5] border border-[#E2E5DC] space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-4 pb-3 border-b border-[#E8EAE3]">
              <div>
                <span className="text-[#8E9287] block">Item Name:</span>
                <span className="font-bold text-[#242721] text-sm">{itemName}</span>
              </div>
              <div>
                <span className="text-[#8E9287] block">Category:</span>
                <span className="font-bold text-[#242721]">{selectedCategoryObj?.name}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pb-3 border-b border-[#E8EAE3]">
              <div>
                <span className="text-[#8E9287] block">Location Area:</span>
                <span className="font-bold text-[#242721]">{locationCity}</span>
              </div>
              <div>
                <span className="text-[#8E9287] block">Service Method:</span>
                <span className="font-bold text-[#242721] capitalize">{serviceType.replace('_', ' ')}</span>
              </div>
            </div>

            <div>
              <span className="text-[#8E9287] block mb-1">Damage Description:</span>
              <p className="text-[#53564E] leading-relaxed bg-white p-3 rounded-xl border border-[#E2E5DC]">
                {damageDescription}
              </p>
            </div>

            {targetRepairer && (
              <div className="p-3 rounded-xl bg-[#E2EF9E]/30 border border-[#D5E583] flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#343D11] block">Assigned Specialist</span>
                  <span className="font-bold text-[#242721]">{targetRepairer.business_name}</span>
                </div>
                <Badge variant="verified">Targeted Request</Badge>
              </div>
            )}
          </div>

          {/* Consent Checkbox */}
          <label className="flex items-start gap-3 p-3 rounded-xl bg-[#F0F1EB] text-xs text-[#53564E] cursor-pointer">
            <input
              type="checkbox"
              checked={consentAcknowledged}
              onChange={(e) => setConsentAcknowledged(e.target.checked)}
              className="mt-0.5 rounded border-[#C8CCC1] text-[#53564E] focus:ring-[#53564E]"
            />
            <span>
              I consent to image and diagnostic data processing for repair quoting purposes and understand safety advisories regarding electronics and appliances.
            </span>
          </label>

          {submitError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{submitError}</span>
            </div>
          )}

          <div className="pt-4 border-t border-[#E8EAE3] flex justify-between items-center">
            <Button type="button" variant="ghost" onClick={() => setCurrentStep(2)}>
              &larr; Back
            </Button>
            <Button
              type="button"
              variant="accent"
              isLoading={isSubmitting}
              onClick={handleSubmitRequest}
              icon={<CheckCircle2 className="w-4 h-4" />}
            >
              Submit Repair Request
            </Button>
          </div>
        </Card>
      )}

      {/* STEP 4: SUCCESS CONFIRMATION */}
      {currentStep === 4 && createdRequest && (
        <Card className="text-center py-12 space-y-6">
          <div className="w-16 h-16 rounded-full bg-[#E2EF9E] text-[#343D11] flex items-center justify-center mx-auto shadow-md">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-2 max-w-md mx-auto">
            <Badge variant="accent" size="sm">Request Dispatched</Badge>
            <h2 className="text-2xl font-extrabold text-[#242721]">
              Repair Request Submitted!
            </h2>
            <div className="text-xs font-mono font-bold bg-[#F0F1EB] text-[#53564E] py-1.5 px-4 rounded-full inline-block">
              Reference #{createdRequest.reference_no}
            </div>
            <p className="text-xs sm:text-sm text-[#64685E] leading-relaxed pt-2">
              Your request for <strong>{createdRequest.item_name}</strong> is now live on FixLocal. Technicians will review your damage description and submit transparent quotes shortly.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#F7F8F5] border border-[#E2E5DC] max-w-md mx-auto text-xs text-left space-y-2">
            <div className="flex items-center gap-2 text-[#53564E] font-bold">
              <Clock className="w-4 h-4 text-[#8E9287]" />
              <span>Next Steps:</span>
            </div>
            <ul className="list-disc pl-5 text-[#64685E] space-y-1">
              <li>Receive quotes directly in your Customer Dashboard.</li>
              <li>Review technician notes, parts inclusions, and estimated turnaround.</li>
              <li>Approve the quote with one click to lock in the repair appointment.</li>
            </ul>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
            <Link to="/dashboard/customer">
              <Button variant="primary" size="md">
                Go to My Repairs Dashboard
              </Button>
            </Link>
            <Link to="/repairers">
              <Button variant="outline" size="md">
                Browse Matching Repairers
              </Button>
            </Link>
          </div>
        </Card>
      )}

    </div>
  );
};
