import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getLatestHealth, getLatestDietPlan, getTodayWater, getTodayExercise, getTodayFood, downloadReport } from '../api';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { user } = useAuth();
  const [health,   setHealth]   = useState(null);
  const [plan,     setPlan]     = useState(null);
  const [water,    setWater]    = useState(null);
  const [exercise, setExercise] = useState(null);
  const [food,     setFood]     = useState(null);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [h, p, w, ex, f] = await Promise.allSettled([
          getLatestHealth(), getLatestDietPlan(),
          getTodayWater(), getTodayExercise(), getTodayFood()
        ]);
        if (h.status === 'fulfilled') setHealth(h.value.data);
        if (p.status === 'fulfilled') setPlan(p.value.data);
        if (w.status === 'fulfilled') setWater(w.value.data);
        if (ex.status === 'fulfilled') setExercise(ex.value.data);
        if (f.status === 'fulfilled') setFood(f.value.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const handleDownloadReport = async () => {
    try {
      const { data } = await downloadReport();
      const url  = window.URL.createObjectURL(new Blob([data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `NutriAI_Report_${Date.now()}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Report downloaded!');
    } catch { toast.error('Failed to download report'); }
  };

  const getBMIStatus = (bmi) => {
    if (!bmi) return { label: 'No Data', color: '#64748b' };
    if (bmi < 18.5) return { label: 'Underweight', color: '#f59e0b' };
    if (bmi < 25)   return { label: 'Normal ✓',    color: '#10b981' };
    if (bmi < 30)   return { label: 'Overweight',  color: '#f59e0b' };
    return { label: 'Obese', color: '#ef4444' };
  };

  const bmiStatus = getBMIStatus(health?.bmi);

  const quickLinks = [
    { to: '/health',  icon: '📋', label: 'Enter Health Data',      desc: 'Update your medical values' },
    { to: '/scanner', icon: '📸', label: 'Scan Food',              desc: 'AI food nutrition analysis' },
    { to: '/recipe',  icon: '👨‍🍳', label: 'Generate Recipe',       desc: 'Healthy recipes from AI' },
    { to: '/plan',    icon: '🥗', label: 'View My Plan',           desc: 'Your personalized diet plan' },
    { to: '/tracker', icon: '💧', label: 'Log Water & Exercise',   desc: 'Track daily activities' },
    { to: '/progress',icon: '📊', label: 'View Progress',          desc: 'Charts and AI analysis' },
    { to: '/chat',    icon: '💬', label: 'Chat with AI',           desc: 'Ask nutrition questions' },
    { to: '/profile', icon: '👤', label: 'My Profile',             desc: 'Update your details' },
  ];

  if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}><div className="spinner" /></div>;

  return (
    <div className="page">
      {/* Greeting */}
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '26px', fontWeight: 800 }}>
          Good day, <span style={{ color: '#028090' }}>{user?.name?.split(' ')[0]}! 👋</span>
        </h1>
        <p style={{ color: '#64748b', marginTop: '4px' }}>Here's your health overview for today</p>
      </div>

      {/* Stats Row */}
      <div className="grid-4" style={{ marginBottom: '28px' }}>
        {[
          { icon: '⚖️', label: 'BMI Status', value: health?.bmi ? `${health.bmi}` : '—', sub: bmiStatus.label, color: bmiStatus.color },
          { icon: '🩸', label: 'Blood Sugar', value: health?.bloodSugar ? `${health.bloodSugar}` : '—', sub: 'mg/dL' },
          { icon: '❤️', label: 'Cholesterol', value: health?.cholesterol ? `${health.cholesterol}` : '—', sub: 'mg/dL' },
          { icon: '💧', label: 'Water Today', value: water?.total ? `${water.total}ml` : '0ml', sub: `Goal: 2500ml` },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div style={{ fontSize: '24px', marginBottom: '8px' }}>{s.icon}</div>
            <div className="stat-value" style={{ color: s.color || '#028090' }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Today's Summary */}
      <div className="grid-2" style={{ marginBottom: '28px' }}>
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: '16px', color: '#028090' }}>📊 Today's Summary</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[
              { label: 'Calories Consumed', value: `${food?.totals?.calories || 0} kcal`, icon: '🍽️' },
              { label: 'Calories Burned',   value: `${exercise?.totalCalories || 0} kcal`, icon: '🏃' },
              { label: 'Water Intake',      value: `${water?.total || 0} / 2500 ml`, icon: '💧' },
              { label: 'Exercise Duration', value: `${exercise?.totalDuration || 0} mins`, icon: '⏱️' },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px', background: '#f0fafa', borderRadius: '8px' }}>
                <span style={{ fontSize: '14px' }}>{item.icon} {item.label}</span>
                <span style={{ fontWeight: 700, color: '#028090', fontSize: '14px' }}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: '16px', color: '#028090' }}>🏥 Latest Health Report</h3>
          {health ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {[
                { label: 'BMI',        value: health.bmi },
                { label: 'Cholesterol',value: `${health.cholesterol} mg/dL` },
                { label: 'Blood Sugar',value: `${health.bloodSugar} mg/dL` },
                { label: 'Vitamin B12',value: `${health.vitaminB12} pg/mL` },
                { label: 'Vitamin D',  value: `${health.vitaminD} ng/mL` },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                  <span style={{ color: '#64748b' }}>{item.label}</span>
                  <span style={{ fontWeight: 600 }}>{item.value || '—'}</span>
                </div>
              ))}
              <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>
                Last updated: {new Date(health.createdAt).toLocaleDateString()}
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '20px' }}>
              <p style={{ color: '#64748b', marginBottom: '12px' }}>No health data yet</p>
              <Link to="/health" className="btn-primary" style={{ textDecoration: 'none', padding: '8px 16px' }}>
                Enter Health Data →
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Quick Access */}
      <div style={{ marginBottom: '20px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>⚡ Quick Access</h2>
        <div className="grid-4">
          {quickLinks.map((link, i) => (
            <Link key={i} to={link.to} style={{ textDecoration: 'none' }}>
              <div className="card" style={{ cursor: 'pointer', transition: 'transform 0.2s', textAlign: 'center' }}
                onMouseOver={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}>
                <div style={{ fontSize: '28px', marginBottom: '8px' }}>{link.icon}</div>
                <div style={{ fontWeight: 700, fontSize: '13px', color: '#028090' }}>{link.label}</div>
                <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>{link.desc}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Download Report */}
      <div style={{ textAlign: 'right' }}>
        <button className="btn-secondary" onClick={handleDownloadReport}>
          📄 Download Health Report (PDF)
        </button>
      </div>
    </div>
  );
};

export default Dashboard;
