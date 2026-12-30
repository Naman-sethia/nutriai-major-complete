import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateProfile } from '../api';
import toast from 'react-hot-toast';

const GOALS = ['Weight Loss', 'Weight Gain', 'Muscle Gain', 'Improve Energy', 'Healthy Lifestyle', 'Control Blood Sugar', 'Lower Cholesterol'];

const Profile = () => {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    name: '', age: '', gender: '', height: '', weight: '',
    healthGoals: [], allergies: '', medicalHistory: ''
  });
  const [photoPreview, setPhotoPreview] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        age: user.age || '',
        gender: user.gender || '',
        height: user.height || '',
        weight: user.weight || '',
        healthGoals: user.healthGoals || [],
        allergies: (user.allergies || []).join(', '),
        medicalHistory: user.medicalHistory || ''
      });
      setPhotoPreview(user.profilePhoto || null);
    }
  }, [user]);

  const toggleGoal = (goal) => {
    setForm(f => ({
      ...f,
      healthGoals: f.healthGoals.includes(goal)
        ? f.healthGoals.filter(g => g !== goal)
        : [...f.healthGoals, goal]
    }));
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhotoPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        age: form.age ? Number(form.age) : undefined,
        gender: form.gender || undefined,
        height: form.height ? Number(form.height) : undefined,
        weight: form.weight ? Number(form.weight) : undefined,
        healthGoals: form.healthGoals,
        allergies: form.allergies
          ? form.allergies.split(',').map(a => a.trim()).filter(Boolean)
          : [],
        medicalHistory: form.medicalHistory
      };
      // Only send the photo if the user selected a new one (a data URL, not the existing hosted URL)
      if (photoPreview && photoPreview.startsWith('data:')) {
        payload.profilePhoto = photoPreview;
      }
      const { data } = await updateProfile(payload);
      setUser(data);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page">
      <div className="section-header">
        <h1 className="section-title">👤 My Profile</h1>
      </div>

      <div className="grid-2">
        <form onSubmit={handleSubmit}>
          <div className="card" style={{ marginBottom: '20px' }}>
            <h3 style={{ fontWeight: 700, marginBottom: '16px', color: '#028090' }}>📸 Profile Photo</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{
                width: '80px', height: '80px', borderRadius: '50%',
                background: photoPreview ? `url(${photoPreview}) center/cover` : '#f0fafa',
                border: '2px solid #028090',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '28px', color: '#028090', flexShrink: 0
              }}>
                {!photoPreview && (user?.name?.[0]?.toUpperCase() || '👤')}
              </div>
              <div>
                <label className="btn-secondary" style={{ cursor: 'pointer', display: 'inline-block' }}>
                  Change Photo
                  <input type="file" accept="image/*" onChange={handlePhotoChange} style={{ display: 'none' }} />
                </label>
                <p style={{ fontSize: '12px', color: '#64748b', marginTop: '6px' }}>JPG or PNG, uploaded via Cloudinary on save</p>
              </div>
            </div>
          </div>

          <div className="card" style={{ marginBottom: '20px' }}>
            <h3 style={{ fontWeight: 700, marginBottom: '16px', color: '#028090' }}>ℹ️ Basic Information</h3>
            <div className="grid-2">
              <div style={{ marginBottom: '12px' }}>
                <label style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Full Name</label>
                <input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Email</label>
                <input className="input" value={user?.email || ''} disabled style={{ background: '#f0fafa', color: '#64748b' }} />
              </div>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Age</label>
                <input className="input" type="number" placeholder="e.g. 28" value={form.age} onChange={e => setForm({ ...form, age: e.target.value })} />
              </div>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Gender</label>
                <select className="select" value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}>
                  <option value="">Select</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Height (cm)</label>
                <input className="input" type="number" placeholder="e.g. 172" value={form.height} onChange={e => setForm({ ...form, height: e.target.value })} />
              </div>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Weight (kg)</label>
                <input className="input" type="number" placeholder="e.g. 68" value={form.weight} onChange={e => setForm({ ...form, weight: e.target.value })} />
              </div>
            </div>
          </div>

          <div className="card" style={{ marginBottom: '20px' }}>
            <h3 style={{ fontWeight: 700, marginBottom: '16px', color: '#028090' }}>🎯 Health Goals</h3>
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

          <div className="card" style={{ marginBottom: '20px' }}>
            <h3 style={{ fontWeight: 700, marginBottom: '16px', color: '#028090' }}>⚕️ Allergies &amp; Medical History</h3>
            <div style={{ marginBottom: '12px' }}>
              <label style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Allergies (comma-separated)</label>
              <input className="input" placeholder="e.g. Peanuts, Shellfish" value={form.allergies} onChange={e => setForm({ ...form, allergies: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Medical History</label>
              <textarea className="input" rows={3} placeholder="e.g. Type 2 Diabetes, managed with medication"
                value={form.medicalHistory} onChange={e => setForm({ ...form, medicalHistory: e.target.value })}
                style={{ resize: 'vertical', fontFamily: 'inherit' }} />
            </div>
          </div>

          <button className="btn-primary" type="submit" disabled={saving} style={{ width: '100%' }}>
            {saving ? 'Saving...' : '💾 Save Profile'}
          </button>
        </form>

        <div>
          <div className="card">
            <h3 style={{ fontWeight: 700, marginBottom: '16px', color: '#028090' }}>📋 Account Summary</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Member since</span>
                <span style={{ fontWeight: 600 }}>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Health goals set</span>
                <span style={{ fontWeight: 600 }}>{form.healthGoals.length}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Daily email reminders</span>
                <span className={`badge ${user?.notifications ? 'badge-green' : 'badge-red'}`}>
                  {user?.notifications ? 'Enabled' : 'Disabled'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
