import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  Activity, ArrowDownRight, ArrowRight, ArrowUpRight, Bell, BookOpen, CalendarDays, Check,
  CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, ClipboardCheck,
  Clock3, Download, FileText, Filter, HeartHandshake, LayoutDashboard, LogOut, Mail,
  Menu, MessageCircle, MoreHorizontal, Plus, Search, Send, ShieldCheck, Sparkles,
  UserRound, Users, X, TrendingDown, WalletCards, Smile, NotebookPen,
} from 'lucide-react'
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ComposedChart, Legend, Line,
  LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { initialRequests, initialStudents, monthlyData } from './data'

const categoryColors = { Academic: '#5277ec', Financial: '#e9a546', Personal: '#9271d8', Wellbeing: '#45ad88' }
const navItems = [
  { label: 'Overview', path: '/mentor', icon: LayoutDashboard },
  { label: 'Students', path: '/mentor', icon: Users },
  { label: 'Support cases', path: '/support', icon: HeartHandshake },
  { label: 'Analytics', path: '/analytics', icon: Activity },
]
const getSaved = (key, initial, legacyKey) => {
  try {
    const saved = localStorage.getItem(key) || (legacyKey && localStorage.getItem(legacyKey))
    return saved ? JSON.parse(saved) : initial
  } catch { return initial }
}

function App() {
  const [students, setStudents] = useState(() => getSaved('studentbridge.students', initialStudents, 'northstar.students'))
  const [requests, setRequests] = useState(() => getSaved('studentbridge.requests', initialRequests, 'northstar.requests'))
  const [checkins, setCheckins] = useState(() => getSaved('studentbridge.checkins', []))
  const [role, setRole] = useState(() => getSaved('studentbridge.role', 'Mentor', 'northstar.role'))
  const [toast, setToast] = useState('')
  const [mobileNav, setMobileNav] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  useEffect(() => localStorage.setItem('studentbridge.students', JSON.stringify(students)), [students])
  useEffect(() => localStorage.setItem('studentbridge.requests', JSON.stringify(requests)), [requests])
  useEffect(() => localStorage.setItem('studentbridge.checkins', JSON.stringify(checkins)), [checkins])
  useEffect(() => localStorage.setItem('studentbridge.role', JSON.stringify(role)), [role])
  useEffect(() => {
    const handler = () => setMobileNav(false)
    window.addEventListener('popstate', handler)
    return () => window.removeEventListener('popstate', handler)
  }, [])
  const notify = (message) => { setToast(message); window.clearTimeout(window.__studentBridgeToast); window.__studentBridgeToast = window.setTimeout(() => setToast(''), 3200) }
  const patchStudent = (id, patch) => setStudents((current) => current.map((student) => student.id === id ? { ...student, ...patch } : student))
  const patchRequest = (id, patch) => setRequests((current) => current.map((request) => request.id === id ? { ...request, ...patch } : request))
  const addRequest = (newRequest) => setRequests((current) => [{ ...newRequest, id: `SUP-${1100 + current.length}`, date: 'Dec 11, 2026', status: 'Open', assignee: 'Unassigned', notes: [], followUp: 'Not scheduled' }, ...current])
  const recordCheckin = (checkin) => setCheckins((current) => [{ ...checkin, id: `CHK-${Date.now()}`, submittedAt: new Date().toISOString() }, ...current])
  const logout = () => { setRole(''); navigate('/login') }
  const viewProps = { students, requests, checkins, role, setRole, navigate, notify, patchStudent, patchRequest, addRequest, recordCheckin }
  const isLogin = location.pathname === '/login'
  const dashboardPath = role === 'Student' ? '/student' : role === 'Administrator' ? '/admin' : '/mentor'
  return (
    <>
      {isLogin ? (
        <Routes><Route path="/login" element={<LoginPage onLogin={(nextRole) => { setRole(nextRole); navigate(nextRole === 'Student' ? '/student' : nextRole === 'Administrator' ? '/admin' : '/mentor') }} />} /><Route path="*" element={<Navigate to="/login" replace />} /></Routes>
      ) : (
        <div className="app-shell">
          <Sidebar role={role} currentPath={location.pathname} supportCount={requests.filter((request) => request.status !== 'Resolved').length} navigate={navigate} mobileNav={mobileNav} closeNav={() => setMobileNav(false)} onLogout={logout} />
          {mobileNav && <button className="mobile-backdrop" onClick={() => setMobileNav(false)} aria-label="Close navigation" />}
          <main className="main-area">
            <Topbar role={role} onMenu={() => setMobileNav(true)} onNotify={() => notify('You’re all caught up on notifications.')} />
            <Routes>
              <Route path="/admin" element={role === 'Administrator' ? <AdminDashboard {...viewProps} /> : <Navigate to={dashboardPath} replace />} />
              <Route path="/mentor" element={role === 'Student' ? <Navigate to="/student" replace /> : role === 'Administrator' ? <Navigate to="/admin" replace /> : <MentorDashboard {...viewProps} />} />
              <Route path="/students/:id" element={role === 'Student' ? <Navigate to="/student" replace /> : <StudentDetails {...viewProps} />} />
              <Route path="/analytics" element={role === 'Student' ? <Navigate to="/student" replace /> : <AnalyticsPage {...viewProps} />} />
              <Route path="/support" element={role === 'Student' ? <Navigate to="/student" replace /> : <SupportPage {...viewProps} />} />
              <Route path="/student" element={<StudentDashboard {...viewProps} />} />
              <Route path="*" element={<Navigate to={dashboardPath} replace />} />
            </Routes>
          </main>
        </div>
      )}
      {toast && <div className="toast"><CheckCircle2 size={18} />{toast}</div>}
    </>
  )
}

function Sidebar({ role, currentPath, supportCount, navigate, mobileNav, closeNav, onLogout }) {
  const links = role === 'Student'
    ? [{ label: 'My overview', path: '/student', icon: LayoutDashboard }, { label: 'My support', path: '/student', icon: HeartHandshake }]
    : role === 'Administrator'
      ? [{ label: 'Overview', path: '/admin', icon: LayoutDashboard }, { label: 'Support cases', path: '/support', icon: HeartHandshake }, { label: 'Analytics', path: '/analytics', icon: Activity }]
      : navItems
  const active = (item) => item.path === '/mentor' ? currentPath === '/mentor' || currentPath.startsWith('/students/') : currentPath === item.path || (item.path === '/student' && currentPath === '/student')
  return (
    <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
      <div className="brand">
        <div className="brand-mark"><Sparkles size={19} strokeWidth={2.2} /></div>
        <div><strong>StudentBridge</strong><span>EARLY WARNING & SUPPORT</span></div>
        <button className="sidebar-close icon-button" onClick={closeNav} aria-label="Close menu"><X size={18} /></button>
      </div>
      <div className="workspace-switch"><div className="campus-icon">R</div><div><b>Riverview University</b><span>Student success team</span></div><ChevronDown size={15} /></div>
      <div className="nav-label">WORKSPACE</div>
      <nav className="side-nav">
        {links.map(({ label, path, icon: Icon }) => <button key={label} className={`nav-link ${active({ path }) ? 'active' : ''}`} onClick={() => { navigate(path); closeNav() }}><Icon size={18} /><span>{label}</span>{label === 'Support cases' && role !== 'Student' && <b className="nav-count">{supportCount}</b>}</button>)}
      </nav>
      {role === 'Mentor' && <>
        <div className="nav-label nav-label-spaced">YOUR WORK</div>
        <nav className="side-nav">
          <button className="nav-link" onClick={() => navigate('/support')}><ClipboardCheck size={18} /><span>My follow-ups</span><i className="nav-dot" /></button>
          <button className="nav-link" onClick={() => navigate('/analytics')}><BookOpen size={18} /><span>Resources</span></button>
        </nav>
      </>}
      <div className="sidebar-bottom">
        <div className="privacy-card"><ShieldCheck size={17} /><div><b>Student-first care</b><span>Alerts are prompts to check in, never a diagnosis.</span></div></div>
        <button className="nav-link logout-link" onClick={onLogout}><LogOut size={18} /><span>Sign out</span></button>
        <div className="profile-mini"><div className="avatar avatar-navy">{role === 'Student' ? 'RS' : role === 'Administrator' ? 'AM' : 'JL'}</div><div><b>{role === 'Student' ? 'Rahul Sharma' : role === 'Administrator' ? 'Alex Morgan' : 'Jordan Lee'}</b><span>{role} · Student Success</span></div><MoreHorizontal size={19} /></div>
      </div>
    </aside>
  )
}

