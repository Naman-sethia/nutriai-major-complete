import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getLatestDietPlan, getAllDietPlans } from '../api';

const MyPlan = () => {
  const [plan,    setPlan]    = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [p, h] = await Promise.allSettled([getLatestDietPlan(), getAllDietPlans()]);
        if (p.status === 'fulfilled') setPlan(p.value.data);
        if (h.status === 'fulfilled') setHistory(h.value.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  if (loading) return <div className="page"><div className="spinner" /></div>;

  if (!plan) return (
    <div className="page" style={{ textAlign: 'center', paddingTop: '60px' }}>
      <div style={{ fontSize: '64px', marginBottom: '16px' }}>🥗</div>
      <h2 style={{ marginBottom: '8px' }}>No Diet Plan Yet</h2>
      <p style={{ color: '#64748b', marginBottom: '24px' }}>Enter your health data to generate your personalized AI diet plan</p>
      <Link to="/health" className="btn-primary" style={{ textDecoration: 'none', padding: '12px 24px' }}>
        Enter Health Data →
      </Link>
    </div>
  );

  const planLines = plan.plan ? plan.plan.split('\n').filter(l => l.trim()) : [];

  return (
    <div className="page">
      <div className="section-header">
        <h1 className="section-title">🥗 My AI Diet Plan</h1>
        <div style={{ display: 'flex', gap: '10px' }}>
          <Link to="/health" className="btn-secondary" style={{ textDecoration: 'none', padding: '8px 16px', fontSize: '13px' }}>
            🔄 Regenerate Plan
          </Link>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px' }}>
        <div>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', alignItems: 'center' }}>
              <h3 style={{ fontWeight: 700, color: '#028090' }}>📋 Your Personalized Plan</h3>
              <span style={{ fontSize: '12px', color: '#64748b' }}>
                Generated: {new Date(plan.createdAt).toLocaleDateString()}
              </span>
            </div>
            <div style={{ lineHeight: '1.7', fontSize: '14px' }}>
              {planLines.map((line, i) => {
                const isHeading = line.startsWith('#') || /^[A-Z\s]+:$/.test(line) || /^\d+\./.test(line);
                return (
                  <div key={i} style={{
                    padding: isHeading ? '10px 0 4px 0' : '4px 0',
                    fontWeight: isHeading ? 700 : 400,
                    color: isHeading ? '#028090' : '#1a1a2e',
                    fontSize: isHeading ? '15px' : '14px',
                    borderTop: isHeading && i > 0 ? '1px solid #e8f5f5' : 'none',
                    marginTop: isHeading && i > 0 ? '8px' : '0'
                  }}>
                    {line.replace(/^#+\s*/, '').replace(/\*\*/g, '')}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div>
          <div className="card" style={{ marginBottom: '16px' }}>
            <h3 style={{ fontWeight: 700, color: '#028090', marginBottom: '12px' }}>📜 Plan History</h3>
            {history.map((h, i) => (
              <div key={i} onClick={() => setPlan(h)}
                style={{ padding: '10px', borderRadius: '8px', cursor: 'pointer', marginBottom: '8px',
                  background: plan._id === h._id ? '#e8f5f5' : 'transparent',
                  border: '1px solid #e8f5f5', fontSize: '13px' }}>
                <div style={{ fontWeight: 600 }}>Plan #{history.length - i}</div>
                <div style={{ color: '#64748b' }}>{new Date(h.createdAt).toLocaleDateString()}</div>
              </div>
            ))}
          </div>

          <div className="card">
            <h3 style={{ fontWeight: 700, color: '#028090', marginBottom: '12px' }}>💡 Quick Actions</h3>
            {[
              { to: '/scanner', icon: '📸', label: 'Scan Your Food' },
              { to: '/recipe',  icon: '👨‍🍳', label: 'Generate Recipe' },
              { to: '/tracker', icon: '💧', label: 'Log Water' },
              { to: '/chat',    icon: '💬', label: 'Ask AI Anything' },
            ].map((item, i) => (
              <Link key={i} to={item.to} style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                padding: '10px', borderRadius: '8px', textDecoration: 'none',
                color: '#028090', fontWeight: 600, fontSize: '13px',
                background: '#f0fafa', marginBottom: '8px'
              }}>
                {item.icon} {item.label} →
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyPlan;
