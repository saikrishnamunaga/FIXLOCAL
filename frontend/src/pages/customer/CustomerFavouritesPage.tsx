import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { dataStore } from '../../services/dataStore';
import { RepairerProfile } from '../../types';
import { CustomerNavTabs } from '../../components/customer/CustomerNavTabs';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { 
  Heart, 
  Star, 
  MapPin, 
  Trash2, 
  Wrench, 
  ArrowRight,
  ShieldCheck 
} from 'lucide-react';

export const CustomerFavouritesPage: React.FC = () => {
  const [favourites, setFavourites] = useState<any[]>([]);
  const [repairerDetails, setRepairerDetails] = useState<Record<number, RepairerProfile>>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadFavourites();
  }, []);

  const loadFavourites = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/auth/favourites');
      const favList = Array.isArray(res.data) ? res.data : [];
      setFavourites(favList);

      // Fetch profiles for all favourites
      const allReps = await dataStore.getRepairers();
      const repMap: Record<number, RepairerProfile> = {};
      allReps.forEach(r => { repMap[r.id] = r; });
      setRepairerDetails(repMap);
    } catch (e) {
      console.warn('Failed to load favourites', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveFavourite = async (repairerId: number) => {
    try {
      await api.delete(`/auth/favourites/${repairerId}`);
      setFavourites(prev => prev.filter(f => f.repairer_id !== repairerId));
    } catch (e) {
      console.warn('Failed to remove favourite', e);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#242721] tracking-tight">Saved Favourites</h1>
          <p className="text-xs text-[#64685E]">Keep trusted neighborhood repairers handy for fast future bookings</p>
        </div>
        <Link to="/repairers">
          <Button variant="outline" size="sm">
            Browse All Repairers
          </Button>
        </Link>
      </div>

      <CustomerNavTabs />

      {isLoading ? (
        <div className="py-16 text-center">
          <div className="w-8 h-8 rounded-full border-2 border-[#53564E] border-t-transparent animate-spin mx-auto" />
          <p className="text-xs text-[#64685E] mt-3">Loading favourite repairers...</p>
        </div>
      ) : favourites.length === 0 ? (
        <Card className="text-center py-16 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
            <Heart className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-[#242721]">No Favourites Saved Yet</h3>
          <p className="text-xs text-[#64685E] max-w-sm mx-auto">
            Browse Hyderabad technicians and click the heart icon on any profile to bookmark them here.
          </p>
          <div className="pt-2">
            <Link to="/repairers">
              <Button variant="primary" size="sm">
                Explore Local Repairers
              </Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {favourites.map((fav) => {
            const rep = repairerDetails[fav.repairer_id];
            return (
              <Card key={fav.id} hoverEffect className="space-y-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <img
                        src={rep?.profile_image || 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=200'}
                        alt={fav.business_name}
                        className="w-12 h-12 rounded-xl object-cover border border-[#E2E5DC] shrink-0"
                      />
                      <div>
                        <h3 className="text-sm font-bold text-[#242721] line-clamp-1">
                          {fav.business_name}
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="flex items-center text-xs font-semibold text-amber-600">
                            <Star className="w-3.5 h-3.5 fill-current mr-1" />
                            {fav.rating || rep?.rating || 5.0}
                          </div>
                          <span className="text-xs text-[#8E9287]">&bull;</span>
                          <span className="text-xs text-[#64685E]">{fav.locality || rep?.service_city || 'Hyderabad'}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleRemoveFavourite(fav.repairer_id)}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition-colors"
                      title="Remove from favourites"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {rep?.bio && (
                    <p className="text-xs text-[#64685E] line-clamp-2 mt-3 leading-relaxed">
                      {rep.bio}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-[#E8EAE3] flex items-center justify-between gap-2">
                  <Link to={`/repairers/${fav.repairer_id}`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full">
                      View Profile
                    </Button>
                  </Link>
                  <Link to={`/requests/new?repairer_id=${fav.repairer_id}`} className="flex-1">
                    <Button variant="accent" size="sm" className="w-full" icon={<Wrench className="w-3.5 h-3.5" />}>
                      Book Repair
                    </Button>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
