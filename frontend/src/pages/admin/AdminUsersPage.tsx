import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { AdminNavTabs } from '../../components/admin/AdminNavTabs';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Users, CheckCircle2, XCircle, Search, ShieldAlert, ShieldCheck } from 'lucide-react';

export const AdminUsersPage: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/admin/users');
      setUsers(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      console.warn('Failed to load users from API', e);
      // Fallback demo list
      setUsers([
        { id: 1, email: 'admin@fixlocal.in', full_name: 'FixLocal Admin', role: 'admin', is_active: true, email_verified: true, created_at: '2026-10-01' },
        { id: 2, email: 'priya.customer@example.com', full_name: 'Priya Sharma', role: 'customer', is_active: true, email_verified: true, created_at: '2026-10-05' },
        { id: 3, email: 'marcus.vance@example.com', full_name: 'Marcus Vance', role: 'repairer', is_active: true, email_verified: true, created_at: '2026-10-10' },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleStatus = async (userId: number, currentActive: boolean) => {
    try {
      await api.patch(`/admin/users/${userId}/status?is_active=${!currentActive}`);
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, is_active: !currentActive } : u));
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to update user status.');
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-black text-[#242721] tracking-tight">User Account Governance</h1>
        <p className="text-xs text-[#64685E]">
          Inspect registered customers, technicians, and platform moderators across Hyderabad
        </p>
      </div>

      <AdminNavTabs />

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#8E9287] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-xs pl-10 pr-3 py-2.5 rounded-xl bg-white border border-[#E2E5DC] focus:border-[#53564E] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto">
          {['all', 'customer', 'repairer', 'admin'].map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize transition-colors cursor-pointer ${
                roleFilter === r
                  ? 'bg-[#53564E] text-white shadow-2xs'
                  : 'bg-white border border-[#E2E5DC] text-[#53564E] hover:bg-[#F0F1EB]'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Users Table */}
      <Card className="overflow-hidden p-0 border border-[#E2E5DC]">
        {isLoading ? (
          <div className="py-16 text-center text-xs text-[#64685E]">Loading user accounts...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F0F1EB] text-[#53564E] uppercase tracking-wider font-bold border-b border-[#E2E5DC]">
                <tr>
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Email Status</th>
                  <th className="py-3 px-4">Account Status</th>
                  <th className="py-3 px-4">Joined</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8EAE3]">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-[#F7F8F5] transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[#242721]">{u.full_name}</div>
                      <div className="text-[11px] text-[#64685E]">{u.email}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge
                        variant={
                          u.role === 'admin'
                            ? 'accent'
                            : u.role === 'repairer'
                            ? 'verified'
                            : 'default'
                        }
                      >
                        {u.role}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4">
                      {u.email_verified ? (
                        <span className="text-emerald-700 font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                        </span>
                      ) : (
                        <span className="text-amber-700 font-semibold">Unverified</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      {u.is_active ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-bold">
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 text-rose-800 text-[10px] font-bold">
                          Deactivated
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-[#8E9287]">
                      {u.created_at ? new Date(u.created_at).toLocaleDateString() : 'Recent'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {u.role !== 'admin' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className={u.is_active ? 'text-rose-600 hover:bg-rose-50' : 'text-emerald-700 hover:bg-emerald-50'}
                          onClick={() => handleToggleStatus(u.id, u.is_active)}
                        >
                          {u.is_active ? 'Deactivate' : 'Reactivate'}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};
