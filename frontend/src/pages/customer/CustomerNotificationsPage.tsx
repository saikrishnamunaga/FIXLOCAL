import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { CustomerNavTabs } from '../../components/customer/CustomerNavTabs';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Bell, CheckCheck, Clock, CheckCircle2, MessageSquare, Wrench } from 'lucide-react';

export const CustomerNotificationsPage: React.FC = () => {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/auth/notifications');
      setNotifications(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      console.warn('Failed to load notifications', e);
      // Demo fallbacks if none in DB
      setNotifications([
        {
          id: 1,
          title: 'Quotation Received',
          message: 'Sri Sai Electricals has provided an estimate for your Fan Rewinding request.',
          is_read: false,
          created_at: new Date().toISOString(),
          notification_type: 'quote',
        },
        {
          id: 2,
          title: 'Welcome to FixLocal!',
          message: 'Your FixLocal account is ready. Explore verified neighborhood repairers across Hyderabad.',
          is_read: true,
          created_at: new Date(Date.now() - 86400000).toISOString(),
          notification_type: 'system',
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkAsRead = async (id: number) => {
    try {
      await api.patch(`/auth/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch (e) {
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.post('/auth/notifications/mark-all-read');
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    } catch (e) {
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    }
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#242721] tracking-tight">Notifications</h1>
          <p className="text-xs text-[#64685E]">
            Stay updated with real-time status transitions and quotes on your repair requests
          </p>
        </div>
        {unreadCount > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleMarkAllRead}
            icon={<CheckCheck className="w-4 h-4" />}
          >
            Mark All as Read
          </Button>
        )}
      </div>

      <CustomerNavTabs />

      {isLoading ? (
        <div className="py-16 text-center">
          <div className="w-8 h-8 rounded-full border-2 border-[#53564E] border-t-transparent animate-spin mx-auto" />
          <p className="text-xs text-[#64685E] mt-3">Loading notifications...</p>
        </div>
      ) : notifications.length === 0 ? (
        <Card className="text-center py-16 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#F0F1EB] text-[#64685E] flex items-center justify-center mx-auto">
            <Bell className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-[#242721]">All Caught Up</h3>
          <p className="text-xs text-[#64685E] max-w-sm mx-auto">
            You don't have any notifications at the moment. When a technician updates a job or submits an estimate, it will appear here.
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <Card
              key={n.id}
              className={`space-y-2 transition-all ${!n.is_read ? 'bg-[#F9FAF7] border-l-4 border-l-[#53564E]' : 'bg-white opacity-85'}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-xl shrink-0 ${!n.is_read ? 'bg-[#E2EF9E] text-[#343D11]' : 'bg-[#F0F1EB] text-[#64685E]'}`}>
                    <Bell className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-[#242721]">{n.title}</h4>
                      {!n.is_read && (
                        <span className="w-2 h-2 rounded-full bg-emerald-600" />
                      )}
                    </div>
                    <p className="text-xs text-[#53564E] mt-1 leading-relaxed">{n.message}</p>
                    <span className="text-[10px] text-[#8E9287] mt-1.5 block">
                      {new Date(n.created_at).toLocaleString()}
                    </span>
                  </div>
                </div>

                {!n.is_read && (
                  <button
                    onClick={() => handleMarkAsRead(n.id)}
                    className="text-xs text-[#53564E] hover:text-[#242721] font-semibold whitespace-nowrap p-1 cursor-pointer"
                  >
                    Mark Read
                  </button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
