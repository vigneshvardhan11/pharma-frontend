import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { employeeAPI } from '../services/api';

const STEP_LABELS = ['Personal Info', 'Profile Details', 'Technical Skills', 'Soft Skills', 'Declaration'];

function StepBar({ current }) {
  return (
    <div style={{ background: '#ffffff', borderBottom: '1px solid #e2e8f0', padding: '16px 32px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
      <div style={{ display: 'flex', alignItems: 'center', maxWidth: 760, margin: '0 auto' }}>
        {STEP_LABELS.map((label, i) => (
          <React.Fragment key={i}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 11, fontWeight: 700, flexShrink: 0,
                background: i < current ? '#059669' : i === current ? '#2563eb' : '#e2e8f0',
                color: i <= current ? '#fff' : '#94a3b8',
                boxShadow: i === current ? '0 0 0 3px rgba(37,99,235,0.2)' : 'none',
                transition: 'all 0.3s',
              }}>
                {i < current ? '✓' : i + 1}
              </div>
              <span style={{
                fontSize: 12, fontWeight: i === current ? 600 : 400,
                color: i === current ? '#1e293b' : i < current ? '#059669' : '#94a3b8',
                whiteSpace: 'nowrap',
              }}>{label}</span>
            </div>
            {i < STEP_LABELS.length - 1 && (
              <div style={{ flex: 1, height: 1, margin: '0 10px', background: i < current ? '#059669' : '#e2e8f0', transition: 'background 0.3s' }} />
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

function FieldRenderer({ question, value, onChange }) {
  const handleChange = (e) => onChange(question.id, e.target.value);

  if (question.type === 'select') return (
    <div className="form-group">
      <label className="form-label">{question.label}{question.required && <span style={{ color: '#dc2626' }}> *</span>}</label>
      <select value={value || ''} onChange={handleChange}>
        <option value="">Select...</option>
        {question.options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );

  if (question.type === 'textarea') return (
    <div className="form-group" style={{ gridColumn: '1 / -1' }}>
      <label className="form-label">{question.label}</label>
      <textarea value={value || ''} onChange={handleChange} rows={3} />
    </div>
  );

  if (question.type === 'boolean') return (
    <div className="form-group">
      <label className="form-label">{question.label}</label>
      <select value={value === true ? 'yes' : value === false ? 'no' : ''} onChange={e => onChange(question.id, e.target.value === 'yes')}>
        <option value="">Select...</option>
        <option value="yes">Yes</option>
        <option value="no">No</option>
      </select>
    </div>
  );

  if (question.type === 'checkbox') return (
    <div className="form-group" style={{ gridColumn: '1 / -1', flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <div onClick={() => onChange(question.id, !value)}
        style={{
          width: 20, height: 20, borderRadius: 5, cursor: 'pointer', flexShrink: 0,
          background: value ? '#2563eb' : '#fff',
          border: `2px solid ${value ? '#2563eb' : '#e2e8f0'}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'all 0.15s',
        }}>
        {value && <span style={{ color: '#fff', fontSize: 12, fontWeight: 700 }}>✓</span>}
      </div>
      <label className="form-label" style={{ margin: 0, cursor: 'pointer', textTransform: 'none', fontSize: 13, color: '#1e293b' }}
        onClick={() => onChange(question.id, !value)}>
        {question.label} <span style={{ color: '#dc2626' }}>*</span>
      </label>
    </div>
  );

  return (
    <div className="form-group">
      <label className="form-label">{question.label}{question.required && <span style={{ color: '#dc2626' }}> *</span>}</label>
      <input
        type={question.type === 'number' ? 'number' : question.type === 'date' ? 'date' : question.type === 'email' ? 'email' : 'text'}
        value={value || ''} onChange={handleChange}
        placeholder={`Enter ${question.label.toLowerCase()}`}
      />
    </div>
  );
}

function RatingField({ question, value, onChange }) {
  const labels = ['None', 'Basic', 'Intermediate', 'Advanced', 'Expert'];
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 0', borderBottom: '1px solid #f1f5f9' }}>
      <span style={{ flex: 1, fontSize: 13, color: '#374151' }}>{question.label}</span>
      <div style={{ display: 'flex', gap: 5 }}>
        {[1, 2, 3, 4].map(n => (
          <button key={n} onClick={() => onChange(question.id, value === n ? 0 : n)}
            title={labels[n]}
            style={{
              width: 34, height: 34, borderRadius: 8, border: 'none', cursor: 'pointer',
              background: (value || 0) >= n ? '#2563eb' : '#f1f5f9',
              color: (value || 0) >= n ? '#fff' : '#94a3b8',
              fontSize: 12, fontWeight: 600,
              boxShadow: (value || 0) >= n ? '0 2px 6px rgba(37,99,235,0.25)' : 'none',
              transition: 'all 0.15s',
            }}>{n}</button>
        ))}
      </div>
      <div style={{ width: 90, textAlign: 'right' }}>
        <span style={{ fontSize: 11, fontFamily: 'var(--mono)', fontWeight: 600, color: value ? '#2563eb' : '#94a3b8' }}>
          {labels[value || 0]}
        </span>
      </div>
    </div>
  );
}

export default function EmployeeForm() {
  const navigate  = useNavigate();
  const [schema,  setSchema]  = useState(null);
  const [step,    setStep]    = useState(0);
  const [values,  setValues]  = useState({});
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  useEffect(() => {
    employeeAPI.getFormSchema()
      .then(r => setSchema(r.data))
      .catch(() => setError('Failed to load form. Please refresh.'));
  }, []);

  if (!schema) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', color: '#94a3b8' }}>
      Loading form...
    </div>
  );

  if (error) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', color: '#dc2626' }}>
      {error}
    </div>
  );

  const sections      = schema.sections;
  const profileType   = values['profile_type'];
  const isExperienced = profileType === 'Experienced Engineer';
  const set           = (id, val) => setValues(p => ({ ...p, [id]: val }));

  const buildPayload = () => {
    const fresherFields = ['college','graduation_year','degree','specialization','aggregate_score','final_year_project','project_description','internships','certifications','training_attended','extracurricular','career_goal'];
    const expFields     = ['years_experience','last_company','last_role','last_ctc','notice_period','reason_for_leaving','total_companies','domains_worked','key_achievements','project_handled','team_size_managed','client_exposure','college','degree'];
    const techSkills    = sections.technical_skills.questions.map(q => ({ skill_id: q.id, skill_label: q.label, score: values[q.id] || 0 }));
    const softSkills    = sections.soft_skills.questions.map(q => ({ skill_id: q.id, skill_label: q.label, score: values[q.id] || 0 }));

    const payload = {
      name: values.name, email: values.email, phone: values.phone,
      emergency_contact: values.emergency_contact, blood_group: values.blood_group,
      date_of_joining: values.date_of_joining, team: values.team,
      manager_name: values.manager_name, country: values.country,
      profile_type: values.profile_type, department: values.department,
      applications: values.applications,
      technical_skills: techSkills, soft_skills: softSkills,
      declarations: {
        willing_to_relocate: values.willing_to_relocate || false,
        preferred_location:  values.preferred_location  || '',
        reference_name:      values.reference_name      || '',
        reference_contact:   values.reference_contact   || '',
        declaration_agreed:  values.declaration         || false,
      },
    };
    if (isExperienced) {
      payload.experienced_data = Object.fromEntries(expFields.map(k => [k, values[k] || null]));
    } else {
      payload.fresher_data = Object.fromEntries(fresherFields.map(k => [k, values[k] || null]));
    }
    return payload;
  };

  const handleSubmit = async () => {
    if (!values.declaration) { setError('Please agree to the declaration to submit.'); return; }
    if (!values.name || !values.email) { setError('Name and email are required.'); return; }
    setLoading(true); setError('');
    try {
      await employeeAPI.submitForm(buildPayload());
      navigate('/success');
    } catch (e) {
      setError(e.response?.data?.detail || 'Submission failed. Please try again.');
    } finally { setLoading(false); }
  };

  const sectionTitle = (title, desc) => (
    <div style={{ marginBottom: 24 }}>
      <h2 style={{ fontSize: 20, fontWeight: 700, color: '#1e293b', marginBottom: 6 }}>{title}</h2>
      <p style={{ color: '#64748b', fontSize: 13 }}>{desc}</p>
    </div>
  );

  const steps = [
    <div key="common" className="page-fade">
      {sectionTitle('Personal & Company Information', 'Fill in your basic details. Fields marked * are required.')}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {sections.common.questions.map(q => (
          <FieldRenderer key={q.id} question={q} value={values[q.id]} onChange={set} />
        ))}
      </div>
    </div>,

    <div key="profile" className="page-fade">
      {sectionTitle(
        isExperienced ? 'Work Experience Profile' : 'Academic Profile',
        isExperienced ? 'Tell us about your professional background.' : 'Tell us about your academic background.'
      )}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {(isExperienced ? sections.experienced : sections.fresher).questions.map(q => (
          <FieldRenderer key={q.id} question={q} value={values[q.id]} onChange={set} />
        ))}
      </div>
    </div>,

    <div key="tech" className="page-fade">
      {sectionTitle('Technical Skills Assessment', sections.technical_skills.note)}
      <div className="card" style={{ padding: '4px 20px' }}>
        {sections.technical_skills.questions.map(q => (
          <RatingField key={q.id} question={q} value={values[q.id]} onChange={set} />
        ))}
      </div>
    </div>,

    <div key="soft" className="page-fade">
      {sectionTitle('Soft Skills & Behavioural', 'Rate your interpersonal and soft skills honestly.')}
      <div className="card" style={{ padding: '4px 20px' }}>
        {sections.soft_skills.questions.map(q => (
          <RatingField key={q.id} question={q} value={values[q.id]} onChange={set} />
        ))}
      </div>
    </div>,

    <div key="decl" className="page-fade">
      {sectionTitle('Final Declaration', 'Please confirm the remaining details and submit your profile.')}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {sections.declarations.questions.map(q => (
          <FieldRenderer key={q.id} question={q} value={values[q.id]} onChange={set} />
        ))}
      </div>
    </div>,
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#f0f4ff' }}>
      <StepBar current={step} />
      <div style={{ maxWidth: 820, margin: '0 auto', padding: '36px 24px' }}>
        {error && (
          <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10, padding: '12px 16px', marginBottom: 24, color: '#dc2626', fontSize: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>!</span> {error}
          </div>
        )}

        <div className="card" style={{ padding: '32px 36px', marginBottom: 24 }}>
          {steps[step]}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button className="btn-secondary" onClick={() => { setStep(s => s - 1); setError(''); }}
            disabled={step === 0} style={{ minWidth: 120, opacity: step === 0 ? 0.4 : 1 }}>
            ← Back
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {STEP_LABELS.map((_, i) => (
              <div key={i} style={{
                width: i === step ? 20 : 6, height: 6, borderRadius: 3,
                background: i === step ? '#2563eb' : i < step ? '#059669' : '#e2e8f0',
                transition: 'all 0.3s',
              }} />
            ))}
          </div>

          {step < 4 ? (
            <button className="btn-primary" onClick={() => { setStep(s => s + 1); setError(''); }} style={{ minWidth: 120 }}>
              Continue →
            </button>
          ) : (
            <button className="btn-primary" onClick={handleSubmit} disabled={loading} style={{ minWidth: 160 }}>
              {loading ? 'Submitting...' : 'Submit Profile ✓'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}