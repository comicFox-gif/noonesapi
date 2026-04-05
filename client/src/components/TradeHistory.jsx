import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { RefreshCw, AlertCircle, TrendingUp, TrendingDown } from 'lucide-react';
import { fetchHistory } from '../api';

const CURRENCIES = ['', 'USD', 'EUR', 'GBP', 'CAD', 'AUD', 'NGN', 'GHS', 'KES', 'ZAR'];

export default function TradeHistory() {
  const [currency, setCurrency] = useState('');
  const [limit, setLimit] = useState('50');

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['history', currency, limit],
    queryFn: () => fetchHistory({ currency: currency || undefined, limit }),
  });

  const trades = Array.isArray(data) ? data : (data?.trades || []);

  const totalBTC = trades.reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);
  const buys = trades.filter(t => t.type === 'buy').length;
  const sells = trades.filter(t => t.type === 'sell').length;

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-white">Trade History</h1>
          <p className="text-slate-400 text-sm mt-0.5">Completed trades (excludes last 24h)</p>
        </div>
        <button
          onClick={() => refetch()}
          disabled={isFetching}
          className="flex items-center gap-2 px-3 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-sm text-slate-300 transition-colors disabled:opacity-50"
        >
          <RefreshCw size={15} className={isFetching ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-5">
        <div>
          <label className="text-xs text-slate-400 block mb-1">Currency</label>
          <select
            value={currency}
            onChange={e => setCurrency(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-slate-200 text-sm rounded-lg px-3 py-2 focus:border-blue-500 focus:outline-none"
          >
            {CURRENCIES.map(c => (
              <option key={c} value={c}>{c || 'All'}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs text-slate-400 block mb-1">Limit</label>
          <select
            value={limit}
            onChange={e => setLimit(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-slate-200 text-sm rounded-lg px-3 py-2 focus:border-blue-500 focus:outline-none"
          >
            {['10', '25', '50', '100'].map(v => (
              <option key={v} value={v}>{v}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Stats */}
      {!isLoading && trades.length > 0 && (
        <div className="grid grid-cols-3 gap-3 mb-5">
          <StatCard label="Total Trades" value={trades.length} />
          <StatCard label="Buy Trades" value={buys} icon={<TrendingDown size={14} className="text-green-400" />} />
          <StatCard label="Sell Trades" value={sells} icon={<TrendingUp size={14} className="text-red-400" />} />
        </div>
      )}

      {isLoading && (
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-12 bg-slate-800 rounded-lg animate-pulse" />
          ))}
        </div>
      )}

      {isError && (
        <div className="flex items-center gap-3 p-4 bg-red-900/30 border border-red-800 rounded-xl text-red-300">
          <AlertCircle size={18} />
          <div>
            <p className="font-medium">Failed to load history</p>
            <p className="text-sm text-red-400 mt-0.5">{error?.message}</p>
          </div>
        </div>
      )}

      {!isLoading && !isError && trades.length === 0 && (
        <div className="text-center py-16 text-slate-500">
          <p className="text-lg font-medium">No completed trades</p>
          <p className="text-sm mt-1">Trade history will appear here.</p>
        </div>
      )}

      {!isLoading && trades.length > 0 && (
        <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700 text-left">
                <th className="px-4 py-3 text-slate-400 font-medium">ID</th>
                <th className="px-4 py-3 text-slate-400 font-medium">Type</th>
                <th className="px-4 py-3 text-slate-400 font-medium">Amount (BTC)</th>
                <th className="px-4 py-3 text-slate-400 font-medium">Price</th>
                <th className="px-4 py-3 text-slate-400 font-medium">Currency</th>
                <th className="px-4 py-3 text-slate-400 font-medium">Payment</th>
                <th className="px-4 py-3 text-slate-400 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {trades.map((trade, i) => (
                <tr
                  key={trade.id || i}
                  className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors"
                >
                  <td className="px-4 py-3 text-slate-400 font-mono text-xs">{trade.id}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full capitalize ${
                        trade.type === 'buy'
                          ? 'bg-green-900/40 text-green-300'
                          : 'bg-red-900/40 text-red-300'
                      }`}
                    >
                      {trade.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-white font-mono">{trade.amount}</td>
                  <td className="px-4 py-3 text-slate-300">{trade.price}</td>
                  <td className="px-4 py-3 text-slate-300">{trade.currency}</td>
                  <td className="px-4 py-3 text-slate-400 text-xs max-w-[140px] truncate" title={trade.payment_method}>
                    {trade.payment_method}
                  </td>
                  <td className="px-4 py-3 text-slate-400 text-xs">
                    {trade.date
                      ? new Date(parseInt(trade.date) * 1000).toLocaleDateString()
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, icon }) {
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-4">
      <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
        {icon}
        {label}
      </div>
      <p className="text-white font-bold text-xl">{value}</p>
    </div>
  );
}
