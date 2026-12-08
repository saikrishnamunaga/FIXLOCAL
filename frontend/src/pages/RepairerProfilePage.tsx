import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { dataStore } from '../services/dataStore';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { RepairerProfile, Review } from '../types';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { 
  Star, 
  MapPin, 
  ShieldCheck, 
  Clock, 
  Calendar, 
  Phone, 
  ArrowLeft, 
  Wrench, 
  CheckCircle2, 
  MessageSquare, 
  DollarSign,
  AlertCircle,
  Lock,
  Heart,
  Share2
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';

const customMarkerIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

export const RepairerProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();

  const [repairer, setRepairer] = useState<RepairerProfile | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFavourite, setIsFavourite] = useState(false);
  const [favLoading, setFavLoading] = useState(false);

  // Quote request modal state
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [itemName, setItemName] = useState('');
  const [damageDesc, setDamageDesc] = useState('');
  const [isSubmittingQuote, setIsSubmittingQuote] = useState(false);
  const [quoteSuccessMsg, setQuoteSuccessMsg] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      setIsLoading(true);
      const repId = parseInt(id || '1', 10);
      const profile = await dataStore.getRepairerById(repId);
      if (profile) {
        setRepairer(profile);
        const revs = await dataStore.getReviews(profile.id);
        setReviews(revs);
      }
      setIsLoading(false);
    };

    fetchProfile();
  }, [id]);

  useEffect(() => {
    if (isAuthenticated && repairer) {
      api.get('/auth/favourites').then(res => {
        if (Array.isArray(res.data)) {
          const match = res.data.some((f: any) => f.repairer_id === repairer.id);
          setIsFavourite(match);
        }
      }).catch(() => {});
    }
  }, [isAuthenticated, repairer]);

  const handleToggleFavourite = async () => {
    if (!isAuthenticated) {
      navigate(`/login?redirect=${encodeURIComponent(location.pathname)}&message=${encodeURIComponent('Please log in or create an account to save favourite repairers.')}`);
      return;
    }
    if (!repairer || favLoading) return;
    setFavLoading(true);
    try {
      if (isFavourite) {
        await api.delete(`/auth/favourites/${repairer.id}`);
        setIsFavourite(false);
      } else {
        await api.post(`/auth/favourites/${repairer.id}`);
        setIsFavourite(true);
      }
    } catch (e) {
      console.warn('Favourite toggle error', e);
    } finally {
      setFavLoading(false);
    }
  };

  const handleQuoteClick = () => {
    if (!isAuthenticated) {
      navigate(`/login?redirect=${encodeURIComponent(location.pathname)}&message=${encodeURIComponent('Please log in or create an account to request a quotation.')}`);
      return;
    }
    setIsQuoteModalOpen(true);
  };

  const handleBookClick = () => {
    if (!repairer) return;
    if (!isAuthenticated) {
      navigate(`/login?redirect=${encodeURIComponent(`/requests/new?repairer_id=${repairer.id}`)}&message=${encodeURIComponent('Please log in or create an account to book a repair service.')}`);
      return;
    }
    navigate(`/requests/new?repairer_id=${repairer.id}`);
  };

  const handleQuickQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repairer) return;
    setIsSubmittingQuote(true);

    try {
      await dataStore.createRequest({
        repairer_id: repairer.id,
        item_name: itemName,
        damage_description: damageDesc,
        category_id: repairer.categories[0]?.id || 1,
        locality: repairer.locality,
        location_city: repairer.service_city,
      });

      setQuoteSuccessMsg(true);
      setTimeout(() => {
        setIsQuoteModalOpen(false);
        setQuoteSuccessMsg(false);
        navigate('/customer/dashboard');
      }, 1500);
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Unable to send quote request. Ensure you are logged in with a customer account.');
    } finally {
      setIsSubmittingQuote(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="inline-block animate-spin text-[#53564E]">
          <Wrench className="w-8 h-8" />
        </div>
        <p className="text-xs text-[#64685E] mt-3">Loading technician profile...</p>
      </div>
    );
  }

  if (!repairer) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-2xl font-bold text-[#242721]">Repairer Profile Not Found</h2>
        <p className="text-sm text-[#64685E]">The requested repair professional does not exist or has deactivated their listing.</p>
        <Link to="/repairers">
          <Button variant="primary">Return to Directory</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Back link */}
      <div>
        <Link to="/repairers" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#53564E] hover:text-[#242721] transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Repairers Directory
        </Link>
      </div>

      {/* Main Profile Header Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-[#E2E5DC] shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          {/* Avatar & Badges */}
          <div className="md:col-span-4 flex flex-col items-center md:items-start text-center md:text-left space-y-4">
            <div className="relative">
              <img
                src={repairer.profile_image}
                alt={repairer.business_name}
                className="w-32 h-32 sm:w-40 sm:h-40 rounded-3xl object-cover border-4 border-[#F0F1EB] shadow-md"
              />
              {repairer.is_verified && (
                <div className="absolute -bottom-2 -right-2 bg-[#E2EF9E] text-[#343D11] p-1.5 rounded-full border-2 border-white shadow-xs" title="Verified Specialist">
                  <ShieldCheck className="w-5 h-5" />
                </div>
              )}
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 justify-center md:justify-start">
                {repairer.is_verified ? (
                  <Badge variant="verified">Verified Business</Badge>
                ) : (
                  <Badge variant="default">Community Member</Badge>
                )}
                {repairer.is_available ? (
                  <Badge variant="success">Available Now</Badge>
                ) : (
                  <Badge variant="warning">Busy / Waitlist</Badge>
                )}
              </div>
              <div className="flex items-center gap-1 text-sm font-bold text-[#242721] justify-center md:justify-start pt-1">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                <span>{repairer.rating}</span>
                <span className="text-xs text-[#8E9287] font-normal">({repairer.review_count} verified reviews)</span>
              </div>
            </div>
          </div>

          {/* Business Info & Actions */}
          <div className="md:col-span-8 space-y-6">
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-4">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#242721] tracking-tight">
                  {repairer.business_name}
                </h1>
                <button
                  onClick={handleToggleFavourite}
                  disabled={favLoading}
                  className={`p-2.5 rounded-2xl border transition-all cursor-pointer ${
                    isFavourite
                      ? 'bg-rose-50 border-rose-200 text-rose-600 shadow-xs'
                      : 'bg-white border-[#E2E5DC] text-[#64685E] hover:text-rose-600 hover:border-rose-200'
                  }`}
                  title={isFavourite ? 'Saved in Favourites' : 'Save to Favourites'}
                >
                  <Heart className={`w-5 h-5 ${isFavourite ? 'fill-rose-500' : ''}`} />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-[#64685E]">
                <div className="flex items-center gap-1">
                  <MapPin className="w-4 h-4 text-[#8E9287]" />
                  <span>{repairer.service_city} ({repairer.locality || repairer.service_address || 'Hyderabad'})</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4 text-[#8E9287]" />
                  <span>{repairer.years_experience} Years in Trade</span>
                </div>
                {repairer.phone_public && (
                  isAuthenticated ? (
                    <div className="flex items-center gap-1 font-semibold text-[#242721] bg-[#F0F1EB] px-2.5 py-1 rounded-full">
                      <Phone className="w-3.5 h-3.5 text-[#53564E]" />
                      <span>{repairer.phone_public}</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => navigate(`/login?redirect=${encodeURIComponent(location.pathname)}&message=${encodeURIComponent('Please log in or create an account to view technician contact details.')}`)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#53564E] hover:text-[#242721] bg-white border border-[#E2E5DC] px-2.5 py-1 rounded-full shadow-2xs hover:bg-[#F0F1EB] transition-colors cursor-pointer"
                      title="Authentication required to view contact info"
                    >
                      <Lock className="w-3.5 h-3.5 text-amber-600" />
                      <span>Reveal Contact Info (Login Required)</span>
                    </button>
                  )
                )}
              </div>
            </div>

            <p className="text-sm text-[#53564E] leading-relaxed">
              {repairer.bio}
            </p>

            {/* Specialties & Categories */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">Specialist Skills & Badges</span>
              <div className="flex flex-wrap gap-2">
                {repairer.skills.map((skill, i) => (
                  <span key={i} className="text-xs font-semibold px-3 py-1 rounded-full bg-[#F0F1EB] text-[#53564E] border border-[#E2E5DC]">
                    {skill}
                  </span>
                ))}
                {repairer.categories.map((c) => (
                  <span key={c.id} className="text-xs font-semibold px-3 py-1 rounded-full bg-[#E2EF9E]/40 text-[#343D11] border border-[#D5E583]">
                    {c.name}
                  </span>
                ))}
              </div>
            </div>

            {/* Rates & Actions */}
            <div className="pt-4 border-t border-[#E8EAE3] flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-xs uppercase font-bold text-[#8E9287] block">Standard Diagnostic Rate</span>
                <span className="text-2xl font-black text-[#242721]">${repairer.starting_price}</span>
                <span className="text-xs text-[#8E9287] ml-1.5 font-medium">(credited toward full repair)</span>
              </div>

              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="md"
                  onClick={handleQuoteClick}
                  icon={<MessageSquare className="w-4 h-4" />}
                >
                  Quick Quote Request
                </Button>
                <Button
                  variant="accent"
                  size="md"
                  onClick={handleBookClick}
                  icon={<Wrench className="w-4 h-4" />}
                >
                  Book Repair Job
                </Button>
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* Details Grid: Workshop Map & Hours vs Customer Reviews */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Workshop Details & Service Map */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="space-y-4">
            <h3 className="text-base font-bold text-[#242721] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#53564E]" /> Operating Hours & Availability
            </h3>
            <p className="text-xs text-[#64685E] leading-relaxed">
              {repairer.working_hours || 'Mon-Fri: 9:00 AM - 5:00 PM'}
            </p>

            <div className="pt-3 border-t border-[#E8EAE3] space-y-2 text-xs text-[#53564E]">
              <div className="flex items-center justify-between">
                <span>Drop-off at Workshop:</span>
                <strong className="text-emerald-700">Supported</strong>
              </div>
              <div className="flex items-center justify-between">
                <span>Courier / Mail-in:</span>
                <strong className="text-emerald-700">Supported</strong>
              </div>
              <div className="flex items-center justify-between">
                <span>Mobile / On-site Callout:</span>
                <span>Within {repairer.service_radius_km} km radius</span>
              </div>
            </div>
          </Card>

          {/* Interactive Leaflet Map for this repairer */}
          <Card className="space-y-3">
            <h3 className="text-base font-bold text-[#242721] flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#53564E]" /> Service Zone ({repairer.service_radius_km} km radius)
            </h3>
            <div className="h-64 rounded-xl overflow-hidden border border-[#E2E5DC]">
              <MapContainer
                center={[repairer.latitude, repairer.longitude]}
                zoom={12}
                scrollWheelZoom={false}
                className="w-full h-full"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={[repairer.latitude, repairer.longitude]} icon={customMarkerIcon}>
                  <Popup>
                    <div className="text-xs font-bold">{repairer.business_name}</div>
                    <div className="text-[11px] text-[#64685E]">{repairer.service_address}</div>
                  </Popup>
                </Marker>
                <Circle
                  center={[repairer.latitude, repairer.longitude]}
                  radius={repairer.service_radius_km * 1000}
                  pathOptions={{ color: '#53564E', fillColor: '#E2EF9E', fillOpacity: 0.2 }}
                />
              </MapContainer>
            </div>
            <p className="text-[11px] text-[#8E9287]">
              The circle highlights the technician's regular on-site service and local pickup boundary.
            </p>
          </Card>
        </div>

        {/* Right Column: Customer Reviews */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#E8EAE3]">
              <div>
                <h3 className="text-lg font-bold text-[#242721]">Customer Reviews</h3>
                <p className="text-xs text-[#64685E]">Only verified customers who completed repairs through FixLocal can review.</p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-black text-[#242721]">{repairer.rating}</div>
                <div className="flex text-amber-500 text-xs">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
              </div>
            </div>

            {reviews.length === 0 ? (
              <div className="text-center py-8 text-xs text-[#8E9287]">
                No customer reviews posted yet for this technician.
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((rev) => (
                  <div key={rev.id} className="p-4 rounded-2xl bg-[#F7F8F5] border border-[#E2E5DC] space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="text-xs font-bold text-[#242721]">{rev.customer_name || 'Verified Customer'}</div>
                      <div className="flex text-amber-500 text-xs">
                        {[...Array(rev.rating)].map((_, idx) => (
                          <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-[#53564E] leading-relaxed">
                      "{rev.comment}"
                    </p>
                    <div className="text-[10px] text-[#8E9287]">
                      {new Date(rev.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })} &bull; Verified Repair
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

      </div>

      {/* QUICK QUOTE MODAL */}
      <Modal
        isOpen={isQuoteModalOpen}
        onClose={() => setIsQuoteModalOpen(false)}
        title={`Request a Quote from ${repairer.business_name}`}
      >
        {quoteSuccessMsg ? (
          <div className="py-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-[#242721]">Quote Request Sent!</h4>
            <p className="text-xs text-[#64685E]">
              Your request was dispatched to {repairer.business_name}. Redirecting to your customer dashboard...
            </p>
          </div>
        ) : (
          <form onSubmit={handleQuickQuoteSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">Item Name & Brand</label>
              <input
                type="text"
                required
                placeholder="e.g. Sony WH-1000XM4 Headphones or KitchenAid Mixer"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                className="w-full text-xs p-3 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">Damage / Malfunction Symptoms</label>
              <textarea
                required
                rows={3}
                placeholder="Describe what happened: strange noises, broken hinges, no power, etc."
                value={damageDesc}
                onChange={(e) => setDamageDesc(e.target.value)}
                className="w-full text-xs p-3 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
              />
            </div>

            <div className="p-3 rounded-xl bg-[#F0F1EB] text-xs text-[#64685E] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[#53564E] shrink-0" />
              <span>Quotes typically provided within 4 to 12 business hours.</span>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setIsQuoteModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="accent" isLoading={isSubmittingQuote}>
                Send Request
              </Button>
            </div>
          </form>
        )}
      </Modal>

    </div>
  );
};
