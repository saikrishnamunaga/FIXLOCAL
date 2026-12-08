import React, { useState, useEffect } from 'react';
import { dataStore } from '../services/dataStore';
import { RepairerProfile, RepairRequest, RepairCategory } from '../types';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { AdminNavTabs } from '../components/admin/AdminNavTabs';
import { 
  ShieldCheck, 
  Users, 
  Wrench, 
  CheckCircle2, 
  Clock, 
  BarChart3, 
  FileCheck, 
  AlertCircle,
  XCircle,
  ExternalLink
} from 'lucide-react';

export const AdminDashboardPage: React.FC = () => {
  const [repairers, setRepairers] = useState<RepairerProfile[]>([]);
  const [requests, setRequests] = useState<RepairRequest[]>([]);
  const [categories, setCategories] = useState<RepairCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    setIsLoading(true);
    const [reps, reqs, cats] = await Promise.all([
      dataStore.getRepairers(),
      dataStore.getRequests(),
      dataStore.getCategories(),
    ]);
    setRepairers(reps);
    setRequests(reqs);
    setCategories(cats);
    setIsLoading(false);
  };

  const handleToggleVerification = async (repairerId: number, currentStatus: boolean) => {
    await dataStore.verifyRepairer(repairerId, !currentStatus);
    await loadAdminData();
  };

  const verifiedCount = repairers.filter(r => r.is_verified).length;
  const pendingRequestsCount = requests.filter(r => r.status === 'pending').length;
  const completedRequestsCount = requests.filter(r => r.status === 'completed').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E2E5DC] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
            <span className="text-xs font-bold text-[#64685E] uppercase tracking-wider">System Administration & Moderation</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#242721] tracking-tight">
            FixLocal Network Governance Portal
          </h1>
          <p className="text-xs sm:text-sm text-[#64685E]">
            Monitor platform health, verify repairer trade credentials, inspect compliance with right-to-repair standards, and manage requests.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="accent">Production Telemetry</Badge>
        </div>
      </div>

      <AdminNavTabs />

      {/* KPI Stats Calculated From Real Records */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card variant="neutral" className="space-y-1">
          <span className="text-xs text-[#8E9287] font-bold uppercase tracking-wider">Total Technicians</span>
          <div className="text-2xl font-black text-[#242721]">{repairers.length}</div>
          <span className="text-[11px] text-emerald-700 font-bold">{verifiedCount} verified credentials</span>
        </Card>

        <Card variant="neutral" className="space-y-1">
          <span className="text-xs text-[#8E9287] font-bold uppercase tracking-wider">Total Requests</span>
          <div className="text-2xl font-black text-[#242721]">{requests.length}</div>
          <span className="text-[11px] text-purple-700 font-bold">{pendingRequestsCount} awaiting quote</span>
        </Card>

        <Card variant="neutral" className="space-y-1">
          <span className="text-xs text-[#8E9287] font-bold uppercase tracking-wider">Repairs Completed</span>
          <div className="text-2xl font-black text-emerald-800">{completedRequestsCount}</div>
          <span className="text-[11px] text-[#64685E]">Diverted from municipal disposal</span>
        </Card>

        <Card variant="neutral" className="space-y-1">
          <span className="text-xs text-[#8E9287] font-bold uppercase tracking-wider">Active Categories</span>
          <div className="text-2xl font-black text-[#242721]">{categories.length}</div>
          <span className="text-[11px] text-[#64685E]">Circular service domains</span>
        </Card>
      </div>

      {/* Repairer Verification Queue */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#242721] flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#53564E]" /> Repairer Verification & Quality Queue
          </h2>
          <span className="text-xs text-[#64685E]">{repairers.length} registered workshops</span>
        </div>

        <div className="bg-white rounded-3xl border border-[#E2E5DC] overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#53564E]">
              <thead className="bg-[#F7F8F5] text-[#242721] font-bold border-b border-[#E2E5DC]">
                <tr>
                  <th className="p-4">Business / Technician</th>
                  <th className="p-4">Location</th>
                  <th className="p-4">Experience</th>
                  <th className="p-4">Rating</th>
                  <th className="p-4">Verification Status</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8EAE3]">
                {repairers.map((rep) => (
                  <tr key={rep.id} className="hover:bg-[#F0F1EB]/50 transition-colors">
                    <td className="p-4">
                      <div className="font-bold text-[#242721]">{rep.business_name}</div>
                      <div className="text-[11px] text-[#8E9287]">{rep.skills.slice(0, 2).join(', ')}</div>
                    </td>
                    <td className="p-4">{rep.service_city}</td>
                    <td className="p-4">{rep.years_experience} Years</td>
                    <td className="p-4 font-bold text-[#242721]">{rep.rating} ({rep.review_count})</td>
                    <td className="p-4">
                      {rep.is_verified ? (
                        <Badge variant="verified" size="sm">Verified Pro</Badge>
                      ) : (
                        <Badge variant="default" size="sm">Pending Review</Badge>
                      )}
                    </td>
                    <td className="p-4">
                      <Button
                        variant={rep.is_verified ? 'outline' : 'accent'}
                        size="sm"
                        onClick={() => handleToggleVerification(rep.id, rep.is_verified)}
                      >
                        {rep.is_verified ? 'Revoke Badge' : 'Approve & Verify'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Category Breakdown & Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6 space-y-4">
          <h2 className="text-lg font-bold text-[#242721] flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#53564E]" /> Category Coverage & Capacity
          </h2>
          <Card className="space-y-3">
            {categories.map((c) => (
              <div key={c.id} className="flex items-center justify-between p-2.5 rounded-xl bg-[#F7F8F5] text-xs">
                <div>
                  <span className="font-bold text-[#242721]">{c.name}</span>
                  <div className="text-[11px] text-[#8E9287]">{c.active_repairers_count} Technicians ready</div>
                </div>
                <Badge variant="default" size="sm">Active Domain</Badge>
              </div>
            ))}
          </Card>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <h2 className="text-lg font-bold text-[#242721] flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#53564E]" /> Recent Platform Activity
          </h2>
          <Card className="space-y-3">
            {requests.slice(0, 5).map((req) => (
              <div key={req.id} className="p-3 rounded-xl bg-[#F7F8F5] text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#242721]">{req.item_name} ({req.reference_no})</span>
                  <Badge status={req.status} size="sm" />
                </div>
                <div className="text-[11px] text-[#64685E]">
                  Customer {req.customer_name} &bull; {req.location_city}
                </div>
              </div>
            ))}
          </Card>
        </div>
      </div>

    </div>
  );
};
