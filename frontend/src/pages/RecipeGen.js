import React, { useState, useEffect } from 'react';
import { generateRecipe, getQuickRecipes } from '../api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const DIETARY = ['Vegetarian', 'Vegan', 'Gluten-Free', 'Dairy-Free', 'Low-Carb', 'Nut-Free'];

const RecipeGen = () => {
  const { user } = useAuth();
  const [ingredientsInput, setIngredientsInput] = useState('');
  const [restrictions, setRestrictions] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [recipe, setRecipe] = useState(null);
  const [quickRecipes, setQuickRecipes] = useState([]);
  const [quickLoading, setQuickLoading] = useState(true);

  useEffect(() => {
    const goal = user?.healthGoals?.[0] || 'general health';
    getQuickRecipes(encodeURIComponent(goal))
      .then(r => setQuickRecipes(Array.isArray(r.data) ? r.data : []))
      .catch(() => setQuickRecipes([]))
      .finally(() => setQuickLoading(false));
  }, [user]);

  const toggleRestriction = (item) => {
    setRestrictions(r => r.includes(item) ? r.filter(x => x !== item) : [...r, item]);
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    const ingredients = ingredientsInput.split(',').map(i => i.trim()).filter(Boolean);
    if (ingredients.length === 0) return toast.error('Enter at least one ingredient');

    setGenerating(true);
    try {
      const { data } = await generateRecipe({
        ingredients,
        healthGoals: user?.healthGoals || [],
        dietaryRestrictions: restrictions
      });
      setRecipe(data);
      toast.success('Recipe generated!');
    } catch {
      toast.error('Failed to generate recipe');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="page">
      <div className="section-header">
        <h1 className="section-title">👨‍🍳 AI Recipe Generator</h1>
      </div>

      <div className="grid-2">
        <div>
          <div className="card" style={{ marginBottom: '20px' }}>
            <h3 style={{ fontWeight: 700, marginBottom: '16px', color: '#028090' }}>🥕 What's in your kitchen?</h3>
            <form onSubmit={handleGenerate}>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Ingredients (comma-separated)</label>
                <input className="input" placeholder="e.g. chicken, spinach, rice, tomatoes"
                  value={ingredientsInput} onChange={e => setIngredientsInput(e.target.value)} required />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '8px' }}>Dietary Restrictions</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {DIETARY.map(item => (
                    <button key={item} type="button" onClick={() => toggleRestriction(item)}
                      style={{
                        padding: '6px 12px', borderRadius: '100px', fontSize: '12px', cursor: 'pointer',
                        border: restrictions.includes(item) ? '2px solid #028090' : '2px solid #d1e8e8',
                        background: restrictions.includes(item) ? '#028090' : 'white',
                        color: restrictions.includes(item) ? 'white' : '#028090',
                        fontWeight: 600
                      }}>
                      {item}
                    </button>
                  ))}
                </div>
              </div>
              {user?.healthGoals?.length > 0 && (
                <p style={{ fontSize: '12px', color: '#64748b', marginBottom: '16px' }}>
                  🎯 Tailored to your goals: {user.healthGoals.join(', ')}
                </p>
              )}
              <button className="btn-primary" type="submit" disabled={generating} style={{ width: '100%' }}>
                {generating ? '🤖 Cooking up ideas...' : '🤖 Generate Recipe'}
              </button>
            </form>
          </div>

          <div className="card">
            <h3 style={{ fontWeight: 700, marginBottom: '12px', color: '#028090' }}>⚡ Quick Suggestions</h3>
            {quickLoading ? (
              <div className="spinner" />
            ) : quickRecipes.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {quickRecipes.map((r, i) => (
                  <div key={i} style={{ background: '#f0fafa', borderRadius: '8px', padding: '12px' }}>
                    <div style={{ fontWeight: 700, fontSize: '13px', color: '#028090' }}>{r.recipeName}</div>
                    <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
                      🔥 {r.calories} kcal · ⏱️ {r.prepTime} · {r.difficulty}
                    </div>
                    {r.mainIngredients && (
                      <div style={{ fontSize: '11px', color: '#028090', marginTop: '4px' }}>
                        {r.mainIngredients.join(', ')}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: '#64748b', fontSize: '13px', textAlign: 'center', padding: '12px' }}>No suggestions available right now</p>
            )}
          </div>
        </div>

        <div>
          {recipe ? (
            <div className="card">
              <h3 style={{ fontWeight: 700, marginBottom: '4px', color: '#028090', fontSize: '18px' }}>
                🍽️ {recipe.recipeName || 'Custom Recipe'}
              </h3>
              {recipe.description && <p style={{ color: '#64748b', fontSize: '13px', marginBottom: '16px' }}>{recipe.description}</p>}

              <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
                {recipe.prepTime && <span className="badge badge-teal">⏱️ Prep: {recipe.prepTime}</span>}
                {recipe.cookTime && <span className="badge badge-teal">🔥 Cook: {recipe.cookTime}</span>}
                {recipe.servings && <span className="badge badge-blue">🍽️ Serves {recipe.servings}</span>}
                {recipe.difficulty && <span className="badge badge-yellow">📊 {recipe.difficulty}</span>}
              </div>

              {recipe.nutrition && (
                <div className="grid-4" style={{ marginBottom: '16px' }}>
                  {[
                    { label: 'Calories', value: recipe.nutrition.calories, icon: '🔥' },
                    { label: 'Protein', value: `${recipe.nutrition.protein}g`, icon: '💪' },
                    { label: 'Carbs', value: `${recipe.nutrition.carbs}g`, icon: '🌾' },
                    { label: 'Fats', value: `${recipe.nutrition.fats}g`, icon: '🥑' },
                  ].map((n, i) => (
                    <div key={i} style={{ background: '#f0fafa', padding: '10px', borderRadius: '8px', textAlign: 'center' }}>
                      <div style={{ fontSize: '16px' }}>{n.icon}</div>
                      <div style={{ fontWeight: 700, color: '#028090', fontSize: '13px' }}>{n.value}</div>
                      <div style={{ fontSize: '10px', color: '#64748b' }}>{n.label}</div>
                    </div>
                  ))}
                </div>
              )}

              {recipe.ingredients?.length > 0 && (
                <div style={{ marginBottom: '16px' }}>
                  <h4 style={{ fontWeight: 700, marginBottom: '8px', fontSize: '14px' }}>🛒 Ingredients</h4>
                  <ul style={{ paddingLeft: '20px', fontSize: '13px', lineHeight: '1.8' }}>
                    {recipe.ingredients.map((ing, i) => <li key={i}>{ing}</li>)}
                  </ul>
                </div>
              )}

              {recipe.instructions?.length > 0 && (
                <div style={{ marginBottom: '16px' }}>
                  <h4 style={{ fontWeight: 700, marginBottom: '8px', fontSize: '14px' }}>📝 Instructions</h4>
                  <ol style={{ paddingLeft: '20px', fontSize: '13px', lineHeight: '1.8' }}>
                    {recipe.instructions.map((step, i) => <li key={i}>{step}</li>)}
                  </ol>
                </div>
              )}

              {recipe.healthBenefits?.length > 0 && (
                <div style={{ marginBottom: '16px' }}>
                  <h4 style={{ fontWeight: 700, marginBottom: '8px', fontSize: '14px' }}>💚 Health Benefits</h4>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {recipe.healthBenefits.map((b, i) => <span key={i} className="badge badge-green">{b}</span>)}
                  </div>
                </div>
              )}

              {recipe.tips && (
                <div style={{ background: '#e8f5f5', borderRadius: '8px', padding: '10px', fontSize: '13px', color: '#028090' }}>
                  💡 {recipe.tips}
                </div>
              )}
            </div>
          ) : (
            <div className="card" style={{ textAlign: 'center', padding: '60px 20px' }}>
              <div style={{ fontSize: '48px', marginBottom: '12px' }}>🍳</div>
              <p style={{ color: '#64748b' }}>Enter your ingredients and generate a personalized recipe</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RecipeGen;
