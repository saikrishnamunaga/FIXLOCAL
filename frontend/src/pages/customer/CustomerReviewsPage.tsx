import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { dataStore } from '../../services/dataStore';
import { Review, RepairRequest } from '../../types';
import { CustomerNavTabs } from '../../components/customer/CustomerNavTabs';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { Star, MessageSquare, CheckCircle2, Wrench, Calendar } from 'lucide-react';

export const CustomerReviewsPage: React.FC = () => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [completedRequests, setCompletedRequests] = useState<RepairRequest[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<RepairRequest | null>(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadReviewsData();
  }, [user]);

  const loadReviewsData = async () => {
    setIsLoading(true);
    try {
      const allReqs = await dataStore.getRequests({ customerId: user?.id || 1 });
      const completed = allReqs.filter(r => r.status === 'completed');
      setCompletedRequests(completed);

      // Collect reviews for this customer
      const revs = await dataStore.getReviews();
      const myRevs = revs.filter(r => r.customer_id === (user?.id || 1));
      setReviews(myRevs);
    } catch (e) {
      console.warn('Error loading reviews', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenReviewModal = (req: RepairRequest) => {
    setSelectedRequest(req);
    setRating(5);
    setComment('');
    setIsReviewModalOpen(true);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequest || !selectedRequest.repairer_id) return;

    setIsSubmitting(true);
    try {
      await dataStore.addReview({
        request_id: selectedRequest.id,
        customer_id: user?.id || 1,
        repairer_id: selectedRequest.repairer_id,
        customer_name: user?.full_name || 'Customer',
        rating,
        comment,
      });
      setIsReviewModalOpen(false);
      await loadReviewsData();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-black text-[#242721] tracking-tight">My Reviews & Feedback</h1>
        <p className="text-xs text-[#64685E]">
          Help our community by sharing your repair experiences with local technicians
        </p>
      </div>

      <CustomerNavTabs />

      {/* Pending Reviews Banner */}
      {completedRequests.length > 0 && (
        <div className="p-4 rounded-3xl bg-[#E2EF9E]/30 border border-[#D5E583] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#343D11] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              Completed Repairs Awaiting Feedback
            </span>
            <span className="text-[11px] text-[#53564E]">{completedRequests.length} finished</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {completedRequests.map((req) => (
              <div key={req.id} className="p-3 bg-white rounded-2xl border border-[#D5E583] flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-[#242721]">{req.item_name}</h4>
                  <span className="text-[10px] text-[#8E9287]">Ref: {req.reference_no}</span>
                </div>
                <Button variant="accent" size="sm" onClick={() => handleOpenReviewModal(req)}>
                  Rate & Review
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Submitted Reviews List */}
      <div>
        <h3 className="text-sm font-bold text-[#242721] mb-3">Submitted Reviews ({reviews.length})</h3>
        {isLoading ? (
          <div className="py-12 text-center text-xs text-[#64685E]">Loading reviews...</div>
        ) : reviews.length === 0 ? (
          <Card className="text-center py-12 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#F0F1EB] text-[#64685E] flex items-center justify-center mx-auto">
              <Star className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-[#242721]">No Reviews Submitted Yet</h4>
            <p className="text-xs text-[#64685E] max-w-sm mx-auto">
              Once your repair jobs are completed by technicians, you can leave verified feedback here.
            </p>
          </Card>
        ) : (
          <div className="space-y-3">
            {reviews.map((rev) => (
              <Card key={rev.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-amber-500">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <span className="text-[10px] text-[#8E9287]">
                    {new Date(rev.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-xs text-[#53564E] leading-relaxed">"{rev.comment}"</p>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Review Modal */}
      <Modal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        title={selectedRequest ? `Review for ${selectedRequest.item_name}` : 'Leave Review'}
      >
        <form onSubmit={handleSubmitReview} className="space-y-4">
          <div className="space-y-2 text-center py-2">
            <span className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">Your Star Rating</span>
            <div className="flex items-center justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1 cursor-pointer transition-transform hover:scale-125"
                >
                  <Star
                    className={`w-7 h-7 ${star <= rating ? 'fill-amber-400 text-amber-400' : 'text-[#C8CCC1]'}`}
                  />
                </button>
              ))}
            </div>
            <span className="text-xs font-bold text-[#242721]">{rating} out of 5 Stars</span>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">
              Repair Experience Feedback
            </label>
            <textarea
              required
              rows={4}
              placeholder="Tell others about the turnaround time, repair durability, and customer service..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full text-xs p-3 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setIsReviewModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="accent" isLoading={isSubmitting}>
              Submit Verified Review
            </Button>
          </div>
        </form>
      </Modal>

    </div>
  );
};
