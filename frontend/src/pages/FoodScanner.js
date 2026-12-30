import React, { useState, useRef } from 'react';
import { scanFood, getTodayFood, addManualFood, deleteFoodLog } from '../api';
import toast from 'react-hot-toast';

const FoodScanner = () => {
  const [preview,   setPreview]   = useState(null);
  const [result,    setResult]    = useState(null);
  const [todayLogs, setTodayLogs] = useState(null);
  const [loading,   setLoading]   = useState(false);
  const [mealType,  setMealType]  = useState('snack');
  const [manualForm, setManualForm] = useState({ foodName: '', calories: '', protein: '', carbs: '', fats: '', mealType: 'lunch' });
  const [showManual, setShowManual] = useState(false);
  const fileRef = useRef();

  const loadToday = async () => {
    const { data } = await getTodayFood();
    setTodayLogs(data);
  };

  React.useEffect(() => { loadToday(); }, []);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleScan = async () => {
    if (!preview) return toast.error('Please select an image first');
    setLoading(true);
    try {
      const { data } = await scanFood({ imageBase64: preview, mealType });
      setResult(data);
      toast.success('Food analyzed successfully!');
      loadToday();
    } catch { toast.error('Failed to scan food. Make sure you have OpenAI Vision API access.'); }
    finally { setLoading(false); }
  };

  const handleManualAdd = async (e) => {
    e.preventDefault();
    try {
      await addManualFood(manualForm);
      toast.success('Food logged!');
      setManualForm({ foodName: '', calories: '', protein: '', carbs: '', fats: '', mealType: 'lunch' });
      setShowManual(false);
      loadToday();
    } catch { toast.error('Failed to log food'); }
  };

  const handleDelete = async (id) => {
    try {
      await deleteFoodLog(id);
      toast.success('Removed');
      loadToday();
    } catch { toast.error('Failed to delete'); }
  };

  return (
    <div className="page">
      <div className="section-header">
        <h1 className="section-title">📸 AI Food Scanner</h1>
        <button className="btn-secondary" onClick={() => setShowManual(!showManual)}>
          ✏️ Manual Entry
        </button>
      </div>

      {showManual && (
        <div className="card" style={{ marginBottom: '20px' }}>
          <h3 style={{ fontWeight: 700, marginBottom: '16px', color: '#028090' }}>Manual Food Entry</h3>
          <form onSubmit={handleManualAdd}>
            <div className="grid-2">
              {[
                { label: 'Food Name', key: 'foodName', placeholder: 'e.g. Dal Rice', type: 'text' },
                { label: 'Calories',  key: 'calories',  placeholder: '350', type: 'number' },
                { label: 'Protein (g)', key: 'protein', placeholder: '12', type: 'number' },
                { label: 'Carbs (g)',   key: 'carbs',   placeholder: '45', type: 'number' },
                { label: 'Fats (g)',    key: 'fats',    placeholder: '8', type: 'number' },
              ].map(f => (
                <div key={f.key} style={{ marginBottom: '12px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>{f.label}</label>
                  <input className="input" type={f.type} placeholder={f.placeholder}
                    value={manualForm[f.key]} onChange={e => setManualForm({ ...manualForm, [f.key]: e.target.value })} required />
                </div>
              ))}
              <div style={{ marginBottom: '12px' }}>
                <label style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Meal Type</label>
                <select className="select" value={manualForm.mealType} onChange={e => setManualForm({ ...manualForm, mealType: e.target.value })}>
                  {['breakfast', 'lunch', 'dinner', 'snack'].map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <button className="btn-primary" type="submit">Add Food</button>
          </form>
        </div>
      )}

      <div className="grid-2">
        {/* Scanner */}
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: '16px', color: '#028090' }}>📷 Upload Food Photo</h3>

          <div onClick={() => fileRef.current.click()}
            style={{ border: '2px dashed #028090', borderRadius: '12px', padding: '40px',
              textAlign: 'center', cursor: 'pointer', marginBottom: '16px',
              background: preview ? 'transparent' : '#f0fafa' }}>
            {preview ? (
              <img src={preview} alt="food" style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: '8px' }} />
            ) : (
              <div>
                <div style={{ fontSize: '48px', marginBottom: '8px' }}>📸</div>
                <p style={{ color: '#028090', fontWeight: 600 }}>Click to upload food photo</p>
                <p style={{ color: '#64748b', fontSize: '12px' }}>AI will identify and calculate nutrition</p>
              </div>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleImageChange} style={{ display: 'none' }} />

          <div style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
            <select className="select" value={mealType} onChange={e => setMealType(e.target.value)}>
              {['breakfast', 'lunch', 'dinner', 'snack'].map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            <button className="btn-primary" onClick={handleScan} disabled={loading || !preview} style={{ whiteSpace: 'nowrap' }}>
              {loading ? '🔍 Scanning...' : '🔍 Scan Food'}
            </button>
          </div>

          {result && (
            <div style={{ background: '#f0fafa', borderRadius: '12px', padding: '16px' }}>
              <h4 style={{ fontWeight: 700, color: '#028090', marginBottom: '12px' }}>
                🍽️ {result.foodName}
              </h4>
              <div className="grid-2" style={{ marginBottom: '12px' }}>
                {[
                  { label: 'Calories', value: `${result.calories} kcal`, icon: '🔥' },
                  { label: 'Protein',  value: `${result.protein}g`, icon: '💪' },
                  { label: 'Carbs',    value: `${result.carbs}g`,   icon: '🌾' },
                  { label: 'Fats',     value: `${result.fats}g`,    icon: '🥑' },
                ].map((n, i) => (
                  <div key={i} style={{ background: 'white', padding: '10px', borderRadius: '8px', textAlign: 'center' }}>
                    <div style={{ fontSize: '20px' }}>{n.icon}</div>
                    <div style={{ fontWeight: 700, color: '#028090' }}>{n.value}</div>
                    <div style={{ fontSize: '11px', color: '#64748b' }}>{n.label}</div>
                  </div>
                ))}
              </div>
              {result.analysis && (
                <div style={{ background: '#e8f5f5', borderRadius: '8px', padding: '10px', fontSize: '13px', color: '#028090' }}>
                  💡 {result.analysis}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Today's Log */}
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: '4px', color: '#028090' }}>📊 Today's Food Log</h3>
          {todayLogs && (
            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
              {[
                { label: 'Calories', value: todayLogs.totals?.calories, unit: 'kcal' },
                { label: 'Protein',  value: todayLogs.totals?.protein,  unit: 'g' },
                { label: 'Carbs',    value: todayLogs.totals?.carbs,    unit: 'g' },
                { label: 'Fats',     value: todayLogs.totals?.fats,     unit: 'g' },
              ].map((t, i) => (
                <div key={i} style={{ background: '#f0fafa', borderRadius: '8px', padding: '8px 12px', textAlign: 'center', flex: 1 }}>
                  <div style={{ fontWeight: 700, color: '#028090', fontSize: '16px' }}>{t.value || 0}{t.unit}</div>
                  <div style={{ fontSize: '11px', color: '#64748b' }}>{t.label}</div>
                </div>
              ))}
            </div>
          )}

          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            {todayLogs?.logs?.length > 0 ? todayLogs.logs.map((log, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '10px', borderBottom: '1px solid #f0fafa', fontSize: '13px' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{log.foodName}</div>
                  <div style={{ color: '#64748b', fontSize: '12px' }}>
                    {log.mealType} · {log.calories} kcal · P:{log.protein}g C:{log.carbs}g F:{log.fats}g
                  </div>
                </div>
                <button className="btn-danger" onClick={() => handleDelete(log._id)} style={{ fontSize: '11px', padding: '4px 8px' }}>
                  ✕
                </button>
              </div>
            )) : (
              <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                No food logged today. Scan or add manually!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FoodScanner;
