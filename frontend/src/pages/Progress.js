import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, Title, Tooltip, Legend
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { getProgressData, analyzeProgress } from '../api';
import toast from 'react-hot-toast';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend);

const chartOptions = {
  responsive: true,
  plugins: { legend: { display: false } },
  scales: { y: { beginAtZero: true } }
};

const Progress = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analysis, setAnalysis] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    getProgressData()
      .then(r => setData(r.data))
      .catch(() => toast.error('Failed to load progress data'))
      .finally(() => setLoading(false));
  }, []);

  const handleAnalyze = async () => {
    setAnalyzing(true);
    try {
      const { data: res } = await analyzeProgress();
      setAnalysis(res.analysis);
    } catch {
      toast.error('Failed to run AI analysis');
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading) return <div className="page"><div className="spinner" /></div>;

  const sortedDates = (obj) => Object.keys(obj || {}).sort();

  const calorieDates = sortedDates(data?.dailyCalories);
  const calorieValues = calorieDates.map(d => data.dailyCalories[d]);

  const exerciseDates = sortedDates(data?.dailyExercise);
  const exerciseValues = exerciseDates.map(d => data.dailyExercise[d]);

  const waterDates = sortedDates(data?.dailyWater);
  const waterValues = waterDates.map(d => data.dailyWater[d]);

  const healthHistory = data?.healthHistory || [];
  const healthDates = healthHistory.map(h => new Date(h.createdAt).toLocaleDateString());

  const shortDate = (d) => new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

  return (
    <div className="page">
      <div className="section-header">
        <h1 className="section-title">📊 Progress &amp; Analytics</h1>
        <button className="btn-primary" onClick={handleAnalyze} disabled={analyzing}>
          {analyzing ? '🤖 Analyzing...' : '🤖 Run AI Analysis'}
        </button>
      </div>

      {analysis && (
        <div className="card" style={{ marginBottom: '20px', borderLeft: '4px solid #028090' }}>
          <h3 style={{ fontWeight: 700, marginBottom: '10px', color: '#028090' }}>🧠 AI Progress Analysis</h3>
          <div style={{ fontSize: '14px', lineHeight: '1.7', whiteSpace: 'pre-line' }}>{analysis}</div>
        </div>
      )}

      {healthHistory.length === 0 && calorieDates.length === 0 && exerciseDates.length === 0 && waterDates.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px 20px' }}>
          <div style={{ fontSize: '48px', marginBottom: '12px' }}>📈</div>
          <p style={{ color: '#64748b' }}>No progress data yet. Log your health data, meals, water and exercise to see charts here.</p>
        </div>
      ) : (
        <>
          <div className="grid-2" style={{ marginBottom: '20px' }}>
            <div className="card">
              <h3 style={{ fontWeight: 700, marginBottom: '16px', color: '#028090' }}>🍽️ Daily Calories (7 days)</h3>
              {calorieDates.length > 0 ? (
                <Line options={chartOptions} data={{
                  labels: calorieDates.map(shortDate),
                  datasets: [{
                    label: 'Calories', data: calorieValues,
                    borderColor: '#028090', backgroundColor: 'rgba(2,128,144,0.15)',
                    tension: 0.35, fill: true
                  }]
                }} />
              ) : <p style={{ color: '#64748b', fontSize: '13px', textAlign: 'center', padding: '30px' }}>No food logs in the last 7 days</p>}
            </div>

            <div className="card">
              <h3 style={{ fontWeight: 700, marginBottom: '16px', color: '#028090' }}>🏃 Calories Burned (7 days)</h3>
              {exerciseDates.length > 0 ? (
                <Bar options={chartOptions} data={{
                  labels: exerciseDates.map(shortDate),
                  datasets: [{
                    label: 'Calories Burned', data: exerciseValues,
                    backgroundColor: '#00B4A6', borderRadius: 6
                  }]
                }} />
              ) : <p style={{ color: '#64748b', fontSize: '13px', textAlign: 'center', padding: '30px' }}>No exercise logs in the last 7 days</p>}
            </div>
          </div>

          <div className="grid-2" style={{ marginBottom: '20px' }}>
            <div className="card">
              <h3 style={{ fontWeight: 700, marginBottom: '16px', color: '#028090' }}>💧 Water Intake (7 days)</h3>
              {waterDates.length > 0 ? (
                <Bar options={chartOptions} data={{
                  labels: waterDates.map(shortDate),
                  datasets: [{
                    label: 'Water (ml)', data: waterValues,
                    backgroundColor: '#02C39A', borderRadius: 6
                  }]
                }} />
              ) : <p style={{ color: '#64748b', fontSize: '13px', textAlign: 'center', padding: '30px' }}>No water logs in the last 7 days</p>}
            </div>

            <div className="card">
              <h3 style={{ fontWeight: 700, marginBottom: '16px', color: '#028090' }}>⚖️ BMI Trend</h3>
              {healthHistory.length > 0 ? (
                <Line options={chartOptions} data={{
                  labels: healthDates,
                  datasets: [{
                    label: 'BMI', data: healthHistory.map(h => h.bmi),
                    borderColor: '#f59e0b', backgroundColor: 'rgba(245,158,11,0.15)',
                    tension: 0.35, fill: true
                  }]
                }} />
              ) : <p style={{ color: '#64748b', fontSize: '13px', textAlign: 'center', padding: '30px' }}>No health records yet</p>}
            </div>
          </div>

          {healthHistory.length > 0 && (
            <div className="card">
              <h3 style={{ fontWeight: 700, marginBottom: '16px', color: '#028090' }}>🩸 Cholesterol &amp; Blood Sugar Trend</h3>
              <Line
                options={{ ...chartOptions, plugins: { legend: { display: true, position: 'bottom' } } }}
                data={{
                  labels: healthDates,
                  datasets: [
                    {
                      label: 'Cholesterol (mg/dL)', data: healthHistory.map(h => h.cholesterol),
                      borderColor: '#ef4444', backgroundColor: 'rgba(239,68,68,0.1)', tension: 0.35
                    },
                    {
                      label: 'Blood Sugar (mg/dL)', data: healthHistory.map(h => h.bloodSugar),
                      borderColor: '#3b82f6', backgroundColor: 'rgba(59,130,246,0.1)', tension: 0.35
                    }
                  ]
                }}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Progress;
