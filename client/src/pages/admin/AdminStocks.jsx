import { useState, useEffect } from 'react';
import { stockService } from '../../services/dataService';
import { formatCurrency } from '../../utils/helpers';
import Modal from '../../components/common/Modal';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlinePencilSquare, HiOutlineTrash } from 'react-icons/hi2';

const AdminStocks = () => {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStock, setEditingStock] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    companyName: '',
    symbol: '',
    currentPrice: '',
    priceChange: '',
    sector: 'Technology',
    priceHistory: '',
  });

  useEffect(() => {
    fetchStocks();
  }, []);

  const fetchStocks = async () => {
    try {
      const res = await stockService.getStocks();
      setStocks(res.data);
    } catch (error) {
      console.error('Fetch stocks error:', error);
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setEditingStock(null);
    setForm({ companyName: '', symbol: '', currentPrice: '', priceChange: '', sector: 'Technology', priceHistory: '' });
    setModalOpen(true);
  };

  const openEdit = (stock) => {
    setEditingStock(stock);
    setForm({
      companyName: stock.companyName,
      symbol: stock.symbol,
      currentPrice: stock.currentPrice,
      priceChange: stock.priceChange,
      sector: stock.sector || 'Technology',
      priceHistory: stock.priceHistory ? stock.priceHistory.join(', ') : '',
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.companyName || !form.symbol || !form.currentPrice) {
      toast.error('Company name, symbol, and price are required');
      return;
    }

    const parsedHistory = form.priceHistory
      ? form.priceHistory.split(',').map(n => Number(n.trim())).filter(n => !isNaN(n))
      : [];

    setSaving(true);
    try {
      if (editingStock) {
        await stockService.updateStock(editingStock._id, {
          ...form,
          currentPrice: parseFloat(form.currentPrice),
          priceChange: parseFloat(form.priceChange) || 0,
          priceHistory: parsedHistory,
        });
        toast.success('Stock updated');
      } else {
        await stockService.createStock({
          ...form,
          currentPrice: parseFloat(form.currentPrice),
          priceChange: parseFloat(form.priceChange) || 0,
          priceHistory: parsedHistory,
        });
        toast.success('Stock created');
      }
      setModalOpen(false);
      fetchStocks();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? All related portfolio entries will be removed.`)) return;
    try {
      await stockService.deleteStock(id);
      toast.success('Stock deleted');
      setStocks((prev) => prev.filter((s) => s._id !== id));
    } catch (error) {
      toast.error('Delete failed');
    }
  };

  if (loading) return <LoadingSkeleton type="table" rows={5} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Stocks</h1>
          <p className="text-sm text-gray-500 mt-1">{stocks.length} stocks listed</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2" id="add-stock-btn">
          <HiOutlinePlus className="w-4 h-4" />
          Add Stock
        </button>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Company</th>
                <th>Symbol</th>
                <th>Sector</th>
                <th>Current Price</th>
                <th>Change</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {stocks.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-gray-400">
                    No stocks found
                  </td>
                </tr>
              ) : (
                stocks.map((s) => (
                  <tr key={s._id}>
                    <td className="font-medium text-gray-900">{s.companyName}</td>
                    <td>
                      <span className="badge-info">{s.symbol}</span>
                    </td>
                    <td className="text-gray-500">{s.sector}</td>
                    <td className="font-semibold">{formatCurrency(s.currentPrice)}</td>
                    <td>
                      <span
                        className={`text-sm font-medium ${
                          s.priceChange >= 0 ? 'text-emerald-600' : 'text-red-500'
                        }`}
                      >
                        {s.priceChange >= 0 ? '+' : ''}
                        {s.priceChange?.toFixed(2)}%
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => openEdit(s)}
                          className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors"
                          title="Edit"
                        >
                          <HiOutlinePencilSquare className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(s._id, s.companyName)}
                          className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                          title="Delete"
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
        title={editingStock ? 'Edit Stock' : 'Add New Stock'}
        size="md"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
            <input
              type="text"
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              className="input-field"
              placeholder="e.g., Tata Consultancy Services"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Symbol</label>
              <input
                type="text"
                value={form.symbol}
                onChange={(e) => setForm({ ...form, symbol: e.target.value })}
                className="input-field"
                placeholder="e.g., TCS"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Sector</label>
              <select
                value={form.sector}
                onChange={(e) => setForm({ ...form, sector: e.target.value })}
                className="input-field"
              >
                <option value="Technology">Technology</option>
                <option value="IT">IT</option>
                <option value="Banking">Banking</option>
                <option value="Energy">Energy</option>
                <option value="Automobile">Automobile</option>
                <option value="FMCG">FMCG</option>
                <option value="Pharma">Pharma</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Current Price (₹)</label>
              <input
                type="number"
                value={form.currentPrice}
                onChange={(e) => setForm({ ...form, currentPrice: e.target.value })}
                className="input-field"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price Change (%)</label>
              <input
                type="number"
                step="0.01"
                value={form.priceChange}
                onChange={(e) => setForm({ ...form, priceChange: e.target.value })}
                className="input-field"
                placeholder="0.00"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Price History (30 days, comma-separated)</label>
            <textarea
              value={form.priceHistory}
              onChange={(e) => setForm({ ...form, priceHistory: e.target.value })}
              className="input-field h-20 resize-none"
              placeholder="e.g. 100, 105, 102, 110"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={handleSave} disabled={saving} className="btn-primary flex-1">
              {saving ? 'Saving...' : editingStock ? 'Update Stock' : 'Create Stock'}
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

export default AdminStocks;
