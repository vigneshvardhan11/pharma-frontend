import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import * as XLSX from 'xlsx';

function StatCard({ label, value, color, icon }) {
  return (
    <div style={{
      background: '#ffffff', border: '1px solid #e2e8f0',
      borderRadius: 12, padding: '20px 24px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
    }}>
      <div style={{ fontSize: 20, marginBottom: 10 }}>{icon}</div>
      <div style={{ fontSize: 11, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6, fontWeight: 600 }}>{label}</div>
      <div style={{ fontSize: 28, fontWeight: 700, color: color, fontFamily: 'var(--mono)' }}>{value ?? '—'}</div>
    </div>
  );
}

function exportToExcel(employees) {
  try {
    const headers = ['ID','Name','Email','Phone','Team','Department','Profile Type','Country','Overall Score %','Top Role Match','Match %','Submitted At'];
    const rows = employees.map(e => [
      e.id, e.name||'', e.email||'', e.phone||'', e.team||'',
      e.department||'', e.profile_type||'', e.country||'',
      e.overall_score_percent ? e.overall_score_percent.toFixed(1) : '',
      e.top_role_match||'',
      e.top_match_percent ? e.top_match_percent.toFixed(0) : '',
      e.submitted_at ? new Date(e.submitted_at).toLocaleDateString() : '',
    ]);
    const ws    = XLSX.utils.aoa_to_sheet([headers, ...rows]);
    ws['!cols'] = headers.map(() => ({ wch: 20 }));
    const wb    = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Employees');
    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob  = new Blob([wbout], { type: 'application/octet-stream' });
    const url   = URL.createObjectURL(blob);
    const a     = document.createElement('a');
    a.href = url; a.download = `employees_${new Date().toISOString().slice(0,10)}.xlsx`;
    document.body.appendChild(a); a.click();
    document.body.removeChild(a); URL.revokeObjectURL(url);
  } catch(err) { alert('Export error: ' + err.message); }
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { admin, logout } = useAuth();
  const [stats,     setStats]     = useState(null);
  const [options,   setOptions]   = useState({});
  const [data,      setData]      = useState({ employees: [], total: 0, total_pages: 1 });
  const [loading,   setLoading]   = useState(false);
  const [exporting, setExporting] = useState(false);
  const [filters,   setFilters]   = useState({
    keyword: '', profile_type: '', team: '', department: '',
    country: '', blood_group: '', manager_name: '',
    min_overall_score: '', max_overall_score: '',
    min_experience_years: '', max_experience_years: '',
    willing_to_relocate: '', min_match_percent: '',
    date_from: '', date_to: '',
    sort_by: 'submitted_at', sort_order: 'desc',
    page: 1, page_size: 20,
  });

  useEffect(() => {
    adminAPI.getStats().then(r => setStats(r.data)).catch(() => {});
    adminAPI.getFilterOptions().then(r => setOptions(r.data)).catch(() => {});
  }, []);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([,v]) => v !== '' && v !== null));
      const r = await adminAPI.getEmployees(params);
      setData(r.data);
    } catch {} finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { fetchEmployees(); }, [fetchEmployees]);

  const setFilter = (k, v) => setFilters(p => ({ ...p, [k]: v, page: 1 }));
  const clearFilters = () => setFilters(p => ({
    ...p, keyword: '', profile_type: '', team: '', department: '',
    country: '', blood_group: '', manager_name: '',
    min_overall_score: '', max_overall_score: '',
    min_experience_years: '', max_experience_years: '',
    willing_to_relocate: '', min_match_percent: '',
    date_from: '', date_to: '', page: 1,
  }));

  const handleExport = async () => {
    setExporting(true);
    try {
      const r = await adminAPI.getEmployees({ sort_by: 'submitted_at', sort_order: 'desc', page: 1, page_size: 100 });
      exportToExcel(r.data.employees);
    } catch (e) { alert('Export failed: ' + e.message); }
    finally { setExporting(false); }
  };

  const ScoreBar = ({ pct }) => (
    <div>
      <div style={{ height: 5, background: '#e2e8f0', borderRadius: 3, width: 72, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct||0}%`, borderRadius: 3, background: pct >= 75 ? '#059669' : pct >= 50 ? '#2563eb' : '#d97706' }} />
      </div>
      <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 3, fontFamily: 'var(--mono)' }}>
        {pct ? `${pct.toFixed(1)}%` : '—'}
      </div>
    </div>
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f0f4ff' }}>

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
                color: item.key === 'employees' ? '#2563eb' : '#64748b',
                background: item.key === 'employees' ? '#eff6ff' : 'transparent',
                borderRight: item.key === 'employees' ? '2px solid #2563eb' : '2px solid transparent',
                fontWeight: item.key === 'employees' ? 600 : 400,
                transition: 'all 0.15s', display: 'flex', alignItems: 'center', gap: 10,
              }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: item.key === 'employees' ? '#2563eb' : '#cbd5e1' }} />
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

      <div style={{ flex: 1, overflow: 'auto' }}>
        <div style={{ padding: '28px 32px' }}>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b', marginBottom: 4 }}>Employee Dashboard</h1>
              <p style={{ color: '#64748b', fontSize: 13 }}>Manage, filter and assess all employee profiles</p>
            </div>
            <button onClick={handleExport} disabled={exporting}
              style={{
                background: exporting ? '#e2e8f0' : '#059669', color: '#fff', border: 'none',
                padding: '10px 22px', borderRadius: 10, fontSize: 13, fontWeight: 600,
                cursor: exporting ? 'not-allowed' : 'pointer',
                boxShadow: exporting ? 'none' : '0 4px 12px rgba(5,150,105,0.25)',
                display: 'flex', alignItems: 'center', gap: 8,
              }}>
              {exporting ? '⟳ Exporting...' : '↓ Export Excel'}
            </button>
          </div>

          {stats && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 28 }}>
              <StatCard label="Total Employees" value={stats.total_employees} icon="◈" color="#2563eb" />
              <StatCard label="Freshers"        value={stats.freshers}        icon="◎" color="#059669" />
              <StatCard label="Experienced"     value={stats.experienced}     icon="◉" color="#d97706" />
              <StatCard label="Avg Score"       value={stats.avg_overall_score ? `${stats.avg_overall_score}%` : '—'} icon="◐" color="#dc2626" />
            </div>
          )}

          <div className="card" style={{ padding: '20px 24px', marginBottom: 20 }}>
            <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>Filters</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
              <input style={{ flex: '1 1 220px' }} placeholder="Search name, email, department..." value={filters.keyword} onChange={e => setFilter('keyword', e.target.value)} />
              <select style={{ flex: '0 0 180px' }} value={filters.profile_type} onChange={e => setFilter('profile_type', e.target.value)}>
                <option value="">All profile types</option>
                <option value="Fresher / New Joiner">Fresher</option>
                <option value="Experienced Engineer">Experienced</option>
              </select>
              <select style={{ flex: '0 0 160px' }} value={filters.team} onChange={e => setFilter('team', e.target.value)}>
                <option value="">All teams</option>
                {(options.teams||[]).map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <select style={{ flex: '0 0 160px' }} value={filters.department} onChange={e => setFilter('department', e.target.value)}>
                <option value="">All departments</option>
                {(options.departments||[]).map(d => <option key={d} value={d}>{d}</option>)}
              </select>
              <select style={{ flex: '0 0 140px' }} value={filters.country} onChange={e => setFilter('country', e.target.value)}>
                <option value="">All countries</option>
                {(options.countries||[]).map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <select style={{ flex: '0 0 130px' }} value={filters.blood_group} onChange={e => setFilter('blood_group', e.target.value)}>
                <option value="">Blood group</option>
                {(options.blood_groups||[]).map(b => <option key={b} value={b}>{b}</option>)}
              </select>
              <select style={{ flex: '0 0 160px' }} value={filters.manager_name} onChange={e => setFilter('manager_name', e.target.value)}>
                <option value="">All managers</option>
                {(options.managers||[]).map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
              <input type="number" placeholder="Min score %" style={{ flex: '0 0 120px' }} value={filters.min_overall_score} onChange={e => setFilter('min_overall_score', e.target.value)} />
              <input type="number" placeholder="Max score %" style={{ flex: '0 0 120px' }} value={filters.max_overall_score} onChange={e => setFilter('max_overall_score', e.target.value)} />
              <input type="number" placeholder="Min exp (yrs)" style={{ flex: '0 0 130px' }} value={filters.min_experience_years} onChange={e => setFilter('min_experience_years', e.target.value)} />
              <input type="number" placeholder="Max exp (yrs)" style={{ flex: '0 0 130px' }} value={filters.max_experience_years} onChange={e => setFilter('max_experience_years', e.target.value)} />
              <input type="number" placeholder="Min match %" style={{ flex: '0 0 120px' }} value={filters.min_match_percent} onChange={e => setFilter('min_match_percent', e.target.value)} />
              <select style={{ flex: '0 0 160px' }} value={filters.willing_to_relocate} onChange={e => setFilter('willing_to_relocate', e.target.value)}>
                <option value="">Relocation: any</option>
                <option value="true">Willing to relocate</option>
                <option value="false">Not willing</option>
              </select>
              <input type="date" style={{ flex: '0 0 150px' }} value={filters.date_from} onChange={e => setFilter('date_from', e.target.value)} />
              <input type="date" style={{ flex: '0 0 150px' }} value={filters.date_to} onChange={e => setFilter('date_to', e.target.value)} />
              <button onClick={clearFilters} className="btn-secondary" style={{ padding: '10px 16px' }}>Clear all</button>
              <span style={{ fontSize: 12, color: '#94a3b8', marginLeft: 'auto', fontFamily: 'var(--mono)' }}>{data.total} results</span>
            </div>
          </div>

          <div className="card" style={{ overflow: 'hidden' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 100px 180px 80px', padding: '12px 20px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              {['Employee','Team','Profile','Score','Top Role Match',''].map((h,i) => (
                <span key={i} style={{ fontSize: 10, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{h}</span>
              ))}
            </div>

            {loading ? (
              <div style={{ padding: 48, textAlign: 'center', color: '#94a3b8', fontSize: 14 }}>Loading employees...</div>
            ) : data.employees.length === 0 ? (
              <div style={{ padding: 48, textAlign: 'center', color: '#94a3b8', fontSize: 14 }}>No employees found matching your filters.</div>
            ) : data.employees.map((emp, idx) => (
              <div key={emp.id}
                style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 100px 180px 80px', padding: '14px 20px', borderBottom: idx < data.employees.length - 1 ? '1px solid #f1f5f9' : 'none', alignItems: 'center', cursor: 'pointer', transition: 'background 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                onMouseLeave={e => e.currentTarget.style.background = ''}
                onClick={() => navigate(`/admin/employee/${emp.id}`)}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14, color: '#1e293b', marginBottom: 2 }}>{emp.name}</div>
                  <div style={{ fontSize: 12, color: '#94a3b8' }}>{emp.email}</div>
                </div>
                <span style={{ fontSize: 12, color: '#64748b' }}>{emp.team || '—'}</span>
                <span>
                  <span className={`badge ${emp.profile_type?.includes('Fresher') ? 'badge-blue' : 'badge-green'}`}>
                    {emp.profile_type?.includes('Fresher') ? 'Fresher' : 'Experienced'}
                  </span>
                </span>
                <ScoreBar pct={emp.overall_score_percent} />
                <div style={{ fontSize: 12, color: '#64748b' }}>
                  {emp.top_role_match ? (
                    <span>{emp.top_role_match}{' '}
                      <span style={{ color: '#2563eb', fontWeight: 600, fontFamily: 'var(--mono)' }}>{emp.top_match_percent?.toFixed(0)}%</span>
                    </span>
                  ) : <span style={{ color: '#cbd5e1' }}>Pending</span>}
                </div>
                <button onClick={e => { e.stopPropagation(); navigate(`/admin/employee/${emp.id}`); }}
                  style={{ background: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe', borderRadius: 6, padding: '6px 14px', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                  View →
                </button>
              </div>
            ))}
          </div>

          {data.total_pages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 20 }}>
              {Array.from({ length: data.total_pages }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setFilters(f => ({ ...f, page: p }))}
                  style={{ width: 36, height: 36, borderRadius: 8, border: '1px solid #e2e8f0', background: filters.page === p ? '#2563eb' : '#fff', color: filters.page === p ? '#fff' : '#374151', fontSize: 13, cursor: 'pointer', fontWeight: 500 }}>
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}