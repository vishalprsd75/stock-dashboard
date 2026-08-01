import { useState, useEffect, useMemo } from 'react';
import { portfolioService } from '../../services/dataService';
import { formatCurrency, getProfitLossColor, getProfitLossBg, generateDayLabels } from '../../utils/helpers';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import Modal from '../../components/common/Modal';
import LineChart from '../../components/charts/LineChart';
import { HiOutlineMagnifyingGlass, HiOutlineFunnel, HiOutlineChevronUpDown } from 'react-icons/hi2';

const Holdings = () => {
  const [portfolio, setPortfolio] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [filterProfit, setFilterProfit] = useState('all'); // all, profit, loss
  const [selectedStock, setSelectedStock] = useState(null);
  const [stockChartData, setStockChartData] = useState([]);

  useEffect(() => {
    const fetchPortfolio = async () => {
      try {
        const res = await portfolioService.getPortfolio();
        setPortfolio(res.data);
      } catch (error) {
        console.error('Portfolio fetch error:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchPortfolio();
  }, []);

  const processed = useMemo(() => {
    let result = [...portfolio];

    // Search
    if (search) {
      const s = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.stockId?.companyName?.toLowerCase().includes(s) ||
          p.stockId?.symbol?.toLowerCase().includes(s)
      );
    }

    // Filter
    if (filterProfit === 'profit') {
      result = result.filter((p) => p.profitLoss >= 0);
    } else if (filterProfit === 'loss') {
      result = result.filter((p) => p.profitLoss < 0);
    }

    // Sort
    result.sort((a, b) => {
      let valA, valB;
      switch (sortBy) {
        case 'name':
          valA = a.stockId?.companyName || '';
          valB = b.stockId?.companyName || '';
          return sortOrder === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
        case 'profitLoss':
          valA = a.profitLoss;
          valB = b.profitLoss;
          break;
        case 'currentValue':
          valA = a.currentValue;
          valB = b.currentValue;
          break;
        case 'quantity':
          valA = a.quantity;
          valB = b.quantity;
          break;
        default:
          return 0;
      }
      return sortOrder === 'asc' ? valA - valB : valB - valA;
    });

    return result;
  }, [portfolio, search, sortBy, sortOrder, filterProfit]);

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const totals = useMemo(() => {
    return portfolio.reduce(
      (acc, p) => ({
        invested: acc.invested + p.investedAmount,
        current: acc.current + p.currentValue,
        pl: acc.pl + p.profitLoss,
      }),
      { invested: 0, current: 0, pl: 0 }
    );
  }, [portfolio]);

  const handleRowClick = (p) => {
    setSelectedStock(p);
    const data = p.stockId?.priceHistory?.length === 30
      ? p.stockId.priceHistory
      : Array(30).fill(p.currentPrice); // Fallback if no history
    setStockChartData(data);
  };

  if (loading) return <LoadingSkeleton type="table" rows={6} />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Holdings</h1>
        <p className="text-sm text-gray-500 mt-1">Track all your stock holdings</p>
      </div>

      {/* Summary strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card-compact">
          <p className="text-xs text-gray-500 uppercase">Total Invested</p>
          <p className="text-lg font-bold text-gray-900">{formatCurrency(totals.invested)}</p>
        </div>
        <div className="card-compact">
          <p className="text-xs text-gray-500 uppercase">Current Value</p>
          <p className="text-lg font-bold text-gray-900">{formatCurrency(totals.current)}</p>
        </div>
        <div className="card-compact">
          <p className="text-xs text-gray-500 uppercase">Total P&L</p>
          <p className={`text-lg font-bold ${getProfitLossColor(totals.pl)}`}>
            {formatCurrency(totals.pl)}
          </p>
        </div>
      </div>

      {/* Search, Filter, Sort */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <HiOutlineMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search stocks..."
            className="input-field pl-10"
            id="portfolio-search"
          />
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <HiOutlineFunnel className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <select
              value={filterProfit}
              onChange={(e) => setFilterProfit(e.target.value)}
              className="input-field pl-9 pr-8 appearance-none cursor-pointer"
              id="portfolio-filter"
            >
              <option value="all">All</option>
              <option value="profit">Profit</option>
              <option value="loss">Loss</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th
                  className="cursor-pointer select-none"
                  onClick={() => handleSort('name')}
                >
                  <span className="flex items-center gap-1">
                    Stock <HiOutlineChevronUpDown className="w-3 h-3" />
                  </span>
                </th>
                <th
                  className="cursor-pointer select-none"
                  onClick={() => handleSort('quantity')}
                >
                  <span className="flex items-center gap-1">
                    Qty <HiOutlineChevronUpDown className="w-3 h-3" />
                  </span>
                </th>
                <th>Buy Price</th>
                <th>Current Price</th>
                <th>Invested</th>
                <th
                  className="cursor-pointer select-none"
                  onClick={() => handleSort('currentValue')}
                >
                  <span className="flex items-center gap-1">
                    Current Value <HiOutlineChevronUpDown className="w-3 h-3" />
                  </span>
                </th>
                <th
                  className="cursor-pointer select-none"
                  onClick={() => handleSort('profitLoss')}
                >
                  <span className="flex items-center gap-1">
                    P&L <HiOutlineChevronUpDown className="w-3 h-3" />
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {processed.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-12 text-gray-400">
                    No stocks found
                  </td>
                </tr>
              ) : (
                processed.map((p) => (
                  <tr key={p._id} onClick={() => handleRowClick(p)} className="cursor-pointer hover:bg-gray-50 transition-colors">
                    <td>
                      <div>
                        <p className="font-medium text-gray-900">{p.stockId?.companyName}</p>
                        <p className="text-xs text-gray-400">{p.stockId?.symbol}</p>
                      </div>
                    </td>
                    <td className="font-medium">{p.quantity}</td>
                    <td>{formatCurrency(p.buyPrice)}</td>
                    <td>{formatCurrency(p.currentPrice)}</td>
                    <td>{formatCurrency(p.investedAmount)}</td>
                    <td className="font-medium">{formatCurrency(p.currentValue)}</td>
                    <td>
                      <span className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-semibold ${getProfitLossBg(p.profitLoss)}`}>
                        {p.profitLoss >= 0 ? '+' : ''}{formatCurrency(p.profitLoss)}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live Market Modal */}
      <Modal isOpen={!!selectedStock} onClose={() => setSelectedStock(null)} title={`${selectedStock?.stockId?.companyName} Live Market`} size="lg">
        {selectedStock && (
          <div>
            <div className="flex justify-between mb-6">
              <div>
                <p className="text-sm text-gray-500">Current Price</p>
                <p className="text-xl font-bold text-gray-900">{formatCurrency(selectedStock.currentPrice)}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">Your P&L</p>
                <p className={`text-lg font-bold ${getProfitLossColor(selectedStock.profitLoss)}`}>
                  {formatCurrency(selectedStock.profitLoss)}
                </p>
              </div>
            </div>
            <LineChart labels={generateDayLabels(30)} data={stockChartData} label={`${selectedStock.stockId?.symbol} Price`} height={300} />
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Holdings;
