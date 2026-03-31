import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const { admin, logout } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();
  const isAdmin   = location.pathname.startsWith('/admin');

  return (
    <nav style={{
      background: '#ffffff',
      borderBottom: '1px solid #e2e8f0',
      padding: '0 32px',
      height: 58,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
    }}>
      <div onClick={() => navigate('/')}
        style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }}>
        <div style={{
          width: 32, height: 32,
          background: 'linear-gradient(135deg, #2563eb, #0ea5e9)',
          borderRadius: 8,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#fff', fontWeight: 700, fontSize: 14,
          boxShadow: '0 2px 8px rgba(37,99,235,0.3)',
        }}>P</div>
        <div>
          <div style={{ color: '#1e293b', fontWeight: 600, fontSize: 14, lineHeight: 1.2 }}>
            Pharma Portal
          </div>
          <div style={{ color: '#94a3b8', fontSize: 11 }}>Employee Onboarding</div>
        </div>
        {isAdmin && (
          <div style={{
            background: '#eff6ff', color: '#1d4ed8',
            fontSize: 11, padding: '2px 10px',
            borderRadius: 20, marginLeft: 4, fontWeight: 600,
            border: '1px solid #bfdbfe',
          }}>Admin</div>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        {admin ? (
          <>
            <div style={{ textAlign: 'right' }}>
              <div style={{ color: '#1e293b', fontSize: 13, fontWeight: 600 }}>
                {admin.full_name || admin.email}
              </div>
              <div style={{ color: '#94a3b8', fontSize: 11 }}>Administrator</div>
            </div>
            <div style={{
              width: 34, height: 34, borderRadius: '50%',
              background: 'linear-gradient(135deg, #2563eb, #0ea5e9)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontWeight: 700, fontSize: 13,
              boxShadow: '0 2px 8px rgba(37,99,235,0.3)',
            }}>
              {(admin.full_name || admin.email || 'A')[0].toUpperCase()}
            </div>
            <button onClick={() => { logout(); navigate('/admin/login'); }}
              style={{
                background: '#fef2f2', color: '#dc2626',
                border: '1px solid #fecaca',
                padding: '7px 16px', borderRadius: 8,
                fontSize: 13, fontWeight: 500, cursor: 'pointer',
              }}>
              Logout
            </button>
          </>
        ) : (
          !isAdmin && (
            <button onClick={() => navigate('/admin/login')}
              style={{
                background: '#eff6ff', color: '#2563eb',
                border: '1px solid #bfdbfe',
                padding: '8px 18px', borderRadius: 8,
                fontSize: 13, fontWeight: 600, cursor: 'pointer',
              }}>
              Admin Login →
            </button>
          )
        )}
      </div>
    </nav>
  );
}