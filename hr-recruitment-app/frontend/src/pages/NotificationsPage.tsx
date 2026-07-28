import React, { useEffect, useState } from 'react';
import { notificationsAPI } from '../services/api';
import type { Notification } from '../types';
import { Bell, CheckCheck, Info } from 'lucide-react';

const NotificationsPage: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      const res = await notificationsAPI.getNotifications();
      setNotifications(res.data.data || res.data);
    } catch {
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchNotifications(); }, []);

  const markRead = async (id: string) => {
    await notificationsAPI.markAsRead(id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, readStatus: true } : n));
  };

  const markAllRead = async () => {
    await notificationsAPI.markAllAsRead();
    setNotifications(prev => prev.map(n => ({ ...n, readStatus: true })));
  };

  const unread = notifications.filter(n => !n.readStatus).length;

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
          {unread > 0 && <p className="text-sm text-gray-500 mt-1">{unread} unread</p>}
        </div>
        {unread > 0 && (
          <button onClick={markAllRead} className="flex items-center gap-1.5 text-sm text-primary-600 hover:text-primary-700 font-medium">
            <CheckCheck className="w-4 h-4" />Mark all read
          </button>
        )}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 p-4 animate-pulse h-16" />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-20">
          <Bell className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900">No notifications</h3>
          <p className="text-gray-500 mt-1">You're all caught up!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map(n => (
            <div
              key={n.id}
              onClick={() => !n.readStatus && markRead(n.id)}
              className={`flex items-start gap-3 p-4 rounded-xl border transition-colors cursor-pointer ${n.readStatus ? 'bg-white border-gray-200 text-gray-500' : 'bg-blue-50 border-blue-100 text-gray-900 hover:bg-blue-100'}`}
            >
              <div className={`mt-0.5 p-1.5 rounded-lg ${n.readStatus ? 'bg-gray-100' : 'bg-blue-100'}`}>
                <Info className={`w-3.5 h-3.5 ${n.readStatus ? 'text-gray-400' : 'text-blue-500'}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm">{n.message}</p>
                <p className="text-xs text-gray-400 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
              </div>
              {!n.readStatus && <span className="w-2 h-2 bg-blue-500 rounded-full mt-1.5 flex-shrink-0" />}
            </div>
          ))}
        </div>
      )}
    </main>
  );
};

export default NotificationsPage;
