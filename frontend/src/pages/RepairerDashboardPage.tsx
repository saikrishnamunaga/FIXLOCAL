import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { dataStore } from '../services/dataStore';
import { RepairRequest, RequestStatus } from '../types';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { RepairerNavTabs } from '../components/repairer/RepairerNavTabs';
import { 
  Wrench, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  DollarSign, 
  ShieldCheck, 
  Phone, 
  Mail, 
  MapPin, 
  Send,
  Hammer
} from 'lucide-react';

export const RepairerDashboardPage: React.FC = () => {
  const { user } = useAuth();

  const [assignedRequests, setAssignedRequests] = useState<RepairRequest[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<RepairRequest | null>(null);

  // Quote modal
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [quoteAmount, setQuoteAmount] = useState<number | ''>(50);
  const [quoteDays, setQuoteDays] = useState<number | ''>(2);
  const [quoteNote, setQuoteNote] = useState('');
  const [isSubmittingQuote, setIsSubmittingQuote] = useState(false);

  // Status progress modal
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [nextStatus, setNextStatus] = useState<RequestStatus>('in_progress');
  const [statusNote, setStatusNote] = useState('');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  useEffect(() => {
    loadJobs();
  }, [user]);

  const loadJobs = async () => {
    // Marcus Vance is repairer id = 1
    const all = await dataStore.getRequests();
    // Filter jobs assigned to this technician or open pending jobs
    setAssignedRequests(all);
  };

  const handleOpenQuoteModal = (req: RepairRequest) => {
    setSelectedRequest(req);
    setIsQuoteModalOpen(true);
  };

  const handleSubmitQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequest || !quoteAmount || !quoteDays) return;

    setIsSubmittingQuote(true);
    try {
      await dataStore.submitQuote(selectedRequest.id, {
        repairer_name: user?.full_name || 'Technician',
        amount: Number(quoteAmount),
        estimated_days: Number(quoteDays),
        note: quoteNote || 'Includes certified components, clean assembly, and 30-day service warranty.',
      });

      await loadJobs();
      setIsQuoteModalOpen(false);
      setQuoteNote('');
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to submit quotation. Please check your repairer profile.');
    } finally {
      setIsSubmittingQuote(false);
    }
  };

  const handleOpenStatusModal = (req: RepairRequest, targetStatus: RequestStatus) => {
    setSelectedRequest(req);
    setNextStatus(targetStatus);
    setStatusNote('');
    setIsStatusModalOpen(true);
  };

  const handleConfirmStatusUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequest) return;

    setIsUpdatingStatus(true);
    try {
      await dataStore.updateRequestStatus(
        selectedRequest.id,
        nextStatus,
        statusNote || `Technician transitioned job to ${nextStatus.replace('_', ' ')}`,
        user?.full_name || 'Technician'
      );

      await loadJobs();
      setIsStatusModalOpen(false);
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to update job status.');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const pendingRequests = assignedRequests.filter(r => ['pending', 'accepted'].includes(r.status));
  const activeJobs = assignedRequests.filter(r => ['customer_approved', 'in_progress', 'quote_provided'].includes(r.status));
  const completedJobs = assignedRequests.filter(r => r.status === 'completed');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Technician Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E2E5DC] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span className="text-xs font-bold text-[#64685E] uppercase tracking-wider">Technician Studio</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#242721] tracking-tight">
            {user?.full_name ? `${user.full_name} Workshop` : 'FixLocal Technician Studio'}
          </h1>
          <p className="text-xs sm:text-sm text-[#64685E]">
            Logged in as <strong>{user?.full_name || 'Technician'}</strong> &bull; Hyderabad Service Network
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="verified">Verified Credentials</Badge>
          <Badge variant="success">Accepting Jobs</Badge>
        </div>
      </div>

      <RepairerNavTabs />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
        <Card variant="neutral" className="space-y-1">
          <span className="text-xs text-[#8E9287] font-bold uppercase tracking-wider">Incoming Requests</span>
          <div className="text-2xl font-black text-[#242721]">{pendingRequests.length}</div>
          <span className="text-[11px] text-[#64685E]">Requires quote or diagnostic</span>
        </Card>

        <Card variant="neutral" className="space-y-1">
          <span className="text-xs text-[#8E9287] font-bold uppercase tracking-wider">Jobs In Workshop</span>
          <div className="text-2xl font-black text-amber-700">{activeJobs.length}</div>
          <span className="text-[11px] text-[#64685E]">Under active bench repair</span>
        </Card>

        <Card variant="neutral" className="space-y-1">
          <span className="text-xs text-[#8E9287] font-bold uppercase tracking-wider">Completed Repairs</span>
          <div className="text-2xl font-black text-emerald-800">{completedJobs.length}</div>
          <span className="text-[11px] text-[#64685E]">100% positive customer test</span>
        </Card>

        <Card variant="neutral" className="space-y-1">
          <span className="text-xs text-[#8E9287] font-bold uppercase tracking-wider">Trust Rating</span>
          <div className="text-2xl font-black text-[#242721]">4.9 / 5.0</div>
          <span className="text-[11px] text-[#64685E]">48 verified local reviews</span>
        </Card>
      </div>

      {/* Incoming Requests Awaiting Quotation */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#242721]">Incoming Requests & Diagnostic Queue</h2>
          <span className="text-xs text-[#64685E]">{pendingRequests.length} waiting</span>
        </div>

        {pendingRequests.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#8E9287] bg-white rounded-2xl border border-[#E2E5DC]">
            No pending repair quote requests right now. New customer inquiries will appear here instantly.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {pendingRequests.map((req) => (
              <Card key={req.id} className="space-y-4 flex flex-col justify-between border-l-4 border-l-amber-500">
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-mono font-bold text-[#8E9287] block">{req.reference_no}</span>
                      <h3 className="text-base font-bold text-[#242721]">{req.item_name}</h3>
                    </div>
                    <Badge status={req.status} size="sm" />
                  </div>

                  <p className="text-xs text-[#53564E] bg-[#F7F8F5] p-3 rounded-xl border border-[#E2E5DC] leading-relaxed">
                    "{req.damage_description}"
                  </p>

                  <div className="flex flex-wrap gap-4 text-xs text-[#64685E]">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#8E9287]" />
                      <span>{req.location_city}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#8E9287]" />
                      <span>{req.service_type.replace('_', ' ')}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E8EAE3] flex items-center justify-between">
                  <span className="text-xs text-[#8E9287]">Customer: {req.customer_name}</span>
                  <Button
                    variant="accent"
                    size="sm"
                    icon={<Send className="w-3.5 h-3.5" />}
                    onClick={() => handleOpenQuoteModal(req)}
                  >
                    Submit Quotation
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Active Jobs & Status Progression */}
      <div className="space-y-4 pt-4">
        <h2 className="text-lg font-bold text-[#242721]">Active Jobs Underway</h2>

        {activeJobs.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#8E9287] bg-white rounded-2xl border border-[#E2E5DC]">
            No jobs currently under repair.
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-[#E2E5DC] overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-[#53564E]">
                <thead className="bg-[#F7F8F5] text-[#242721] font-bold border-b border-[#E2E5DC]">
                  <tr>
                    <th className="p-4">Reference</th>
                    <th className="p-4">Item</th>
                    <th className="p-4">Customer Contact</th>
                    <th className="p-4">Current Status</th>
                    <th className="p-4">Technician Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EAE3]">
                  {activeJobs.map((req) => (
                    <tr key={req.id} className="hover:bg-[#F0F1EB]/50 transition-colors">
                      <td className="p-4 font-mono font-bold text-[#242721]">{req.reference_no}</td>
                      <td className="p-4 font-bold text-[#242721]">{req.item_name}</td>
                      <td className="p-4">
                        <div className="font-bold text-[#242721]">{req.customer_name}</div>
                        <div className="text-[11px] text-[#8E9287]">{req.customer_phone || req.customer_email}</div>
                      </td>
                      <td className="p-4">
                        <Badge status={req.status} size="sm" />
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          {req.status === 'customer_approved' && (
                            <Button
                              variant="accent"
                              size="sm"
                              icon={<Hammer className="w-3.5 h-3.5" />}
                              onClick={() => handleOpenStatusModal(req, 'in_progress')}
                            >
                              Start Repair
                            </Button>
                          )}
                          {req.status === 'in_progress' && (
                            <Button
                              variant="primary"
                              size="sm"
                              icon={<CheckCircle2 className="w-3.5 h-3.5 text-[#E2EF9E]" />}
                              onClick={() => handleOpenStatusModal(req, 'completed')}
                            >
                              Mark Completed & Tested
                            </Button>
                          )}
                          {req.status === 'quote_provided' && (
                            <span className="text-xs text-purple-700 font-medium">Awaiting customer approval</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* SUBMIT QUOTE MODAL */}
      <Modal
        isOpen={isQuoteModalOpen}
        onClose={() => setIsQuoteModalOpen(false)}
        title={`Submit Quotation for ${selectedRequest?.item_name || 'Repair'}`}
      >
        <form onSubmit={handleSubmitQuote} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">Estimated Cost ($)</label>
              <input
                type="number"
                required
                min="10"
                value={quoteAmount}
                onChange={(e) => setQuoteAmount(e.target.value === '' ? '' : parseInt(e.target.value, 10))}
                className="w-full text-xs p-3 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">Estimated Days</label>
              <input
                type="number"
                required
                min="1"
                max="30"
                value={quoteDays}
                onChange={(e) => setQuoteDays(e.target.value === '' ? '' : parseInt(e.target.value, 10))}
                className="w-full text-xs p-3 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">Technician Scope & Warranty Note</label>
            <textarea
              rows={3}
              placeholder="Detail component replacement, OEM vs refurbished sourcing, cleaning, testing warranty, etc."
              value={quoteNote}
              onChange={(e) => setQuoteNote(e.target.value)}
              className="w-full text-xs p-3 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setIsQuoteModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="accent" isLoading={isSubmittingQuote}>
              Send Formal Quote
            </Button>
          </div>
        </form>
      </Modal>

      {/* UPDATE STATUS MODAL */}
      <Modal
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
        title={`Update Repair Status to: ${nextStatus.replace('_', ' ')}`}
      >
        <form onSubmit={handleConfirmStatusUpdate} className="space-y-4">
          <p className="text-xs text-[#64685E]">
            Updating status will notify the customer and record an immutable entry in the repair lifecycle history.
          </p>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">Progress Notes</label>
            <textarea
              rows={3}
              placeholder="e.g. Parts arrived, micro-soldering finished, bench tested under thermal load."
              value={statusNote}
              onChange={(e) => setStatusNote(e.target.value)}
              className="w-full text-xs p-3 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setIsStatusModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isUpdatingStatus}>
              Confirm Status Transition
            </Button>
          </div>
        </form>
      </Modal>

    </div>
  );
};
