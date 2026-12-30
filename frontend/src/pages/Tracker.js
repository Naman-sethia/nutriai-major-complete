import React, { useState, useEffect, useCallback } from 'react';
import { logWater, getTodayWater, logExercise, getTodayExercise, getWeeklyExercise } from '../api';
import toast from 'react-hot-toast';

const WATER_PRESETS = [250, 500, 750, 1000];
const EXERCISE_TYPES = ['cardio', 'strength', 'yoga', 'sports', 'other'];

const Tracker = () => {
  const [water, setWater] = useState(null);
  const [exercise, setExercise] = useState(null);
  const [weekly, setWeekly] = useState([]);
  const [loading, setLoading] = useState(true);
  const [customAmount, setCustomAmount] = useState('');
  const [waterSaving, setWaterSaving] = useState(false);
  const [exerciseForm, setExerciseForm] = useState({
    exerciseName: '', duration: '', caloriesBurned: '', exerciseType: 'cardio', notes: ''
  });
  const [exerciseSaving, setExerciseSaving] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const [w, ex, wk] = await Promise.allSettled([getTodayWater(), getTodayExercise(), getWeeklyExercise()]);
      if (w.status === 'fulfilled') setWater(w.value.data);
      if (ex.status === 'fulfilled') setExercise(ex.value.data);
      if (wk.status === 'fulfilled') setWeekly(wk.value.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  const handleLogWater = async (amount) => {
    if (!amount || amount <= 0) return toast.error('Enter a valid amount');
    setWaterSaving(true);
    try {
      await logWater({ amount: Number(amount) });
      toast.success(`Logged ${amount}ml of water!`);
      setCustomAmount('');
      loadAll();
    } catch {
      toast.error('Failed to log water');
    } finally {
      setWaterSaving(false);
    }
  };

  const handleLogExercise = async (e) => {
    e.preventDefault();
    setExerciseSaving(true);
    try {
      await logExercise({
        ...exerciseForm,
        duration: exerciseForm.duration ? Number(exerciseForm.duration) : undefined,
        caloriesBurned: exerciseForm.caloriesBurned ? Number(exerciseForm.caloriesBurned) : undefined
      });
      toast.success('Exercise logged!');
      setExerciseForm({ exerciseName: '', duration: '', caloriesBurned: '', exerciseType: 'cardio', notes: '' });
      loadAll();
    } catch {
      toast.error('Failed to log exercise');
    } finally {
      setExerciseSaving(false);
    }
  };

  if (loading) return <div className="page"><div className="spinner" /></div>;

  const waterPct = water?.percentage || 0;

  return (
    <div className="page">
      <div className="section-header">
        <h1 className="section-title">💧 Water &amp; Exercise Tracker</h1>
      </div>

      <div className="grid-2">
        {/* Water Tracker */}
        <div>
          <div className="card" style={{ marginBottom: '20px' }}>
            <h3 style={{ fontWeight: 700, marginBottom: '16px', color: '#028090' }}>💧 Water Intake</h3>

            <div style={{ textAlign: 'center', marginBottom: '16px' }}>
              <div style={{ fontSize: '32px', fontWeight: 800, color: '#028090' }}>
                {water?.total || 0}<span style={{ fontSize: '16px', color: '#64748b' }}>ml / {water?.goal || 2500}ml</span>
              </div>
              <div style={{ background: '#e8f5f5', borderRadius: '100px', height: '12px', marginTop: '10px', overflow: 'hidden' }}>
                <div style={{
                  width: `${Math.min(waterPct, 100)}%`, height: '100%',
                  background: waterPct >= 100 ? '#10b981' : '#028090',
                  borderRadius: '100px', transition: 'width 0.3s'
                }} />
              </div>
              <div style={{ fontSize: '12px', color: '#64748b', marginTop: '6px' }}>{Math.round(waterPct)}% of daily goal</div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '12px' }}>
              {WATER_PRESETS.map(amt => (
                <button key={amt} className="btn-secondary" disabled={waterSaving}
                  onClick={() => handleLogWater(amt)} style={{ padding: '10px 4px', fontSize: '13px' }}>
                  +{amt}ml
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <input className="input" type="number" placeholder="Custom amount (ml)"
                value={customAmount} onChange={e => setCustomAmount(e.target.value)} />
              <button className="btn-primary" disabled={waterSaving} onClick={() => handleLogWater(customAmount)} style={{ whiteSpace: 'nowrap' }}>
                Add
              </button>
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontWeight: 700, marginBottom: '12px', color: '#028090' }}>📜 Today's Water Log</h3>
            {water?.logs?.length > 0 ? (
              <div style={{ maxHeight: '220px', overflowY: 'auto' }}>
                {water.logs.map((log, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f0fafa', fontSize: '13px' }}>
                    <span>💧 {log.amount}ml</span>
                    <span style={{ color: '#64748b' }}>{new Date(log.loggedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: '#64748b', fontSize: '13px', textAlign: 'center', padding: '12px' }}>No water logged yet today</p>
            )}
          </div>
        </div>

        {/* Exercise Tracker */}
        <div>
          <div className="card" style={{ marginBottom: '20px' }}>
            <h3 style={{ fontWeight: 700, marginBottom: '16px', color: '#028090' }}>🏃 Log Exercise</h3>
            <form onSubmit={handleLogExercise}>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Exercise Name *</label>
                <input className="input" placeholder="e.g. Running" required
                  value={exerciseForm.exerciseName} onChange={e => setExerciseForm({ ...exerciseForm, exerciseName: e.target.value })} />
              </div>
              <div className="grid-2" style={{ marginBottom: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Duration (min)</label>
                  <input className="input" type="number" placeholder="30"
                    value={exerciseForm.duration} onChange={e => setExerciseForm({ ...exerciseForm, duration: e.target.value })} />
                </div>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Calories Burned</label>
                  <input className="input" type="number" placeholder="250"
                    value={exerciseForm.caloriesBurned} onChange={e => setExerciseForm({ ...exerciseForm, caloriesBurned: e.target.value })} />
                </div>
              </div>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Type</label>
                <select className="select" value={exerciseForm.exerciseType} onChange={e => setExerciseForm({ ...exerciseForm, exerciseType: e.target.value })}>
                  {EXERCISE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Notes</label>
                <input className="input" placeholder="Optional notes"
                  value={exerciseForm.notes} onChange={e => setExerciseForm({ ...exerciseForm, notes: e.target.value })} />
              </div>
              <button className="btn-primary" type="submit" disabled={exerciseSaving} style={{ width: '100%' }}>
                {exerciseSaving ? 'Logging...' : '➕ Log Exercise'}
              </button>
            </form>
          </div>

          <div className="card" style={{ marginBottom: '20px' }}>
            <h3 style={{ fontWeight: 700, marginBottom: '12px', color: '#028090' }}>📊 Today's Summary</h3>
            <div className="grid-2">
              <div style={{ background: '#f0fafa', borderRadius: '8px', padding: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '20px', fontWeight: 700, color: '#028090' }}>{exercise?.totalDuration || 0}</div>
                <div style={{ fontSize: '11px', color: '#64748b' }}>Minutes</div>
              </div>
              <div style={{ background: '#f0fafa', borderRadius: '8px', padding: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '20px', fontWeight: 700, color: '#028090' }}>{exercise?.totalCalories || 0}</div>
                <div style={{ fontSize: '11px', color: '#64748b' }}>Calories Burned</div>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontWeight: 700, marginBottom: '12px', color: '#028090' }}>📅 Last 7 Days</h3>
            {weekly.length > 0 ? (
              <div style={{ maxHeight: '220px', overflowY: 'auto' }}>
                {weekly.map((log, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #f0fafa', fontSize: '13px' }}>
                    <div>
                      <div style={{ fontWeight: 600 }}>{log.exerciseName}</div>
                      <div style={{ color: '#64748b', fontSize: '11px' }}>{log.exerciseType} · {new Date(log.loggedAt).toLocaleDateString()}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 600, color: '#028090' }}>{log.duration || 0} min</div>
                      <div style={{ color: '#64748b', fontSize: '11px' }}>{log.caloriesBurned || 0} kcal</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: '#64748b', fontSize: '13px', textAlign: 'center', padding: '12px' }}>No exercise logged in the last 7 days</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Tracker;
