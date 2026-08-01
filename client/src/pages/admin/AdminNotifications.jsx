import { useState, useEffect } from 'react';
import { notificationService, userService } from '../../services/dataService';
import { formatDateTime } from '../../utils/helpers';
import Modal from '../../components/common/Modal';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlinePencilSquare, HiOutlineTrash } from 'react-icons/hi2';

const AdminNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingNotif, setEditingNotif] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: '', message: '', targetUser: '' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [notifsRes, usersRes] = await Promise.all([
        notificationService.getAllNotifications(),
        userService.getUsers(),
      ]);
      setNotifications(notifsRes.data);
      setUsers(usersRes.data);
    } catch (error) {
      console.error('Fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setEditingNotif(null);
    setForm({ title: '', message: '', targetUser: '' });
    setModalOpen(true);
  };

  const openEdit = (n) => {
    setEditingNotif(n);
    setForm({
      title: n.title,
      message: n.message,
      targetUser: n.targetUser?._id || '',
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.title || !form.message) {
      toast.error('Title and message are required');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: form.title,
        message: form.message,
        targetUser: form.targetUser || null,
      };

      if (editingNotif) {
        await notificationService.updateNotification(editingNotif._id, payload);
        toast.success('Notification updated');
      } else {
        await notificationService.createNotification(payload);
        toast.success('Notification sent!');
      }
      setModalOpen(false);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this notification?')) return;
    try {
      await notificationService.deleteNotification(id);
      toast.success('Notification deleted');
      setNotifications((prev) => prev.filter((n) => n._id !== id));
    } catch (error) {
      toast.error('Delete failed');
    }
  };

  if (loading) return <LoadingSkeleton type="table" rows={5} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
          <p className="text-sm text-gray-500 mt-1">{notifications.length} notifications sent</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2" id="create-notification-btn">
          <HiOutlinePlus className="w-4 h-4" />
          Create Notification
        </button>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Message</th>
                <th>Target</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {notifications.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-12 text-gray-400">
                    No notifications
                  </td>
                </tr>
              ) : (
                notifications.map((n) => (
                  <tr key={n._id}>
                    <td className="font-medium text-gray-900">{n.title}</td>
                    <td className="text-sm text-gray-500 max-w-xs truncate">{n.message}</td>
                    <td>
                      <span className={n.targetUser ? 'badge-info' : 'badge-success'}>
                        {n.targetUser ? n.targetUser.name || n.targetUser.email : 'All Users'}
                      </span>
                    </td>
                    <td className="text-sm text-gray-500">{formatDateTime(n.createdAt)}</td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => openEdit(n)}
                          className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors"
                        >
                          <HiOutlinePencilSquare className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(n._id)}
                          className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                        >
                          <HiOutlineTrash className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingNotif ? 'Edit Notification' : 'Create Notification'}
        size="md"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="input-field"
              placeholder="Notification title"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
            <textarea
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="input-field h-24 resize-none"
              placeholder="Write your notification message..."
            ></textarea>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Send To</label>
            <select
              value={form.targetUser}
              onChange={(e) => setForm({ ...form, targetUser: e.target.value })}
              className="input-field"
            >
              <option value="">All Users</option>
              {users.map((u) => (
                <option key={u._id} value={u._id}>
                  {u.name} ({u.email})
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={handleSave} disabled={saving} className="btn-primary flex-1">
              {saving ? 'Saving...' : editingNotif ? 'Update' : 'Send Notification'}
            </button>
            <button onClick={() => setModalOpen(false)} className="btn-secondary flex-1">
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminNotifications;
