import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { X, Unlock, AlertTriangle, CheckCircle, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchTrade, releaseTrade } from '../api';
import ChatPanel from './ChatPanel';

export default function TradeDetail({ tradeHash, onClose }) {
  const [confirmRelease, setConfirmRelease] = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['trade', tradeHash],
    queryFn: () => fetchTrade(tradeHash),
    enabled: !!tradeHash,
  });

  const release = useMutation({
    mutationFn: () => releaseTrade(tradeHash),
    onSuccess: () => {
      toast.success('Coins released successfully!');
      setConfirmRelease(false);
      queryClient.invalidateQueries({ queryKey: ['activeTrades'] });
      queryClient.invalidateQueries({ queryKey: ['trade', tradeHash] });
    },
    onError: (err) => {
      toast.error(`Release failed: ${err.message}`);
      setConfirmRelease(false);
    },
  });

  const trade = data?.data?.trade || data?.trade || data?.data || null;

  return (
    <div className="h-full flex flex-col bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-700">
        <div>
          <h2 className="font-bold text-white">Trade Detail</h2>
          {trade && (
            <p className="text-slate-400 text-xs font-mono mt-0.5">
              {tradeHash}
            </p>
          )}
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
        >
          <X size={17} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {isLoading && (
          <div className="flex items-center justify-center h-32">
            <Loader2 size={22} className="animate-spin text-slate-400" />
          </div>
        )}

        {isError && (
          <div className="p-4 text-red-400 text-sm">Failed to load trade details.</div>
        )}

        {trade && (
          <>
            {/* Trade info */}
            <div className="p-4 space-y-3 border-b border-slate-700">
              <Row label="Partner" value={trade.buyer_username || trade.seller_username || '—'} />
              <Row
                label="Amount"
                value={`${trade.crypto_amount_requested || trade.amount || '—'} ${trade.crypto_currency_code || 'XMR'}`}
              />
              <Row
                label="Fiat"
                value={`${trade.fiat_amount_requested || trade.fiat_amount || '—'} ${trade.fiat_currency_code || trade.currency || ''}`}
              />
              <Row label="Payment" value={trade.offer_payment_method_name || '—'} />
              <Row
                label="Status"
                value={
                  <span className="capitalize text-blue-300">
                    {(trade.status || '').replace(/_/g, ' ')}
                  </span>
                }
              />
            </div>

            {/* Release coins section */}
            <div className="p-4 border-b border-slate-700">
              {!confirmRelease ? (
                <button
                  onClick={() => setConfirmRelease(true)}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-green-600 hover:bg-green-500 text-white font-bold rounded-xl transition-colors text-sm"
                >
                  <Unlock size={17} />
                  Release Coins
                </button>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-start gap-2 p-3 bg-yellow-900/30 border border-yellow-700 rounded-lg">
                    <AlertTriangle size={16} className="text-yellow-400 flex-shrink-0 mt-0.5" />
                    <p className="text-yellow-300 text-xs">
                      This will permanently release crypto to the buyer. Only do this after confirming payment.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setConfirmRelease(false)}
                      className="flex-1 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg text-sm transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => release.mutate()}
                      disabled={release.isPending}
                      className="flex-1 flex items-center justify-center gap-2 py-2 bg-green-600 hover:bg-green-500 text-white font-bold rounded-lg text-sm transition-colors disabled:opacity-60"
                    >
                      {release.isPending ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : (
                        <CheckCircle size={15} />
                      )}
                      Confirm Release
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Chat panel */}
            <ChatPanel tradeHash={tradeHash} />
          </>
        )}
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-slate-400 text-sm flex-shrink-0">{label}</span>
      <span className="text-white text-sm text-right">{value}</span>
    </div>
  );
}
