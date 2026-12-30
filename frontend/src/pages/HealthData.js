import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { saveHealthData, getLatestHealth, generateDietPlan } from '../api';
import toast from 'react-hot-toast';

const GOALS = ['Weight Loss', 'Weight Gain', 'Muscle Gain', 'Improve Energy', 'Healthy Lifestyle', 'Control Blood Sugar', 'Lower Cholesterol'];

const HealthData = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    bmi: '', cholesterol: '', bloodSugar: '', vitaminB12: '',
    vitaminD: '', bloodPressure: '', heartRate: '', healthGoals: []
  });
  const [saving,     setSaving]     = useState(false);
  const [generating, setGenerating] = useState(false);
  const [existing,   setExisting]   = useState(null);

  useEffect(() => {
    getLatestHealth().then(r => {
      setExisting(r.data);
      if (r.data) {
        setForm(f => ({
          ...f,
          bmi: r.data.bmi || '', cholesterol: r.data.cholesterol || '',
          bloodSugar: r.data.bloodSugar || '', vitaminB12: r.data.vitaminB12 || '',
          vitaminD: r.data.vitaminD || '', bloodPressure: r.data.bloodPressure || '',
          heartRate: r.data.heartRate || '', healthGoals: r.data.healthGoals || []
        }));
      }
    }).catch(() => {});
  }, []);

  const toggleGoal = (goal) => {
    setForm(f => ({
      ...f,
      healthGoals: f.healthGoals.includes(goal)
        ? f.healthGoals.filter(g => g !== goal)
        : [...f.healthGoals, goal]
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveHealthData(form);
      toast.success('Health data saved!');
    } catch { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      await saveHealthData(form);
      await generateDietPlan({ ...form, age: user?.age, weight: user?.weight, height: user?.height });
      toast.success('Diet plan generated!');
      navigate('/plan');
    } catch { toast.error('Failed to generate plan'); }
    finally { setGenerating(false); }
  };

  const refRanges = [
    { param: 'BMI', range: '18.5 – 24.9', unit: 'kg/m²' },
    { param: 'Cholesterol', range: '< 200', unit: 'mg/dL' },
    { param: 'Fasting Blood Sugar', range: '70 – 100', unit: 'mg/dL' },
    { param: 'Vitamin B12', range: '200 – 900', unit: 'pg/mL' },
    { param: 'Vitamin D', range: '20 – 50', unit: 'ng/mL' },
  ];

  return (
    <div className="page">
      <div className="section-header">
        <h1 className="section-title">📋 Enter Health Data</h1>
      </div>
      <p style={{ color: '#64748b', marginBottom: '24px' }}>Fill in your medical report values to generate your personalized plan.</p>

      {existing && (
        <div className="alert alert-info">
          ℹ️ Showing your most recent health data from {new Date(existing.createdAt).toLocaleDateString()}. Update any values below and save, or generate a new plan.
        </div>
      )}

      <div className="grid-2">
        <form onSubmit={handleSave}>
          <div className="card" style={{ marginBottom: '20px' }}>
            <h3 style={{ fontWeight: 700, marginBottom: '16px', color: '#028090' }}>🏥 Medical Report Values</h3>
            <div className="grid-2">
              {[
                { label: 'BMI (Body Mass Index)', key: 'bmi', placeholder: 'e.g. 24.5' },
                { label: 'Cholesterol (mg/dL)',   key: 'cholesterol', placeholder: 'e.g. 180' },
                { label: 'Fasting Blood Sugar',   key: 'bloodSugar', placeholder: 'e.g. 95' },
                { label: 'Vitamin B12 (pg/mL)',   key: 'vitaminB12', placeholder: 'e.g. 350' },
                { label: 'Vitamin D (ng/mL)',      key: 'vitaminD', placeholder: 'e.g. 30' },
                { label: 'Blood Pressure',         key: 'bloodPressure', placeholder: 'e.g. 120/80' },
                { label: 'Heart Rate (bpm)',        key: 'heartRate', placeholder: 'e.g. 72' },
              ].map(f => (
                <div key={f.key} style={{ marginBottom: '12px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>{f.label} *</label>
                  <input className="input" placeholder={f.placeholder}
                    value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} />
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ marginBottom: '20px' }}>
            <h3 style={{ fontWeight: 700, marginBottom: '16px', color: '#028090' }}>🎯 Your Health Goals</h3>
            <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '12px' }}>Select one or more goals</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {GOALS.map(goal => (
                <button key={goal} type="button" onClick={() => toggleGoal(goal)}
                  style={{
                    padding: '8px 14px', borderRadius: '100px', fontSize: '13px', cursor: 'pointer',
                    border: form.healthGoals.includes(goal) ? '2px solid #028090' : '2px solid #d1e8e8',
                    background: form.healthGoals.includes(goal) ? '#028090' : 'white',
                    color: form.healthGoals.includes(goal) ? 'white' : '#028090',
                    fontWeight: 600, transition: 'all 0.2s'
                  }}>
                  {goal}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button className="btn-secondary" type="submit" disabled={saving}>
              {saving ? 'Saving...' : '💾 Save Health Data'}
            </button>
            <button className="btn-primary" type="button" onClick={handleGenerate} disabled={generating}>
              {generating ? '🤖 Generating...' : '🤖 Generate My Plan'}
            </button>
          </div>
        </form>

        <div>
          <div className="card">
            <h3 style={{ fontWeight: 700, marginBottom: '16px', color: '#028090' }}>📏 Normal Reference Ranges</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ background: '#f0fafa' }}>
                  {['Parameter', 'Normal Range', 'Unit'].map(h => (
                    <th key={h} style={{ padding: '10px', textAlign: 'left', color: '#028090', fontWeight: 700, borderBottom: '2px solid #e8f5f5' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {refRanges.map((r, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #f0fafa' }}>
                    <td style={{ padding: '10px' }}>{r.param}</td>
                    <td style={{ padding: '10px', color: '#10b981', fontWeight: 600 }}>{r.range}</td>
                    <td style={{ padding: '10px', color: '#64748b' }}>{r.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HealthData;
