import { ArrowUpRight, ArrowDownLeft, Clock } from 'lucide-react';

const STATUS_STYLES = {
  active_buying: 'bg-blue-900/40 text-blue-300 border-blue-700',
  active_selling: 'bg-purple-900/40 text-purple-300 border-purple-700',
  paid: 'bg-yellow-900/40 text-yellow-300 border-yellow-700',
  released: 'bg-green-900/40 text-green-300 border-green-700',
  cancelled: 'bg-red-900/40 text-red-300 border-red-700',
};

function timeAgo(timestamp) {
  const seconds = Math.floor((Date.now() - new Date(timestamp).getTime()) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

export default function TradeCard({ trade, isSelected, onClick }) {
  const isBuying = trade.trade_type === 'buy' || trade.status === 'active_buying';
  const statusStyle = STATUS_STYLES[trade.status] || 'bg-slate-700 text-slate-300 border-slate-600';

  return (
    <button
      onClick={onClick}
      className={`w-full text-left p-4 rounded-xl border transition-all ${
        isSelected
          ? 'border-blue-500 bg-slate-800'
          : 'border-slate-700 bg-slate-800 hover:border-slate-500'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        {/* Icon + type */}
        <div className="flex items-center gap-3">
          <div
            className={`p-2 rounded-lg ${
              isBuying ? 'bg-blue-900/40 text-blue-400' : 'bg-purple-900/40 text-purple-400'
            }`}
          >
            {isBuying ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
          </div>
          <div>
            <p className="font-semibold text-white text-sm">
              {trade.buyer_username || trade.seller_username || 'Unknown'}
            </p>
            <p className="text-slate-400 text-xs mt-0.5 font-mono">
              {trade.trade_hash?.substring(0, 12)}…
            </p>
          </div>
        </div>

        {/* Amount + status */}
        <div className="text-right">
          <p className="font-bold text-white text-sm">
            {trade.amount_xmr || trade.crypto_amount_requested || trade.amount || '—'}{' '}
            <span className="text-slate-400 font-normal">{trade.crypto_currency_code || 'XMR'}</span>
          </p>
          <p className="text-slate-300 text-xs mt-0.5">
            {trade.fiat_amount_requested || trade.fiat_amount || ''}{' '}
            {trade.fiat_currency_code || trade.currency || ''}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between mt-3">
        <span
          className={`text-xs px-2 py-0.5 rounded-full border capitalize ${statusStyle}`}
        >
          {(trade.status || '').replace(/_/g, ' ')}
        </span>
        <span className="text-slate-500 text-xs flex items-center gap-1">
          <Clock size={11} />
          {trade.started_at || trade.created_at
            ? timeAgo(trade.started_at || trade.created_at)
            : '—'}
        </span>
      </div>

      {trade.offer_payment_method_name && (
        <p className="text-slate-500 text-xs mt-2 truncate">
          {trade.offer_payment_method_name}
        </p>
      )}
    </button>
  );
}
