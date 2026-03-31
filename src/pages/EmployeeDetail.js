import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { adminAPI } from '../services/api';

export default function EmployeeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data,    setData]    = useState(null);
  const [scoring, setScoring] = useState(false);
  const [error,   setError]   = useState('');
  const [tab,     setTab]     = useState('profile');

  useEffect(() => {
    adminAPI.getEmployee(id)
      .then(r => setData(r.data))
      .catch(() => setError('Failed to load employee.'));
  }, [id]);

  const triggerScoring = async () => {
    setScoring(true);
    try {
      await adminAPI.triggerFitness({ employee_id: parseInt(id) });
      const r = await adminAPI.getEmployee(id);
      setData(r.data);
    } catch { setError('Scoring failed.'); }
    finally { setScoring(false); }
  };

  if (error) return (
    <div style={{ padding: 48, textAlign: 'center', color: '#dc2626' }}>{error}</div>
  );
  if (!data) return (
    <div style={{ padding: 48, textAlign: 'center', color: '#94a3b8' }}>Loading...</div>
  );

  const { employee, profile_data, assessment, technical_skills, soft_skills, fitness_scores, declarations } = data;
  const tabs = ['profile', 'skills', 'fitness', 'declarations'];

  const InfoRow = ({ label, value }) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f1f5f9', gap: 16 }}>
      <span style={{ fontSize: 11, color: '#94a3b8', fontWeight: 600, flexShrink: 0, textTransform: 'uppercase', letterSpacing: '0.03em' }}>{label}</span>
      <span style={{ fontSize: 13, color: '#1e293b', fontWeight: 500, textAlign: 'right', wordBreak: 'break-word' }}>{String(value ?? '—')}</span>
    </div>
  );

  return (
    <div style={{ maxWidth: 1040, margin: '0 auto', padding: '32px 24px', background: '#f0f4ff', minHeight: '100vh' }} className="page-fade">

      <button onClick={() => navigate('/admin/dashboard')}
        className="btn-secondary"
        style={{ marginBottom: 24, padding: '8px 16px', fontSize: 13 }}>
        ← Back to Dashboard
      </button>

      <div className="card" style={{ padding: '24px 28px', marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{
            width: 56, height: 56, borderRadius: '50%',
            background: 'linear-gradient(135deg, #2563eb, #0ea5e9)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontWeight: 700, fontSize: 22,
            boxShadow: '0 4px 12px rgba(37,99,235,0.3)', flexShrink: 0,
          }}>
            {employee.name?.[0]?.toUpperCase()}
          </div>
          <div style={{ flex: 1 }}>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b', marginBottom: 4 }}>{employee.name}</h1>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ fontSize: 13, color: '#64748b' }}>{employee.email}</span>
              <span style={{ fontSize: 13, color: '#64748b' }}>{employee.team}</span>
              <span style={{ fontSize: 13, color: '#64748b' }}>{employee.department}</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            {assessment && (
              <div style={{ textAlign: 'center' }}>
                <div style={{
                  fontSize: 28, fontWeight: 700, fontFamily: 'var(--mono)',
                  color: assessment.overall_score >= 75 ? '#059669' : assessment.overall_score >= 50 ? '#2563eb' : '#d97706',
                }}>
                  {assessment.overall_score?.toFixed(1)}%
                </div>
                <div style={{ fontSize: 11, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Overall Score</div>
              </div>
            )}
            <span className={`badge ${employee.profile_type?.includes('Fresher') ? 'badge-blue' : 'badge-green'}`}
              style={{ fontSize: 12, padding: '5px 14px' }}>
              {employee.profile_type?.includes('Fresher') ? 'Fresher' : 'Experienced'}
            </span>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 4, marginBottom: 20, background: '#ffffff', borderRadius: 10, padding: 4, border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
        {tabs.map(t => (
          <button key={t} onClick={() => setTab(t)}
            style={{
              flex: 1, padding: '9px 16px', border: 'none', borderRadius: 8,
              background: tab === t ? '#2563eb' : 'transparent',
              color: tab === t ? '#fff' : '#64748b',
              fontSize: 13, fontWeight: tab === t ? 600 : 400,
              cursor: 'pointer', textTransform: 'capitalize',
              transition: 'all 0.15s',
              boxShadow: tab === t ? '0 2px 8px rgba(37,99,235,0.25)' : 'none',
            }}>
            {t === 'fitness' ? 'AI Fitness' : t}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }} className="page-fade">
          <div className="card" style={{ padding: '20px 24px' }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 16 }}>Personal Information</div>
            {[['Phone', employee.phone], ['Emergency Contact', employee.emergency_contact], ['Blood Group', employee.blood_group], ['Date of Joining', employee.date_of_joining], ['Manager', employee.manager_name], ['Country', employee.country], ['Applications', employee.applications]].map(([k, v]) => (
              <InfoRow key={k} label={k} value={v} />
            ))}
          </div>
          <div className="card" style={{ padding: '20px 24px' }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 16 }}>
              {employee.profile_type?.includes('Fresher') ? 'Academic Profile' : 'Work Experience'}
            </div>
            {Object.entries(profile_data || {}).filter(([k]) => !['id','employee_id'].includes(k)).map(([k, v]) => (
              <InfoRow key={k} label={k.replace(/_/g, ' ')} value={v} />
            ))}
          </div>
        </div>
      )}

      {tab === 'skills' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }} className="page-fade">
          <div className="card" style={{ padding: '20px 24px' }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 16 }}>Technical Skills</div>
            {technical_skills.map(s => (
              <div key={s.skill_id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                <span style={{ flex: 1, fontSize: 13, color: '#374151' }}>{s.skill_label}</span>
                <div style={{ display: 'flex', gap: 4 }}>
                  {[1,2,3,4].map(n => (
                    <div key={n} style={{ width: 22, height: 22, borderRadius: 5, background: s.score >= n ? '#2563eb' : '#f1f5f9', boxShadow: s.score >= n ? '0 2px 4px rgba(37,99,235,0.2)' : 'none' }} />
                  ))}
                </div>
                <span style={{ width: 32, textAlign: 'right', fontSize: 12, color: '#2563eb', fontFamily: 'var(--mono)', fontWeight: 600 }}>{s.score}/4</span>
              </div>
            ))}
          </div>
          <div className="card" style={{ padding: '20px 24px' }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 16 }}>Soft Skills</div>
            {soft_skills.map(s => (
              <div key={s.skill_id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                <span style={{ flex: 1, fontSize: 13, color: '#374151' }}>{s.skill_label}</span>
                <div style={{ display: 'flex', gap: 4 }}>
                  {[1,2,3,4].map(n => (
                    <div key={n} style={{ width: 22, height: 22, borderRadius: 5, background: s.score >= n ? '#059669' : '#f1f5f9', boxShadow: s.score >= n ? '0 2px 4px rgba(5,150,105,0.2)' : 'none' }} />
                  ))}
                </div>
                <span style={{ width: 32, textAlign: 'right', fontSize: 12, color: '#059669', fontFamily: 'var(--mono)', fontWeight: 600 }}>{s.score}/4</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'fitness' && (
        <div className="page-fade">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div>
              <div style={{ fontSize: 15, fontWeight: 600, color: '#1e293b' }}>AI Job Role Fitness Scores</div>
              <div style={{ fontSize: 13, color: '#64748b', marginTop: 2 }}>LLM-powered match percentage against all job roles</div>
            </div>
            <button onClick={triggerScoring} disabled={scoring} className="btn-primary" style={{ padding: '9px 20px', fontSize: 13 }}>
              {scoring ? 'Scoring...' : '⟳ Re-score'}
            </button>
          </div>
          {fitness_scores.length === 0 ? (
            <div className="card" style={{ padding: 48, textAlign: 'center', color: '#94a3b8', fontSize: 14 }}>
              No fitness scores yet. Click Re-score to generate AI-powered role matches.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              {fitness_scores.map(f => (
                <div key={f.role_id} className="card" style={{ padding: '20px 24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <span style={{ fontWeight: 600, fontSize: 14, color: '#1e293b' }}>{f.role_title}</span>
                    <span style={{
                      fontWeight: 700, fontSize: 18, padding: '4px 14px', borderRadius: 20, fontFamily: 'var(--mono)',
                      background: f.match_percent >= 75 ? '#f0fdf4' : f.match_percent >= 50 ? '#eff6ff' : '#fffbeb',
                      color: f.match_percent >= 75 ? '#059669' : f.match_percent >= 50 ? '#2563eb' : '#d97706',
                    }}>
                      {f.match_percent?.toFixed(0)}%
                    </span>
                  </div>
                  <div style={{ height: 6, background: '#f1f5f9', borderRadius: 3, marginBottom: 16, overflow: 'hidden' }}>
                    <div style={{
                      height: '100%', borderRadius: 3, width: `${f.match_percent}%`,
                      background: f.match_percent >= 75 ? '#059669' : f.match_percent >= 50 ? '#2563eb' : '#d97706',
                      transition: 'width 0.5s ease',
                    }} />
                  </div>
                  <div style={{ fontSize: 12, color: '#059669', marginBottom: 6, lineHeight: 1.5 }}>✓ {f.strengths}</div>
                  <div style={{ fontSize: 12, color: '#dc2626', marginBottom: 8, lineHeight: 1.5 }}>✗ {f.gaps}</div>
                  <div style={{ fontSize: 12, color: '#64748b', fontStyle: 'italic', lineHeight: 1.6, paddingTop: 8, borderTop: '1px solid #f1f5f9' }}>
                    {f.recommendation}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'declarations' && (
        <div className="card" style={{ padding: '20px 24px' }} className="page-fade">
          <div style={{ fontSize: 11, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 16 }}>Declarations</div>
          {declarations ? (
            Object.entries(declarations).filter(([k]) => !['id','employee_id'].includes(k)).map(([k, v]) => (
              <InfoRow key={k} label={k.replace(/_/g, ' ')} value={String(v ?? '—')} />
            ))
          ) : (
            <div style={{ color: '#94a3b8', fontSize: 14 }}>No declaration data found.</div>
          )}
        </div>
      )}
    </div>
  );
}