import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  BarChart3, 
  Users, 
  Wrench, 
  ShieldCheck, 
  Layers, 
  FileText 
} from 'lucide-react';

export const AdminNavTabs: React.FC = () => {
  const tabs = [
    { label: 'Overview', path: '/admin/dashboard', icon: BarChart3 },
    { label: 'User Accounts', path: '/admin/users', icon: Users },
    { label: 'Repairers Directory', path: '/admin/repairers', icon: Wrench },
    { label: 'Verifications Queue', path: '/admin/verifications', icon: ShieldCheck },
    { label: 'Categories', path: '/admin/categories', icon: Layers },
    { label: 'Audit & Reports', path: '/admin/reports', icon: FileText },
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
