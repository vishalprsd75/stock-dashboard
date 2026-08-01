import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { withdrawalService } from '../../services/dataService';
import { authService } from '../../services/dataService';
import { formatCurrency, formatDateTime, getStatusBadge } from '../../utils/helpers';
import toast from 'react-hot-toast';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import { HiOutlineBanknotes, HiOutlineWallet } from 'react-icons/hi2';

const Withdraw = () => {
  const { user, updateUser } = useAuth();
  const [amount, setAmount] = useState('');
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await withdrawalService.getMyWithdrawals();
      setHistory(res.data);
    } catch (error) {
      console.error('Withdrawal history error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const num = parseFloat(amount);

    if (!num || num <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    if (num > user.walletBalance) {
      toast.error(`Insufficient balance. Max: ${formatCurrency(user.walletBalance)}`);
      return;
    }

    setSubmitting(true);
    try {
      await withdrawalService.request({ amount: num });
      toast.success('Withdrawal request submitted!');
      setAmount('');
      fetchHistory();
      // Refresh user data
      const meRes = await authService.getMe();
      updateUser(meRes.data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Withdrawal failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSkeleton type="card" rows={2} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Withdraw</h1>
        <p className="text-sm text-gray-500 mt-1">Request a withdrawal from your wallet</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Withdraw Form */}
        <div className="lg:col-span-1 space-y-4">
          {/* Wallet Balance Card */}
          <div className="bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl p-6 text-white">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <HiOutlineWallet className="w-5 h-5" />
              </div>
              <p className="text-sm font-medium text-amber-100">Wallet Balance</p>
            </div>
            <p className="text-3xl font-bold">{formatCurrency(user?.walletBalance)}</p>
          </div>

          {/* Withdraw Form */}
          <div className="card">
            <h3 className="text-sm font-semibold text-gray-900 mb-4">Request Withdrawal</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Amount (₹)</label>
                <div className="relative">
                  <HiOutlineBanknotes className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Enter amount"
                    className="input-field pl-10"
                    min="1"
                    max={user?.walletBalance}
                    id="withdraw-amount"
                  />
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  Max: {formatCurrency(user?.walletBalance)}
                </p>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-full flex items-center justify-center gap-2"
                id="withdraw-submit"
              >
                {submitting ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  'Submit Request'
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Transaction History */}
        <div className="lg:col-span-2 card p-0 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="text-sm font-semibold text-gray-900">Transaction History</h3>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Processed</th>
                </tr>
              </thead>
              <tbody>
                {history.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="text-center py-12 text-gray-400">
                      No transactions yet
                    </td>
                  </tr>
                ) : (
                  history.map((w) => (
                    <tr key={w._id}>
                      <td className="text-sm">{formatDateTime(w.createdAt)}</td>
                      <td className="font-semibold text-gray-900">{formatCurrency(w.amount)}</td>
                      <td>
                        <span className={getStatusBadge(w.status)}>
                          {w.status.charAt(0).toUpperCase() + w.status.slice(1)}
                        </span>
                      </td>
                      <td className="text-sm text-gray-500">
                        {w.processedAt ? formatDateTime(w.processedAt) : '—'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Withdraw;
