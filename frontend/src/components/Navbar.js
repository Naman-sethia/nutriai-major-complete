import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logoutUser } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { path: '/',         label: '🏠 Dashboard'  },
    { path: '/health',   label: '📋 Health Data' },
    { path: '/plan',     label: '🥗 My Plan'    },
    { path: '/scanner',  label: '📸 Food Scan'  },
    { path: '/recipe',   label: '👨‍🍳 Recipes'    },
    { path: '/tracker',  label: '💧 Tracker'    },
    { path: '/progress', label: '📊 Progress'   },
    { path: '/chat',     label: '💬 AI Chat'    },
  ];

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
      background: '#028090', height: '64px',
      display: 'flex', alignItems: 'center',
      padding: '0 24px', justifyContent: 'space-between',
      boxShadow: '0 2px 10px rgba(0,0,0,0.15)'
    }}>
      {/* Logo */}
      <Link to="/" style={{ color: 'white', textDecoration: 'none', fontWeight: 800, fontSize: '18px' }}>
        🥗 NutriAI
      </Link>

      {/* Desktop Links */}
      <div style={{ display: 'flex', gap: '4px', overflowX: 'auto' }} className="nav-links">
        {links.map(link => (
          <Link
            key={link.path}
            to={link.path}
            style={{
              color: location.pathname === link.path ? '#fff' : 'rgba(255,255,255,0.75)',
              textDecoration: 'none',
              padding: '6px 10px',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: location.pathname === link.path ? 700 : 400,
              background: location.pathname === link.path ? 'rgba(255,255,255,0.2)' : 'transparent',
              whiteSpace: 'nowrap'
            }}
          >
            {link.label}
          </Link>
        ))}
      </div>

      {/* Profile & Logout */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <Link to="/profile" style={{ color: 'white', textDecoration: 'none', fontSize: '13px' }}>
          👤 {user?.name?.split(' ')[0]}
        </Link>
        <button onClick={handleLogout} style={{
          background: 'rgba(255,255,255,0.2)',
          color: 'white', border: 'none',
          padding: '6px 12px', borderRadius: '6px',
          cursor: 'pointer', fontSize: '13px'
        }}>
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
