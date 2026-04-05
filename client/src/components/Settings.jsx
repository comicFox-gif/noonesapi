import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Save, Loader2, ToggleLeft, ToggleRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchConfig, saveConfig } from '../api';

const EVENT_OPTIONS = [
  { value: 'trade.started', label: 'Trade Started' },
  { value: 'trade.paid', label: 'Trade Paid' },
  { value: 'trade.released', label: 'Trade Released' },
  { value: 'trade.cancelled_or_expired', label: 'Trade Cancelled / Expired' },
  { value: 'trade.dispute_started', label: 'Dispute Started' },
  { value: 'trade.chat_message_received', label: 'Chat Message Received' },
];

export default function Settings() {
  const queryClient = useQueryClient();
  const [localConfig, setLocalConfig] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['config'],
    queryFn: fetchConfig,
  });

  useEffect(() => {
    if (data && !localConfig) setLocalConfig(data);
  }, [data]);

  const save = useMutation({
    mutationFn: saveConfig,
    onSuccess: () => {
      toast.success('Settings saved');
      queryClient.invalidateQueries({ queryKey: ['config'] });
    },
    onError: () => toast.error('Failed to save settings'),
  });

  if (isLoading || !localConfig) {
    return (
      <div className="flex items-center justify-center h-40">
        <Loader2 className="animate-spin text-slate-400" size={22} />
      </div>
    );
  }

  function updateRule(id, field, value) {
    setLocalConfig(prev => ({
      ...prev,
      rules: prev.rules.map(r => (r.id === id ? { ...r, [field]: value } : r)),
    }));
  }

  function addRule() {
    const newRule = {
      id: Date.now().toString(),
      event: 'trade.started',
      message: '',
      enabled: true,
    };
    setLocalConfig(prev => ({ ...prev, rules: [...prev.rules, newRule] }));
  }

  function removeRule(id) {
    setLocalConfig(prev => ({ ...prev, rules: prev.rules.filter(r => r.id !== id) }));
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-white">Settings</h1>
        <p className="text-slate-400 text-sm mt-0.5">Configure auto-messages triggered by webhook events</p>
      </div>

      {/* API Key info */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 mb-6">
        <h2 className="font-semibold text-white text-sm mb-2">API Credentials</h2>
        <p className="text-slate-400 text-xs leading-relaxed">
          Credentials are stored in <code className="text-blue-300">server/.env</code> (copy from{' '}
          <code className="text-blue-300">.env.example</code>). Set{' '}
          <code className="text-blue-300">NOONES_CLIENT_ID</code> and{' '}
          <code className="text-blue-300">NOONES_CLIENT_SECRET</code> from your{' '}
          <a
            href="https://noones.com/developers"
            target="_blank"
            rel="noreferrer"
            className="text-blue-400 hover:underline"
          >
            Noones developer portal
          </a>
          .
        </p>
      </div>

      {/* Auto-messages */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 mb-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-semibold text-white text-sm">Auto-Messages</h2>
            <p className="text-slate-400 text-xs mt-0.5">
              Automatically send messages when trade events occur via webhooks
            </p>
          </div>
          <button
            onClick={() => setLocalConfig(prev => ({ ...prev, enabled: !prev.enabled }))}
            className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${
              localConfig.enabled ? 'text-green-400' : 'text-slate-500'
            }`}
          >
            {localConfig.enabled ? <ToggleRight size={22} /> : <ToggleLeft size={22} />}
            {localConfig.enabled ? 'Enabled' : 'Disabled'}
          </button>
        </div>

        <div className="space-y-3">
          {localConfig.rules.map(rule => (
            <div
              key={rule.id}
              className="border border-slate-700 rounded-lg p-3 space-y-2.5 bg-slate-900/50"
            >
              <div className="flex items-center gap-2">
                {/* Event selector */}
                <select
                  value={rule.event}
                  onChange={e => updateRule(rule.id, 'event', e.target.value)}
                  className="flex-1 bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-lg px-2.5 py-2 focus:border-blue-500 focus:outline-none"
                >
                  {EVENT_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>

                {/* Enable toggle */}
                <button
                  onClick={() => updateRule(rule.id, 'enabled', !rule.enabled)}
                  className={`text-xs px-2.5 py-1.5 rounded-lg border transition-colors ${
                    rule.enabled
                      ? 'bg-green-900/40 text-green-300 border-green-700'
                      : 'bg-slate-700 text-slate-400 border-slate-600'
                  }`}
                >
                  {rule.enabled ? 'On' : 'Off'}
                </button>

                {/* Delete */}
                <button
                  onClick={() => removeRule(rule.id)}
                  className="p-1.5 text-slate-500 hover:text-red-400 transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </div>

              <textarea
                value={rule.message}
                onChange={e => updateRule(rule.id, 'message', e.target.value)}
                placeholder="Message to send automatically when this event fires…"
                rows={2}
                className="w-full bg-slate-800 border border-slate-700 text-slate-200 text-xs px-3 py-2 rounded-lg focus:border-blue-500 focus:outline-none resize-none placeholder-slate-500"
              />
            </div>
          ))}
        </div>

        <button
          onClick={addRule}
          className="mt-3 flex items-center gap-2 text-xs text-slate-400 hover:text-white px-3 py-2 border border-dashed border-slate-700 hover:border-slate-500 rounded-lg w-full justify-center transition-colors"
        >
          <Plus size={14} />
          Add rule
        </button>
      </div>

      <button
        onClick={() => save.mutate(localConfig)}
        disabled={save.isPending}
        className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl text-sm transition-colors disabled:opacity-60"
      >
        {save.isPending ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
        Save Settings
      </button>
    </div>
  );
}
