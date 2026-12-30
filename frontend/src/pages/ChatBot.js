import React, { useState, useEffect, useRef } from 'react';
import { sendMessage, getChatHistory, clearChat } from '../api';
import toast from 'react-hot-toast';

const SUGGESTIONS = [
  'What foods help lower cholesterol?',
  'Suggest a healthy breakfast for weight loss',
  'How much protein do I need daily?',
  'What are good sources of Vitamin D?'
];

const ChatBot = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const bottomRef = useRef(null);

  useEffect(() => {
    getChatHistory()
      .then(r => setMessages(r.data || []))
      .catch(() => {})
      .finally(() => setHistoryLoading(false));
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (text) => {
    const messageText = (text ?? input).trim();
    if (!messageText) return;

    setMessages(prev => [...prev, { role: 'user', content: messageText, timestamp: new Date() }]);
    setInput('');
    setLoading(true);

    try {
      const { data } = await sendMessage({ message: messageText });
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply, timestamp: new Date() }]);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to get a response');
      setMessages(prev => [...prev, { role: 'assistant', content: '⚠️ Sorry, I ran into an error. Please try again.', timestamp: new Date() }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleSend();
  };

  const handleClear = async () => {
    try {
      await clearChat();
      setMessages([]);
      toast.success('Chat cleared');
    } catch {
      toast.error('Failed to clear chat');
    }
  };

  return (
    <div className="page" style={{ maxWidth: '800px' }}>
      <div className="section-header">
        <h1 className="section-title">💬 AI Nutrition Chat</h1>
        <button className="btn-secondary" onClick={handleClear} disabled={messages.length === 0}>
          🗑️ Clear Chat
        </button>
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', height: '65vh', padding: 0, overflow: 'hidden' }}>
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
          {historyLoading ? (
            <div className="spinner" />
          ) : messages.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px' }}>
              <div style={{ fontSize: '48px', marginBottom: '12px' }}>🥗</div>
              <p style={{ color: '#64748b', marginBottom: '20px' }}>
                Hi! I'm NutriAI, your personal nutrition assistant. Ask me anything about diet, nutrition, or wellness.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
                {SUGGESTIONS.map((s, i) => (
                  <button key={i} className="btn-secondary" style={{ fontSize: '12px', padding: '8px 12px' }}
                    onClick={() => handleSend(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m, i) => (
              <div key={i} style={{
                display: 'flex',
                justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start',
                marginBottom: '12px'
              }}>
                <div style={{
                  maxWidth: '75%',
                  padding: '10px 14px',
                  borderRadius: '14px',
                  borderBottomRightRadius: m.role === 'user' ? '4px' : '14px',
                  borderBottomLeftRadius: m.role === 'assistant' ? '4px' : '14px',
                  background: m.role === 'user' ? '#028090' : '#f0fafa',
                  color: m.role === 'user' ? 'white' : '#1a1a2e',
                  fontSize: '14px',
                  lineHeight: '1.5',
                  whiteSpace: 'pre-line'
                }}>
                  {m.content}
                </div>
              </div>
            ))
          )}
          {loading && (
            <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: '12px' }}>
              <div style={{ padding: '10px 14px', borderRadius: '14px', background: '#f0fafa', fontSize: '14px', color: '#64748b' }}>
                🤖 Thinking...
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '10px', padding: '16px', borderTop: '1px solid #e8f5f5' }}>
          <input className="input" placeholder="Ask about nutrition, diet plans, recipes..."
            value={input} onChange={e => setInput(e.target.value)} disabled={loading} />
          <button className="btn-primary" type="submit" disabled={loading || !input.trim()} style={{ whiteSpace: 'nowrap' }}>
            Send →
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatBot;
