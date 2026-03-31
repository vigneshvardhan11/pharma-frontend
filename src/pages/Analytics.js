import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Analytics() {
  const navigate  = useNavigate();
  const { admin, logout } = useAuth();
  const [stats,     setStats]     = useState(null);
  const [employees, setEmployees] = useState([]);
  const [loading,   setLoading]   = useState(true);

  useEffect(() => {
    Promise.all([
      adminAPI.getStats(),
      adminAPI.getEmployees({ page: 1, page_size: 100 }),
    ]).then(([statsRes, empRes]) => {
      setStats(statsRes.data);
      setEmployees(empRes.data.employees);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f0f4ff' }}>
      <Sidebar navigate={navigate} logout={logout} admin={admin} active="analytics" />
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8' }}>
        Loading analytics...
      </div>
    </div>
  );

  const scoreRanges = [
    { label: '0–25%',   count: employees.filter(e => (e.overall_score_percent || 0) < 25).length,  color: '#dc2626' },
    { label: '25–50%',  count: employees.filter(e => (e.overall_score_percent || 0) >= 25 && (e.overall_score_percent || 0) < 50).length, color: '#d97706' },
    { label: '50–75%',  count: employees.filter(e => (e.overall_score_percent || 0) >= 50 && (e.overall_score_percent || 0) < 75).length, color: '#2563eb' },
    { label: '75–100%', count: employees.filter(e => (e.overall_score_percent || 0) >= 75).length,  color: '#059669' },
  ];

  const maxScore    = Math.max(...scoreRanges.map(r => r.count), 1);
  const teamDist    = stats?.team_distribution || {};
  const maxTeam     = Math.max(...Object.values(teamDist), 1);
  const total       = stats?.total_employees || 1;
  const freshers    = stats?.freshers || 0;
  const experienced = stats?.experienced || 0;
  const roleColors  = ['#2563eb', '#059669', '#d97706', '#dc2626', '#7c3aed', '#0891b2'];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f0f4ff' }}>
      <Sidebar navigate={navigate} logout={logout} admin={admin} active="analytics" />

      <div style={{ flex: 1, overflow: 'auto', padding: '28px 32px' }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b', marginBottom: 4 }}>Analytics</h1>
          <p style={{ color: '#64748b', fontSize: 13 }}>Overview of employee skills, scores and team distribution</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 28 }}>
          {[
            { label: 'Total Employees', value: stats?.total_employees, color: '#2563eb', icon: '◈' },
            { label: 'Freshers',        value: stats?.freshers,        color: '#059669', icon: '◎' },
            { label: 'Experienced',     value: stats?.experienced,     color: '#d97706', icon: '◉' },
            { label: 'Avg Score',       value: stats?.avg_overall_score ? `${stats.avg_overall_score}%` : '—', color: '#dc2626', icon: '◐' },
          ].map((s, i) => (
            <div key={i} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: '20px 24px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
              <div style={{ fontSize: 20, marginBottom: 8 }}>{s.icon}</div>
              <div style={{ fontSize: 11, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6, fontWeight: 600 }}>{s.label}</div>
              <div style={{ fontSize: 28, fontWeight: 700, color: s.color, fontFamily: 'var(--mono)' }}>{s.value ?? '—'}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>

          <div className="card" style={{ padding: '20px 24px' }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 20 }}>
              Profile Type Distribution
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
              <div style={{ position: 'relative', width: 160, height: 160 }}>
                <svg viewBox="0 0 36 36" style={{ width: 160, height: 160, transform: 'rotate(-90deg)' }}>
                  <circle cx="18" cy="18" r="15.9155" fill="none" stroke="#f1f5f9" strokeWidth="3.5" />
                  <circle cx="18" cy="18" r="15.9155" fill="none" stroke="#2563eb" strokeWidth="3.5"
                    strokeDasharray={`${(freshers / total) * 100} ${100 - (freshers / total) * 100}`}
                    strokeLinecap="round" />
                  <circle cx="18" cy="18" r="15.9155" fill="none" stroke="#059669" strokeWidth="3.5"
                    strokeDasharray={`${(experienced / total) * 100} ${100 - (experienced / total) * 100}`}
                    strokeDashoffset={`${-(freshers / total) * 100}`}
                    strokeLinecap="round" />
                </svg>
                <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
                  <div style={{ fontSize: 24, fontWeight: 700, color: '#1e293b', fontFamily: 'var(--mono)' }}>{total}</div>
                  <div style={{ fontSize: 11, color: '#94a3b8' }}>total</div>
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 20, justifyContent: 'center' }}>
              {[
                { label: 'Freshers',    count: freshers,    color: '#2563eb' },
                { label: 'Experienced', count: experienced, color: '#059669' },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: item.color }} />
                  <span style={{ fontSize: 13, color: '#64748b' }}>{item.label}</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#1e293b', fontFamily: 'var(--mono)' }}>{item.count}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding: '20px 24px' }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 20 }}>
              Score Distribution
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {scoreRanges.map((r, i) => (
                <div key={i}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ fontSize: 12, color: '#64748b' }}>{r.label}</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: r.color, fontFamily: 'var(--mono)' }}>{r.count}</span>
                  </div>
                  <div style={{ height: 8, background: '#f1f5f9', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{ height: '100%', borderRadius: 4, width: `${(r.count / maxScore) * 100}%`, background: r.color, transition: 'width 0.5s ease' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding: '20px 24px' }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 20 }}>
              Team Distribution
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {Object.entries(teamDist).length === 0 ? (
                <div style={{ color: '#94a3b8', fontSize: 13 }}>No team data yet.</div>
              ) : Object.entries(teamDist).map(([team, count], i) => (
                <div key={i}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                    <span style={{ fontSize: 12, color: '#64748b' }}>{team || 'Unassigned'}</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: roleColors[i % roleColors.length], fontFamily: 'var(--mono)' }}>{count}</span>
                  </div>
                  <div style={{ height: 6, background: '#f1f5f9', borderRadius: 3, overflow: 'hidden' }}>
                    <div style={{ height: '100%', borderRadius: 3, width: `${(count / maxTeam) * 100}%`, background: roleColors[i % roleColors.length], transition: 'width 0.5s ease' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding: '20px 24px' }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 20 }}>
              Top Performers
            </div>
            {employees.filter(e => e.overall_score_percent).sort((a, b) => b.overall_score_percent - a.overall_score_percent).slice(0, 5).map((emp, i) => (
              <div key={emp.id} onClick={() => navigate(`/admin/employee/${emp.id}`)}
                style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid #f1f5f9', cursor: 'pointer' }}
                onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                onMouseLeave={e => e.currentTarget.style.background = ''}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', flexShrink: 0, background: `${roleColors[i]}15`, border: `1px solid ${roleColors[i]}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: roleColors[i] }}>{i + 1}</div>
                <div style={{ flex: 1, overflow: 'hidden' }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{emp.name}</div>
                  <div style={{ fontSize: 11, color: '#94a3b8' }}>{emp.team || '—'}</div>
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, fontFamily: 'var(--mono)', color: emp.overall_score_percent >= 75 ? '#059669' : emp.overall_score_percent >= 50 ? '#2563eb' : '#d97706' }}>
                  {emp.overall_score_percent?.toFixed(1)}%
                </div>
              </div>
            ))}
            {employees.filter(e => e.overall_score_percent).length === 0 && (
              <div style={{ color: '#94a3b8', fontSize: 13 }}>No scored employees yet.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Sidebar({ navigate, logout, admin, active }) {
  return (
    <div style={{ width: 220, background: '#ffffff', borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', flexShrink: 0, boxShadow: '1px 0 4px rgba(0,0,0,0.04)' }}>
      <div style={{ padding: '20px 16px', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 34, height: 34, background: 'linear-gradient(135deg,#2563eb,#0ea5e9)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 14 }}>P</div>
        <div>
          <div style={{ color: '#1e293b', fontSize: 13, fontWeight: 600 }}>Pharma Portal</div>
          <div style={{ color: '#94a3b8', fontSize: 11 }}>Admin Panel</div>
        </div>
      </div>
      <div style={{ flex: 1, padding: '12px 0' }}>
        {[
          { label: 'Employees', path: '/admin/dashboard', key: 'employees' },
          { label: 'Analytics',  path: '/admin/analytics', key: 'analytics' },
        ].map(item => (
          <div key={item.key} onClick={() => navigate(item.path)}
            style={{
              padding: '11px 20px', fontSize: 13, cursor: 'pointer',
              color: active === item.key ? '#2563eb' : '#64748b',
              background: active === item.key ? '#eff6ff' : 'transparent',
              borderRight: active === item.key ? '2px solid #2563eb' : '2px solid transparent',
              fontWeight: active === item.key ? 600 : 400,
              transition: 'all 0.15s', display: 'flex', alignItems: 'center', gap: 10,
            }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: active === item.key ? '#2563eb' : '#cbd5e1' }} />
            {item.label}
          </div>
        ))}
      </div>
      <div style={{ padding: '16px 20px', borderTop: '1px solid #e2e8f0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'linear-gradient(135deg,#2563eb,#0ea5e9)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 12 }}>
            {(admin?.full_name || admin?.email || 'A')[0].toUpperCase()}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: 12, color: '#1e293b', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{admin?.full_name || 'Admin'}</div>
            <div style={{ fontSize: 11, color: '#94a3b8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{admin?.email}</div>
          </div>
        </div>
        <div onClick={() => { logout(); navigate('/admin/login'); }}
          style={{ fontSize: 12, color: '#dc2626', cursor: 'pointer', padding: '7px 12px', borderRadius: 6, background: '#fef2f2', border: '1px solid #fecaca', textAlign: 'center', fontWeight: 500 }}>
          Logout
        </div>
      </div>
    </div>
  );
}