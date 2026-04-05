import { useQuery } from '@tanstack/react-query';
import { RefreshCw, Zap, AlertCircle } from 'lucide-react';
import { fetchWebhookEvents } from '../api';

const EVENT_COLORS = {
  'trade.started': 'bg-blue-900/40 text-blue-300 border-blue-700',
  'trade.paid': 'bg-yellow-900/40 text-yellow-300 border-yellow-700',
  'trade.released': 'bg-green-900/40 text-green-300 border-green-700',
  'trade.cancelled_or_expired': 'bg-red-900/40 text-red-300 border-red-700',
  'trade.dispute_started': 'bg-orange-900/40 text-orange-300 border-orange-700',
  'trade.chat_message_received': 'bg-slate-700 text-slate-300 border-slate-600',
};

function eventColor(type) {
  return EVENT_COLORS[type] || 'bg-slate-700 text-slate-400 border-slate-600';
}

export default function WebhookEvents() {
  const { data = [], isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: ['webhookEvents'],
    queryFn: () => fetchWebhookEvents(100),
    refetchInterval: 15000,
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-white">Webhook Events</h1>
          <p className="text-slate-400 text-sm mt-0.5">
            Real-time events received from Noones · auto-refreshes every 15s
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

      {/* Webhook URL hint */}
      <div className="mb-5 p-4 bg-slate-800 border border-slate-700 rounded-xl text-sm">
        <p className="text-slate-300 font-medium mb-1 flex items-center gap-2">
          <Zap size={14} className="text-yellow-400" />
          Webhook endpoint
        </p>
        <code className="text-blue-300 text-xs">
          POST {window.location.origin.replace('5173', '3001')}/api/webhooks
        </code>
        <p className="text-slate-500 text-xs mt-2">
          Register this URL in your Noones developer portal. Use ngrok or similar to expose it publicly.
        </p>
      </div>

      {isLoading && (
        <div className="space-y-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-16 bg-slate-800 rounded-lg animate-pulse" />
          ))}
        </div>
      )}

      {isError && (
        <div className="flex items-center gap-3 p-4 bg-red-900/30 border border-red-800 rounded-xl text-red-300">
          <AlertCircle size={18} />
          <p>Failed to load webhook events.</p>
        </div>
      )}

      {!isLoading && data.length === 0 && (
        <div className="text-center py-16 text-slate-500">
          <Zap size={32} className="mx-auto mb-3 opacity-30" />
          <p className="text-lg font-medium">No events yet</p>
          <p className="text-sm mt-1">Webhook events will appear here when received.</p>
        </div>
      )}

      {data.length > 0 && (
        <div className="space-y-2">
          {data.map(event => (
            <div
              key={event.id}
              className="bg-slate-800 border border-slate-700 rounded-xl p-4"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full border font-medium ${eventColor(event.type)}`}
                  >
                    {event.type || 'unknown'}
                  </span>
                  {event.trade_hash && (
                    <span className="text-slate-400 font-mono text-xs">
                      {event.trade_hash.substring(0, 12)}…
                    </span>
                  )}
                </div>
                <span className="text-slate-500 text-xs flex-shrink-0">
                  {new Date(event.receivedAt).toLocaleTimeString()}
                </span>
              </div>

              {event.payload && Object.keys(event.payload).length > 1 && (
                <details className="mt-2">
                  <summary className="text-slate-500 text-xs cursor-pointer hover:text-slate-400">
                    View payload
                  </summary>
                  <pre className="mt-2 text-xs text-slate-400 bg-slate-900 rounded p-3 overflow-x-auto">
                    {JSON.stringify(event.payload, null, 2)}
                  </pre>
                </details>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
