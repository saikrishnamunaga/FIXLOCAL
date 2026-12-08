import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Inbox, 
  Wrench, 
  Layers, 
  DollarSign, 
  Star, 
  UserCog 
} from 'lucide-react';

export const RepairerNavTabs: React.FC = () => {
  const tabs = [
    { label: 'Overview', path: '/repairer/dashboard', icon: LayoutDashboard },
    { label: 'Job Requests', path: '/repairer/requests', icon: Inbox },
    { label: 'Active Bookings', path: '/repairer/bookings', icon: Wrench },
    { label: 'Services & Skills', path: '/repairer/services', icon: Layers },
    { label: 'Pricing & Coverage', path: '/repairer/pricing', icon: DollarSign },
    { label: 'Customer Reviews', path: '/repairer/reviews', icon: Star },
    { label: 'Edit Profile', path: '/repairer/profile/edit', icon: UserCog },
  ];

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-[#E2E5DC] text-xs font-semibold">
      {tabs.map((t) => {
        const Icon = t.icon;
        return (
          <NavLink
            key={t.path}
            to={t.path}
            className={({ isActive }) =>
              `flex items-center gap-2 px-4 py-2.5 rounded-2xl whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#53564E] text-white shadow-xs'
                  : 'text-[#64685E] hover:text-[#242721] hover:bg-[#E8EAE3]/60'
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{t.label}</span>
          </NavLink>
        );
      })}
    </div>
  );
};
