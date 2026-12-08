import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { dataStore } from '../../services/dataStore';
import { RepairRequest } from '../../types';
import { RepairerNavTabs } from '../../components/repairer/RepairerNavTabs';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { Inbox, Send, DollarSign, Clock, MapPin, CheckCircle2 } from 'lucide-react';

export const RepairerRequestsPage: React.FC = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState<RepairRequest[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<RepairRequest | null>(null);
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [quoteAmount, setQuoteAmount] = useState<number | ''>(350);
  const [quoteDays, setQuoteDays] = useState<number | ''>(2);
  const [quoteNote, setQuoteNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    const all = await dataStore.getRequests();
    // Show requests that are pending quote or active
    setRequests(all);
  };

  const handleOpenQuoteModal = (req: RepairRequest) => {
    setSelectedRequest(req);
    setQuoteAmount(350);
    setQuoteDays(2);
    setQuoteNote('Includes tested replacement parts, clean re-assembly, and 60-day service warranty.');
    setIsQuoteModalOpen(true);
  };

  const handleSubmitQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequest || !quoteAmount || !quoteDays) return;

    setIsSubmitting(true);
    try {
      await dataStore.submitQuote(selectedRequest.id, {
        repairer_name: user?.full_name || 'Technician',
        amount: Number(quoteAmount),
        estimated_days: Number(quoteDays),
        note: quoteNote,
      });
      setIsQuoteModalOpen(false);
      await loadRequests();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to submit quotation.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const pendingRequests = requests.filter(r => ['pending', 'accepted'].includes(r.status));

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-black text-[#242721] tracking-tight">Incoming Job Requests</h1>
        <p className="text-xs text-[#64685E]">
          Review repair inquiries from Hyderabad customers, inspect photos, and send price estimates
        </p>
      </div>

      <RepairerNavTabs />

      {pendingRequests.length === 0 ? (
        <Card className="text-center py-16 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#F0F1EB] text-[#64685E] flex items-center justify-center mx-auto">
            <Inbox className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-[#242721]">No Pending Requests</h3>
          <p className="text-xs text-[#64685E] max-w-sm mx-auto">
            There are currently no new repair requests awaiting quotations. Check back shortly as new customer requests come in.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {pendingRequests.map((req) => (
            <Card key={req.id} hoverEffect className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E8EAE3]">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-[#53564E] bg-[#F0F1EB] px-2 py-0.5 rounded-md">
                    {req.reference_no}
                  </span>
                  <h3 className="text-base font-bold text-[#242721]">{req.item_name}</h3>
                </div>
                <Badge variant={req.status === 'pending' ? 'warning' : 'accent'}>
                  {req.status === 'pending' ? 'Needs Quote' : req.status}
                </Badge>
              </div>

              <p className="text-xs text-[#53564E] leading-relaxed">
                {req.damage_description}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-[#64685E]">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#8E9287]" />
                    <span>{req.location_city}</span>
                  </div>
                  <span>&bull;</span>
                  <span>Customer: <strong className="text-[#242721]">{req.customer_name}</strong></span>
                </div>

                <Button
                  variant="accent"
                  size="sm"
                  onClick={() => handleOpenQuoteModal(req)}
                  icon={<Send className="w-3.5 h-3.5" />}
                >
                  Send Quotation
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Quote Submission Modal */}
      <Modal
        isOpen={isQuoteModalOpen}
        onClose={() => setIsQuoteModalOpen(false)}
        title={selectedRequest ? `Provide Quote: ${selectedRequest.item_name}` : 'Submit Quote'}
      >
        <form onSubmit={handleSubmitQuote} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">
                Estimated Price (₹) <span className="text-rose-600">*</span>
              </label>
              <input
                type="number"
                min={50}
                step={50}
                required
                value={quoteAmount}
                onChange={(e) => setQuoteAmount(e.target.value ? Number(e.target.value) : '')}
                className="w-full text-xs p-2.5 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">
                Turnaround Days <span className="text-rose-600">*</span>
              </label>
              <input
                type="number"
                min={1}
                max={30}
                required
                value={quoteDays}
                onChange={(e) => setQuoteDays(e.target.value ? Number(e.target.value) : '')}
                className="w-full text-xs p-2.5 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">
              Quote Scope & Warranty Note
            </label>
            <textarea
              rows={3}
              value={quoteNote}
              onChange={(e) => setQuoteNote(e.target.value)}
              className="w-full text-xs p-2.5 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setIsQuoteModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="accent" isLoading={isSubmitting}>
              Dispatch Quote to Customer
            </Button>
          </div>
        </form>
      </Modal>

    </div>
  );
};
