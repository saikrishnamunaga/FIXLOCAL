import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { dataStore } from '../../services/dataStore';
import { RepairRequest, RequestStatus } from '../../types';
import { RepairerNavTabs } from '../../components/repairer/RepairerNavTabs';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { Wrench, CheckCircle2, Clock, Phone, MapPin, AlertCircle, ArrowRight } from 'lucide-react';

export const RepairerBookingsPage: React.FC = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState<RepairRequest[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<RepairRequest | null>(null);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [targetStatus, setTargetStatus] = useState<RequestStatus>('in_progress');
  const [statusNote, setStatusNote] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    loadJobs();
  }, []);

  const loadJobs = async () => {
    const all = await dataStore.getRequests();
    setRequests(all);
  };

  const handleOpenStatusModal = (req: RepairRequest, status: RequestStatus) => {
    setSelectedRequest(req);
    setTargetStatus(status);
    setStatusNote('');
    setIsStatusModalOpen(true);
  };

  const handleConfirmStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequest) return;

    setIsUpdating(true);
    try {
      await dataStore.updateRequestStatus(
        selectedRequest.id,
        targetStatus,
        statusNote || `Technician transitioned job status to ${targetStatus.replace('_', ' ')}`,
        user?.full_name || 'Technician'
      );
      await loadJobs();
      setIsStatusModalOpen(false);
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to update job status.');
    } finally {
      setIsUpdating(false);
    }
  };

  const activeJobs = requests.filter(r => !['cancelled', 'rejected'].includes(r.status));

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-black text-[#242721] tracking-tight">Active Repair Bookings</h1>
        <p className="text-xs text-[#64685E]">
          Manage ongoing repair diagnostics, work in progress, and mark jobs completed
        </p>
      </div>

      <RepairerNavTabs />

      {activeJobs.length === 0 ? (
        <Card className="text-center py-16 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#F0F1EB] text-[#64685E] flex items-center justify-center mx-auto">
            <Wrench className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-[#242721]">No Active Bookings</h3>
          <p className="text-xs text-[#64685E] max-w-sm mx-auto">
            When customers approve your quotations, active repair tickets will appear here for progress tracking.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {activeJobs.map((job) => (
            <Card key={job.id} hoverEffect className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E8EAE3]">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-[#53564E] bg-[#F0F1EB] px-2 py-0.5 rounded-md">
                    {job.reference_no}
                  </span>
                  <h3 className="text-base font-bold text-[#242721]">{job.item_name}</h3>
                </div>
                <Badge
                  variant={
                    job.status === 'completed'
                      ? 'success'
                      : job.status === 'in_progress'
                      ? 'accent'
                      : 'warning'
                  }
                >
                  {job.status.replace('_', ' ')}
                </Badge>
              </div>

              <p className="text-xs text-[#53564E]">{job.damage_description}</p>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-[#64685E]">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#8E9287]" />
                    <span>{job.location_city}</span>
                  </div>
                  <span>&bull;</span>
                  <span>Customer: <strong className="text-[#242721]">{job.customer_name}</strong> ({job.customer_phone})</span>
                </div>

                <div className="flex items-center gap-2">
                  {job.status === 'customer_approved' && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleOpenStatusModal(job, 'in_progress')}
                    >
                      Start Work
                    </Button>
                  )}
                  {job.status === 'in_progress' && (
                    <Button
                      variant="accent"
                      size="sm"
                      onClick={() => handleOpenStatusModal(job, 'completed')}
                    >
                      Mark Completed
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Status Update Modal */}
      <Modal
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
        title={`Update Status: ${selectedRequest?.item_name}`}
      >
        <form onSubmit={handleConfirmStatus} className="space-y-4">
          <div className="p-3 bg-[#F0F1EB] rounded-xl text-xs space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#8E9287] block">New Target Status</span>
            <span className="font-bold text-[#242721] capitalize text-sm">{targetStatus.replace('_', ' ')}</span>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">
              Work Completed / Transition Notes
            </label>
            <textarea
              rows={3}
              placeholder="e.g. Copper winding replaced and insulation tested under 220V load. Ready for pickup."
              value={statusNote}
              onChange={(e) => setStatusNote(e.target.value)}
              className="w-full text-xs p-2.5 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setIsStatusModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isUpdating}>
              Confirm Status Transition
            </Button>
          </div>
        </form>
      </Modal>

    </div>
  );
};
