import { useState, useEffect } from 'react';

function DepartmentModal({ isOpen, onClose, onSubmit, initial, error }) {
  const [form, setForm]             = useState({ name: '', code: '', description: '' });
  const [validationErrors, setVE]   = useState({});

  useEffect(() => {
    if (isOpen) {
      setForm(initial
        ? { name: initial.name||'', code: initial.code||'', description: initial.description||'' }
        : { name: '', code: '', description: '' }
      );
      setVE({});
    }
  }, [initial, isOpen]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setVE({ ...validationErrors, [e.target.name]: '' });
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim())    errs.name = 'Name is required';
    if (!form.code.trim())    errs.code = 'Code is required';
    if (form.code.length>20)  errs.code = 'Max 20 characters';
    if (form.name.length>100) errs.name = 'Max 100 characters';
    return errs;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setVE(errs); return; }
    onSubmit(form);
  };

  if (!isOpen) return null;
  const isEditing = !!initial;

  return (
    <div style={s.overlay} onClick={onClose}>
      <div style={s.modal} onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div style={s.header}>
          <div>
            <div style={s.modalTag}>{isEditing ? 'EDIT' : 'NEW'}</div>
            <h2 style={s.title}>{isEditing ? 'Edit department' : 'Add department'}</h2>
          </div>
          <button style={s.closeBtn} onClick={onClose}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        {/* Server error */}
        {error && (
          <div style={s.errorBanner}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" style={{flexShrink:0}}>
              <circle cx="12" cy="12" r="10" stroke="#ef4444" strokeWidth="2"/>
              <line x1="12" y1="8" x2="12" y2="12" stroke="#ef4444" strokeWidth="2" strokeLinecap="round"/>
              <circle cx="12" cy="16" r="1" fill="#ef4444"/>
            </svg>
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} style={s.form}>

          <div style={s.row}>
            {/* Name */}
            <div style={{...s.field, flex:2}}>
              <label style={s.label}>
                Name <span style={s.req}>*</span>
              </label>
              <input
                style={{ ...s.input, ...(validationErrors.name ? s.inputErr : {}) }}
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Engineering"
                autoFocus
                onFocus={e => e.target.style.borderColor='#f59e0b'}
                onBlur={e => e.target.style.borderColor = validationErrors.name ? 'rgba(239,68,68,0.6)' : 'var(--border)'}
              />
              {validationErrors.name && <span style={s.fieldErr}>{validationErrors.name}</span>}
            </div>

            {/* Code */}
            <div style={{...s.field, flex:1}}>
              <label style={s.label}>
                Code <span style={s.req}>*</span>
              </label>
              <input
                style={{ ...s.input, ...s.monoInput, ...(validationErrors.code ? s.inputErr : {}) }}
                name="code"
                value={form.code}
                onChange={handleChange}
                placeholder="ENG-01"
                onFocus={e => e.target.style.borderColor='#f59e0b'}
                onBlur={e => e.target.style.borderColor = validationErrors.code ? 'rgba(239,68,68,0.6)' : 'var(--border)'}
              />
              {validationErrors.code && <span style={s.fieldErr}>{validationErrors.code}</span>}
            </div>
          </div>

          {/* Description */}
          <div style={s.field}>
            <label style={s.label}>Description <span style={s.optional}>(optional)</span></label>
            <textarea
              style={s.textarea}
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Brief description of this department..."
              rows={3}
              onFocus={e => e.target.style.borderColor='#f59e0b'}
              onBlur={e => e.target.style.borderColor='var(--border)'}
            />
          </div>

          {/* Actions */}
          <div style={s.actions}>
            <button type="button" style={s.cancelBtn} onClick={onClose}
              onMouseEnter={e => e.currentTarget.style.borderColor='var(--border-bright)'}
              onMouseLeave={e => e.currentTarget.style.borderColor='var(--border)'}
            >Cancel</button>
            <button type="submit" style={s.submitBtn}
              onMouseEnter={e => e.currentTarget.style.background='#fbbf24'}
              onMouseLeave={e => e.currentTarget.style.background='#f59e0b'}
            >
              {isEditing ? 'Save changes' : 'Add department'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const s = {
  overlay: { position:'fixed', inset:0, background:'rgba(0,0,0,0.65)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000, backdropFilter:'blur(4px)', animation:'fadeIn 0.15s ease' },
  modal: { background:'var(--bg-surface)', border:'1px solid var(--border-bright)', borderRadius:'var(--radius-xl)', padding:'28px 28px 24px', width:'100%', maxWidth:'500px', boxShadow:'0 32px 80px rgba(0,0,0,0.7)', animation:'fadeUp 0.2s ease' },
  header: { display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:'20px' },
  modalTag: { fontSize:'9px', fontWeight:'700', letterSpacing:'0.12em', color:'var(--accent)', marginBottom:'4px', fontFamily:'var(--font-mono)' },
  title: { fontSize:'17px', fontWeight:'600', color:'var(--text-primary)', letterSpacing:'-0.01em' },
  closeBtn: { background:'transparent', border:'none', color:'var(--text-muted)', cursor:'pointer', padding:'6px', borderRadius:'var(--radius-sm)', display:'flex', alignItems:'center', justifyContent:'center', transition:'background 0.15s', marginTop:'-2px' },
  errorBanner: { display:'flex', alignItems:'center', gap:'8px', background:'var(--red-dim)', border:'1px solid rgba(239,68,68,0.25)', borderRadius:'var(--radius-md)', padding:'10px 14px', fontSize:'12px', color:'#f87171', marginBottom:'16px' },
  form: { display:'flex', flexDirection:'column', gap:'16px' },
  row: { display:'flex', gap:'12px' },
  field: { display:'flex', flexDirection:'column', gap:'6px' },
  label: { fontSize:'11px', fontWeight:'500', color:'var(--text-secondary)', letterSpacing:'0.05em', textTransform:'uppercase' },
  req: { color:'#f59e0b' },
  optional: { color:'var(--text-muted)', fontWeight:'400', textTransform:'none', letterSpacing:'0' },
  input: { background:'var(--bg-input)', border:'1px solid var(--border)', borderRadius:'var(--radius-md)', padding:'10px 12px', fontSize:'13px', color:'var(--text-primary)', outline:'none', transition:'border-color 0.15s', fontFamily:'var(--font-body)', width:'100%' },
  monoInput: { fontFamily:'var(--font-mono)', letterSpacing:'0.04em' },
  inputErr: { borderColor:'rgba(239,68,68,0.6)' },
  textarea: { background:'var(--bg-input)', border:'1px solid var(--border)', borderRadius:'var(--radius-md)', padding:'10px 12px', fontSize:'13px', color:'var(--text-primary)', outline:'none', transition:'border-color 0.15s', fontFamily:'var(--font-body)', width:'100%', resize:'vertical', lineHeight:'1.5' },
  fieldErr: { fontSize:'11px', color:'#f87171', display:'block' },
  actions: { display:'flex', gap:'8px', justifyContent:'flex-end', paddingTop:'8px', borderTop:'1px solid var(--border)' },
  cancelBtn: { padding:'9px 18px', borderRadius:'var(--radius-md)', border:'1px solid var(--border)', background:'transparent', fontSize:'13px', fontWeight:'500', cursor:'pointer', color:'var(--text-secondary)', fontFamily:'var(--font-body)', transition:'border-color 0.15s' },
  submitBtn: { padding:'9px 18px', borderRadius:'var(--radius-md)', border:'none', background:'#f59e0b', fontSize:'13px', fontWeight:'600', cursor:'pointer', color:'#0c0a00', fontFamily:'var(--font-body)', transition:'background 0.15s' },
};

export default DepartmentModal;