function Topbar({ role, onMenu, onNotify }) {
  return <header className="topbar"><button className="menu-toggle icon-button" aria-label="Open navigation" onClick={onMenu}><Menu size={20} /></button><div className="breadcrumb">Student success <ChevronRight size={14} /> <b>{role === 'Student' ? 'My dashboard' : role === 'Administrator' ? 'Administration' : 'Workspace'}</b></div><div className="topbar-actions"><div className="term-pill"><span /> Fall semester 2026 <ChevronDown size={14} /></div><button className="icon-button notification-button" aria-label="Notifications" onClick={onNotify}><Bell size={19} /><i /></button><div className="avatar avatar-jordan">{role === 'Student' ? 'RS' : role === 'Administrator' ? 'AM' : 'JL'}</div></div></header>
}

function PageHeading({ eyebrow, title, subtitle, action }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>{action && <div className="heading-actions">{action}</div>}</div>
}

function MetricCard({ label, value, meta, Icon, tone = 'blue', trend }) {
  return <div className="metric-card"><div className="metric-top"><span>{label}</span><div className={`metric-icon ${tone}`}><Icon size={18} /></div></div><div className="metric-value">{value}</div><div className={`metric-meta ${trend === 'up' ? 'meta-up' : trend === 'down' ? 'meta-down' : ''}`}>{trend && (trend === 'up' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />)}{meta}</div></div>
}

