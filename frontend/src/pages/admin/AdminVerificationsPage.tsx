import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { dataStore } from '../../services/dataStore';
import { RepairerProfile } from '../../types';
import { AdminNavTabs } from '../../components/admin/AdminNavTabs';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { ShieldCheck, ShieldAlert, CheckCircle2, XCircle, MapPin, Clock, Award } from 'lucide-react';

export const AdminVerificationsPage: React.FC = () => {
  const [repairers, setRepairers] = useState<RepairerProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const all = await dataStore.getRepairers();
      setRepairers(all);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify = async (id: number, verify: boolean) => {
    try {
      await api.patch(`/admin/repairers/${id}/verify?is_verified=${verify}`);
      setRepairers(prev => prev.map(r => r.id === id ? { ...r, is_verified: verify } : r));
    } catch {
      setRepairers(prev => prev.map(r => r.id === id ? { ...r, is_verified: verify } : r));
    }
  };

  const pending = repairers.filter(r => !r.is_verified);
  const verified = repairers.filter(r => r.is_verified);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-black text-[#242721] tracking-tight">Trade Verification Queue</h1>
        <p className="text-xs text-[#64685E]">
          Review trade credentials, shop licenses, and authorize the FixLocal Verified Seal
        </p>
      </div>

      <AdminNavTabs />

      {/* Pending Queue Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#242721] flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-600" /> Pending Approvals ({pending.length})
          </h2>
        </div>

        {pending.length === 0 ? (
          <Card className="text-center py-8 text-xs text-[#64685E]">
            All technician profiles have been reviewed and verified.
          </Card>
        ) : (
          <div className="space-y-3">
            {pending.map((p) => (
              <Card key={p.id} className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#242721]">{p.business_name}</h3>
                    <div className="flex items-center gap-3 text-xs text-[#64685E] mt-0.5">
                      <span>{p.locality || p.service_city}</span>
                      <span>&bull;</span>
                      <span>{p.years_experience} yrs experience</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleVerify(p.id, true)}
                      icon={<CheckCircle2 className="w-3.5 h-3.5" />}
                    >
                      Approve & Grant Verified Badge
                    </Button>
                  </div>
                </div>

                <p className="text-xs text-[#53564E] bg-[#F7F8F5] p-2.5 rounded-xl border border-[#E2E5DC]">
                  {p.bio || 'Applicant awaiting identity and credentials review.'}
                </p>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Verified Registry Section */}
      <div className="space-y-3 pt-4">
        <h2 className="text-sm font-bold text-[#242721] flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600" /> Active Verified Specialists ({verified.length})
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {verified.map((v) => (
            <Card key={v.id} className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#242721] line-clamp-1">{v.business_name}</span>
                <Badge variant="verified" size="sm">Active</Badge>
              </div>
              <p className="text-[#64685E] text-[11px]">{v.locality || v.service_city}</p>
              <div className="pt-2 border-t border-[#E8EAE3] flex justify-end">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-rose-600 hover:bg-rose-50 text-[11px]"
                  onClick={() => handleVerify(v.id, false)}
                >
                  Revoke Verification
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};
