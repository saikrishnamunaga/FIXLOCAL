import React from 'react';
import { RequestStatus } from '../../types';
import { CheckCircle2, Clock, AlertTriangle, XCircle, Hammer, ShieldCheck } from 'lucide-react';

interface BadgeProps {
  children?: React.ReactNode;
  variant?: 'default' | 'accent' | 'success' | 'warning' | 'danger' | 'info' | 'verified';
  status?: RequestStatus;
  size?: 'sm' | 'md';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  status,
  size = 'md',
  className = '',
}) => {
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-xs font-medium';

  if (status) {
    const statusConfig: Record<RequestStatus, { label: string; bg: string; text: string; icon: React.ReactNode }> = {
      pending: {
        label: 'Pending Review',
        bg: 'bg-amber-100/80 border-amber-200',
        text: 'text-amber-800',
        icon: <Clock className="w-3.5 h-3.5 mr-1" />
      },
      accepted: {
        label: 'Accepted',
        bg: 'bg-blue-100/80 border-blue-200',
        text: 'text-blue-800',
        icon: <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
      },
      quote_provided: {
        label: 'Quote Provided',
        bg: 'bg-purple-100/80 border-purple-200',
        text: 'text-purple-800',
        icon: <Clock className="w-3.5 h-3.5 mr-1" />
      },
      customer_approved: {
        label: 'Customer Approved',
        bg: 'bg-[#E2EF9E]/70 border-[#C9DC6D]',
        text: 'text-[#3E4B18]',
        icon: <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
      },
      in_progress: {
        label: 'Repair In Progress',
        bg: 'bg-emerald-100/80 border-emerald-200',
        text: 'text-emerald-800',
        icon: <Hammer className="w-3.5 h-3.5 mr-1 animate-pulse" />
      },
      completed: {
        label: 'Completed & Tested',
        bg: 'bg-[#53564E] border-[#40433C]',
        text: 'text-[#E2EF9E]',
        icon: <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
      },
      rejected: {
        label: 'Declined',
        bg: 'bg-stone-200 border-stone-300',
        text: 'text-stone-700',
        icon: <XCircle className="w-3.5 h-3.5 mr-1" />
      },
      cancelled: {
        label: 'Cancelled',
        bg: 'bg-rose-100 border-rose-200',
        text: 'text-rose-700',
        icon: <XCircle className="w-3.5 h-3.5 mr-1" />
      },
    };

    const cfg = statusConfig[status] || {
      label: status,
      bg: 'bg-stone-100 border-stone-200',
      text: 'text-stone-700',
      icon: null
    };

    return (
      <span className={`inline-flex items-center rounded-full border ${cfg.bg} ${cfg.text} ${sizeClasses} ${className}`}>
        {cfg.icon}
        {children || cfg.label}
      </span>
    );
  }

  const variantStyles = {
    default: 'bg-[#E8EAE3] text-[#53564E] border-transparent',
    accent: 'bg-[#E2EF9E] text-[#343D11] border-[#D5E583]',
    success: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    warning: 'bg-amber-100 text-amber-800 border-amber-200',
    danger: 'bg-rose-100 text-rose-800 border-rose-200',
    info: 'bg-sky-100 text-sky-800 border-sky-200',
    verified: 'bg-[#E2EF9E]/50 text-[#2B350B] border-[#C9DC6D]/60',
  };

  return (
    <span className={`inline-flex items-center rounded-full border ${variantStyles[variant]} ${sizeClasses} ${className}`}>
      {variant === 'verified' && <ShieldCheck className="w-3.5 h-3.5 mr-1 text-[#465413]" />}
      {children}
    </span>
  );
};
