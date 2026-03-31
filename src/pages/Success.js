import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Success() {
  const navigate = useNavigate();
  return (
    <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div className="card" style={{ maxWidth: 480, width: '100%', padding: '48px 40px', textAlign: 'center' }}>
        <div style={{
          width: 64, height: 64, background: '#f0fdf4', borderRadius: '50%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 20px', fontSize: 28,
        }}>✓</div>
        <h2 style={{ fontSize: 22, fontWeight: 600, marginBottom: 10, color: '#059669' }}>
          Form Submitted Successfully
        </h2>
        <p style={{ color: '#64748b', fontSize: 15, lineHeight: 1.7, marginBottom: 28 }}>
          Thank you for completing your onboarding profile. Our system is now analysing your skills and matching you to the most suitable role. HR will be in touch shortly.
        </p>
        <button className="btn-primary" onClick={() => navigate('/')}>
          Back to Home
        </button>
      </div>
    </div>
  );
}
