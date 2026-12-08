import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { dataStore } from '../../services/dataStore';
import { RepairerProfile } from '../../types';
import { AdminNavTabs } from '../../components/admin/AdminNavTabs';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Wrench, Star, MapPin, Phone, ShieldCheck, ExternalLink, Clock } from 'lucide-react';

export const AdminRepairersPage: React.FC = () => {
  const [repairers, setRepairers] = useState<RepairerProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadRepairers();
  }, []);

  const loadRepairers = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/admin/repairers');
      if (Array.isArray(res.data) && res.data.length > 0) {
        setRepairers(res.data);
      } else {
        const fallback = await dataStore.getRepairers();
        setRepairers(fallback);
      }
    } catch {
      const fallback = await dataStore.getRepairers();
      setRepairers(fallback);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleVerify = async (repairerId: number, currentVerified: boolean) => {
    try {
      await api.patch(`/admin/repairers/${repairerId}/verify?is_verified=${!currentVerified}`);
      setRepairers(prev => prev.map(r => r.id === repairerId ? { ...r, is_verified: !currentVerified } : r));
    } catch (e) {
      console.warn('Verify toggle error', e);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#242721] tracking-tight">Repair Partner Registry</h1>
          <p className="text-xs text-[#64685E]">
            Directory of certified technicians, independent workshops, and repair collectives in Hyderabad
          </p>
        </div>
        <Badge variant="accent">{repairers.length} Registered Technicians</Badge>
      </div>

      <AdminNavTabs />

      {isLoading ? (
        <div className="py-16 text-center text-xs text-[#64685E]">Loading technicians...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {repairers.map((r) => (
            <Card key={r.id} hoverEffect className="space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2 pb-2 border-b border-[#E8EAE3]">
                  <div>
                    <h3 className="text-sm font-bold text-[#242721] line-clamp-1">{r.business_name}</h3>
                    <div className="flex items-center gap-1.5 text-xs text-[#64685E] mt-0.5">
                      <MapPin className="w-3 h-3 text-[#8E9287]" />
                      <span>{r.locality || r.service_city || 'Hyderabad'}</span>
                    </div>
                  </div>
                  {r.is_verified ? (
                    <Badge variant="verified" size="sm">Verified</Badge>
                  ) : (
                    <Badge variant="warning" size="sm">Pending</Badge>
                  )}
                </div>

                <div className="py-2 space-y-1.5 text-xs text-[#53564E]">
                  <div className="flex items-center justify-between">
                    <span className="text-[#8E9287]">Rating:</span>
                    <span className="font-bold text-[#242721] flex items-center">
                      <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500 mr-1" />
                      {r.rating} ({r.review_count || 0})
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#8E9287]">Experience:</span>
                    <span>{r.years_experience} years</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#8E9287]">Base Diagnostic:</span>
                    <span className="font-bold text-[#242721]">₹{r.starting_price}</span>
                  </div>
                  {r.phone_public && (
                    <div className="flex items-center justify-between">
                      <span className="text-[#8E9287]">Phone:</span>
                      <span className="font-mono">{r.phone_public}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-[#E8EAE3] flex items-center justify-between gap-2">
                <Link to={`/repairers/${r.id}`}>
                  <Button variant="ghost" size="sm" icon={<ExternalLink className="w-3.5 h-3.5" />}>
                    Public Page
                  </Button>
                </Link>
                <Button
                  variant={r.is_verified ? 'outline' : 'accent'}
                  size="sm"
                  onClick={() => handleToggleVerify(r.id, r.is_verified)}
                >
                  {r.is_verified ? 'Revoke Status' : 'Grant Verified'}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
