import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { dataStore } from '../../services/dataStore';
import { RepairRequest, RequestStatus } from '../../types';
import { CustomerNavTabs } from '../../components/customer/CustomerNavTabs';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { 
  Wrench, 
  PlusCircle, 
  Clock, 
  CheckCircle2, 
  MapPin, 
  DollarSign, 
  AlertCircle, 
  XCircle, 
  Calendar 
} from 'lucide-react';

export const CustomerBookingsPage: React.FC = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState<RepairRequest[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [selectedRequest, setSelectedRequest] = useState<RepairRequest | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadRequests();
  }, [user]);

  const loadRequests = async () => {
    setIsLoading(true);
    const list = await dataStore.getRequests({ customerId: user?.id || 1 });
    setRequests(list);
    setIsLoading(false);
  };

  const handleApproveQuote = async (requestId: number, quoteId: number) => {
    try {
      await dataStore.approveQuote(requestId, quoteId);
      await loadRequests();
      if (selectedRequest && selectedRequest.id === requestId) {
        const updated = await dataStore.getRequestById(requestId);
        if (updated) setSelectedRequest(updated);
      }
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Unable to approve quote.');
    }
  };

  const handleCancelRequest = async (requestId: number) => {
    if (confirm('Are you sure you want to cancel this repair request?')) {
      try {
        await dataStore.updateRequestStatus(requestId, 'cancelled', 'Cancelled by customer.', user?.full_name || 'Customer');
        await loadRequests();
        setIsDetailModalOpen(false);
      } catch (err: any) {
        alert(err.response?.data?.detail || 'Unable to cancel request.');
      }
    }
  };

  const filteredRequests = requests.filter((r) => {
    if (filterStatus === 'all') return true;
    if (filterStatus === 'active') return !['completed', 'cancelled', 'rejected'].includes(r.status);
    if (filterStatus === 'completed') return r.status === 'completed';
    if (filterStatus === 'cancelled') return ['cancelled', 'rejected'].includes(r.status);
    return r.status === filterStatus;
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#242721] tracking-tight">My Repair Bookings</h1>
          <p className="text-xs text-[#64685E]">Track active service jobs, approve technician quotes, and view repair records</p>
        </div>
        <Link to="/requests/new">
          <Button variant="accent" icon={<PlusCircle className="w-4 h-4" />}>
            Book New Repair
          </Button>
        </Link>
      </div>

      <CustomerNavTabs />

      {/* Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        {[
          { key: 'all', label: 'All Repairs' },
          { key: 'active', label: 'Active Jobs' },
          { key: 'completed', label: 'Completed' },
          { key: 'cancelled', label: 'Cancelled' },
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => setFilterStatus(f.key)}
            className={`px-3 py-1.5 rounded-full font-semibold transition-colors cursor-pointer ${
              filterStatus === f.key
                ? 'bg-[#53564E] text-white shadow-2xs'
                : 'bg-[#F0F1EB] text-[#53564E] hover:bg-[#E2E5DC]'
            }`}
          >
            {f.label} ({
              f.key === 'all'
                ? requests.length
                : f.key === 'active'
                ? requests.filter(r => !['completed', 'cancelled', 'rejected'].includes(r.status)).length
                : f.key === 'completed'
                ? requests.filter(r => r.status === 'completed').length
                : requests.filter(r => ['cancelled', 'rejected'].includes(r.status)).length
            })
          </button>
        ))}
      </div>

      {/* Bookings List */}
      {isLoading ? (
        <div className="py-16 text-center">
          <div className="w-8 h-8 rounded-full border-2 border-[#53564E] border-t-transparent animate-spin mx-auto" />
          <p className="text-xs text-[#64685E] mt-3">Loading bookings...</p>
        </div>
      ) : filteredRequests.length === 0 ? (
        <Card className="text-center py-12 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#F0F1EB] text-[#64685E] flex items-center justify-center mx-auto">
            <Wrench className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-[#242721]">No Bookings Found</h3>
          <p className="text-xs text-[#64685E] max-w-sm mx-auto">
            You don't have any repair bookings matching this filter.
          </p>
          <div className="pt-2">
            <Link to="/requests/new">
              <Button variant="primary" size="sm">
                Book a Repair Now
              </Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredRequests.map((req) => (
            <Card key={req.id} hoverEffect className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E8EAE3]">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-[#53564E] bg-[#F0F1EB] px-2 py-0.5 rounded-md">
                    {req.reference_no}
                  </span>
                  <h3 className="text-base font-bold text-[#242721]">{req.item_name}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    variant={
                      req.status === 'completed'
                        ? 'success'
                        : req.status === 'cancelled'
                        ? 'danger'
                        : req.status === 'in_progress'
                        ? 'accent'
                        : 'warning'
                    }
                  >
                    {req.status.replace('_', ' ')}
                  </Badge>
                </div>
              </div>

              <p className="text-xs text-[#53564E] line-clamp-2">
                {req.damage_description}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-[#64685E]">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#8E9287]" />
                    <span>{req.location_city}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#8E9287]" />
                    <span>{new Date(req.created_at).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedRequest(req);
                      setIsDetailModalOpen(true);
                    }}
                  >
                    View Details & Quotes
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Booking Detail Modal */}
      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title={selectedRequest ? `${selectedRequest.item_name} (Ref: ${selectedRequest.reference_no})` : 'Booking Details'}
      >
        {selectedRequest && (
          <div className="space-y-5 text-xs">
            <div className="p-3 bg-[#F0F1EB] rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#8E9287] block">Current Status</span>
                <span className="font-bold text-[#242721] capitalize">{selectedRequest.status.replace('_', ' ')}</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] uppercase font-bold text-[#8E9287] block">Service Type</span>
                <span className="font-bold text-[#242721] capitalize">{selectedRequest.service_type.replace('_', ' ')}</span>
              </div>
            </div>

            <div className="space-y-1">
              <span className="font-bold text-[#53564E] uppercase tracking-wider text-[10px] block">Item Damage Description</span>
              <p className="p-3 bg-[#F7F8F5] border border-[#E2E5DC] rounded-xl text-[#242721] leading-relaxed">
                {selectedRequest.damage_description}
              </p>
            </div>

            {/* Received Quotes Section */}
            <div className="space-y-2">
              <span className="font-bold text-[#53564E] uppercase tracking-wider text-[10px] block">
                Technician Quotations ({selectedRequest.quotes.length})
              </span>
              {selectedRequest.quotes.length === 0 ? (
                <p className="text-[#8E9287] italic p-3 bg-white border border-[#E2E5DC] rounded-xl text-center">
                  Awaiting technician review and estimate...
                </p>
              ) : (
                <div className="space-y-2">
                  {selectedRequest.quotes.map((q) => (
                    <div key={q.id} className="p-3.5 bg-white border border-[#E2E5DC] rounded-2xl flex items-center justify-between shadow-2xs">
                      <div>
                        <div className="font-bold text-[#242721] text-sm">
                          ${q.amount} <span className="text-xs font-normal text-[#64685E]">({q.estimated_days} business days)</span>
                        </div>
                        <p className="text-[11px] text-[#53564E] mt-0.5">{q.note}</p>
                      </div>
                      {q.status === 'accepted' ? (
                        <Badge variant="success">Approved</Badge>
                      ) : (
                        <Button
                          variant="accent"
                          size="sm"
                          onClick={() => handleApproveQuote(selectedRequest.id, q.id)}
                        >
                          Approve Quote
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="pt-3 border-t border-[#E8EAE3] flex items-center justify-between">
              {['pending', 'accepted', 'quote_provided'].includes(selectedRequest.status) && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-rose-600 hover:bg-rose-50"
                  onClick={() => handleCancelRequest(selectedRequest.id)}
                >
                  Cancel Request
                </Button>
              )}
              <Button variant="primary" size="sm" onClick={() => setIsDetailModalOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>

    </div>
  );
};
