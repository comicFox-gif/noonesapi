import { useState, useRef, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Send, Loader2, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchChat, sendMessage, fetchConfig } from '../api';

export default function ChatPanel({ tradeHash }) {
  const [text, setText] = useState('');
  const bottomRef = useRef(null);
  const queryClient = useQueryClient();

  const { data: chatData, isLoading } = useQuery({
    queryKey: ['chat', tradeHash],
    queryFn: () => fetchChat(tradeHash),
    refetchInterval: 10000,
    enabled: !!tradeHash,
  });

  const { data: configData } = useQuery({
    queryKey: ['config'],
    queryFn: fetchConfig,
  });

  const send = useMutation({
    mutationFn: (message) => sendMessage(tradeHash, message),
    onSuccess: () => {
      setText('');
      queryClient.invalidateQueries({ queryKey: ['chat', tradeHash] });
    },
    onError: (err) => toast.error(`Failed to send: ${err.message}`),
  });

  const messages = chatData?.data?.messages || chatData?.messages || [];
  const templates = (configData?.rules || []).filter(r => r.enabled);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  function handleSend() {
    const msg = text.trim();
    if (!msg) return;
    send.mutate(msg);
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="flex flex-col h-80">
      {/* Title */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-700">
        <MessageSquare size={15} className="text-slate-400" />
        <span className="text-sm font-medium text-slate-300">Trade Chat</span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {isLoading && (
          <div className="flex justify-center py-4">
            <Loader2 size={18} className="animate-spin text-slate-500" />
          </div>
        )}

        {!isLoading && messages.length === 0 && (
          <p className="text-slate-500 text-xs text-center py-4">No messages yet</p>
        )}

        {messages.map((msg, i) => {
          const isMe = msg.author === 'me' || msg.is_mine || msg.direction === 'outgoing';
          return (
            <div key={msg.id || i} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[80%] px-3 py-2 rounded-xl text-xs ${
                  isMe
                    ? 'bg-blue-600 text-white rounded-br-none'
                    : 'bg-slate-700 text-slate-200 rounded-bl-none'
                }`}
              >
                {!isMe && (
                  <p className="text-slate-400 text-[10px] mb-1">
                    {msg.author || msg.username || 'Partner'}
                  </p>
                )}
                <p className="leading-relaxed whitespace-pre-wrap">{msg.text || msg.message || msg.body}</p>
                {msg.timestamp && (
                  <p className={`text-[10px] mt-1 ${isMe ? 'text-blue-200' : 'text-slate-500'}`}>
                    {new Date(
                      typeof msg.timestamp === 'number' ? msg.timestamp * 1000 : msg.timestamp
                    ).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                )}
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Quick-send templates */}
      {templates.length > 0 && (
        <div className="px-3 pb-2 flex gap-2 overflow-x-auto">
          {templates.map(rule => (
            <button
              key={rule.id}
              onClick={() => send.mutate(rule.message)}
              disabled={send.isPending}
              className="flex-shrink-0 text-xs px-2.5 py-1 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-full transition-colors truncate max-w-[160px]"
              title={rule.message}
            >
              {rule.event.replace('trade.', '')}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="p-3 border-t border-slate-700 flex gap-2">
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message… (Enter to send)"
          rows={2}
          className="flex-1 bg-slate-700 text-slate-100 text-xs px-3 py-2 rounded-lg border border-slate-600 focus:border-blue-500 focus:outline-none resize-none placeholder-slate-500"
        />
        <button
          onClick={handleSend}
          disabled={!text.trim() || send.isPending}
          className="px-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-lg transition-colors flex items-center"
        >
          {send.isPending ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
        </button>
      </div>
    </div>
  );
}