function PriorityBadge({ value }) { return <span className={`priority-badge priority-${value?.toLowerCase()}`}>{value === 'High' && <span className="priority-pulse" />}{value}</span> }
function StatusBadge({ value }) { return <span className={`status-badge status-${value?.toLowerCase().replace(/[\s-]+/g, '-')}`}>{value}</span> }
function Avatar({ student, size }) { return <div className={`avatar avatar-${student.color || 'blue'} ${size === 'small' ? 'avatar-small' : ''}`}>{student.initials}</div> }
function dateInputValue(value) {
  if (!value || value === 'Not scheduled' || value === 'Completed') return ''
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? '' : `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}-${String(parsed.getDate()).padStart(2, '0')}`
}
function formatFollowUp(value) {
  if (!value || value === 'Not scheduled' || value === 'Completed') return value || 'Not scheduled'
  const parsed = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00` : value)
  return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
function formatCheckinDate(value) {
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? 'Date unavailable' : parsed.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
}
function checkinLabel(response) {
  return { yes: 'Would like someone to reach out', no: 'Not requesting outreach right now', maybe: 'Unsure about outreach' }[response] || 'Check-in submitted'
}

function MentorDashboard({ students, requests, navigate, notify }) {
  const [query, setQuery] = useState('')
  const [priority, setPriority] = useState('All priorities')
  const [selected, setSelected] = useState(null)
  const [filterOpen, setFilterOpen] = useState(false)
  const filtered = useMemo(() => students.filter((s) => (s.name.toLowerCase().includes(query.toLowerCase()) || s.id.toLowerCase().includes(query.toLowerCase())) && (priority === 'All priorities' || s.priority === priority)), [students, query, priority])
  const attention = students.filter((s) => s.priority === 'High' || s.priority === 'Medium').length
  const pending = requests.filter((r) => r.status !== 'Resolved').length
  return <div className="page-content">
    <PageHeading eyebrow="TUESDAY, DECEMBER 11, 2026" title="Good morning, Jordan" subtitle="A thoughtful check-in can make all the difference. Here's your student overview." action={<><button className="button button-outline" onClick={() => notify('Your student overview is ready to export.')}><Download size={16} /> Export</button><button className="button button-primary" onClick={() => navigate('/support')}><Plus size={17} /> New support case</button></>} />
    <div className="welcome-strip"><div className="welcome-icon"><Sparkles size={19} /></div><div><b>A little attention goes a long way.</b><span>2 students may benefit from a timely check-in this week.</span></div><button onClick={() => document.getElementById('alerts-table')?.scrollIntoView({ behavior: 'smooth' })}>Review alerts <ArrowRight size={15} /></button></div>
    <section className="metrics-grid">
      <MetricCard label="Assigned students" value={students.length.toString()} meta="Across 4 departments" Icon={Users} tone="blue" />
      <MetricCard label="May need attention" value={attention.toString()} meta="2 high · 2 medium priority" Icon={Activity} tone="amber" trend="down" />
      <MetricCard label="Pending follow-ups" value={pending.toString()} meta="1 due in the next 48 hours" Icon={Clock3} tone="purple" />
      <MetricCard label="Cases resolved" value={requests.filter((r) => r.status === 'Resolved').length.toString()} meta="This semester · on track" Icon={CheckCircle2} tone="green" trend="up" />
    </section>
    <div className="dashboard-grid">
      <section className="panel alert-panel" id="alerts-table">
        <div className="panel-header"><div><div className="panel-title-row"><h2>Early warning alerts</h2><span className="soft-count">{students.length}</span></div><p>Changes worth a closer look — not conclusions about a student.</p></div><button className="text-button" onClick={() => navigate('/analytics')}>View insights <ArrowRight size={15} /></button></div>
        <div className="table-toolbar"><div className="searchbox"><Search size={16} /><input placeholder="Search students…" value={query} onChange={(e) => setQuery(e.target.value)} /></div><div className="filter-wrap"><button className={`button button-small button-outline ${priority !== 'All priorities' ? 'filter-selected' : ''}`} onClick={() => setFilterOpen(!filterOpen)}><Filter size={15} /> Filter{priority !== 'All priorities' && `: ${priority}`}</button>{filterOpen && <div className="filter-menu">{['All priorities', 'High', 'Medium', 'Low'].map((item) => <button key={item} onClick={() => { setPriority(item); setFilterOpen(false) }}>{item}{priority === item && <Check size={14} />}</button>)}</div>}</div><button className="button button-small button-outline table-export" onClick={() => notify('Alert list exported successfully.')}><Download size={14} /> Export</button></div>
        <div className="table-scroll"><table className="alert-table"><thead><tr><th>STUDENT</th><th>ATTENDANCE</th><th>ACADEMIC TREND</th><th>ASSIGNMENTS</th><th>ALERT</th><th>PRIORITY</th><th>STATUS</th><th /></tr></thead><tbody>
          {filtered.map((student) => <tr key={student.id} onClick={() => setSelected(student)}><td><div className="student-cell"><Avatar student={student} size="small" /><div><b>{student.name}</b><span>{student.id}</span></div></div></td><td><div className="attendance-cell"><b>{student.attendance}%</b><span className="trend-down"><TrendingDown size={13} /> {Math.abs(student.attendanceChange)}%</span></div><div className="mini-progress"><i style={{ width: `${student.attendance}%` }} /></div></td><td><div className="trend-cell"><MiniTrend values={student.grades} color={student.gpaChange < 0 ? '#e87970' : '#48a985'} /><span className={student.gpaChange < 0 ? 'trend-down' : 'trend-up'}>{student.gpaChange > 0 ? '+' : ''}{student.gpaChange.toFixed(1)} GPA</span></div></td><td>{student.assignments.submitted}/{student.assignments.total}<span className="table-muted"> submitted</span><div className="table-muted">{student.assignments.late ? `${student.assignments.late} overdue` : 'All on time'}</div></td><td><span className={`category-dot category-${student.category.toLowerCase()}`} />{student.category}</td><td><PriorityBadge value={student.priority} /></td><td><StatusBadge value={student.status} /></td><td><button className="row-action" aria-label={`View ${student.name}`} onClick={(event) => { event.stopPropagation(); setSelected(student) }}><ChevronRight size={17} /></button></td></tr>)}
          {filtered.length === 0 && <tr><td colSpan="8"><div className="empty-state"><Search size={22} /><b>No students match this search</b><span>Try a different name, ID, or priority.</span></div></td></tr>}
        </tbody></table></div>
        <div className="table-footer"><span>Showing <b>{filtered.length}</b> of {students.length} students</span><div><button disabled aria-label="Previous page"><ChevronLeft size={15} /></button><button className="current-page">1</button><button disabled aria-label="Next page"><ChevronRight size={15} /></button></div></div>
      </section>
      <aside className="right-rail">
        <section className="panel trend-panel"><div className="panel-header panel-header-compact"><div><h2>Student pulse</h2><p>Across your assigned students</p></div><button className="more-button" onClick={() => navigate('/analytics')}><MoreHorizontal size={19} /></button></div><div className="pulse-summary"><div><strong>84.6%</strong><span>Average attendance</span></div><span className="pulse-change"><ArrowDownRight size={14} /> 2.4%</span></div><div className="chart-container pulse-chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={monthlyData}><defs><linearGradient id="pulseFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#6482ef" stopOpacity={0.19} /><stop offset="95%" stopColor="#6482ef" stopOpacity={0} /></linearGradient></defs><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9aa5b7' }} /><YAxis hide domain={[70, 100]} /><Tooltip /><Area type="monotone" dataKey="attendance" stroke="#6482ef" strokeWidth={2.4} fill="url(#pulseFill)" /></AreaChart></ResponsiveContainer></div><div className="chart-caption"><span><i className="legend-dot blue-dot" /> Attendance</span><span>Last 6 months</span></div></section>
        <section className="panel followup-panel"><div className="panel-header panel-header-compact"><div><h2>Next follow-ups</h2><p>Keep the conversation going</p></div><button className="text-button" onClick={() => navigate('/support')}>See all</button></div>{requests.filter((r) => r.status !== 'Resolved').slice(0, 3).map((item) => <div key={item.id} className="followup-item"><div className="followup-date"><b>{item.followUp === 'Not scheduled' ? '—' : formatFollowUp(item.followUp).split(' ')[1]}</b><span>{item.followUp === 'Not scheduled' ? 'OPEN' : formatFollowUp(item.followUp).split(' ')[0].toUpperCase()}</span></div><div className="followup-info"><b>{item.student}</b><span>{item.followUp === 'Not scheduled' ? 'Schedule a first check-in' : item.subject}</span></div><button className="row-action" onClick={() => navigate('/support')} aria-label="Open follow-up"><ChevronRight size={16} /></button></div>)}<button className="schedule-button" onClick={() => navigate('/support')}><CalendarDays size={15} /> Manage follow-ups</button></section>
      </aside>
    </div>
    {selected && <AlertDialog student={selected} onClose={() => setSelected(null)} onView={() => navigate(`/students/${selected.id}`)} />}
  </div>
}

function MiniTrend({ values, color }) {
  const data = values.map((value, i) => ({ index: i, value }))
  return <div className="mini-trend"><ResponsiveContainer width="100%" height="100%"><LineChart data={data}><Line dataKey="value" type="monotone" stroke={color} strokeWidth={2} dot={false} /></LineChart></ResponsiveContainer></div>
}

function AdminDashboard({ students, requests, navigate, notify }) {
  const attention = students.filter((student) => student.priority === 'High' || student.priority === 'Medium').length
  const openCases = requests.filter((request) => request.status !== 'Resolved').length
  const resolvedCases = requests.filter((request) => request.status === 'Resolved').length
  const resolutionRate = requests.length ? Math.round((resolvedCases / requests.length) * 100) : 0
  const categoryData = ['Academic', 'Financial', 'Personal', 'Wellbeing'].map((category) => ({
    category,
    count: requests.filter((request) => request.category === category).length,
  }))
  return <div className="page-content">
    <PageHeading eyebrow="ADMINISTRATION · FALL 2026" title="Institution overview" subtitle="A campus-wide snapshot of student support and emerging trends." action={<><button className="button button-outline" onClick={() => notify('Institution overview exported.') }><Download size={16} /> Export</button><button className="button button-primary" onClick={() => navigate('/support')}><HeartHandshake size={16} /> Manage support</button></>} />
    <div className="welcome-strip"><div className="welcome-icon"><ShieldCheck size={18} /></div><div><b>Supportive signals, reviewed by people.</b><span>Early warnings prompt a mentor check-in; they are not diagnoses or confirmed concerns.</span></div><button onClick={() => navigate('/analytics')}>View analytics <ArrowRight size={15} /></button></div>
    <section className="metrics-grid">
      <MetricCard label="Students tracked" value={students.length.toString()} meta="Synthetic demo caseload" Icon={Users} tone="blue" />
      <MetricCard label="Alerts for review" value={attention.toString()} meta="High and medium priority" Icon={Activity} tone="amber" />
      <MetricCard label="Open support cases" value={openCases.toString()} meta="Awaiting or in progress" Icon={HeartHandshake} tone="purple" />
      <MetricCard label="Cases resolved" value={`${resolutionRate}%`} meta={`${resolvedCases} of ${requests.length} requests`} Icon={CheckCircle2} tone="green" />
    </section>
    <div className="analytics-grid">
      <section className="panel analytics-wide"><div className="panel-header"><div><h2>Campus attendance trend</h2><p>Monthly attendance across the current demo cohort</p></div><button className="text-button" onClick={() => navigate('/analytics')}>Full analytics <ArrowRight size={15} /></button></div><div className="chart-container analytics-chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={monthlyData}><defs><linearGradient id="adminAttendanceFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#6382ef" stopOpacity={0.2} /><stop offset="95%" stopColor="#6382ef" stopOpacity={0} /></linearGradient></defs><CartesianGrid stroke="#eef1f6" vertical={false} /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#98a3b4', fontSize: 12 }} /><YAxis domain={[60, 100]} axisLine={false} tickLine={false} tick={{ fill: '#98a3b4', fontSize: 11 }} /><Tooltip /><Area type="monotone" dataKey="attendance" name="Attendance" stroke="#6382ef" strokeWidth={2.7} fill="url(#adminAttendanceFill)" /></AreaChart></ResponsiveContainer></div></section>
      <section className="panel"><div className="panel-header"><div><h2>Support by category</h2><p>Requests from the demo cohort</p></div><button className="more-button" onClick={() => navigate('/support')} aria-label="Open support cases"><MoreHorizontal size={19} /></button></div><div className="chart-container analytics-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={categoryData} barSize={27}><CartesianGrid stroke="#eef1f6" vertical={false} /><XAxis dataKey="category" axisLine={false} tickLine={false} tick={{ fill: '#98a3b4', fontSize: 9 }} /><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#98a3b4', fontSize: 10 }} /><Tooltip /><Bar dataKey="count" name="Requests" fill="#8095ee" radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer></div></section>
      <section className="panel analytics-wide"><div className="panel-header"><div><h2>Recent support activity</h2><p>Open a case to review its owner, notes, status, and follow-up.</p></div><button className="text-button" onClick={() => navigate('/support')}>All support cases <ArrowRight size={15} /></button></div><div className="admin-activity-list">{requests.slice(0, 4).map((request) => <button key={request.id} className="admin-activity-row" onClick={() => navigate('/support')}><span className={`request-symbol category-bg-${request.category.toLowerCase()}`}><HeartHandshake size={16} /></span><span className="admin-activity-copy"><b>{request.student}</b><span>{request.subject}</span></span><span className="category-pill"><i style={{ background: categoryColors[request.category] }} />{request.category}</span><StatusBadge value={request.status} /><ChevronRight size={16} /></button>)}</div></section>
      <section className="panel"><div className="panel-header"><div><h2>Review priorities</h2><p>Mentor review status</p></div></div><div className="case-summary"><div className="case-summary-count"><span className="case-dot open-dot" /><span>High priority</span><b>{students.filter((student) => student.priority === 'High').length}</b></div><div className="case-summary-count"><span className="case-dot progress-dot" /><span>Medium priority</span><b>{students.filter((student) => student.priority === 'Medium').length}</b></div><div className="case-summary-count"><span className="case-dot resolved-dot" /><span>Monitoring</span><b>{students.filter((student) => student.status === 'Monitoring').length}</b></div></div><div className="attention-note"><ShieldCheck size={16} /><span>Only authorized staff should review student-level details.</span></div></section>
    </div>
  </div>
}

function AlertDialog({ student, onClose, onView }) {
  return <div className="modal-backdrop" onClick={onClose}><section className="modal alert-modal" onClick={(e) => e.stopPropagation()}><div className="modal-header"><div><span className="eyebrow">EARLY WARNING · {student.id}</span><button className="modal-close icon-button" onClick={onClose} aria-label="Close"><X size={19} /></button></div><div className="modal-student"><Avatar student={student} /><div><h2>{student.name}</h2><span>{student.major} · {student.year}</span></div><PriorityBadge value={student.priority} /></div></div><div className="modal-body"><div className="notice-box"><ShieldCheck size={18} /><p>This alert highlights recent changes that may be worth a supportive check-in. It is not a diagnosis or a conclusion about this student.</p></div><h3>What contributed to this alert?</h3><div className="indicator-list">{student.indicators.map((indicator, i) => <div key={indicator} className="indicator-item"><div className="indicator-number">{i + 1}</div><span>{indicator}</span></div>)}</div><div className="alert-reason"><b>Suggested next step</b><p>Reach out with an open, supportive question. Let the student guide the conversation and choose any next steps.</p></div></div><div className="modal-footer"><a className="button button-outline" href={`mailto:${student.email}?subject=${encodeURIComponent('A supportive check-in')}`}><Mail size={16} /> Contact student</a><button className="button button-primary" onClick={onView}>View full profile <ArrowRight size={15} /></button></div></section></div>
}

function StudentDetails({ students, requests, checkins, notify, patchStudent, patchRequest }) {
  const { id } = useParams()
  const student = students.find((s) => s.id === id)
  const [tab, setTab] = useState('Overview')
  const [note, setNote] = useState('')
  if (!student) return <div className="page-content"><div className="empty-state large-empty"><CircleHelp size={28} /><b>Student profile not found</b><Link to="/mentor" className="text-button">Return to dashboard</Link></div></div>
  const studentRequests = requests.filter((r) => r.studentId === id)
  const studentCheckins = checkins.filter((checkin) => checkin.studentId === id).slice(0, 3)
  const addNote = (e) => { e.preventDefault(); if (!note.trim()) return; patchRequest(studentRequests[0]?.id, { notes: [...(studentRequests[0]?.notes || []), note.trim()] }); setNote(''); notify('Mentor note added to the student record.') }
  return <div className="page-content">
    <div className="back-link" onClick={() => window.history.back()}><ChevronLeft size={16} /> Back to student overview</div>
    <div className="profile-heading"><div className="profile-identity"><Avatar student={student} /><div><div className="eyebrow">{student.id} · {student.year.toUpperCase()}</div><h1>{student.name}</h1><p>{student.major} <span>·</span> {student.email}</p></div></div><div className="profile-actions"><a className="button button-outline" href={`mailto:${student.email}?subject=${encodeURIComponent('A supportive check-in')}`}><Mail size={16} /> Contact student</a><button className="button button-primary" onClick={() => { patchStudent(student.id, { status: 'In progress' }); notify('Student follow-up started.') }}><HeartHandshake size={16} /> Start a check-in</button></div></div>
    <div className="profile-tabs">{['Overview', 'Academic progress', 'Support history'].map((item) => <button key={item} className={tab === item ? 'selected' : ''} onClick={() => setTab(item)}>{item}</button>)}</div>
    <div className="detail-layout"><div className="detail-main">
      {tab !== 'Support history' && <section className="metrics-grid profile-metrics"><MetricCard label="Attendance" value={`${student.attendance}%`} meta={`${student.attendanceChange}% vs. previous month`} Icon={CalendarDays} tone="amber" trend="down" /><MetricCard label="Current GPA" value={student.gpa.toFixed(1)} meta={`${student.gpaChange > 0 ? '+' : ''}${student.gpaChange.toFixed(1)} this term`} Icon={BookOpen} tone="blue" trend={student.gpaChange < 0 ? 'down' : 'up'} /><MetricCard label="Assignments" value={`${student.assignments.submitted}/${student.assignments.total}`} meta={`${student.assignments.late} overdue`} Icon={FileText} tone="purple" /></section>}
      {tab !== 'Support history' && <section className="panel detail-chart-panel"><div className="panel-header"><div><h2>Academic progress</h2><p>Assessment average and attendance over the last 6 months</p></div><span className="select-pill">Last 6 months <ChevronDown size={14} /></span></div><div className="legend-row"><span><i className="legend-dot blue-dot" /> Attendance</span><span><i className="legend-dot green-dot" /> Assessment score</span></div><div className="chart-container detail-chart"><ResponsiveContainer width="100%" height="100%"><ComposedChart data={monthlyData.map((item, index) => ({ ...item, attendance: student.attendanceHistory[index] || item.attendance, performance: student.grades[index] || item.performance }))}><CartesianGrid stroke="#eef1f6" vertical={false} /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#98a3b4', fontSize: 12 }} /><YAxis domain={[40, 100]} axisLine={false} tickLine={false} tick={{ fill: '#98a3b4', fontSize: 11 }} /><Tooltip /><Line type="monotone" dataKey="attendance" name="Attendance" stroke="#6382ef" strokeWidth={2.6} dot={{ r: 3, fill: '#6382ef', strokeWidth: 0 }} /><Line type="monotone" dataKey="performance" name="Assessment score" stroke="#43ae88" strokeWidth={2.6} dot={{ r: 3, fill: '#43ae88', strokeWidth: 0 }} /></ComposedChart></ResponsiveContainer></div></section>}
      {(tab === 'Overview' || tab === 'Academic progress') && <section className="panel assignment-panel"><div className="panel-header"><div><h2>Assignment history</h2><p>Recent coursework and submission status</p></div><button className="text-button" onClick={() => notify('Showing all assignment records.')}>View all</button></div><div className="assignment-list">{['Research reflection', 'Weekly problem set', 'Midterm preparation', 'Project proposal'].map((assignment, i) => { const late = i < student.assignments.late; return <div key={assignment} className="assignment-row"><div className={`assignment-icon ${late ? 'assignment-late' : ''}`}>{late ? <Clock3 size={16} /> : <FileText size={16} />}</div><div><b>{assignment}</b><span>Course {i + 1} · Due {i + 4} days ago</span></div><StatusBadge value={late ? 'Overdue' : i === 2 ? 'Submitted late' : 'Submitted'} /></div> })}</div></section>}
      {tab === 'Support history' && <section className="panel support-history-panel"><div className="panel-header"><div><h2>Support requests</h2><p>Student-led support and follow-up history</p></div></div>{studentRequests.length ? studentRequests.map((item) => <div className="history-request" key={item.id}><div className={`request-symbol category-bg-${item.category.toLowerCase()}`}>{item.category === 'Financial' ? <WalletCards size={17} /> : item.category === 'Wellbeing' ? <Smile size={17} /> : <BookOpen size={17} />}</div><div className="history-request-info"><div><b>{item.subject}</b><StatusBadge value={item.status} /></div><span>{item.id} · {item.category} · {item.date}</span>{item.notes?.map((n) => <p key={n}>{n}</p>)}</div></div>) : <div className="empty-inline">No support requests have been recorded.</div>}</section>}
    </div><aside className="detail-side">
      <section className="panel warning-panel"><div className="panel-header panel-header-compact"><div><h2>Early warning review</h2><p>Potential concerns · mentor review</p></div><PriorityBadge value={student.priority} /></div><div className="warning-score"><span>Current status</span><StatusBadge value={student.status} /></div><p className="warning-copy">{student.reason}</p><div className="indicator-list compact-indicators">{student.indicators.map((indicator) => <div className="indicator-item" key={indicator}><CheckCircle2 size={16} /><span>{indicator}</span></div>)}</div><div className="privacy-note"><ShieldCheck size={16} /><span>Indicators are signals for review, not diagnoses or confirmed concerns.</span></div></section>
      {studentCheckins.length > 0 && <section className="panel notes-panel"><div className="panel-header panel-header-compact"><div><h2>Voluntary check-ins</h2><p>Shared by the student for support</p></div><Smile size={17} color="#77849a" /></div>{studentCheckins.map((checkin) => <div className="checkin-history-row" key={checkin.id}><b>{checkinLabel(checkin.response)}</b><span>{formatCheckinDate(checkin.submittedAt)}</span></div>)}<div className="privacy-note"><ShieldCheck size={16} /><span>Check-ins are voluntary. A request to reach out is not a diagnosis.</span></div></section>}
      <section className="panel notes-panel"><div className="panel-header panel-header-compact"><div><h2>Mentor notes</h2><p>Private to the student support team</p></div><NotebookPen size={17} color="#77849a" /></div><form onSubmit={addNote} className="note-form"><textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note about this check-in…" rows="3" /><button className="button button-primary button-small" type="submit"><Plus size={15} /> Add note</button></form>{studentRequests.flatMap((r) => r.notes || []).map((item, i) => <div key={`${item}-${i}`} className="note-entry"><div className="avatar avatar-jordan avatar-tiny">JL</div><div><b>Jordan Lee <span>· Today</span></b><p>{item}</p></div></div>)}</section>
      <section className="panel followup-history"><div className="panel-header panel-header-compact"><div><h2>Follow-up timeline</h2><p>Support journey</p></div></div><div className="timeline-entry"><i className="timeline-marker active-marker" /><div><b>Alert generated for review</b><span>Today · Mentor review requested</span></div></div>{studentRequests.map((r) => <div key={r.id} className="timeline-entry"><i className="timeline-marker" /><div><b>{r.subject}</b><span>{r.date} · {r.status}</span></div></div>)}</section>
    </aside></div>
  </div>
}

function AnalyticsPage({ students, requests }) {
  const attention = students.filter((s) => s.priority === 'High' || s.priority === 'Medium').length
  const categoryData = ['Academic', 'Financial', 'Personal', 'Wellbeing'].map((category) => ({ name: category, value: requests.filter((r) => r.category === category).length, color: categoryColors[category] }))
  const alertCategoryData = ['Academic', 'Financial', 'Personal', 'Wellbeing'].map((category) => ({
    name: category,
    High: students.filter((student) => student.category === category && student.priority === 'High').length,
    Medium: students.filter((student) => student.category === category && student.priority === 'Medium').length,
    Low: students.filter((student) => student.category === category && student.priority === 'Low').length,
  }))
  const resolved = requests.filter((r) => r.status === 'Resolved').length
  return <div className="page-content">
    <PageHeading eyebrow="INSIGHTS & TRENDS" title="Student analytics" subtitle="A clearer picture of how your students are doing, over time." action={<button className="button button-outline" onClick={() => window.print()}><Download size={16} /> Export report</button>} />
    <div className="analytics-kpis"><MetricCard label="Students in view" value={students.length.toString()} meta="Across your assigned caseload" Icon={Users} tone="blue" /><MetricCard label="May need attention" value={attention.toString()} meta="Based on multiple indicators" Icon={Activity} tone="amber" /><MetricCard label="Support requests" value={requests.length.toString()} meta="This semester" Icon={HeartHandshake} tone="purple" /><MetricCard label="Resolution rate" value={`${requests.length ? Math.round((resolved / requests.length) * 100) : 0}%`} meta={`${resolved} requests resolved`} Icon={CheckCircle2} tone="green" /></div>
    <div className="analytics-grid">
      <section className="panel analytics-wide"><div className="panel-header"><div><h2>Attendance & academic performance</h2><p>Semester averages across your assigned students</p></div><span className="select-pill">Fall 2026 <ChevronDown size={14} /></span></div><div className="legend-row"><span><i className="legend-dot blue-dot" /> Attendance</span><span><i className="legend-dot green-dot" /> Academic performance</span></div><div className="chart-container analytics-chart"><ResponsiveContainer width="100%" height="100%"><LineChart data={monthlyData}><CartesianGrid stroke="#eef1f6" vertical={false} /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#98a3b4', fontSize: 12 }} /><YAxis domain={[50, 100]} axisLine={false} tickLine={false} tick={{ fill: '#98a3b4', fontSize: 11 }} /><Tooltip /><Line type="monotone" dataKey="attendance" name="Attendance" stroke="#6382ef" strokeWidth={2.8} dot={{ r: 3, strokeWidth: 0 }} /><Line type="monotone" dataKey="performance" name="Academic performance" stroke="#43ae88" strokeWidth={2.8} dot={{ r: 3, strokeWidth: 0 }} /></LineChart></ResponsiveContainer></div></section>
      <section className="panel"><div className="panel-header"><div><h2>Requests by category</h2><p>Where students are asking for help</p></div></div><div className="donut-container"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={categoryData} dataKey="value" nameKey="name" innerRadius={62} outerRadius={84} paddingAngle={4} stroke="none">{categoryData.map((entry) => <Cell key={entry.name} fill={entry.color} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer><div className="donut-center"><b>{requests.length}</b><span>requests</span></div></div><div className="category-legend">{categoryData.map((item) => <div key={item.name}><span><i style={{ background: item.color }} />{item.name}</span><b>{item.value}</b></div>)}</div></section>
      <section className="panel analytics-wide"><div className="panel-header"><div><h2>Monthly student support</h2><p>New support conversations opened each month</p></div><span className="select-pill">Jul – Dec <ChevronDown size={14} /></span></div><div className="chart-container analytics-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={monthlyData} barSize={28}><CartesianGrid stroke="#eef1f6" vertical={false} /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#98a3b4', fontSize: 12 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: '#98a3b4', fontSize: 11 }} /><Tooltip /><Bar dataKey="requests" name="Support requests" fill="#8095ee" radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer></div></section>
      <section className="panel"><div className="panel-header"><div><h2>Early warning alerts</h2><p>Students by category and review priority</p></div></div><div className="chart-container analytics-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={alertCategoryData} barSize={24}><CartesianGrid stroke="#eef1f6" vertical={false} /><XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#98a3b4', fontSize: 10 }} /><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#98a3b4', fontSize: 10 }} /><Tooltip /><Legend wrapperStyle={{ fontSize: 9, paddingTop: 7 }} /><Bar dataKey="High" stackId="priority" fill="#df8b75" radius={[0, 0, 3, 3]} /><Bar dataKey="Medium" stackId="priority" fill="#e7b45f" /><Bar dataKey="Low" stackId="priority" fill="#6db99a" radius={[3, 3, 0, 0]} /></BarChart></ResponsiveContainer></div></section>
      <section className="panel"><div className="panel-header"><div><h2>Cases at a glance</h2><p>Current follow-up status</p></div></div><div className="case-summary"><div className="case-summary-count"><span className="case-dot open-dot" /><span>Open</span><b>{requests.filter((r) => r.status === 'Open').length}</b></div><div className="case-summary-count"><span className="case-dot progress-dot" /><span>In progress</span><b>{requests.filter((r) => r.status === 'In progress').length}</b></div><div className="case-summary-count"><span className="case-dot resolved-dot" /><span>Resolved</span><b>{resolved}</b></div></div><div className="attention-note"><ShieldCheck size={16} /><span>Analytics summarize patterns and support conversations — not individual diagnoses.</span></div></section>
    </div>
  </div>
}

function SupportPage({ requests, students, patchRequest, notify, addRequest }) {
  const [category, setCategory] = useState('All categories')
  const [status, setStatus] = useState('All statuses')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)
  const [newOpen, setNewOpen] = useState(false)
  const filtered = requests.filter((r) => (category === 'All categories' || r.category === category) && (status === 'All statuses' || r.status === status) && `${r.student} ${r.subject} ${r.id}`.toLowerCase().includes(query.toLowerCase()))
  return <div className="page-content">
    <PageHeading eyebrow="STUDENT CARE" title="Support management" subtitle="Coordinate student-led support and keep every follow-up moving." action={<button className="button button-primary" onClick={() => setNewOpen(true)}><Plus size={17} /> Create support case</button>} />
    <div className="support-summary"><div><span className="summary-icon amber"><Clock3 size={18} /></span><div><b>{requests.filter((r) => r.status === 'Open').length}</b><span>Open requests</span></div></div><div><span className="summary-icon purple"><Activity size={18} /></span><div><b>{requests.filter((r) => r.status === 'In progress').length}</b><span>In progress</span></div></div><div><span className="summary-icon green"><CheckCircle2 size={18} /></span><div><b>{requests.filter((r) => r.status === 'Resolved').length}</b><span>Resolved this term</span></div></div><div><span className="summary-icon blue"><CalendarDays size={18} /></span><div><b>{requests.filter((r) => r.followUp !== 'Completed' && r.followUp !== 'Not scheduled').length}</b><span>Upcoming follow-ups</span></div></div></div>
    <section className="panel support-table-panel"><div className="panel-header"><div><div className="panel-title-row"><h2>Support requests</h2><span className="soft-count">{filtered.length}</span></div><p>Support is voluntary and student-led. Share only with authorized staff.</p></div><button className="button button-small button-outline" onClick={() => notify('Support request list exported.')}><Download size={14} /> Export</button></div><div className="support-toolbar"><div className="searchbox"><Search size={16} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by student or case…" /></div><select className="filter-select" value={category} onChange={(e) => setCategory(e.target.value)}>{['All categories', 'Academic', 'Financial', 'Personal', 'Wellbeing'].map((x) => <option key={x}>{x}</option>)}</select><select className="filter-select" value={status} onChange={(e) => setStatus(e.target.value)}>{['All statuses', 'Open', 'In progress', 'Resolved'].map((x) => <option key={x}>{x}</option>)}</select></div>
      <div className="table-scroll"><table className="support-table"><thead><tr><th>CASE</th><th>STUDENT</th><th>CATEGORY</th><th>REQUEST</th><th>ASSIGNEE</th><th>FOLLOW-UP</th><th>STATUS</th><th /></tr></thead><tbody>{filtered.map((item) => <tr key={item.id} onClick={() => setSelected(item)}><td><b className="case-id">{item.id}</b><span className="table-muted">{item.date}</span></td><td><b>{item.student}</b></td><td><span className={`category-pill category-bg-${item.category.toLowerCase()}`}><i style={{ background: categoryColors[item.category] }} />{item.category}</span></td><td className="request-subject">{item.subject}</td><td>{item.assignee}</td><td>{formatFollowUp(item.followUp)}</td><td><StatusBadge value={item.status} /></td><td><button className="row-action" onClick={(e) => { e.stopPropagation(); setSelected(item) }} aria-label="View case"><ChevronRight size={17} /></button></td></tr>)}</tbody></table>{filtered.length === 0 && <div className="empty-state"><Search size={22} /><b>No support requests found</b><span>Adjust your filters or create a new support case.</span></div>}</div><div className="table-footer"><span>Showing <b>{filtered.length}</b> of {requests.length} requests</span><div><button disabled><ChevronLeft size={15} /></button><button className="current-page">1</button><button disabled><ChevronRight size={15} /></button></div></div>
    </section>
    {selected && <SupportCaseModal request={selected} students={students} onClose={() => setSelected(null)} onSave={(patch) => { patchRequest(selected.id, patch); setSelected(null); notify('Support case saved.') }} />}
    {newOpen && <NewCaseModal students={students} onClose={() => setNewOpen(false)} onSubmit={(item) => { addRequest(item); setNewOpen(false); notify('New support case created.') }} />}
  </div>
}

function SupportCaseModal({ request, students, onClose, onSave }) {
  const [form, setForm] = useState({ category: request.category, status: request.status, assignee: request.assignee, followUp: request.followUp, note: '' })
  const student = students.find((s) => s.id === request.studentId)
  const handleSave = (e) => { e.preventDefault(); onSave({ category: form.category, status: form.status, assignee: form.assignee, followUp: form.followUp, notes: form.note.trim() ? [...(request.notes || []), form.note.trim()] : request.notes || [] }) }
  return <div className="modal-backdrop" onClick={onClose}><section className="modal case-modal" onClick={(e) => e.stopPropagation()}><form onSubmit={handleSave}><div className="modal-header"><div><span className="eyebrow">{request.id} · SUPPORT CASE</span><button type="button" className="modal-close icon-button" onClick={onClose} aria-label="Close"><X size={19} /></button></div><h2>{request.subject}</h2><p>{request.student} · {request.category} · Opened {request.date}</p></div><div className="modal-body">{student && <Link className="student-profile-link" to={`/students/${student.id}`} onClick={onClose}><Avatar student={student} size="small" /><span>View {student.name}’s student profile</span><ArrowRight size={15} /></Link>}<label className="field-label">Support category<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}><option>Academic</option><option>Financial</option><option>Personal</option><option>Wellbeing</option></select></label><label className="field-label">Case status<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option>Open</option><option>In progress</option><option>Resolved</option></select></label><label className="field-label">Assigned to<select value={form.assignee} onChange={(e) => setForm({ ...form, assignee: e.target.value })}><option>Unassigned</option><option>Jordan Lee</option><option>Taylor Reed</option><option>Student Finance Team</option><option>Academic Skills Team</option></select></label><label className="field-label">Next follow-up<input type="date" value={dateInputValue(form.followUp)} onChange={(e) => setForm({ ...form, followUp: e.target.value || 'Not scheduled' })} /></label><label className="field-label">Add a case note<textarea rows="3" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Record the next step or a follow-up summary…" /></label>{request.notes?.length > 0 && <div className="existing-notes"><b>Previous notes</b>{request.notes.map((item, i) => <p key={i}>{item}</p>)}</div>}</div><div className="modal-footer"><button type="button" className="button button-outline" onClick={onClose}>Cancel</button><button type="submit" className="button button-primary"><Check size={16} /> Save changes</button></div></form></section></div>
}

function NewCaseModal({ students, onClose, onSubmit }) {
  const [form, setForm] = useState({ studentId: students[0]?.id || '', category: 'Academic', subject: '' })
  const submit = (e) => { e.preventDefault(); if (!form.subject.trim()) return; const student = students.find((s) => s.id === form.studentId); onSubmit({ ...form, student: student.name }) }
  return <div className="modal-backdrop" onClick={onClose}><section className="modal case-modal" onClick={(e) => e.stopPropagation()}><form onSubmit={submit}><div className="modal-header"><div><span className="eyebrow">STUDENT CARE</span><button type="button" className="modal-close icon-button" onClick={onClose} aria-label="Close"><X size={19} /></button></div><h2>Create a support case</h2><p>Record a student request or a supportive next step.</p></div><div className="modal-body"><label className="field-label">Student<select value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })}>{students.map((s) => <option key={s.id} value={s.id}>{s.name} · {s.id}</option>)}</select></label><label className="field-label">Support category<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{['Academic', 'Financial', 'Personal', 'Wellbeing'].map((x) => <option key={x}>{x}</option>)}</select></label><label className="field-label">Request or case title<input required maxLength={100} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="e.g. Plan a supportive check-in" /></label><div className="privacy-note"><ShieldCheck size={16} /><span>Only record information needed to coordinate support. Share only with authorized staff.</span></div></div><div className="modal-footer"><button type="button" className="button button-outline" onClick={onClose}>Cancel</button><button className="button button-primary" type="submit"><Plus size={16} /> Create case</button></div></form></section></div>
}

function StudentDashboard({ students, requests, checkins, notify, addRequest, recordCheckin }) {
  const student = students.find((s) => s.id === 'STU-24018') || students[0]
  const studentRequests = requests.filter((r) => r.studentId === student?.id)
  const studentCheckins = checkins.filter((item) => item.studentId === student?.id)
  const [checkin, setCheckin] = useState('')
  const [supportOpen, setSupportOpen] = useState(false)
  if (!student) return <div className="page-content"><div className="empty-state large-empty">Your student profile is not available yet.</div></div>
  return <div className="page-content">
    <PageHeading eyebrow="YOUR STUDENT SPACE" title={`Welcome back, ${student.name.split(' ')[0]}`} subtitle="Your progress is a journey. We're here to support you along the way." action={<button className="button button-primary" onClick={() => setSupportOpen(true)}><HeartHandshake size={16} /> Request support</button>} />
    <section className="student-welcome"><div className="student-welcome-icon"><Smile size={21} /></div><div><b>You don't have to figure everything out alone.</b><span>Support is available when you need it — reaching out is always your choice.</span></div><button onClick={() => setSupportOpen(true)}>Explore support <ArrowRight size={15} /></button></section>
    <div className="student-metric-grid"><MetricCard label="Attendance" value={`${student.attendance}%`} meta="Your recent class attendance" Icon={CalendarDays} tone="blue" /><MetricCard label="Academic progress" value={`${student.gpa.toFixed(1)} GPA`} meta="Based on your latest assessments" Icon={BookOpen} tone="green" /><MetricCard label="Assignments" value={`${student.assignments.submitted}/${student.assignments.total}`} meta={`${student.assignments.late} need attention`} Icon={FileText} tone="purple" /></div>
    <div className="student-dashboard-grid"><section className="panel student-progress-panel"><div className="panel-header"><div><h2>Your progress at a glance</h2><p>Only you and authorized support staff can view this information.</p></div><span className="select-pill">This semester <ChevronDown size={14} /></span></div><div className="chart-container student-chart"><ResponsiveContainer width="100%" height="100%"><ComposedChart data={monthlyData.map((m, i) => ({ ...m, attendance: student.attendanceHistory[i] || m.attendance, performance: student.grades[i] || m.performance }))}><CartesianGrid stroke="#eef1f6" vertical={false} /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#98a3b4', fontSize: 12 }} /><YAxis domain={[40, 100]} axisLine={false} tickLine={false} tick={{ fill: '#98a3b4', fontSize: 11 }} /><Tooltip /><Line type="monotone" dataKey="attendance" name="Attendance" stroke="#6382ef" strokeWidth={2.6} /><Line type="monotone" dataKey="performance" name="Assessments" stroke="#43ae88" strokeWidth={2.6} /></ComposedChart></ResponsiveContainer></div></section>
      <section className="panel checkin-panel"><div className="checkin-heading"><div className="checkin-icon"><HeartHandshake size={18} /></div><div><h2>How are you feeling?</h2><p>A voluntary check-in, just for you.</p></div></div><p className="checkin-question">Would you like someone from your support team to reach out?</p><div className="checkin-options">{[['Yes, please', 'yes'], ['Not right now', 'no'], ["I'm not sure", 'maybe']].map(([label, value]) => <button key={value} className={checkin === value ? 'chosen' : ''} onClick={() => setCheckin(value)}>{checkin === value && <Check size={14} />}{label}</button>)}</div><button className="button button-primary checkin-submit" disabled={!checkin} onClick={() => { recordCheckin({ studentId: student.id, response: checkin }); notify(checkin === 'yes' ? 'Thanks for letting us know. Your mentor can follow up.' : 'Thanks for checking in. You can ask for support any time.'); setCheckin('') }}>Submit check-in <ArrowRight size={15} /></button><span className="checkin-privacy"><ShieldCheck size={13} /> Voluntary · Shared only with your support team</span></section></div>
    <section className="panel student-requests-panel checkin-history-panel"><div className="panel-header"><div><h2>Your check-in history</h2><p>Your voluntary responses are saved for you and your support team.</p></div><span className="checkin-privacy"><ShieldCheck size={13} /> Private</span></div>{studentCheckins.length ? <div className="checkin-history-list">{studentCheckins.slice(0, 5).map((item) => <div className="checkin-history-row" key={item.id}><span className="checkin-icon"><HeartHandshake size={16} /></span><div><b>{checkinLabel(item.response)}</b><span>{formatCheckinDate(item.submittedAt)}</span></div></div>)}</div> : <div className="empty-inline">No check-ins yet. Sharing one is always optional.</div>}</section>
    <section className="panel student-requests-panel"><div className="panel-header"><div><h2>Your support requests</h2><p>See updates on support you’ve asked for</p></div><button className="text-button" onClick={() => setSupportOpen(true)}><Plus size={15} /> Request support</button></div>{studentRequests.length ? <div className="student-request-list">{studentRequests.map((r) => <div className="student-request-row" key={r.id}><div className={`request-symbol category-bg-${r.category.toLowerCase()}`}>{r.category === 'Financial' ? <WalletCards size={17} /> : r.category === 'Wellbeing' ? <Smile size={17} /> : <BookOpen size={17} />}</div><div><b>{r.subject}</b><span>{r.id} · {r.category} · {r.date}</span></div><StatusBadge value={r.status} /><button className="row-action" onClick={() => notify(`Your request is ${r.status.toLowerCase()}. Your support team will be in touch.`)} aria-label="View support request"><ChevronRight size={16} /></button></div>)}</div> : <div className="empty-inline">You don't have any active requests. Reach out whenever you're ready.</div>}</section>
    {supportOpen && <StudentSupportModal onClose={() => setSupportOpen(false)} onSubmit={(payload) => { addRequest({ ...payload, studentId: student.id, student: student.name }); setSupportOpen(false); notify('Your support request has been sent to the student success team.') }} />}
  </div>
}

function StudentSupportModal({ onClose, onSubmit }) {
  const [form, setForm] = useState({ category: 'Academic', subject: '', details: '' })
  const submit = (e) => { e.preventDefault(); if (!form.subject.trim()) return; onSubmit(form) }
  return <div className="modal-backdrop" onClick={onClose}><section className="modal case-modal" onClick={(e) => e.stopPropagation()}><form onSubmit={submit}><div className="modal-header"><div><span className="eyebrow">YOUR STUDENT SPACE</span><button type="button" className="modal-close icon-button" onClick={onClose} aria-label="Close"><X size={19} /></button></div><h2>Ask for support</h2><p>It's your choice what you'd like to share. A member of your support team will follow up.</p></div><div className="modal-body"><label className="field-label">What kind of support would help?<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{['Academic', 'Financial', 'Personal', 'Wellbeing'].map((x) => <option key={x}>{x}</option>)}</select></label><label className="field-label">What would you like help with?<input required maxLength={100} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="A short title for your request" /></label><label className="field-label">Anything else you'd like us to know? <span className="optional-label">Optional</span><textarea rows="3" maxLength={400} value={form.details} onChange={(e) => setForm({ ...form, details: e.target.value })} placeholder="Share only what you're comfortable sharing…" /></label><div className="privacy-note"><ShieldCheck size={16} /><span>Your request is visible to authorized student support staff only.</span></div></div><div className="modal-footer"><button className="button button-outline" type="button" onClick={onClose}>Cancel</button><button className="button button-primary" type="submit"><Send size={15} /> Send request</button></div></form></section></div>
}

function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const login = (selectedRole) => { setError(''); onLogin(selectedRole) }
  return <div className="login-page"><div className="login-visual"><div className="login-brand"><div className="brand-mark"><Sparkles size={19} /></div><div><strong>StudentBridge</strong><span>EARLY WARNING & SUPPORT</span></div></div><div className="login-message"><div className="eyebrow">A MORE HUMAN WAY TO SUPPORT</div><h1>Every student deserves to be <em>seen.</em></h1><p>Notice the changes. Start the conversation. Help every student find their way forward.</p><div className="login-feature"><span><ShieldCheck size={18} /></span><div><b>People first, always.</b><small>Insights that invite care — never labels.</small></div></div></div><div className="login-footer">Riverview University · Student Success Office <span>Built for better beginnings.</span></div></div><div className="login-form-side"><div className="login-form-wrap"><div className="mobile-login-brand"><div className="brand-mark"><Sparkles size={19} /></div><b>StudentBridge</b></div><div className="login-heading"><span>WELCOME BACK</span><h2>Sign in to your workspace</h2><p>Enter your university account details to continue.</p></div><form onSubmit={(e) => { e.preventDefault(); login('Mentor') }}><label className="field-label">University email<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@riverview.edu" autoComplete="email" /></label><label className="field-label">Password<input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" autoComplete="current-password" /></label><div className="login-options"><label><input type="checkbox" /> Remember me</label><button type="button" onClick={() => setError('For this demo, use one of the role shortcuts below.')}>Forgot password?</button></div>{error && <div className="form-error">{error}</div>}<button type="submit" className="button button-primary login-submit">Sign in <ArrowRight size={16} /></button></form><div className="demo-divider"><span /> <b>OR EXPLORE A DEMO</b> <span /></div><div className="demo-roles"><button onClick={() => login('Student')}><div className="demo-avatar student-demo"><UserRound size={17} /></div><div><b>Student</b><span>Personal progress & support</span></div><ChevronRight size={17} /></button><button onClick={() => login('Mentor')}><div className="demo-avatar mentor-demo"><HeartHandshake size={17} /></div><div><b>Mentor</b><span>Student alerts & follow-ups</span></div><ChevronRight size={17} /></button><button onClick={() => login('Administrator')}><div className="demo-avatar admin-demo"><ShieldCheck size={17} /></div><div><b>Administrator</b><span>Analytics & support operations</span></div><ChevronRight size={17} /></button></div><div className="login-privacy"><ShieldCheck size={14} /> Secure access · Demo uses synthetic student data only</div></div><div className="login-bottom">Need help signing in? <a href="mailto:support@riverview.edu">Contact support</a></div></div></div>
}

export default App
