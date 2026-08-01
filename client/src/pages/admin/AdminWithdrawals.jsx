import { useState, useEffect } from 'react';
import { withdrawalService } from '../../services/dataService';
import { formatCurrency, formatDateTime, getStatusBadge } from '../../utils/helpers';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import toast from 'react-hot-toast';
import { HiOutlineCheckCircle, HiOutlineXCircle } from 'react-icons/hi2';

const AdminWithdrawals = () => {
  const [withdrawals, setWithdrawals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [processing, setProcessing] = useState(null);

  useEffect(() => {
    fetchWithdrawals();
  }, [filter]);

  const fetchWithdrawals = async () => {
    try {
      const res = await withdrawalService.getAllWithdrawals(filter);
      setWithdrawals(res.data);
    } catch (error) {
      console.error('Fetch withdrawals error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleProcess = async (id, status) => {
    setProcessing(id);
    try {
      await withdrawalService.process(id, { status });
      toast.success(`Withdrawal ${status}`);
      fetchWithdrawals();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Process failed');
    } finally {
      setProcessing(null);
    }
  };

  if (loading) return <LoadingSkeleton type="table" rows={5} />;

  const pendingCount = withdrawals.filter((w) => w.status === 'pending').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Withdrawal Requests</h1>
          <p className="text-sm text-gray-500 mt-1">
            {pendingCount} pending request{pendingCount !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex gap-2">
          {['', 'pending', 'approved', 'rejected'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === f
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {f ? f.charAt(0).toUpperCase() + f.slice(1) : 'All'}
            </button>
          ))}
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Amount</th>
                <th>Balance</th>
                <th>Status</th>
                <th>Requested</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {withdrawals.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-12 text-gray-400">
                    No withdrawal requests
                  </td>
                </tr>
              ) : (
                withdrawals.map((w) => (
                  <tr key={w._id}>
                    <td className="font-medium text-gray-900">{w.userId?.name}</td>
                    <td className="text-sm text-gray-500">{w.userId?.email}</td>
                    <td className="font-semibold text-gray-900">{formatCurrency(w.amount)}</td>
                    <td className="text-sm">{formatCurrency(w.userId?.walletBalance)}</td>
                    <td>
                      <span className={getStatusBadge(w.status)}>
                        {w.status.charAt(0).toUpperCase() + w.status.slice(1)}
                      </span>
                    </td>
                    <td className="text-sm text-gray-500">{formatDateTime(w.createdAt)}</td>
                    <td>
                      {w.status === 'pending' ? (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleProcess(w._id, 'approved')}
                            disabled={processing === w._id}
                            className="p-1.5 rounded-lg hover:bg-emerald-50 text-emerald-600 transition-colors"
                            title="Approve"
                          >
                            <HiOutlineCheckCircle className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleProcess(w._id, 'rejected')}
                            disabled={processing === w._id}
                            className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                            title="Reject"
                          >
                            <HiOutlineXCircle className="w-5 h-5" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">
                          {w.processedAt ? formatDateTime(w.processedAt) : '—'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminWithdrawals;
