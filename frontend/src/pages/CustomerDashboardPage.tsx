import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dataStore } from '../services/dataStore';
import { RepairRequest, RequestStatus } from '../types';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { CustomerNavTabs } from '../components/customer/CustomerNavTabs';
import { 
  PlusCircle, 
  Clock, 
  CheckCircle2, 
  Wrench, 
  ArrowRight, 
  Star, 
  MapPin, 
  DollarSign, 
  AlertCircle, 
  Recycle, 
  Leaf,
  Calendar,
  XCircle,
  MessageSquare
} from 'lucide-react';

export const CustomerDashboardPage: React.FC = () => {
  const { user } = useAuth();

  const [requests, setRequests] = useState<RepairRequest[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<RepairRequest | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  
  // Review modal state
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  useEffect(() => {
    loadRequests();
  }, [user]);

  const loadRequests = async () => {
    const list = await dataStore.getRequests({ customerId: user?.id || 1 });
    setRequests(list);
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
      alert(err.response?.data?.detail || 'Failed to approve quote. Please try again.');
    }
  };

  const handleCancelRequest = async (requestId: number) => {
    if (confirm('Are you sure you want to cancel this repair request?')) {
      try {
        await dataStore.updateRequestStatus(requestId, 'cancelled', 'Cancelled by customer.', user?.full_name || 'Customer');
        await loadRequests();
        setIsDetailModalOpen(false);
      } catch (err: any) {
        alert(err.response?.data?.detail || 'Unable to cancel this request.');
      }
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequest || !selectedRequest.repairer_id) return;

    setIsSubmittingReview(true);
    try {
      await dataStore.addReview({
        request_id: selectedRequest.id,
        customer_id: user?.id || 1,
        repairer_id: selectedRequest.repairer_id,
        customer_name: user?.full_name || 'Customer',
        rating: reviewRating,
        comment: reviewComment,
      });

      alert('Thank you for rating and supporting your local technician!');
      setIsReviewModalOpen(false);
      setReviewComment('');
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Unable to submit review.');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const activeRequests = requests.filter(r => !['completed', 'cancelled', 'rejected'].includes(r.status));
  const completedRequests = requests.filter(r => r.status === 'completed');
  const totalSavedEstimated = completedRequests.length * 85; // approximate saved dollars

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Welcome & New Request CTA */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E2E5DC] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span className="text-xs font-bold text-[#64685E] uppercase tracking-wider">Customer Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#242721] tracking-tight">
            Welcome back, {user?.full_name || 'Sarah Miller'}!
          </h1>
          <p className="text-xs sm:text-sm text-[#64685E]">
            Track your ongoing repairs, review technician quotations, and monitor your personal circular impact.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link to="/requests/new">
            <Button variant="accent" size="md" icon={<PlusCircle className="w-4 h-4" />}>
              New Repair Request
            </Button>
          </Link>
          <Link to="/ai-repair">
            <Button variant="outline" size="md">
              AI Diagnostic
            </Button>
          </Link>
        </div>
      </div>

      <CustomerNavTabs />

      {/* Sustainability Summary Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Card variant="neutral" className="space-y-1">
          <div className="flex items-center justify-between text-xs text-[#8E9287]">
            <span className="font-bold uppercase tracking-wider">Active Jobs</span>
            <Clock className="w-4 h-4 text-[#53564E]" />
          </div>
          <div className="text-2xl font-black text-[#242721]">{activeRequests.length}</div>
          <div className="text-[11px] text-[#64685E]">Quotes awaiting or currently in workshop</div>
        </Card>

        <Card variant="neutral" className="space-y-1">
          <div className="flex items-center justify-between text-xs text-[#8E9287]">
            <span className="font-bold uppercase tracking-wider">Items Rescued</span>
            <Recycle className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-800">{completedRequests.length} Completed</div>
          <div className="text-[11px] text-[#64685E]">Kept functional and diverted from landfill</div>
        </Card>

        <Card variant="neutral" className="space-y-1">
          <div className="flex items-center justify-between text-xs text-[#8E9287]">
            <span className="font-bold uppercase tracking-wider">Estimated Savings</span>
            <Leaf className="w-4 h-4 text-[#3E4B18]" />
          </div>
          <div className="text-2xl font-black text-[#242721]">${totalSavedEstimated} Saved</div>
          <div className="text-[11px] text-[#64685E]">Compared to buying new retail replacements</div>
        </Card>
      </div>

      {/* Active Repair Requests Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#242721]">Active Repair Requests</h2>
          <span className="text-xs text-[#64685E]">{activeRequests.length} active</span>
        </div>

        {activeRequests.length === 0 ? (
          <Card className="text-center py-12 space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#F0F1EB] text-[#53564E] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#242721]">No Active Repair Requests</h3>
            <p className="text-xs text-[#64685E] max-w-sm mx-auto">
              Have something broken around the house? Create a new request to get local quotes.
            </p>
            <Link to="/requests/new">
              <Button variant="primary" size="sm">Create Request</Button>
            </Link>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {activeRequests.map((req) => (
              <Card key={req.id} hoverEffect className="space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-mono font-bold text-[#8E9287] block">{req.reference_no}</span>
                      <h3 className="text-base font-bold text-[#242721]">{req.item_name}</h3>
                    </div>
                    <Badge status={req.status} />
                  </div>

                  <p className="text-xs text-[#64685E] line-clamp-2 leading-relaxed">
                    {req.damage_description}
                  </p>

                  <div className="flex items-center gap-4 text-xs text-[#64685E] pt-1">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#8E9287]" />
                      <span>{req.location_city}</span>
                    </div>
                    {req.repairer && (
                      <div className="flex items-center gap-1">
                        <Wrench className="w-3.5 h-3.5 text-[#8E9287]" />
                        <span>{req.repairer.business_name}</span>
                      </div>
                    )}
                  </div>

                  {/* Pending Quotes Alert */}
                  {req.quotes && req.quotes.length > 0 && req.status === 'quote_provided' && (() => {
                    const pendingQuote = req.quotes.find(q => q.status === 'pending') || req.quotes[0];
                    return (
                      <div className="p-3 rounded-xl bg-purple-50 border border-purple-200 text-xs space-y-2">
                        <div className="flex items-center justify-between font-bold text-purple-900">
                          <span>New Quotation Received:</span>
                          <span className="text-sm">₹{pendingQuote.amount}</span>
                        </div>
                        <p className="text-[11px] text-purple-800 line-clamp-1">{pendingQuote.note}</p>
                        <Button
                          variant="primary"
                          size="sm"
                          className="w-full text-xs"
                          onClick={() => handleApproveQuote(req.id, pendingQuote.id)}
                        >
                          Approve Quote (₹{pendingQuote.amount})
                        </Button>
                      </div>
                    );
                  })()}
                </div>

                <div className="pt-3 border-t border-[#E8EAE3] flex items-center justify-between">
                  <span className="text-[11px] text-[#8E9287]">
                    Updated {new Date(req.updated_at).toLocaleDateString()}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedRequest(req);
                      setIsDetailModalOpen(true);
                    }}
                  >
                    View Details & Timeline
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Completed Repairs History */}
      <div className="space-y-4 pt-6">
        <h2 className="text-lg font-bold text-[#242721]">Completed Repairs & Review Awaiting</h2>

        {completedRequests.length === 0 ? (
          <div className="text-xs text-[#8E9287] p-4 bg-white rounded-2xl border border-[#E2E5DC] text-center">
            Completed repair records will be permanently archived here with their warranty and sustainability impact certificates.
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-[#E2E5DC] overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-[#53564E]">
                <thead className="bg-[#F7F8F5] text-[#242721] font-bold border-b border-[#E2E5DC]">
                  <tr>
                    <th className="p-4">Reference</th>
                    <th className="p-4">Item Repaired</th>
                    <th className="p-4">Specialist</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EAE3]">
                  {completedRequests.map((req) => (
                    <tr key={req.id} className="hover:bg-[#F0F1EB]/50 transition-colors">
                      <td className="p-4 font-mono font-bold text-[#242721]">{req.reference_no}</td>
                      <td className="p-4 font-bold text-[#242721]">{req.item_name}</td>
                      <td className="p-4">{req.repairer?.business_name || 'Local Technician'}</td>
                      <td className="p-4">
                        <Badge status="completed" size="sm" />
                      </td>
                      <td className="p-4">
                        <Button
                          variant="accent"
                          size="sm"
                          icon={<Star className="w-3.5 h-3.5" />}
                          onClick={() => {
                            setSelectedRequest(req);
                            setIsReviewModalOpen(true);
                          }}
                        >
                          Leave Review
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* DETAIL MODAL WITH TIMELINE & ACTION BUTTONS */}
      {selectedRequest && (
        <Modal
          isOpen={isDetailModalOpen}
          onClose={() => setIsDetailModalOpen(false)}
          title={`Repair Job: ${selectedRequest.item_name} (${selectedRequest.reference_no})`}
          maxWidth="xl"
        >
          <div className="space-y-6 text-xs">
            
            {/* Status & Category Header */}
            <div className="flex items-center justify-between pb-3 border-b border-[#E8EAE3]">
              <Badge status={selectedRequest.status} />
              <span className="text-[#8E9287]">
                Category: <strong>{selectedRequest.category?.name || 'General Appliance'}</strong>
              </span>
            </div>

            {/* Description & Location */}
            <div className="space-y-2">
              <span className="font-bold text-[#242721] uppercase tracking-wider block">Damage Report</span>
              <p className="bg-[#F7F8F5] p-3 rounded-xl border border-[#E2E5DC] text-[#53564E] leading-relaxed">
                {selectedRequest.damage_description}
              </p>
              <div className="flex gap-4 text-[#8E9287] pt-1">
                <span>Location: <strong>{selectedRequest.location_city}</strong></span>
                <span>Handover: <strong>{selectedRequest.service_type.replace('_', ' ')}</strong></span>
              </div>
            </div>

            {/* Quotations if available */}
            {selectedRequest.quotes.length > 0 && (
              <div className="space-y-2">
                <span className="font-bold text-[#242721] uppercase tracking-wider block">Technician Quotations</span>
                <div className="space-y-2">
                  {selectedRequest.quotes.map((q) => (
                    <div key={q.id} className="p-3 rounded-xl bg-purple-50/70 border border-purple-200 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-[#242721]">${q.amount} &bull; {q.estimated_days} days est.</div>
                        <div className="text-[11px] text-[#64685E] mt-0.5">{q.note}</div>
                      </div>
                      {q.status === 'pending' ? (
                        <Button
                          variant="accent"
                          size="sm"
                          onClick={() => handleApproveQuote(selectedRequest.id, q.id)}
                        >
                          Approve Quote
                        </Button>
                      ) : (
                        <Badge variant="success" size="sm">Approved</Badge>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Status Timeline */}
            <div className="space-y-2">
              <span className="font-bold text-[#242721] uppercase tracking-wider block">Status Timeline</span>
              <div className="space-y-3 pl-2 border-l-2 border-[#53564E]/20">
                {selectedRequest.status_history.map((hist, i) => (
                  <div key={hist.id} className="relative pl-4">
                    <div className="absolute -left-[17px] top-1 w-2.5 h-2.5 rounded-full bg-[#53564E]" />
                    <div className="font-bold text-[#242721] capitalize">{hist.status.replace('_', ' ')}</div>
                    {hist.note && <div className="text-[#64685E] mt-0.5">{hist.note}</div>}
                    <div className="text-[10px] text-[#8E9287] mt-0.5">
                      {new Date(hist.created_at).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Cancel Action if permitted */}
            {['pending', 'quote_provided'].includes(selectedRequest.status) && (
              <div className="pt-3 border-t border-[#E8EAE3] flex justify-between items-center">
                <button
                  type="button"
                  onClick={() => handleCancelRequest(selectedRequest.id)}
                  className="text-xs text-rose-600 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <XCircle className="w-3.5 h-3.5" /> Cancel Request
                </button>
                <Button variant="ghost" size="sm" onClick={() => setIsDetailModalOpen(false)}>
                  Close
                </Button>
              </div>
            )}

          </div>
        </Modal>
      )}

      {/* LEAVE REVIEW MODAL */}
      <Modal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        title="Leave a Review for Your Technician"
      >
        <form onSubmit={handleSubmitReview} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">Rating</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  className="p-1 cursor-pointer focus:outline-none"
                >
                  <Star
                    className={`w-6 h-6 ${
                      star <= reviewRating ? 'text-amber-500 fill-amber-500' : 'text-[#C8CCC1]'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">Your Review</label>
            <textarea
              required
              rows={4}
              placeholder="How was the craftsmanship, speed, and communication? Did the repair save your item?"
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              className="w-full text-xs p-3 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setIsReviewModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="accent" isLoading={isSubmittingReview}>
              Submit Review
            </Button>
          </div>
        </form>
      </Modal>

    </div>
  );
};
