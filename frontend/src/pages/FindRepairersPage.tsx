import React, { useState, useEffect } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { dataStore } from '../services/dataStore';
import { useAuth } from '../context/AuthContext';
import { RepairerProfile, RepairCategory } from '../types';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Skeleton } from '../components/common/Skeleton';
import { 
  Search, 
  MapPin, 
  Star, 
  ShieldCheck, 
  SlidersHorizontal, 
  RotateCcw, 
  Grid, 
  Map as MapIcon, 
  Clock, 
  CheckCircle2, 
  Wrench,
  X,
  ExternalLink
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

// Fix for default Leaflet icon paths in bundlers
const customMarkerIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

export const FindRepairersPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const handleRequestRepair = (repairerId: number) => {
    if (!isAuthenticated) {
      navigate(`/login?redirect=${encodeURIComponent(`/requests/new?repairer_id=${repairerId}`)}&message=${encodeURIComponent('Please log in or create an account to book a repair service.')}`);
      return;
    }
    navigate(`/requests/new?repairer_id=${repairerId}`);
  };

  const [categories, setCategories] = useState<RepairCategory[]>([]);
  const [repairers, setRepairers] = useState<RepairerProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters state
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [selectedCity, setSelectedCity] = useState(searchParams.get('city') || '');
  const [minRating, setMinRating] = useState<number>(0);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'rating' | 'experience' | 'price'>('rating');

  // View state: grid or map
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const [cats, reps] = await Promise.all([
        dataStore.getCategories(),
        dataStore.getRepairers({
          search: searchTerm,
          category: selectedCategory,
          city: selectedCity,
          verifiedOnly,
          availableOnly,
          minRating: minRating > 0 ? minRating : undefined,
        })
      ]);
      setCategories(cats);

      // Apply sorting
      let sorted = [...reps];
      if (sortBy === 'rating') {
        sorted.sort((a, b) => b.rating - a.rating);
      } else if (sortBy === 'experience') {
        sorted.sort((a, b) => b.years_experience - a.years_experience);
      } else if (sortBy === 'price') {
        sorted.sort((a, b) => (a.starting_price || 0) - (b.starting_price || 0));
      }

      setRepairers(sorted);
      setIsLoading(false);
    };

    fetchData();
  }, [searchTerm, selectedCategory, selectedCity, minRating, verifiedOnly, availableOnly, sortBy]);

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setSelectedCity('');
    setMinRating(0);
    setVerifiedOnly(false);
    setAvailableOnly(false);
    setSortBy('rating');
    setSearchParams({});
  };

  // Center coordinate for map
  const defaultCenter: [number, number] = repairers.length > 0 && repairers[0].latitude
    ? [repairers[0].latitude, repairers[0].longitude]
    : [47.6062, -122.3321]; // Default Pacific NW

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Page Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E2EF9E] text-[#343D11] text-xs font-bold uppercase tracking-wider">
          <Wrench className="w-3.5 h-3.5" />
          Verified Local Technicians
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#242721] tracking-tight">
          Find Local Repair Specialists
        </h1>
        <p className="text-sm sm:text-base text-[#64685E] max-w-2xl">
          Browse vetted local craftspeople and technicians dedicated to repair and sustainable reuse. Compare quotes, inspect real customer reviews, and contact pros directly.
        </p>
      </div>

      {/* Main Search & Control Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-[#E2E5DC] shadow-xs space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          
          {/* Keyword Search */}
          <div className="md:col-span-5 relative flex items-center">
            <Search className="w-5 h-5 text-[#8E9287] absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              placeholder="Search by skill, business, or item..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 text-sm rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721] placeholder-[#8E9287] transition-all"
            />
          </div>

          {/* City / Area Filter */}
          <div className="md:col-span-4 relative flex items-center">
            <MapPin className="w-5 h-5 text-[#8E9287] absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              placeholder="City (e.g. Seattle, Portland, SF)"
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 text-sm rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721] placeholder-[#8E9287] transition-all"
            />
          </div>

          {/* View Toggle & Filter Button */}
          <div className="md:col-span-3 flex items-center justify-end gap-2">
            <button
              onClick={() => setIsMobileFiltersOpen(!isMobileFiltersOpen)}
              className="md:hidden flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-xl bg-[#F0F1EB] text-[#53564E]"
            >
              <SlidersHorizontal className="w-4 h-4" /> Filters
            </button>

            <div className="flex items-center p-1 bg-[#F0F1EB] rounded-xl border border-[#E2E5DC]">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition-all cursor-pointer ${
                  viewMode === 'grid' ? 'bg-white text-[#242721] shadow-2xs' : 'text-[#64685E] hover:text-[#242721]'
                }`}
                title="Grid view"
              >
                <Grid className="w-4 h-4" />
                <span className="hidden sm:inline">Grid</span>
              </button>
              <button
                onClick={() => setViewMode('map')}
                className={`p-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition-all cursor-pointer ${
                  viewMode === 'map' ? 'bg-white text-[#242721] shadow-2xs' : 'text-[#64685E] hover:text-[#242721]'
                }`}
                title="Map view"
              >
                <MapIcon className="w-4 h-4" />
                <span className="hidden sm:inline">Map</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quick Category Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 no-scrollbar text-xs">
          <button
            onClick={() => setSelectedCategory('')}
            className={`px-3.5 py-1.5 rounded-full font-semibold shrink-0 transition-all cursor-pointer ${
              selectedCategory === ''
                ? 'bg-[#53564E] text-white'
                : 'bg-[#F0F1EB] text-[#53564E] hover:bg-[#E2E5DC]'
            }`}
          >
            All Categories
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedCategory(selectedCategory === c.slug ? '' : c.slug)}
              className={`px-3.5 py-1.5 rounded-full font-medium shrink-0 transition-all cursor-pointer ${
                selectedCategory === c.slug
                  ? 'bg-[#53564E] text-white'
                  : 'bg-[#F0F1EB] text-[#53564E] hover:bg-[#E2E5DC]'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Content Layout: Filters Sidebar + Results Grid/Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Desktop Sidebar Filters */}
        <aside className={`lg:col-span-3 bg-white rounded-3xl p-6 border border-[#E2E5DC] shadow-xs space-y-6 ${isMobileFiltersOpen ? 'block' : 'hidden lg:block'}`}>
          <div className="flex items-center justify-between pb-3 border-b border-[#E8EAE3]">
            <h3 className="text-sm font-bold text-[#242721] flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#53564E]" /> Refine Filters
            </h3>
            <button
              onClick={handleResetFilters}
              className="text-xs text-[#64685E] hover:text-[#242721] flex items-center gap-1 cursor-pointer font-medium"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>

          {/* Sort By */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">Sort By</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full text-xs font-medium p-2.5 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:outline-none text-[#242721]"
            >
              <option value="rating">Highest Rated</option>
              <option value="experience">Most Experienced</option>
              <option value="price">Starting Rate (Low to High)</option>
            </select>
          </div>

          {/* Verification Status */}
          <div className="space-y-3 pt-2 border-t border-[#E8EAE3]">
            <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">Credentials</label>
            <label className="flex items-center gap-2 text-xs text-[#242721] font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
                className="rounded border-[#C8CCC1] text-[#53564E] focus:ring-[#53564E] w-4 h-4 cursor-pointer"
              />
              <span>Verified Profiles Only</span>
            </label>

            <label className="flex items-center gap-2 text-xs text-[#242721] font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={availableOnly}
                onChange={(e) => setAvailableOnly(e.target.checked)}
                className="rounded border-[#C8CCC1] text-[#53564E] focus:ring-[#53564E] w-4 h-4 cursor-pointer"
              />
              <span>Available This Week</span>
            </label>
          </div>

          {/* Rating Filter */}
          <div className="space-y-2 pt-2 border-t border-[#E8EAE3]">
            <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">Minimum Rating</label>
            <div className="space-y-1.5">
              {[0, 4.5, 4.8].map((score) => (
                <button
                  key={score}
                  onClick={() => setMinRating(score)}
                  className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                    minRating === score ? 'bg-[#53564E] text-white' : 'hover:bg-[#F0F1EB] text-[#53564E]'
                  }`}
                >
                  <span>{score === 0 ? 'Any Rating' : `${score}+ Stars`}</span>
                  {score > 0 && (
                    <div className="flex items-center text-amber-400">
                      <Star className="w-3 h-3 fill-current" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Results Area */}
        <main className="lg:col-span-9 space-y-4">
          <div className="flex items-center justify-between text-xs text-[#64685E] px-1">
            <span>
              Showing <strong className="text-[#242721] font-bold">{repairers.length}</strong> repairers matching criteria
            </span>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <Card key={i} className="space-y-4">
                  <div className="flex gap-4">
                    <Skeleton className="w-16 h-16 rounded-2xl shrink-0" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                  <Skeleton className="h-12 w-full" />
                </Card>
              ))}
            </div>
          ) : repairers.length === 0 ? (
            <Card className="text-center py-16 space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#F0F1EB] text-[#64685E] flex items-center justify-center mx-auto">
                <Search className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-[#242721]">No Repairers Found</h3>
              <p className="text-xs text-[#64685E] max-w-sm mx-auto">
                No local technicians match your active filters. Try broadening your location or clearing specific filters.
              </p>
              <div>
                <Button variant="outline" size="sm" onClick={handleResetFilters}>
                  Clear All Filters
                </Button>
              </div>
            </Card>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {repairers.map((rep) => (
                <Card key={rep.id} hoverEffect className="flex flex-col justify-between">
                  <div>
                    {/* Header */}
                    <div className="flex items-start gap-4 mb-4">
                      <img
                        src={rep.profile_image || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200'}
                        alt={rep.business_name}
                        className="w-16 h-16 rounded-2xl object-cover border border-[#E2E5DC] shrink-0"
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h3 className="text-base font-bold text-[#242721] line-clamp-1">
                            {rep.business_name}
                          </h3>
                        </div>

                        <div className="flex items-center gap-2 mt-1">
                          {rep.is_verified ? (
                            <Badge variant="verified" size="sm">Verified</Badge>
                          ) : (
                            <Badge variant="default" size="sm">Member</Badge>
                          )}
                          <div className="flex items-center text-xs font-semibold text-[#242721]">
                            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500 mr-1" />
                            {rep.rating} <span className="text-[#8E9287] ml-0.5 font-normal">({rep.review_count})</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 text-xs text-[#64685E] mt-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#8E9287]" />
                          <span>{rep.service_city}</span>
                          <span className="text-[#AAB0A2]">&bull;</span>
                          <span>{rep.years_experience} yrs exp</span>
                        </div>
                      </div>
                    </div>

                    {/* Bio */}
                    <p className="text-xs text-[#64685E] line-clamp-2 leading-relaxed mb-4">
                      {rep.bio}
                    </p>

                    {/* Skills Chips */}
                    <div className="flex flex-wrap gap-1.5 mb-6">
                      {rep.skills.map((skill, idx) => (
                        <span key={idx} className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-[#F0F1EB] text-[#53564E]">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Card Bottom / Actions */}
                  <div className="pt-4 border-t border-[#E8EAE3] flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-[#8E9287] block">Base rate</span>
                      <span className="text-sm font-extrabold text-[#242721]">${rep.starting_price}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link to={`/repairers/${rep.id}`}>
                        <Button variant="outline" size="sm">
                          Profile
                        </Button>
                      </Link>
                      <Button
                        variant="accent"
                        size="sm"
                        onClick={() => handleRequestRepair(rep.id)}
                      >
                        Request Repair
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            /* OpenStreetMap Leaflet View */
            <div className="bg-white rounded-3xl p-3 border border-[#E2E5DC] shadow-sm overflow-hidden h-[620px]">
              <MapContainer
                center={defaultCenter}
                zoom={11}
                scrollWheelZoom={false}
                className="w-full h-full rounded-2xl"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {repairers.map((rep) => (
                  <Marker
                    key={rep.id}
                    position={[rep.latitude, rep.longitude]}
                    icon={customMarkerIcon}
                  >
                    <Popup>
                      <div className="p-2 space-y-2 text-[#242721] max-w-[220px]">
                        <div className="font-bold text-sm leading-tight">{rep.business_name}</div>
                        <div className="text-xs text-[#64685E]">{rep.service_city}</div>
                        <div className="flex items-center text-xs font-semibold text-amber-600">
                          <Star className="w-3.5 h-3.5 fill-current mr-1" />
                          {rep.rating} ({rep.review_count} reviews)
                        </div>
                        <div className="text-xs font-bold text-[#53564E]">Starting from ${rep.starting_price}</div>
                        <div className="pt-2 flex gap-1">
                          <Link to={`/repairers/${rep.id}`} className="text-xs bg-[#53564E] text-white px-2 py-1 rounded block text-center flex-1">
                            Profile
                          </Link>
                          <button
                            onClick={() => handleRequestRepair(rep.id)}
                            className="text-xs bg-[#E2EF9E] text-[#343D11] px-2 py-1 rounded block text-center font-bold flex-1 cursor-pointer hover:bg-[#d4e488] transition-colors"
                          >
                            Request
                          </button>
                        </div>
                      </div>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            </div>
          )}
        </main>
      </div>

    </div>
  );
};
