import { useState, useEffect } from 'react';
import { userService, withdrawalService, notificationService, portfolioService } from '../../services/dataService';
import { formatCurrency, generateDayLabels } from '../../utils/helpers';
import LineChart from '../../components/charts/LineChart';
import BarChart from '../../components/charts/BarChart';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import {
  HiOutlineUsers,
  HiOutlineBanknotes,
  HiOutlineArrowTrendingUp,
  HiOutlineBell,
  HiOutlineClipboardDocumentCheck,
} from 'react-icons/hi2';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [usersRes, withdrawRes, notifsRes] = await Promise.all([
          userService.getUsers(),
          withdrawalService.getAllWithdrawals(),
          notificationService.getAllNotifications(),
        ]);

        const allUsers = usersRes.data;
        const allWithdrawals = withdrawRes.data;
        const allNotifs = notifsRes.data;

        const totalInvestment = allUsers.reduce((acc, u) => acc + u.totalInvestment, 0);
        const totalProfit = allUsers.reduce((acc, u) => acc + u.profitLoss, 0);
        const pendingWithdrawals = allWithdrawals.filter((w) => w.status === 'pending').length;

        setStats({
          totalUsers: allUsers.length,
          totalInvestment,
          totalProfit,
          pendingWithdrawals,
          notificationsSent: allNotifs.length,
        });
        setUsers(allUsers.slice(0, 5));
      } catch (error) {
        console.error('Admin dashboard error:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <LoadingSkeleton type="stats" rows={4} />;

  const statCards = [
    {
      label: 'Total Users',
      value: stats?.totalUsers || 0,
      icon: HiOutlineUsers,
      color: 'bg-blue-100 text-blue-600',
    },
    {
      label: 'Total Investments',
      value: formatCurrency(stats?.totalInvestment),
      icon: HiOutlineBanknotes,
      color: 'bg-purple-100 text-purple-600',
    },
    {
      label: 'Total Profit',
      value: formatCurrency(stats?.totalProfit),
      icon: HiOutlineArrowTrendingUp,
      color: 'bg-emerald-100 text-emerald-600',
    },
    {
      label: 'Pending Withdrawals',
      value: stats?.pendingWithdrawals || 0,
      icon: HiOutlineClipboardDocumentCheck,
      color: 'bg-amber-100 text-amber-600',
    },
    {
      label: 'Notifications Sent',
      value: stats?.notificationsSent || 0,
      icon: HiOutlineBell,
      color: 'bg-pink-100 text-pink-600',
    },
  ];

  // Simulated user growth data
  const growthLabels = generateDayLabels(12).map((_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - (11 - i));
    return d.toLocaleDateString('en-IN', { month: 'short' });
  });
  const growthData = growthLabels.map((_, i) => Math.floor((stats?.totalUsers || 5) * ((i + 1) / 12) * (0.8 + Math.random() * 0.4)));

  // Portfolio value by user
  const portfolioLabels = users.map((u) => u.name.split(' ')[0]);
  const portfolioValues = users.map((u) => u.currentPortfolioValue);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Overview of the platform</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map((stat, idx) => (
          <div key={idx} className="card">
            <div className={`p-2 rounded-lg inline-flex mb-3 ${stat.color}`}>
              <stat.icon className="w-5 h-5" />
            </div>
            <p className="text-xs text-gray-500 uppercase font-medium">{stat.label}</p>
            <p className="text-xl font-bold text-gray-900 mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">User Growth</h3>
          <LineChart labels={growthLabels} data={growthData} label="Users" height={260} />
        </div>
        <div className="card">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Portfolio Value by User</h3>
          <BarChart labels={portfolioLabels} data={portfolioValues} label="Value" height={260} />
        </div>
      </div>

      {/* Recent Users */}
      <div className="card p-0 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-gray-900">Recent Users</h3>
        </div>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Investment</th>
                <th>Portfolio Value</th>
                <th>P&L</th>
                <th>Wallet</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="font-medium text-gray-900">{u.name}</td>
                  <td className="text-gray-500">{u.email}</td>
                  <td>{formatCurrency(u.totalInvestment)}</td>
                  <td>{formatCurrency(u.currentPortfolioValue)}</td>
                  <td className={u.profitLoss >= 0 ? 'text-emerald-600 font-medium' : 'text-red-500 font-medium'}>
                    {formatCurrency(u.profitLoss)}
                  </td>
                  <td>{formatCurrency(u.walletBalance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
