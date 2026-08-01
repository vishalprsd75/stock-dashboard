import { useState, useEffect } from 'react';
import { notificationService } from '../../services/dataService';
import { formatDateTime } from '../../utils/helpers';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import toast from 'react-hot-toast';
import { HiOutlineBell, HiOutlineCheckCircle } from 'react-icons/hi2';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await notificationService.getUserNotifications();
      setNotifications(res.data);
    } catch (error) {
      console.error('Notifications error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
    } catch (error) {
      toast.error('Failed to mark as read');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const unread = notifications.filter((n) => !n.isRead);
      await Promise.all(unread.map((n) => notificationService.markAsRead(n._id)));
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      toast.success('All marked as read');
    } catch (error) {
      toast.error('Failed to mark all as read');
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  if (loading) return <LoadingSkeleton type="card" rows={4} />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            Notifications
            {unreadCount > 0 && (
              <span className="bg-primary-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {unreadCount}
              </span>
            )}
          </h1>
          <p className="text-sm text-gray-500 mt-1">Stay updated with latest alerts</p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllRead}
            className="btn-secondary text-sm flex items-center gap-1.5"
          >
            <HiOutlineCheckCircle className="w-4 h-4" />
            Mark all read
          </button>
        )}
      </div>

      <div className="space-y-3">
        {notifications.length === 0 ? (
          <div className="card text-center py-16">
            <HiOutlineBell className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-400">No notifications yet</p>
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n._id}
              className={`card flex items-start gap-4 cursor-pointer ${
                !n.isRead ? 'border-l-4 border-l-primary-500 bg-blue-50/30' : ''
              }`}
              onClick={() => !n.isRead && handleMarkAsRead(n._id)}
            >
              <div
                className={`p-2.5 rounded-xl flex-shrink-0 ${
                  n.isRead ? 'bg-gray-100' : 'bg-primary-100'
                }`}
              >
                <HiOutlineBell
                  className={`w-5 h-5 ${n.isRead ? 'text-gray-400' : 'text-primary-600'}`}
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h3 className={`text-sm font-semibold ${n.isRead ? 'text-gray-600' : 'text-gray-900'}`}>
                    {n.title}
                  </h3>
                  <span className="text-xs text-gray-400 flex-shrink-0 ml-2">
                    {formatDateTime(n.createdAt)}
                  </span>
                </div>
                <p className={`text-sm ${n.isRead ? 'text-gray-400' : 'text-gray-600'}`}>
                  {n.message}
                </p>
                {!n.isRead && (
                  <span className="inline-block mt-2 text-xs text-primary-600 font-medium">
                    Click to mark as read
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Notifications;
