import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { RefreshCw, AlertCircle } from 'lucide-react';
import { fetchActiveTrades } from '../api';
import TradeCard from './TradeCard';
import TradeDetail from './TradeDetail';

export default function ActiveTrades() {
  const [selectedHash, setSelectedHash] = useState(null);

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['activeTrades'],
    queryFn: fetchActiveTrades,
    refetchInterval: 30000, // auto-refresh every 30s
  });

  const trades = data?.data?.trades || data?.trades || [];

  return (
    <div className="flex gap-6 h-full">
      {/* Left: trade list */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-bold text-white">Active Trades</h1>
            <p className="text-slate-400 text-sm mt-0.5">
              {isLoading ? 'Loading...' : `${trades.length} trade${trades.length !== 1 ? 's' : ''} open`}
            </p>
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

        {isLoading && (
          <div className="grid grid-cols-1 gap-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-28 bg-slate-800 rounded-xl animate-pulse" />
            ))}
          </div>
        )}

        {isError && (
          <div className="flex items-center gap-3 p-4 bg-red-900/30 border border-red-800 rounded-xl text-red-300">
            <AlertCircle size={18} />
            <div>
              <p className="font-medium">Failed to load trades</p>
              <p className="text-sm text-red-400 mt-0.5">{error?.message}</p>
            </div>
          </div>
        )}

        {!isLoading && !isError && trades.length === 0 && (
          <div className="text-center py-16 text-slate-500">
            <p className="text-lg font-medium">No active trades</p>
            <p className="text-sm mt-1">Active trades will appear here automatically.</p>
          </div>
        )}

        {!isLoading && trades.length > 0 && (
          <div className="grid grid-cols-1 gap-3">
            {trades.map(trade => (
              <TradeCard
                key={trade.trade_hash}
                trade={trade}
                isSelected={selectedHash === trade.trade_hash}
                onClick={() =>
                  setSelectedHash(
                    selectedHash === trade.trade_hash ? null : trade.trade_hash
                  )
                }
              />
            ))}
          </div>
        )}
      </div>

      {/* Right: trade detail panel */}
      {selectedHash && (
        <div className="w-96 flex-shrink-0">
          <TradeDetail
            tradeHash={selectedHash}
            onClose={() => setSelectedHash(null)}
          />
        </div>
      )}
    </div>
  );
}
