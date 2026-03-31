import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { employeeAPI } from '../services/api';

function PulsingCard({ icon, color, bg, title, stat, statLabel, delay = 0 }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [delay]);

  return (
    <div style={{
      background: '#fff',
      border: `1px solid ${color}22`,
      borderRadius: 14, padding: '36px 24px',
      textAlign: 'center',
      boxShadow: `0 4px 24px ${color}18`,
      opacity: visible ? 1 : 0,
      transform: visible ? 'translateY(0)' : 'translateY(20px)',
      transition: 'opacity 0.6s ease, transform 0.6s ease',
      position: 'relative', overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute', top: -20, right: -20,
        width: 80, height: 80, borderRadius: '50%',
        background: bg, opacity: 0.5,
        animation: 'pulse 3s ease-in-out infinite',
        animationDelay: `${delay}ms`,
      }} />
      <div style={{
        width: 56, height: 56, borderRadius: 14,
        background: bg, border: `1px solid ${color}30`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 26, color: color, margin: '0 auto 16px',
        animation: 'float 3s ease-in-out infinite',
        animationDelay: `${delay}ms`,
      }}>
        {icon}
      </div>
      <div style={{ fontWeight: 700, fontSize: 17, color: '#1e293b', marginBottom: 10 }}>
        {title}
      </div>
      <div style={{
        fontSize: 36, fontWeight: 700, color: color,
        fontFamily: 'monospace', marginBottom: 4,
      }}>
        {stat}
      </div>
      <div style={{ fontSize: 12, color: '#94a3b8' }}>{statLabel}</div>
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const [schema,   setSchema]   = useState(null);
  const [jobRoles, setJobRoles] = useState(null);

  useEffect(() => {
    employeeAPI.getFormSchema().then(r => setSchema(r.data)).catch(() => {});
    employeeAPI.getJobRoles().then(r  => setJobRoles(r.data)).catch(() => {});
  }, []);

  const totalQuestions = schema
    ? Object.values(schema.sections).reduce((acc, s) => acc + s.questions.length, 0)
    : null;

  const techCount  = schema ? schema.sections.technical_skills.questions.length : null;
  const totalRoles = jobRoles ? jobRoles.roles.length : null;

  return (
    <div style={{ minHeight: '100vh', background: '#f0f4ff', overflow: 'hidden' }}>
      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1);   opacity: 0.4; }
          50%       { transform: scale(1.3); opacity: 0.2; }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px);  }
          50%       { transform: translateY(-6px); }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0);    }
        }
        @keyframes blink {
          0%, 100% { opacity: 1;   }
          50%       { opacity: 0.4; }
        }
      `}</style>

      <div style={{
        background: 'linear-gradient(135deg, #eff6ff 0%, #f0fdf4 100%)',
        padding: '80px 24px 60px',
        textAlign: 'center',
      }}>
        <div style={{
          display: 'inline-flex', background: '#dbeafe', color: '#1d4ed8',
          padding: '5px 18px', borderRadius: 20, fontSize: 12,
          fontWeight: 600, marginBottom: 24, letterSpacing: '0.05em',
          textTransform: 'uppercase',
          animation: 'blink 2.5s ease-in-out infinite',
        }}>
          Employee Onboarding System
        </div>

        <h1 style={{
          fontSize: 44, fontWeight: 700, color: '#1e293b',
          lineHeight: 1.2, marginBottom: 16, letterSpacing: '-0.5px',
          animation: 'fadeUp 0.7s ease both',
        }}>
          Welcome to<br />Pharma Portal
        </h1>

        <p style={{
          color: '#64748b', fontSize: 16, maxWidth: 480,
          margin: '0 auto 36px', lineHeight: 1.8,
          animation: 'fadeUp 0.7s ease 0.15s both',
        }}>
          Complete your onboarding profile in minutes. Our AI-powered system matches your skills to the perfect role automatically.
        </p>

        <div style={{
          display: 'flex', gap: 12, justifyContent: 'center',
          flexWrap: 'wrap', marginBottom: 64,
          animation: 'fadeUp 0.7s ease 0.3s both',
        }}>
          <button onClick={() => navigate('/form')}
            style={{
              background: '#2563eb', color: '#fff', border: 'none',
              padding: '13px 36px', borderRadius: 10, fontSize: 15,
              fontWeight: 600, cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(37,99,235,0.3)',
              transition: 'transform 0.15s, box-shadow 0.15s',
            }}
            onMouseEnter={e => { e.target.style.transform='scale(1.04)'; e.target.style.boxShadow='0 6px 20px rgba(37,99,235,0.4)'; }}
            onMouseLeave={e => { e.target.style.transform='scale(1)';    e.target.style.boxShadow='0 4px 14px rgba(37,99,235,0.3)'; }}>
            Start Your Profile →
          </button>
          <button onClick={() => navigate('/admin/login')}
            style={{
              background: '#fff', color: '#2563eb',
              border: '1px solid #bfdbfe',
              padding: '13px 36px', borderRadius: 10,
              fontSize: 15, fontWeight: 600, cursor: 'pointer',
              transition: 'transform 0.15s',
            }}
            onMouseEnter={e => e.target.style.transform='scale(1.04)'}
            onMouseLeave={e => e.target.style.transform='scale(1)'}>
            Admin Login
          </button>
        </div>

        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 20, maxWidth: 820, margin: '0 auto 64px',
          width: '100%', padding: '0 24px',
        }}>
          <PulsingCard
            icon="◈" color="#2563eb" bg="#eff6ff"
            title="Smart Form"
            stat={totalQuestions ? `${totalQuestions}` : '…'}
            statLabel="total questions"
            delay={0}
          />
          <PulsingCard
            icon="◎" color="#059669" bg="#f0fdf4"
            title="Skills Assessment"
            stat={techCount ? `${techCount}` : '…'}
            statLabel="skills rated 0–4"
            delay={150}
          />
          <PulsingCard
            icon="◉" color="#d97706" bg="#fffbeb"
            title="AI Role Matching"
            stat={totalRoles ? `${totalRoles}` : '…'}
            statLabel="job roles matched"
            delay={300}
          />
        </div>

        <div style={{
          display: 'flex', gap: 48, justifyContent: 'center',
          flexWrap: 'wrap',
        }}>
          {[
            { value: totalQuestions ? `${totalQuestions}+` : '65+', label: 'Form Questions' },
            { value: totalRoles || '6',                              label: 'Job Roles' },
            { value: 'AI',                                           label: 'Powered Matching' },
            { value: '2FA',                                          label: 'Secure Admin Login' },
          ].map((s, i) => (
            <div key={i} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 30, fontWeight: 700, color: '#2563eb', fontFamily: 'monospace' }}>
                {s.value}
              </div>
              <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}