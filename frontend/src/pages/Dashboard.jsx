import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getDepartments, createDepartment, updateDepartment, deleteDepartment } from '../services/api';
import DepartmentModal from '../components/DepartmentModal';

function StatCard({ label, value, color }) {
  return (
    <div style={{ ...sc.statCard, borderColor: color + '33' }}>
      <div style={{ ...sc.statDot, background: color }} />
      <div style={sc.statValue}>{value}</div>
      <div style={sc.statLabel}>{label}</div>
    </div>
  );
}

function Dashboard() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [tableError, setTableError]   = useState('');
  const [modalOpen, setModalOpen]     = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [modalError, setModalError]   = useState('');
  const [deletingId, setDeletingId]   = useState(null);
  const [search, setSearch]           = useState('');
  const [successMsg, setSuccessMsg]   = useState('');

  const { clearToken } = useAuth();
  const navigate = useNavigate();

  const handleLogout = useCallback(() => {
    clearToken();
    navigate('/login', { replace: true });
  }, [clearToken, navigate]);

  const fetchDepartments = useCallback(async () => {
    setLoading(true);
    setTableError('');
    try {
      const res = await getDepartments();
      setDepartments(res.data);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) handleLogout();
      else setTableError('Failed to load departments. Is the backend running?');
    } finally {
      setLoading(false);
    }
  }, [handleLogout]);

  useEffect(() => { fetchDepartments(); }, [fetchDepartments]);

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const openAddModal  = () => { setEditingDept(null); setModalError(''); setModalOpen(true); };
  const openEditModal = (d) => { setEditingDept(d);   setModalError(''); setModalOpen(true); };
  const closeModal    = () => { setModalOpen(false); setEditingDept(null); setModalError(''); };

  const handleSubmit = async (formData) => {
    setModalError('');
    try {
      if (editingDept) {
        await updateDepartment(editingDept.id, formData);
        showSuccess('Department updated successfully');
      } else {
        await createDepartment(formData);
        showSuccess('Department added successfully');
      }
      closeModal();
      fetchDepartments();
    } catch (err) {
      if (err.response?.status === 409) setModalError(`Code "${formData.code}" is already taken.`);
      else if (err.response?.status === 401) handleLogout();
      else setModalError('Something went wrong. Please try again.');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    setDeletingId(id);
    try {
      await deleteDepartment(id);
      setDepartments(prev => prev.filter(d => d.id !== id));
      showSuccess('Department deleted');
    } catch (err) {
      if (err.response?.status === 401) handleLogout();
      else setTableError('Failed to delete. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  const filtered = departments.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.code.toLowerCase().includes(search.toLowerCase()) ||
    (d.description || '').toLowerCase().includes(search.toLowerCase())
  );

  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const dateStr = now.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' });

  return (
    <div style={s.page}>
      {/* Sidebar */}
      <aside style={s.sidebar}>
        <div style={s.sideTop}>
          <div style={s.sideLogo}>
            <div style={s.sideLogoBox}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="3" width="7" height="7" rx="1.5" fill="#f59e0b"/>
                <rect x="14" y="3" width="7" height="7" rx="1.5" fill="#f59e0b" opacity="0.5"/>
                <rect x="3" y="14" width="7" height="7" rx="1.5" fill="#f59e0b" opacity="0.5"/>
                <rect x="14" y="14" width="7" height="7" rx="1.5" fill="#f59e0b" opacity="0.3"/>
              </svg>
            </div>
            <span style={s.sideLogoText}>MDM</span>
          </div>
          <nav style={s.nav}>
            <div style={s.navItemActive}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="3" width="7" height="7" rx="1" stroke="#f59e0b" strokeWidth="1.5"/>
                <rect x="14" y="3" width="7" height="7" rx="1" stroke="#f59e0b" strokeWidth="1.5"/>
                <rect x="3" y="14" width="7" height="7" rx="1" stroke="#f59e0b" strokeWidth="1.5"/>
                <rect x="14" y="14" width="7" height="7" rx="1" stroke="#f59e0b" strokeWidth="1.5"/>
              </svg>
              Departments
            </div>
          </nav>
        </div>
        <div style={s.sideBottom}>
          <div style={s.clock}>
            <div style={s.clockTime}>{timeStr}</div>
            <div style={s.clockDate}>{dateStr}</div>
          </div>
          <button style={s.logoutBtn} onClick={handleLogout}
            onMouseEnter={e => e.currentTarget.style.borderColor = '#ef4444'}
            onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Sign out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main style={s.main}>
        {/* Header */}
        <header style={s.header}>
          <div>
            <h1 style={s.pageTitle}>Departments</h1>
            <p style={s.pageSub}>Manage your organisation's master data</p>
          </div>
          <button style={s.addBtn} onClick={openAddModal}
            onMouseEnter={e => e.currentTarget.style.background = '#fbbf24'}
            onMouseLeave={e => e.currentTarget.style.background = '#f59e0b'}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <line x1="12" y1="5" x2="12" y2="19" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
              <line x1="5" y1="12" x2="19" y2="12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
            </svg>
            Add department
          </button>
        </header>

        {/* Stats row */}
        <div style={s.statsRow}>
          <StatCard label="Total"    value={departments.length}                                         color="#f59e0b"/>
          <StatCard label="Showing"  value={filtered.length}                                            color="#3b82f6"/>
          <StatCard label="Last ID"  value={departments.length ? Math.max(...departments.map(d=>d.id)) : '—'} color="#10b981"/>
        </div>

        {/* Success toast */}
        {successMsg && (
          <div style={s.toast}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="#10b981" strokeWidth="2"/>
              <path d="M8 12l3 3 5-5" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            {successMsg}
          </div>
        )}

        {/* Error banner */}
        {tableError && <div style={s.errorBanner}>{tableError}</div>}

        {/* Search + table */}
        <div style={s.tableCard}>
          <div style={s.tableToolbar}>
            <div style={s.searchWrap}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={s.searchIcon}>
                <circle cx="11" cy="11" r="7" stroke="var(--text-muted)" strokeWidth="2"/>
                <path d="M16.5 16.5L21 21" stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              <input
                style={s.searchInput}
                placeholder="Search departments..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                onFocus={e => e.target.style.borderColor = '#f59e0b'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
              />
            </div>
            <div style={s.recordCount}>{filtered.length} record{filtered.length !== 1 ? 's' : ''}</div>
          </div>

          {loading ? (
            <div style={s.emptyState}>
              <div style={s.loadingDots}>
                <span style={{...s.dot, animationDelay:'0s'}}/>
                <span style={{...s.dot, animationDelay:'0.2s'}}/>
                <span style={{...s.dot, animationDelay:'0.4s'}}/>
              </div>
              <span style={{color:'var(--text-muted)', fontSize:'13px'}}>Loading...</span>
            </div>
          ) : filtered.length === 0 ? (
            <div style={s.emptyState}>
              <div style={s.emptyIcon}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                  <rect x="2" y="3" width="20" height="14" rx="2" stroke="var(--text-muted)" strokeWidth="1.5"/>
                  <path d="M8 21h8M12 17v4" stroke="var(--text-muted)" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </div>
              <p style={{color:'var(--text-muted)', fontSize:'14px', margin:'8px 0 4px'}}>
                {search ? 'No matching departments' : 'No departments yet'}
              </p>
              {!search && (
                <button style={s.emptyAction} onClick={openAddModal}>Add the first one →</button>
              )}
            </div>
          ) : (
            <div style={s.tableWrap}>
              <table style={s.table}>
                <thead>
                  <tr>
                    {['ID', 'Name', 'Code', 'Description', ''].map(h => (
                      <th key={h} style={{...s.th, textAlign: h === '' ? 'right' : 'left'}}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((dept, i) => (
                    <tr
                      key={dept.id}
                      style={s.tr}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <td style={{...s.td, ...s.idCell}}>#{dept.id}</td>
                      <td style={{...s.td, fontWeight: '500', color: 'var(--text-primary)'}}>
                        {dept.name}
                      </td>
                      <td style={s.td}>
                        <span style={s.codePill}>{dept.code}</span>
                      </td>
                      <td style={{...s.td, color: 'var(--text-secondary)', maxWidth: '240px'}}>
                        <span style={s.descText}>
                          {dept.description || <span style={{color:'var(--text-muted)'}}>—</span>}
                        </span>
                      </td>
                      <td style={{...s.td, textAlign: 'right'}}>
                        <div style={s.actionGroup}>
                          <button style={s.editBtn} onClick={() => openEditModal(dept)}
                            onMouseEnter={e => { e.currentTarget.style.background = 'var(--blue-dim)'; e.currentTarget.style.borderColor = 'var(--blue)'; e.currentTarget.style.color = '#60a5fa'; }}
                            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
                          >Edit</button>
                          <button
                            style={{ ...s.deleteBtn, opacity: deletingId === dept.id ? 0.5 : 1 }}
                            onClick={() => handleDelete(dept.id, dept.name)}
                            disabled={deletingId === dept.id}
                            onMouseEnter={e => { e.currentTarget.style.background = 'var(--red-dim)'; e.currentTarget.style.borderColor = 'rgba(239,68,68,0.4)'; }}
                            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'var(--border)'; }}
                          >
                            {deletingId === dept.id ? '...' : 'Delete'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      <DepartmentModal
        isOpen={modalOpen}
        onClose={closeModal}
        onSubmit={handleSubmit}
        initial={editingDept}
        error={modalError}
      />
    </div>
  );
}

/* ── Stat card styles ── */
const sc = {
  statCard: { background: 'var(--bg-surface)', border: '1px solid', borderRadius: 'var(--radius-lg)', padding: '16px 20px', flex: 1, minWidth: 0, position: 'relative', overflow: 'hidden' },
  statDot: { width: '6px', height: '6px', borderRadius: '50%', marginBottom: '10px' },
  statValue: { fontSize: '26px', fontWeight: '600', color: 'var(--text-primary)', letterSpacing: '-0.03em', lineHeight: 1 },
  statLabel: { fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px', textTransform: 'uppercase', letterSpacing: '0.06em' },
};

const s = {
  page: { display: 'flex', minHeight: '100vh', position: 'relative', zIndex: 1 },

  /* Sidebar */
  sidebar: { width: '200px', flexShrink: 0, background: 'var(--bg-surface)', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '20px 14px', position: 'sticky', top: 0, height: '100vh', zIndex: 10 },
  sideTop: { display: 'flex', flexDirection: 'column', gap: '28px' },
  sideLogo: { display: 'flex', alignItems: 'center', gap: '10px', padding: '4px 8px' },
  sideLogoBox: { width: '32px', height: '32px', background: 'var(--bg-elevated)', border: '1px solid var(--border-bright)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  sideLogoText: { fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)', letterSpacing: '0.05em' },
  nav: { display: 'flex', flexDirection: 'column', gap: '2px' },
  navItemActive: { display: 'flex', alignItems: 'center', gap: '9px', padding: '9px 10px', borderRadius: 'var(--radius-md)', background: 'var(--accent-dim)', color: '#f59e0b', fontSize: '13px', fontWeight: '500', cursor: 'default', border: '1px solid rgba(245,158,11,0.2)' },

  /* Sidebar bottom */
  sideBottom: { display: 'flex', flexDirection: 'column', gap: '12px' },
  clock: { padding: '10px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' },
  clockTime: { fontSize: '18px', fontWeight: '600', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', letterSpacing: '0.02em' },
  clockDate: { fontSize: '10px', color: 'var(--text-muted)', marginTop: '2px', letterSpacing: '0.03em' },
  logoutBtn: { display: 'flex', alignItems: 'center', gap: '7px', padding: '8px 10px', background: 'transparent', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', color: 'var(--text-secondary)', fontSize: '12px', cursor: 'pointer', fontFamily: 'var(--font-body)', transition: 'border-color 0.15s, color 0.15s', width: '100%' },

  /* Main */
  main: { flex: 1, padding: '32px 36px', overflowX: 'hidden' },
  header: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '28px', animation: 'fadeUp 0.35s ease' },
  pageTitle: { fontSize: '26px', fontWeight: '600', color: 'var(--text-primary)', letterSpacing: '-0.03em', marginBottom: '4px' },
  pageSub: { fontSize: '13px', color: 'var(--text-secondary)' },
  addBtn: { display: 'flex', alignItems: 'center', gap: '7px', padding: '10px 18px', background: '#f59e0b', color: '#0c0a00', border: 'none', borderRadius: 'var(--radius-md)', fontSize: '13px', fontWeight: '600', cursor: 'pointer', transition: 'background 0.15s', fontFamily: 'var(--font-body)', whiteSpace: 'nowrap' },

  /* Stats */
  statsRow: { display: 'flex', gap: '12px', marginBottom: '24px', animation: 'fadeUp 0.4s ease 0.05s both' },

  /* Toast */
  toast: { display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--green-dim)', border: '1px solid rgba(16,185,129,0.25)', borderRadius: 'var(--radius-md)', padding: '10px 14px', fontSize: '13px', color: '#34d399', marginBottom: '16px', animation: 'slideDown 0.2s ease' },

  /* Error */
  errorBanner: { background: 'var(--red-dim)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 'var(--radius-md)', padding: '11px 16px', color: '#f87171', fontSize: '13px', marginBottom: '20px' },

  /* Table card */
  tableCard: { background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', overflow: 'hidden', animation: 'fadeUp 0.45s ease 0.1s both' },
  tableToolbar: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid var(--border)' },
  searchWrap: { position: 'relative', display: 'flex', alignItems: 'center' },
  searchIcon: { position: 'absolute', left: '12px', pointerEvents: 'none' },
  searchInput: { background: 'var(--bg-input)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '8px 12px 8px 34px', fontSize: '13px', color: 'var(--text-primary)', outline: 'none', width: '240px', transition: 'border-color 0.15s', fontFamily: 'var(--font-body)' },
  recordCount: { fontSize: '12px', color: 'var(--text-muted)' },

  /* Table */
  tableWrap: { overflowX: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse', minWidth: '560px' },
  th: { padding: '11px 18px', fontSize: '10px', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', borderBottom: '1px solid var(--border)', background: 'var(--bg-elevated)', whiteSpace: 'nowrap' },
  tr: { borderBottom: '1px solid var(--border)', transition: 'background 0.1s', cursor: 'default' },
  td: { padding: '14px 18px', fontSize: '13px', color: 'var(--text-secondary)', verticalAlign: 'middle' },
  idCell: { color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '11px', width: '60px' },
  codePill: { display: 'inline-block', background: 'var(--accent-dim)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.25)', borderRadius: 'var(--radius-sm)', padding: '3px 9px', fontSize: '11px', fontWeight: '600', fontFamily: 'var(--font-mono)', letterSpacing: '0.03em' },
  descText: { display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '240px' },
  actionGroup: { display: 'flex', gap: '6px', justifyContent: 'flex-end' },
  editBtn: { padding: '5px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'transparent', fontSize: '11px', fontWeight: '500', color: 'var(--text-secondary)', cursor: 'pointer', fontFamily: 'var(--font-body)', transition: 'all 0.15s' },
  deleteBtn: { padding: '5px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'transparent', fontSize: '11px', fontWeight: '500', color: 'var(--text-secondary)', cursor: 'pointer', fontFamily: 'var(--font-body)', transition: 'all 0.15s' },

  /* Empty state */
  emptyState: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '64px 24px', gap: '6px' },
  emptyIcon: { width: '52px', height: '52px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-lg)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '8px', border: '1px solid var(--border)' },
  emptyAction: { background: 'none', border: 'none', color: '#f59e0b', fontSize: '13px', cursor: 'pointer', fontFamily: 'var(--font-body)', padding: '4px 0', marginTop: '4px' },

  /* Loading dots */
  loadingDots: { display: 'flex', gap: '6px', marginBottom: '8px' },
  dot: { width: '7px', height: '7px', borderRadius: '50%', background: 'var(--text-muted)', animation: 'pulse 1.2s ease-in-out infinite', display: 'inline-block' },
};

export default Dashboard;