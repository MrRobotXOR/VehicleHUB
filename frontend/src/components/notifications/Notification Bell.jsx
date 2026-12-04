import { useState, useEffect, useRef } from 'react';
import { Bell, CheckCircle2, XCircle, MessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '@/services/api';

const NotificationBell = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    fetchNotifications();
  }, []);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setIsOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await api.get('/notifications?read=false');
      const data = response.data;
      
      if (data.success) {
        setNotifications(data.data.notifications);
        setUnreadCount(data.data.pagination.total);
      }
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      const response = await api.patch(`/notifications/${notificationId}/read`);
      const data = response.data;
      
      if (data.success) {
        setNotifications(prev => prev.map(n => n.id === notificationId ? { ...n, read: true } : n));
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'enquiry_created':
        return <MessageSquare className="h-4 w-4 text-indigo-600" />;
      case 'enquiry_status_changed':
        return <CheckCircle2 className="h-4 w-4 text-green-600" />;
      case 'admin_message_to_customer':
        return <CheckCircle2 className="h-4 w-4 text-blue-600" />;
      case 'admin_message_to_owner':
        return <CheckCircle2 className="h-4 w-4 text-purple-600" />;
      default:
        return <Bell className="h-4 w-4 text-gray-600" />;
    }
  };

  if (unreadCount === 0 && notifications.length === 0) {
    return (
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-neutral-600 hover:text-neutral-900 rounded-md hover:bg-neutral-50"
        aria-label="Notifications"
      >
        <Bell className="h-5 w-5" />
      </button>
    );
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-neutral-600 hover:text-neutral-900 rounded-md hover:bg-neutral-50"
        aria-label="Notifications"
        aria-expanded={isOpen}
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-lg border border-neutral-200 shadow-lg z-50 py-2 max-h-[600px] overflow-y-auto">
          <div className="px-4 py-3 border-b border-neutral-100 flex justify-between items-center">
            <h3 className="text-sm font-semibold text-neutral-900">Notifications</h3>
            <button
              onClick={() => {
                setNotifications([]);
                setUnreadCount(0);
              }}
              className="text-xs text-indigo-600 hover:text-indigo-700"
            >
              Mark all as read
            </button>
          </div>

          {notifications.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-neutral-500">
              No new notifications
            </div>
          ) : (
            <div className="divide-y divide-neutral-100">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`px-4 py-3 hover:bg-neutral-50 transition-colors ${
                    !notification.read ? 'bg-indigo-50/50' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-0.5">
                      {getIcon(notification.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-neutral-900">
                        {notification.title}
                      </p>
                      <p className="text-sm text-neutral-600 mt-0.5">
                        {notification.message}
                      </p>
                      <p className="text-xs text-neutral-400 mt-2">
                        {new Date(notification.createdAt).toLocaleDateString()} {new Date(notification.createdAt).toLocaleTimeString()}
                      </p>
                    </div>
                    {!notification.read && (
                      <button
                        onClick={() => handleMarkAsRead(notification.id)}
                        className="text-xs text-indigo-600 hover:text-indigo-700 flex-shrink-0"
                      >
                        Mark read
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
