import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { portfolioService, notificationService } from '../../services/dataService';
import { formatCurrency, formatPercent, getProfitLossColor, generateDayLabels } from '../../utils/helpers';
import LineChart from '../../components/charts/LineChart';
import BarChart from '../../components/charts/BarChart';
import PieChart from '../../components/charts/PieChart';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import {
  HiOutlineBanknotes,
  HiOutlineChartBarSquare,
  HiOutlineArrowTrendingUp,
  HiOutlineWallet,
  HiOutlineBell,
} from 'react-icons/hi2';

const Dashboard = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [summaryRes, notifRes] = await Promise.all([
          portfolioService.getSummary(),
          notificationService.getUserNotifications(),
        ]);
        setSummary(summaryRes.data);
        setNotifications(notifRes.data.slice(0, 5));
      } catch (error) {
        console.error('Dashboard fetch error:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <LoadingSkeleton type="stats" rows={4} />;

  const stats = [
    {
      label: 'Total Investment',
      value: formatCurrency(summary?.totalInvestment),
      icon: HiOutlineBanknotes,
      color: 'bg-blue-50 text-blue-600',
      iconBg: 'bg-blue-100',
    },
    {
      label: 'Current Value',
      value: formatCurrency(summary?.currentValue),
      icon: HiOutlineChartBarSquare,
      color: 'bg-purple-50 text-purple-600',
      iconBg: 'bg-purple-100',
    },
    {
      label: "Today's Profit/Loss",
      value: formatCurrency(summary?.profitLoss),
      icon: HiOutlineArrowTrendingUp,
      color: summary?.profitLoss >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600',
      iconBg: summary?.profitLoss >= 0 ? 'bg-emerald-100' : 'bg-red-100',
      extra: formatPercent(
        summary?.totalInvestment ? (summary?.profitLoss / summary?.totalInvestment) * 100 : 0
      ),
    },
    {
      label: 'Wallet Balance',
      value: formatCurrency(summary?.walletBalance),
      icon: HiOutlineWallet,
      color: 'bg-amber-50 text-amber-600',
      iconBg: 'bg-amber-100',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Card */}
      <div className="bg-gradient-to-r from-primary-600 to-indigo-600 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-white/5 -translate-y-1/2 translate-x-1/3"></div>
        <div className="absolute bottom-0 left-1/2 w-48 h-48 rounded-full bg-white/5 translate-y-1/2"></div>
        <div className="relative">
          <h1 className="text-2xl font-bold mb-1">
            Welcome back, {user?.name?.split(' ')[0]}! 👋
          </h1>
          <p className="text-blue-100 text-sm">
            Here&apos;s how your portfolio is performing today.
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => (
          <div key={idx} className="card group">
            <div className="flex items-start justify-between mb-3">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{stat.label}</p>
              <div className={`p-2 rounded-lg ${stat.iconBg}`}>
                <stat.icon className={`w-4 h-4 ${stat.color.split(' ')[1]}`} />
              </div>
            </div>
            <p className="text-xl font-bold text-gray-900">{stat.value}</p>
            {stat.extra && (
              <p className={`text-xs font-medium mt-1 ${getProfitLossColor(summary?.profitLoss)}`}>
                {stat.extra}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Portfolio Growth */}
        <div className="lg:col-span-2 card">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Portfolio Growth</h3>
          <LineChart
            labels={generateDayLabels(30)}
            data={summary?.growthData || []}
            label="Portfolio Value"
            height={280}
          />
        </div>

        {/* Pie Chart */}
        <div className="card">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Portfolio Allocation</h3>
          <PieChart
            labels={summary?.distribution?.map((d) => d.symbol) || []}
            data={summary?.distribution?.map((d) => d.value) || []}
            height={280}
          />
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 gap-6">
        {/* Stock-wise Profit */}
        <div className="card">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Stock-wise Profit/Loss</h3>
          <BarChart
            labels={summary?.distribution?.map((d) => d.symbol) || []}
            data={summary?.distribution?.map((d) => d.profitLoss) || []}
            label="Profit/Loss"
            height={240}
          />
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
