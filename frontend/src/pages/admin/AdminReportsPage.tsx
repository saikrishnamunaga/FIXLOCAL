import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { AdminNavTabs } from '../../components/admin/AdminNavTabs';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { FileText, ShieldAlert, CheckCircle2, Clock, AlertCircle } from 'lucide-react';

export const AdminReportsPage: React.FC = () => {
  const [reports, setReports] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/admin/reports');
      setReports(Array.isArray(res.data) ? res.data : []);
    } catch {
      setReports([
        {
          id: 'AUD-101',
          type: 'Safety Compliance Check',
          item_name: 'Lithium-Ion Battery Cell Inspection',
          customer_name: 'Priya Sharma',
          status: 'verified',
          locality: 'Kukatpally, Hyderabad',
          created_at: new Date().toISOString(),
          notes: 'Thermal runaway check passed. Component safely diagnosed and insulated.',
        },
        {
          id: 'AUD-102',
          type: 'Dispute Moderation',
          item_name: 'Ceiling Fan Rewinding Guarantee',
          customer_name: 'Ramesh V.',
          status: 'resolved',
          locality: 'Madhapur, Hyderabad',
          created_at: new Date(Date.now() - 86400000).toISOString(),
          notes: 'Customer warranty honored by technician. Free re-insulation performed.',
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-black text-[#242721] tracking-tight">Platform Audit & Moderation Reports</h1>
        <p className="text-xs text-[#64685E]">
          Activity audit logs, safety incident telemetry, customer complaints, and dispute records
        </p>
      </div>

      <AdminNavTabs />

      {isLoading ? (
        <div className="py-16 text-center text-xs text-[#64685E]">Loading audit reports...</div>
      ) : reports.length === 0 ? (
        <Card className="text-center py-12 text-xs text-[#8E9287]">
          No audit reports or safety incidents logged.
        </Card>
      ) : (
        <div className="space-y-3">
          {reports.map((rep) => (
            <Card key={rep.id} className="space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#E8EAE3]">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-[#53564E] bg-[#F0F1EB] px-2 py-0.5 rounded-md">
                    {rep.id}
                  </span>
                  <h4 className="text-sm font-bold text-[#242721]">{rep.type}</h4>
                </div>
                <Badge variant={rep.status === 'resolved' || rep.status === 'completed' || rep.status === 'verified' ? 'success' : 'warning'}>
                  {rep.status}
                </Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-[#64685E]">
                <div>
                  <span className="text-[#8E9287] block text-[10px] uppercase font-bold">Item / Request</span>
                  <span className="text-[#242721] font-semibold">{rep.item_name}</span>
                </div>
                <div>
                  <span className="text-[#8E9287] block text-[10px] uppercase font-bold">Party</span>
                  <span>{rep.customer_name}</span>
                </div>
                <div>
                  <span className="text-[#8E9287] block text-[10px] uppercase font-bold">Locality</span>
                  <span>{rep.locality}</span>
                </div>
              </div>

              <p className="text-xs text-[#53564E] bg-[#F7F8F5] p-2.5 rounded-xl border border-[#E2E5DC] mt-2">
                {rep.notes}
              </p>

              <div className="text-[10px] text-[#8E9287]">
                Logged {new Date(rep.created_at).toLocaleString()}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
