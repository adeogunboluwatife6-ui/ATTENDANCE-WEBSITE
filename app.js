const STORAGE_KEY = 'attendly-demo-v1';
const AUTH_SESSION_KEY = 'attendly-demo-session';
const DEMO_PASSWORD = 'attendly-demo';
const demoAccounts = {
  'admin@hillview.edu': { role: 'admin', name: 'Boluwatife O.', title: 'School administrator' },
  'teacher@hillview.edu': { role: 'teacher', name: 'Mrs. A. Okonkwo', title: 'Science teacher' },
  'student@hillview.edu': { role: 'student', name: 'Amina Yusuf', title: 'SS2 Science · ST-2041' }
};
const today = new Date();
const todayISO = toISODate(today);
const initials = (name) => name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase();

const seedStudents = [
  { id: 'ST-2041', name: 'Amina Yusuf', className: 'SS2 Science', gender: 'F', rate: 96, color: '#e5c3a8' },
  { id: 'ST-2038', name: 'Daniel James', className: 'SS2 Science', gender: 'M', rate: 88, color: '#b7cfbf' },
  { id: 'ST-2056', name: 'Chika Okafor', className: 'SS2 Science', gender: 'F', rate: 84, color: '#d9b8c5' },
  { id: 'ST-2014', name: 'Musa Bello', className: 'SS2 Science', gender: 'M', rate: 98, color: '#c3c7df' },
  { id: 'ST-2072', name: 'Sarah David', className: 'SS2 Science', gender: 'F', rate: 91, color: '#edcf91' },
  { id: 'ST-1985', name: 'Tobi Adeyemi', className: 'SS1 Arts', gender: 'M', rate: 79, color: '#c5d9df' },
  { id: 'ST-1911', name: 'Zara Ibrahim', className: 'SS1 Arts', gender: 'F', rate: 94, color: '#d8c6ad' },
  { id: 'ST-2202', name: 'Emeka Nwosu', className: 'JSS3 Gold', gender: 'M', rate: 86, color: '#b5d2c4' },
  { id: 'ST-2184', name: 'Nneka Eze', className: 'JSS3 Gold', gender: 'F', rate: 97, color: '#e8c0b1' },
  { id: 'ST-2063', name: 'Ibrahim Sani', className: 'SS2 Science', gender: 'M', rate: 82, color: '#c8c9a9' }
];

const classes = [
  { name: 'SS2 Science', subject: 'Biology, Chemistry, Physics', teacher: 'Mrs. A. Okonkwo', students: 32, rate: 94 },
  { name: 'SS1 Arts', subject: 'Literature, History, Economics', teacher: 'Mr. K. Adebayo', students: 28, rate: 89 },
  { name: 'JSS3 Gold', subject: 'Mathematics, Basic Science', teacher: 'Ms. F. Bello', students: 30, rate: 91 },
  { name: 'SS3 Commercial', subject: 'Accounting, Commerce', teacher: 'Mr. T. Eze', students: 26, rate: 87 },
  { name: 'JSS2 Blue', subject: 'English, Mathematics', teacher: 'Mrs. S. James', students: 29, rate: 93 }
];

const roleConfig = {
  admin: {
    name: 'Boluwatife O.', title: 'School administrator',
    nav: [['dashboard', 'Overview', '▦'], ['attendance', 'Attendance', '◷', '12'], ['students', 'Students', '♙'], ['teachers', 'Teachers', '♧'], ['classes', 'Classes & subjects', '▤'], ['reports', 'Reports & analytics', '▥'], ['settings', 'Settings', '⚙']]
  },
  teacher: {
    name: 'Mrs. A. Okonkwo', title: 'Science teacher',
    nav: [['dashboard', 'My dashboard', '▦'], ['attendance', 'Take attendance', '◷', '2'], ['classes', 'My classes', '▤'], ['reports', 'Attendance history', '▥']]
  },
  student: {
    name: 'Amina Yusuf', title: 'SS2 Science · ST-2041',
    nav: [['dashboard', 'My overview', '▦'], ['attendance', 'My attendance', '◷'], ['classes', 'My timetable', '▤'], ['reports', 'My reports', '▥']]
  }
};

function toISODate(date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function makeSeedState() {
  const register = {
    'ST-2041': 'present', 'ST-2038': 'late', 'ST-2056': 'absent', 'ST-2014': 'present',
    'ST-2072': 'unmarked', 'ST-2063': 'present'
  };
  return {
    role: 'admin', page: 'dashboard', selectedDate: todayISO,
    attendance: [{ date: todayISO, className: 'SS2 Science', subject: 'Biology', session: 'Morning session', submitted: false, records: register }],
    requests: [{ studentId: 'ST-2056', studentName: 'Chika Okafor', date: todayISO, reason: 'Medical appointment', status: 'Pending review' }],
    notifications: true, lateCutoff: '08:15'
  };
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.attendance)) return { ...makeSeedState(), ...saved };
  } catch (error) {
    console.warn('Attendly demo data could not be read; using fresh sample data.', error);
  }
  return makeSeedState();
}

let state = loadState();
let registerSearch = '';
let tableSearch = '';
let activeFilter = 'all';
let authSession = readAuthSession();

const pageContent = document.querySelector('#page-content');
const navElement = document.querySelector('#side-nav');
const authRoot = document.querySelector('#auth-root');

function readAuthSession() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(AUTH_SESSION_KEY));
    return saved && demoAccounts[saved.email] ? saved : null;
  } catch (error) {
    return null;
  }
}

function persistAuthSession() {
  try {
    sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(authSession));
  } catch (error) {
    showToast('Could not start a session in this browser.', true);
  }
}

function renderSignIn() {
  document.querySelector('.app-shell').hidden = true;
  authRoot.hidden = false;
  authRoot.innerHTML = `<section class="auth-layout"><div class="auth-aside"><a class="brand auth-brand" href="#" aria-label="Attendly sign in"><span class="brand-mark">a</span><span class="brand-copy"><strong>attendly</strong><small>School workspace</small></span></a><div class="auth-aside-copy"><span class="auth-overline">HILLVIEW ACADEMY · 2026 / 2027</span><h1>Every school day, accounted for.</h1><p>One clear place for attendance, class records, and the people behind them.</p></div><div class="auth-aside-foot"><span>Attendance workspace</span><span>01 / 03</span></div></div><div class="auth-main"><form class="auth-form" id="sign-in-form"><div class="auth-form-heading"><span class="auth-overline">WELCOME BACK</span><h2>Sign in to Attendly</h2><p>Use your school account to continue.</p></div><label class="auth-field" for="auth-email">School email<span><input id="auth-email" name="email" type="email" placeholder="name@hillview.edu" autocomplete="username" required></span></label><label class="auth-field" for="auth-password">Password<span class="password-input"><input id="auth-password" name="password" type="password" placeholder="Enter your password" autocomplete="current-password" required><button class="password-toggle" type="button" data-action="toggle-password" aria-label="Show password">Show</button></span></label><div class="auth-options"><span>Sessions end when you close this tab</span><span>Demo access</span></div><p class="auth-error" id="auth-error" role="alert" hidden></p><button class="button button-primary auth-submit" type="submit">Sign in <span aria-hidden="true">→</span></button><div class="demo-access"><strong>Demo accounts</strong><div class="demo-account-actions"><button type="button" data-demo-email="admin@hillview.edu">Admin</button><button type="button" data-demo-email="teacher@hillview.edu">Teacher</button><button type="button" data-demo-email="student@hillview.edu">Student</button></div><small>Password for all: <b>attendly-demo</b></small></div><p class="auth-disclaimer">Prototype sign-in only. Production accounts require server-side authentication.</p></form></div></section>`;
}

function signOut() {
  sessionStorage.removeItem(AUTH_SESSION_KEY);
  authSession = null;
  renderSignIn();
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    showToast('Could not save on this device. Check browser storage settings.', true);
  }
}

function formatDate(dateString, options = { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) {
  return new Intl.DateTimeFormat('en-NG', options).format(new Date(`${dateString}T12:00:00`));
}

function statusLabel(status) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function statusBadge(status) {
  return `<span class="status status-${status}">${statusLabel(status)}</span>`;
}

function getTodayRegister(className = 'SS2 Science', date = state.selectedDate) {
  return state.attendance.find((item) => item.date === date && item.className === className) || null;
}

function getStudentStatus(student, date = state.selectedDate) {
  const register = state.attendance.find((item) => item.date === date && item.className === student.className);
  return register?.records?.[student.id] || 'unmarked';
}

function getCounts(records = {}) {
  return ['present', 'absent', 'late', 'excused', 'unmarked'].reduce((result, status) => {
    result[status] = Object.values(records).filter((value) => value === status).length;
    return result;
  }, {});
}

function renderNavigation() {
  const config = roleConfig[state.role];
  navElement.innerHTML = config.nav.map(([key, label, glyph, count]) => `<button class="nav-link ${state.page === key ? 'active' : ''}" data-page="${key}" type="button"><span class="nav-glyph" aria-hidden="true">${glyph}</span><span>${label}</span>${count ? `<span class="nav-count">${count}</span>` : ''}</button>`).join('');
  document.querySelector('#profile-name').textContent = config.name;
  document.querySelector('#profile-role').textContent = config.title;
  document.querySelector('#role-select').value = state.role;
  document.querySelector('#breadcrumb-page').textContent = config.nav.find(([key]) => key === state.page)?.[1] || 'Overview';
}

function pageHeading(eyebrow, title, description, actions = '') {
  return `<div class="page-heading"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1><p>${description}</p></div>${actions ? `<div class="heading-actions">${actions}</div>` : ''}</div>`;
}

function metricCard(label, value, note, tone, glyph, change = '') {
  return `<article class="metric-card"><div class="metric-top"><span>${label}</span><span class="metric-icon ${tone}">${glyph}</span></div><div class="metric-value">${value}</div><div class="metric-note">${change ? `<span class="metric-change ${change.startsWith('-') ? 'down' : ''}">${change}</span>` : ''}<span>${note}</span></div></article>`;
}

function avatar(student, sizeClass = '') {
  return `<span class="avatar ${sizeClass}" style="background:${student.color || '#e5c3a8'}">${initials(student.name)}</span>`;
}

function studentCell(student) {
  return `<div class="student-cell">${avatar(student)}<span class="student-name"><strong>${student.name}</strong><small>${student.id}</small></span></div>`;
}

function adminDashboard() {
  const register = getTodayRegister('SS2 Science') || { records: {} };
  const counts = getCounts(register.records);
  const totalStudents = 846;
  const presentTotal = 781 + counts.present - 3;
  const rate = Math.round((presentTotal / totalStudents) * 100);
  const attendanceRows = [...seedStudents].slice(0, 5).map((student) => ({ ...student, status: getStudentStatus(student) }));
  return `${pageHeading(`MONDAY, ${formatDate(todayISO, { month: 'long', day: 'numeric', year: 'numeric' }).toUpperCase()}`, 'Good morning, Boluwatife', 'Here is what is happening across Hillview Academy today.', `<label class="date-pill">▦ <input id="admin-date" type="date" value="${state.selectedDate}" aria-label="Select attendance date"></label><button class="button button-primary" data-action="export" type="button">↓ Export report</button>`)}
    <div class="metric-grid">${metricCard('Total students', '846', 'Across 24 active classes', 'green', '♙', '+3.2%')}${metricCard('Present today', presentTotal.toLocaleString(), 'vs. previous school day', 'blue', `${rate}%`, '+2.4%')}${metricCard('Absent today', (42 - counts.absent + 1).toString(), '8 records need follow-up', 'coral', '−', '-1.8%')}${metricCard('Late arrivals', (18 + counts.late - 1).toString(), 'School cutoff is 8:15 AM', 'yellow', '◷', '+4 today')}</div>
    <div class="content-grid"><section class="panel"><div class="panel-head"><div><h2 class="panel-title">Attendance trends</h2><p class="panel-subtitle">School-wide attendance over the last 7 days</p></div><div class="chart-legend"><span><i class="legend-dot"></i>Present</span><span><i class="legend-dot late"></i>Late</span></div></div><div class="chart-wrap"><svg class="trend-chart" viewBox="0 0 620 185" role="img" aria-label="Attendance trend chart showing rates from 84 to 94 percent"><defs><linearGradient id="areaFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#6ca98e" stop-opacity=".22"/><stop offset="1" stop-color="#6ca98e" stop-opacity="0"/></linearGradient></defs><line class="chart-gridline" x1="38" y1="26" x2="608" y2="26"/><line class="chart-gridline" x1="38" y1="65" x2="608" y2="65"/><line class="chart-gridline" x1="38" y1="104" x2="608" y2="104"/><line class="chart-gridline" x1="38" y1="143" x2="608" y2="143"/><text class="chart-label" x="2" y="29">100%</text><text class="chart-label" x="8" y="68">90%</text><text class="chart-label" x="8" y="107">80%</text><text class="chart-label" x="8" y="146">70%</text><path class="chart-area" d="M52 77 L137 66 L222 72 L307 46 L392 56 L477 39 L562 50 L562 150 L52 150 Z"/><path class="chart-line" d="M52 77 L137 66 L222 72 L307 46 L392 56 L477 39 L562 50"/><path class="chart-late" d="M52 125 L137 118 L222 121 L307 110 L392 115 L477 103 L562 108"/><circle cx="562" cy="50" r="3.5" fill="#397b68"/><text class="chart-label" x="42" y="170">Mon</text><text class="chart-label" x="127" y="170">Tue</text><text class="chart-label" x="212" y="170">Wed</text><text class="chart-label" x="297" y="170">Thu</text><text class="chart-label" x="382" y="170">Fri</text><text class="chart-label" x="467" y="170">Mon</text><text class="chart-label" x="552" y="170">Today</text></svg></div></section>
    <section class="panel donut-panel"><div class="panel-head"><div><h2 class="panel-title">Today's attendance</h2><p class="panel-subtitle">All students · ${formatDate(state.selectedDate, { month: 'short', day: 'numeric' })}</p></div><button class="text-link" data-page="attendance" type="button">View registers →</button></div><div class="donut-content"><div class="donut"><div class="donut-center"><strong>${rate}%</strong><small>present</small></div></div><div class="donut-legend"><div><i></i><span>Present</span><strong>${presentTotal}</strong></div><div><i class="late"></i><span>Late</span><strong>${18 + counts.late - 1}</strong></div><div><i class="absent"></i><span>Absent</span><strong>${42 - counts.absent + 1}</strong></div><div><i class="excused"></i><span>Excused</span><strong>5</strong></div></div></div></section></div>
    <section class="panel table-panel"><div class="table-toolbar"><div><h2 class="panel-title">Students to follow up</h2><p class="panel-subtitle">Students with repeated absences or today's exceptions</p></div><div class="table-tools"><select class="filter-select" id="admin-filter" aria-label="Filter student list"><option value="all">All exceptions</option><option value="absent">Absent today</option><option value="late">Late today</option></select><button class="text-link" data-page="students" type="button">View all students →</button></div></div><div class="table-scroll"><table><thead><tr><th>STUDENT</th><th>CLASS</th><th>TODAY'S STATUS</th><th>ATTENDANCE RATE</th><th></th></tr></thead><tbody id="followup-body">${attendanceRows.map((student) => `<tr data-status="${student.status}"><td>${studentCell(student)}</td><td class="class-tag">${student.className}</td><td>${statusBadge(student.status)}</td><td><span class="attendance-rate"><span class="mini-track"><span style="width:${student.rate}%"></span></span><b>${student.rate}%</b></span></td><td><button class="row-action" type="button" aria-label="Open ${student.name}">···</button></td></tr>`).join('')}</tbody></table></div></section>
    <div class="bottom-grid" style="margin-top:14px"><section class="panel"><div class="panel-head"><div><h2 class="panel-title">Attendance by class</h2><p class="panel-subtitle">Today's class completion snapshot</p></div><button class="text-link" data-page="classes" type="button">All classes →</button></div><div class="class-list">${classes.slice(0, 4).map((item) => `<div class="class-row"><div class="class-label"><strong>${item.name}</strong><small>${item.students} students</small></div><div class="class-percent">${item.rate}%</div><div class="class-bar"><span style="width:${item.rate}%"></span></div><div class="teacher-name">${item.teacher}</div></div>`).join('')}</div></section><section class="panel"><div class="panel-head"><div><h2 class="panel-title">Recent activity</h2><p class="panel-subtitle">Updates from your school</p></div><button class="text-link" type="button" data-action="notifications">See all →</button></div><div class="activity-list"><div class="activity-item"><span class="activity-icon">✓</span><div><p><strong>Mrs. Okonkwo</strong> submitted SS2 Science register</p><small>Today, 8:34 AM · 31 of 32 marked</small></div></div><div class="activity-item"><span class="activity-icon warn">!</span><div><p><strong>Chika Okafor</strong> absence explanation needs review</p><small>Today, 8:12 AM · SS2 Science</small></div></div><div class="activity-item"><span class="activity-icon">↗</span><div><p><strong>Mr. Adebayo</strong> completed SS1 Arts attendance</p><small>Today, 8:09 AM · 28 of 28 marked</small></div></div></div></section></div>`;
}

function teacherDashboard() {
  const register = getTodayRegister() || { records: {} };
  const counts = getCounts(register.records);
  const unmarked = seedStudents.filter((student) => student.className === 'SS2 Science' && getStudentStatus(student) === 'unmarked').length;
  return `<section class="teacher-welcome"><div><div class="eyebrow">MONDAY, ${formatDate(todayISO, { month: 'long', day: 'numeric' }).toUpperCase()}</div><h1>Good morning, Mrs. Okonkwo</h1><p>Your classes are ready. One register still needs your attention.</p></div><div class="welcome-date"><strong>${formatDate(todayISO, { day: '2-digit', month: 'short' })}</strong><small>Term 1 · Week 6</small></div></section>
    <div class="metric-grid teacher-metrics">${metricCard('My classes', '4', '2 lessons scheduled today', 'green', '▤')}${metricCard('Students', '116', 'Across your assigned classes', 'blue', '♙')}${metricCard('Registers complete', '1 / 2', 'One still in progress', 'yellow', '◷')}${metricCard('Class attendance', '93%', 'Your classes this week', 'coral', '↗', '+1.6%')}</div>
    <div class="content-grid"><section class="panel"><div class="panel-head"><div><h2 class="panel-title">Today's timetable</h2><p class="panel-subtitle">Monday · Term 1, Week 6</p></div><button class="text-link" data-page="classes" type="button">Full timetable →</button></div><div class="lesson-list"><div class="lesson-row"><span class="lesson-time">8:00 AM</span><span class="lesson-line next"></span><div class="lesson-details"><strong>Biology · SS2 Science</strong><small>Room 12 · 32 students</small></div><button class="button button-soft" data-page="attendance" type="button">${unmarked ? 'Take register' : 'Review register'}</button></div><div class="lesson-row"><span class="lesson-time">10:30 AM</span><span class="lesson-line"></span><div class="lesson-details"><strong>Chemistry · SS1 Arts</strong><small>Laboratory 2 · 28 students</small></div><span class="lesson-status">Upcoming</span></div><div class="lesson-row"><span class="lesson-time">1:00 PM</span><span class="lesson-line"></span><div class="lesson-details"><strong>Biology · JSS3 Gold</strong><small>Room 8 · 30 students</small></div><span class="lesson-status">Upcoming</span></div></div></section><section class="panel"><div class="panel-head"><div><h2 class="panel-title">Class snapshot</h2><p class="panel-subtitle">Your homeroom · SS2 Science</p></div><span class="status status-present">On track</span></div><div class="donut-content"><div class="progress-ring"><strong>94%</strong></div><div class="progress-info"><small>Average attendance</small><strong>30 of 32 present</strong><small style="display:block;margin-top:5px">This week · up 2% from last week</small></div></div><div class="student-report"><h3>Needs your attention</h3><p>Chika Okafor has 3 absences this month. No reason is recorded yet.</p><button class="text-link" data-page="attendance" type="button">Open class register →</button></div></section></div>
    ${teacherRegister()}`;
}

function teacherRegister() {
  const className = document.querySelector('#register-class')?.value || 'SS2 Science';
  const date = document.querySelector('#register-date')?.value || state.selectedDate;
  const students = seedStudents.filter((student) => student.className === className && `${student.name} ${student.id}`.toLowerCase().includes(registerSearch.toLowerCase()));
  const current = state.attendance.find((item) => item.date === date && item.className === className);
  const records = current?.records || {};
  const counts = getCounts(records);
  return `<section class="panel register-panel" id="take-register"><div class="panel-head"><div><h2 class="panel-title">Take attendance</h2><p class="panel-subtitle">Mark each student, then submit the register</p></div>${current?.submitted ? '<span class="status status-present">Submitted</span>' : '<span class="status status-late">In progress</span>'}</div><div class="register-controls"><select id="register-class" aria-label="Choose class">${classes.slice(0, 3).map((item) => `<option ${item.name === className ? 'selected' : ''}>${item.name}</option>`).join('')}</select><select id="register-subject" aria-label="Choose subject"><option>Biology</option><option>Chemistry</option><option>Physics</option></select><input id="register-date" type="date" value="${date}" aria-label="Attendance date"><button class="button button-soft" data-action="mark-all" type="button">✓ Mark all present</button><button class="button button-primary" data-action="submit-register" type="button">Submit register</button></div><div class="register-summary"><span>Present<strong>${counts.present}</strong></span><span>Absent<strong>${counts.absent}</strong></span><span>Late<strong>${counts.late}</strong></span><span>Unmarked<strong>${counts.unmarked}</strong></span><span style="margin-left:auto">${students.length} students</span></div><div class="register-list">${students.map((student) => {
    const status = records[student.id] || 'unmarked';
    return `<div class="register-row"><div class="student-cell">${avatar(student)}<span class="student-name"><strong>${student.name}</strong><small>${student.className}</small></span></div><span class="student-id">${student.id}</span><div class="status-options">${['present', 'late', 'absent', 'excused'].map((option) => `<button class="status-choice ${status === option ? `selected ${option}` : ''}" data-student="${student.id}" data-status="${option}" type="button" aria-pressed="${status === option}">${statusLabel(option)}</button>`).join('')}</div></div>`;
  }).join('') || '<div class="empty-state">No students match your search.</div>'}</div></section>`;
}

function studentDashboard() {
  const student = seedStudents[0];
  return `${pageHeading('STUDENT PORTAL', 'Your attendance at a glance', 'A clear view of your school day, attendance history, and upcoming lessons.', '<button class="button" data-action="absence-request" type="button">＋ Explain an absence</button>')}
    <section class="student-hero"><div class="student-identity">${avatar(student)}<div><h1>Welcome back, Amina</h1><p>SS2 Science · Student ID ${student.id} · Term 1</p></div></div><div class="student-hero-note"><small>Current term attendance</small><strong>On track · 91%</strong></div></section>
    <div class="metric-grid student-metrics"><article class="metric-card progress-card"><div class="progress-ring"><strong>91%</strong></div><div class="progress-info"><small>Attendance rate</small><strong>Above the 85% target</strong></div></article>${metricCard('Present this term', '42 days', 'Out of 46 school days', 'green', '✓')}${metricCard('Late arrivals', '2 days', 'Last marked Sep 29', 'yellow', '◷')}${metricCard('Days absent', '2 days', '1 explanation pending', 'coral', '−')}</div>
    <div class="content-grid"><section class="panel"><div class="panel-head"><div><h2 class="panel-title">Attendance calendar</h2><p class="panel-subtitle">September 2026 · Term 1</p></div><button class="text-link" type="button" data-action="calendar-month">← &nbsp; →</button></div><div class="calendar-wrap"><div class="calendar-head"><span>September 2026</span><span>Term 1</span></div><div class="calendar-days"><span class="weekday">M</span><span class="weekday">T</span><span class="weekday">W</span><span class="weekday">T</span><span class="weekday">F</span><span class="weekday">S</span><span class="weekday">S</span>${calendarMarkup()}</div><div class="calendar-legend"><span><i></i>Present</span><span><i class="late"></i>Late</span><span><i class="absent"></i>Absent</span></div></div></section><section class="panel"><div class="panel-head"><div><h2 class="panel-title">Today's schedule</h2><p class="panel-subtitle">Monday · October 5</p></div><button class="text-link" data-page="classes" type="button">Full timetable →</button></div><div class="lesson-list"><div class="lesson-row"><span class="lesson-time">8:00 AM</span><span class="lesson-line"></span><div class="lesson-details"><strong>Biology</strong><small>Mrs. A. Okonkwo · Room 12</small></div><span class="lesson-status">Complete</span></div><div class="lesson-row"><span class="lesson-time">10:30 AM</span><span class="lesson-line next"></span><div class="lesson-details"><strong>Chemistry</strong><small>Mr. T. Eze · Laboratory 2</small></div><span class="status status-late">Next</span></div><div class="lesson-row"><span class="lesson-time">1:00 PM</span><span class="lesson-line"></span><div class="lesson-details"><strong>Physics</strong><small>Mrs. A. Okonkwo · Room 12</small></div><span class="lesson-status">Upcoming</span></div></div></section></div>
    <div class="bottom-grid"><section class="panel"><div class="panel-head"><div><h2 class="panel-title">Recent attendance</h2><p class="panel-subtitle">Your latest class records</p></div><button class="text-link" data-page="attendance" type="button">Full history →</button></div><div class="history-list">${studentHistory()}</div></section><section class="panel"><div class="panel-head"><div><h2 class="panel-title">Absence explanations</h2><p class="panel-subtitle">Keep your teacher informed</p></div></div><div class="student-report"><h3>One request needs review</h3><p>Your explanation for September 24 is with your class teacher. You can add a note if you have more details.</p><span class="status status-late">Pending review</span><button class="button" style="display:flex;margin-top:13px" data-action="absence-request" type="button">＋ New explanation</button></div></section></div>`;
}

function calendarMarkup() {
  const weekdays = new Array(1).fill('<span></span>').join('');
  const days = [];
  for (let day = 1; day <= 30; day += 1) {
    const weekend = (day + 0) % 7 === 5 || (day + 0) % 7 === 6;
    const status = [4, 15, 24].includes(day) ? 'absent-day' : [9, 29].includes(day) ? 'late-day' : day < 27 && !weekend ? 'present-day' : '';
    days.push(`<span class="${status}">${day}</span>`);
  }
  return weekdays + days.join('');
}

function studentHistory() {
  const entries = [
    ['Oct 05', 'Biology', 'Today · 8:00 AM', 'present'],
    ['Oct 02', 'Physics', 'Friday · 1:00 PM', 'present'],
    ['Oct 01', 'Chemistry', 'Thursday · 10:30 AM', 'late'],
    ['Sep 30', 'Biology', 'Wednesday · 8:00 AM', 'present']
  ];
  return entries.map(([date, subject, detail, status]) => `<div class="history-row"><div class="history-date"><strong>${date.split(' ')[1]}</strong>${date.split(' ')[0]}</div><div class="history-subject"><strong>${subject}</strong><small>${detail}</small></div>${statusBadge(status)}</div>`).join('');
}

function attendancePage() {
  if (state.role === 'teacher') return teacherDashboard();
  if (state.role === 'student') {
    const records = state.attendance.flatMap((item) => Object.entries(item.records || {}).filter(([id]) => id === seedStudents[0].id).map(([id, status]) => ({ date: item.date, className: item.className, subject: item.subject, status, student: seedStudents.find((person) => person.id === id) })));
    return `${pageHeading('ATTENDANCE', 'My attendance history', 'Your personal record for the current school session.', `<button class="button" data-action="absence-request" type="button">＋ Explain an absence</button>`)}<div class="alert-strip"><strong>91% attendance</strong><span>You are above the school's 85% attendance threshold.</span></div><section class="panel table-panel"><div class="table-toolbar"><div><h2 class="panel-title">Class records</h2><p class="panel-subtitle">Only your own attendance records are shown here</p></div><div class="table-tools"><select class="filter-select" id="history-filter"><option value="all">All statuses</option><option value="present">Present</option><option value="absent">Absent</option><option value="late">Late</option></select></div></div><div class="table-scroll"><table><thead><tr><th>DATE</th><th>CLASS</th><th>SUBJECT</th><th>SESSION</th><th>STATUS</th></tr></thead><tbody>${records.map((record) => `<tr data-status="${record.status}"><td>${formatDate(record.date, { month: 'short', day: 'numeric', year: 'numeric' })}</td><td>${record.className}</td><td>${record.subject}</td><td>Morning session</td><td>${statusBadge(record.status)}</td></tr>`).join('') || '<tr><td colspan="5" class="empty-state">No saved attendance entries yet.</td></tr>'}</tbody></table></div></section>`;
  }
  const allRows = seedStudents.map((student) => ({ ...student, status: getStudentStatus(student) }));
  return `${pageHeading('ATTENDANCE', 'School attendance registers', 'Review daily registers and follow up on incomplete class records.', `<label class="date-pill">▦ <input id="admin-date" type="date" value="${state.selectedDate}" aria-label="Select attendance date"></label><button class="button button-primary" data-action="export" type="button">↓ Export report</button>`)}<div class="metric-grid">${metricCard('Registers complete', '21 / 24', '3 classes not submitted', 'green', '✓')}${metricCard('Students present', '781', '92% of enrolled students', 'blue', '♙')}${metricCard('Absent to review', '42', '8 explanations pending', 'coral', '−')}${metricCard('Late arrivals', '18', 'Across 11 classes', 'yellow', '◷')}</div><section class="panel table-panel"><div class="table-toolbar"><div><h2 class="panel-title">Student attendance</h2><p class="panel-subtitle">${formatDate(state.selectedDate)} · All classes</p></div><div class="table-tools"><select class="filter-select" id="attendance-filter"><option value="all">All statuses</option><option value="present">Present</option><option value="absent">Absent</option><option value="late">Late</option><option value="unmarked">Unmarked</option></select></div></div><div class="table-scroll"><table><thead><tr><th>STUDENT</th><th>CLASS</th><th>DATE</th><th>STATUS</th><th>ATTENDANCE RATE</th></tr></thead><tbody id="attendance-table-body">${allRows.map((student) => `<tr data-status="${student.status}"><td>${studentCell(student)}</td><td>${student.className}</td><td>${formatDate(state.selectedDate, { month: 'short', day: 'numeric' })}</td><td>${statusBadge(student.status)}</td><td>${student.rate}%</td></tr>`).join('')}</tbody></table></div><div class="table-foot"><span>Showing ${allRows.length} sample students</span><span>Demo data · Saved on this device</span></div></section>`;
}

function directoryPage(type) {
  if (type === 'students' && state.role === 'admin') {
    const rows = seedStudents.filter((student) => `${student.name} ${student.id} ${student.className}`.toLowerCase().includes(tableSearch.toLowerCase()));
    return `${pageHeading('PEOPLE', 'Student directory', 'Manage student profiles, class placements, and attendance records.', '<button class="button" data-action="import" type="button">↑ Import list</button><button class="button button-primary" data-action="add-student" type="button">＋ Add student</button>')}<section class="panel table-panel"><div class="table-toolbar"><div><h2 class="panel-title">All students</h2><p class="panel-subtitle">846 enrolled · 24 active classes</p></div><div class="filters-row"><input id="table-search" type="search" placeholder="Search students..." value="${tableSearch}"><select class="filter-select"><option>All classes</option>${classes.map((item) => `<option>${item.name}</option>`).join('')}</select></div></div><div class="table-scroll"><table><thead><tr><th>STUDENT</th><th>CLASS</th><th>GENDER</th><th>ATTENDANCE RATE</th><th>STATUS</th><th></th></tr></thead><tbody>${rows.map((student) => `<tr><td>${studentCell(student)}</td><td>${student.className}</td><td>${student.gender}</td><td><span class="attendance-rate"><span class="mini-track"><span style="width:${student.rate}%"></span></span><b>${student.rate}%</b></span></td><td><span class="status status-present">Active</span></td><td><button class="row-action" aria-label="More options for ${student.name}" data-action="student-menu" type="button">···</button></td></tr>`).join('') || '<tr><td colspan="6" class="empty-state">No students match that search.</td></tr>'}</tbody></table></div><div class="table-foot"><span>Showing ${rows.length} of 846 students</span><span>Page 1 of 29 &nbsp; ‹ &nbsp; ›</span></div></section>`;
  }
  if (type === 'teachers' && state.role === 'admin') {
    const teachers = [['A. Okonkwo', 'Science', 'SS2 Science, JSS3 Gold', '4 classes', 'Online'], ['K. Adebayo', 'Humanities', 'SS1 Arts, SS3 Arts', '3 classes', 'Online'], ['T. Eze', 'Commercial', 'SS3 Commercial, SS1 Science', '4 classes', 'Away'], ['S. James', 'Languages', 'JSS2 Blue, JSS1 Blue', '3 classes', 'Online']];
    return `${pageHeading('PEOPLE', 'Teacher directory', 'Manage staff accounts, teaching assignments, and access.', '<button class="button button-primary" data-action="add-teacher" type="button">＋ Add teacher</button>')}<section class="panel table-panel"><div class="table-toolbar"><div><h2 class="panel-title">Teaching staff</h2><p class="panel-subtitle">42 active teachers · 6 departments</p></div><div class="filters-row"><input id="table-search" type="search" placeholder="Search teachers..." value="${tableSearch}"></div></div><div class="table-scroll"><table><thead><tr><th>TEACHER</th><th>DEPARTMENT</th><th>ASSIGNED CLASSES</th><th>WORKLOAD</th><th>ACCOUNT</th></tr></thead><tbody>${teachers.map(([name, dept, assigned, workload, account]) => `<tr><td><div class="student-cell"><span class="avatar" style="background:#d5c8ae">${initials(name)}</span><span class="student-name"><strong>${name}</strong><small>${name.toLowerCase().replace(' ', '.')}@hillview.edu</small></span></div></td><td>${dept}</td><td>${assigned}</td><td>${workload}</td><td><span class="status status-present">${account}</span></td></tr>`).join('')}</tbody></table></div></section>`;
  }
  return classesPage();
}

function classesPage() {
  if (state.role === 'student') return `${pageHeading('MY SCHOOL DAY', 'My timetable', 'Your classes and teachers for the current term.', '<button class="button" data-action="download-timetable" type="button">↓ Download</button>')}<section class="panel"><div class="panel-head"><div><h2 class="panel-title">Monday schedule</h2><p class="panel-subtitle">SS2 Science · Term 1</p></div><span class="status status-present">Today</span></div><div class="lesson-list"><div class="lesson-row"><span class="lesson-time">8:00 AM</span><span class="lesson-line"></span><div class="lesson-details"><strong>Biology</strong><small>Mrs. A. Okonkwo · Room 12</small></div><span class="lesson-status">Complete</span></div><div class="lesson-row"><span class="lesson-time">10:30 AM</span><span class="lesson-line next"></span><div class="lesson-details"><strong>Chemistry</strong><small>Mr. T. Eze · Laboratory 2</small></div><span class="lesson-status">Upcoming</span></div><div class="lesson-row"><span class="lesson-time">1:00 PM</span><span class="lesson-line"></span><div class="lesson-details"><strong>Physics</strong><small>Mrs. A. Okonkwo · Room 12</small></div><span class="lesson-status">Upcoming</span></div></div></section>`;
  const list = state.role === 'teacher' ? classes.slice(0, 4) : classes;
  return `${pageHeading(state.role === 'teacher' ? 'TEACHING' : 'ACADEMICS', state.role === 'teacher' ? 'My classes' : 'Classes & subjects', state.role === 'teacher' ? 'Your assigned class groups and attendance snapshots.' : 'Class groups, subject assignments, and attendance snapshots.', state.role === 'admin' ? '<button class="button button-primary" data-action="add-class" type="button">＋ Create class</button>' : '')}<div class="page-tabs"><button class="page-tab active" type="button">Class groups</button><button class="page-tab" type="button" data-action="subjects">Subjects</button><button class="page-tab" type="button" data-action="timetable">Timetable</button></div><div class="class-cards">${list.map((item) => `<article class="class-card"><div class="class-card-top"><div><div class="eyebrow">${item.name.split(' ')[0]}</div><h3>${item.name}</h3></div><span class="status status-present">${item.rate}%</span></div><p>${item.subject}</p><div class="class-bar"><span style="width:${item.rate}%"></span></div><div class="class-card-bottom"><span>${item.students} students</span><span>${item.teacher}</span></div></article>`).join('')}</div>`;
}

function reportsPage() {
  if (state.role === 'student') return `${pageHeading('MY RECORDS', 'My attendance report', 'A term summary of your attendance and class records.', '<button class="button button-primary" data-action="export" type="button">↓ Download report</button>')}<div class="metric-grid">${metricCard('Attendance rate', '91%', 'Target is 85%', 'green', '↗')}${metricCard('Present', '42 days', '91% of school days', 'blue', '✓')}${metricCard('Absent', '2 days', '1 explanation pending', 'coral', '−')}${metricCard('Late', '2 days', 'Across 2 classes', 'yellow', '◷')}</div><section class="panel student-report"><h3>Term summary</h3><p>Your attendance is on track. Keep attending regularly to maintain your progress. This report uses demo data saved in this browser.</p><button class="button button-primary" data-action="export" type="button">↓ Download summary</button></section>`;
  return `${pageHeading('INSIGHTS', 'Reports & analytics', 'Understand attendance patterns across terms, classes, and subjects.', '<button class="button button-primary" data-action="export" type="button">↓ Export report</button>')}<div class="metric-grid">${metricCard('Term attendance', '92.4%', 'Across all active students', 'green', '↗', '+2.1%')}${metricCard('Best attendance', 'JSS2 Blue', '96.1% average', 'blue', '★')}${metricCard('At-risk students', '27', 'Below 85% threshold', 'coral', '!', '-5 this week')}${metricCard('Registers submitted', '87.5%', '21 of 24 today', 'yellow', '✓')}</div><div class="content-grid"><section class="panel"><div class="panel-head"><div><h2 class="panel-title">Weekly attendance</h2><p class="panel-subtitle">School-wide rate · current term</p></div><select class="filter-select"><option>This week</option><option>This month</option><option>This term</option></select></div><div class="chart-wrap"><svg class="trend-chart" viewBox="0 0 620 185" role="img" aria-label="Weekly attendance rate chart"><line class="chart-gridline" x1="38" y1="26" x2="608" y2="26"/><line class="chart-gridline" x1="38" y1="65" x2="608" y2="65"/><line class="chart-gridline" x1="38" y1="104" x2="608" y2="104"/><line class="chart-gridline" x1="38" y1="143" x2="608" y2="143"/><text class="chart-label" x="4" y="29">100%</text><text class="chart-label" x="9" y="68">90%</text><text class="chart-label" x="9" y="107">80%</text><path class="chart-area" d="M52 64 L137 55 L222 69 L307 47 L392 53 L477 41 L562 46 L562 150 L52 150 Z"/><path class="chart-line" d="M52 64 L137 55 L222 69 L307 47 L392 53 L477 41 L562 46"/><text class="chart-label" x="43" y="170">Mon</text><text class="chart-label" x="128" y="170">Tue</text><text class="chart-label" x="213" y="170">Wed</text><text class="chart-label" x="298" y="170">Thu</text><text class="chart-label" x="383" y="170">Fri</text><text class="chart-label" x="468" y="170">Mon</text><text class="chart-label" x="553" y="170">Today</text></svg></div></section><section class="panel"><div class="panel-head"><div><h2 class="panel-title">Class comparison</h2><p class="panel-subtitle">Average attendance this term</p></div></div><div class="class-list">${classes.slice(0, 4).map((item) => `<div class="class-row"><div class="class-label"><strong>${item.name}</strong><small>${item.students} students</small></div><div class="class-percent">${item.rate}%</div><div class="class-bar"><span style="width:${item.rate}%"></span></div></div>`).join('')}</div></section></div>`;
}

function settingsPage() {
  return `${pageHeading('PREFERENCES', 'School settings', 'Configure attendance rules and workspace preferences.', '<button class="button button-primary" data-action="save-settings" type="button">Save changes</button>')}<section class="panel"><div class="panel-head"><div><h2 class="panel-title">Attendance rules</h2><p class="panel-subtitle">These demo preferences are stored in this browser</p></div></div><div class="settings-list"><div class="setting-row"><div><strong>Late arrival cutoff</strong><small>Students marked after this time are recorded as late.</small></div><input id="late-cutoff" type="time" value="${state.lateCutoff}" class="filter-select"></div><div class="setting-row"><div><strong>Incomplete register reminders</strong><small>Show alerts for registers that have not been submitted.</small></div><button class="toggle ${state.notifications ? 'on' : ''}" data-action="toggle-notifications" type="button" aria-label="Toggle reminders" aria-pressed="${state.notifications}"></button></div><div class="setting-row"><div><strong>Absence explanation review</strong><small>Require admin approval before marking an absence excused.</small></div><button class="toggle on" data-action="toggle-review" type="button" aria-label="Toggle review requirement" aria-pressed="true"></button></div><div class="setting-row"><div><strong>School name</strong><small>Hillview Academy · Lagos, Nigeria</small></div><button class="button" data-action="school-name" type="button">Edit details</button></div></div></section><section class="panel" style="margin-top:14px"><div class="panel-head"><div><h2 class="panel-title">Demo data</h2><p class="panel-subtitle">This prototype stores sample records in your browser only.</p></div><button class="button" data-action="reset-demo" type="button">Reset sample data</button></div></section>`;
}

function render() {
  if (!authSession) {
    renderSignIn();
    return;
  }
  document.querySelector('.app-shell').hidden = false;
  authRoot.hidden = true;
  renderNavigation();
  if (state.role === 'admin' && state.page === 'dashboard') pageContent.innerHTML = adminDashboard();
  else if (state.role === 'teacher' && state.page === 'dashboard') pageContent.innerHTML = teacherDashboard();
  else if (state.role === 'student' && state.page === 'dashboard') pageContent.innerHTML = studentDashboard();
  else if (state.page === 'attendance') pageContent.innerHTML = attendancePage();
  else if (state.page === 'students' || state.page === 'teachers') pageContent.innerHTML = directoryPage(state.page);
  else if (state.page === 'classes') pageContent.innerHTML = classesPage();
  else if (state.page === 'reports') pageContent.innerHTML = reportsPage();
  else if (state.page === 'settings') pageContent.innerHTML = settingsPage();
  else pageContent.innerHTML = state.role === 'admin' ? adminDashboard() : state.role === 'teacher' ? teacherDashboard() : studentDashboard();
  updateSearchValue();
}

function updateSearchValue() {
  const search = document.querySelector('#global-search');
  if (search && search.value !== tableSearch && ['students', 'teachers'].includes(state.page)) search.value = tableSearch;
}

function showToast(message, error = false) {
  const toast = document.createElement('div');
  toast.className = `toast ${error ? 'error' : ''}`;
  toast.textContent = message;
  document.querySelector('#toast-region').append(toast);
  window.setTimeout(() => toast.remove(), 3000);
}

function saveStatus(studentId, status) {
  const className = document.querySelector('#register-class')?.value || 'SS2 Science';
  const date = document.querySelector('#register-date')?.value || state.selectedDate;
  let register = state.attendance.find((item) => item.date === date && item.className === className);
  if (!register) {
    register = { date, className, subject: document.querySelector('#register-subject')?.value || 'Biology', session: 'Morning session', submitted: false, records: {} };
    state.attendance.push(register);
  }
  register.records[studentId] = status;
  register.submitted = false;
  state.selectedDate = date;
  persist();
  render();
}

function submitRegister() {
  const className = document.querySelector('#register-class')?.value || 'SS2 Science';
  const date = document.querySelector('#register-date')?.value || state.selectedDate;
  const students = seedStudents.filter((student) => student.className === className);
  let register = state.attendance.find((item) => item.date === date && item.className === className);
  if (!register) {
    register = { date, className, subject: document.querySelector('#register-subject')?.value || 'Biology', session: 'Morning session', submitted: false, records: {} };
    state.attendance.push(register);
  }
  const incomplete = students.filter((student) => !register.records[student.id] || register.records[student.id] === 'unmarked');
  if (incomplete.length) {
    showToast(`Mark all ${incomplete.length} remaining student${incomplete.length === 1 ? '' : 's'} before submitting.`, true);
    return;
  }
  register.subject = document.querySelector('#register-subject')?.value || register.subject;
  register.submitted = true;
  state.selectedDate = date;
  persist();
  render();
  showToast(`${className} register submitted and saved.`);
}

function exportCsv() {
  const lines = [['Student ID', 'Student', 'Class', 'Date', 'Status', 'Attendance rate']];
  seedStudents.forEach((student) => lines.push([student.id, student.name, student.className, state.selectedDate, getStudentStatus(student), `${student.rate}%`]));
  const csv = lines.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `attendly-attendance-${state.selectedDate}.csv`;
  link.click();
  URL.revokeObjectURL(url);
  showToast('Attendance report downloaded as CSV.');
}

function handleAction(action, element) {
  if (action === 'mark-all') {
    const className = document.querySelector('#register-class')?.value || 'SS2 Science';
    const date = document.querySelector('#register-date')?.value || state.selectedDate;
    let register = state.attendance.find((item) => item.date === date && item.className === className);
    if (!register) {
      register = { date, className, subject: document.querySelector('#register-subject')?.value || 'Biology', session: 'Morning session', submitted: false, records: {} };
      state.attendance.push(register);
    }
    seedStudents.filter((student) => student.className === className).forEach((student) => { register.records[student.id] = 'present'; });
    register.submitted = false;
    state.selectedDate = date;
    persist();
    render();
    showToast('Everyone in the selected class is marked present.');
  } else if (action === 'submit-register') submitRegister();
  else if (action === 'export') exportCsv();
  else if (action === 'notifications') showToast('You are all caught up on school updates.');
  else if (action === 'toggle-notifications') {
    state.notifications = !state.notifications;
    persist(); render();
    showToast(`Register reminders ${state.notifications ? 'enabled' : 'disabled'}.`);
  } else if (action === 'save-settings') {
    state.lateCutoff = document.querySelector('#late-cutoff')?.value || state.lateCutoff;
    persist(); showToast('Attendance settings saved on this device.');
  } else if (action === 'reset-demo') {
    if (window.confirm('Reset all locally saved Attendly demo data to the original sample?')) {
      state = makeSeedState(); persist(); render(); showToast('Sample data restored.');
    }
  } else if (action === 'absence-request') {
    const reason = window.prompt('Briefly explain the absence. Your teacher can review this request:');
    if (reason?.trim()) {
      state.requests.push({ studentId: seedStudents[0].id, studentName: seedStudents[0].name, date: state.selectedDate, reason: reason.trim(), status: 'Pending review' });
      persist(); showToast('Your explanation was sent for review.');
    }
  } else if (action === 'add-student' || action === 'add-teacher' || action === 'add-class' || action === 'import' || action === 'download-timetable' || action === 'student-menu' || action === 'subjects' || action === 'timetable' || action === 'school-name' || action === 'calendar-month' || action === 'toggle-review') {
    showToast(`${action === 'add-student' ? 'Student registration' : action === 'add-teacher' ? 'Teacher account setup' : action === 'add-class' ? 'Class setup' : action === 'import' ? 'Spreadsheet import' : action === 'toggle-review' ? 'Review requirement' : action === 'calendar-month' ? 'Calendar view' : 'This tool'} is part of the full product workflow.`);
  }
}

document.addEventListener('click', (event) => {
  const demoAccount = event.target.closest('[data-demo-email]');
  if (demoAccount) {
    document.querySelector('#auth-email').value = demoAccount.dataset.demoEmail;
    document.querySelector('#auth-password').value = DEMO_PASSWORD;
    document.querySelector('#auth-error').hidden = true;
    return;
  }
  if (event.target.closest('[data-action="toggle-password"]')) {
    const password = document.querySelector('#auth-password');
    const button = event.target.closest('[data-action="toggle-password"]');
    const visible = password.type === 'password';
    password.type = visible ? 'text' : 'password';
    button.textContent = visible ? 'Hide' : 'Show';
    button.setAttribute('aria-label', `${visible ? 'Hide' : 'Show'} password`);
    return;
  }
  const nav = event.target.closest('[data-page]');
  if (nav) {
    state.page = nav.dataset.page;
    persist(); render();
    document.querySelector('#sidebar').classList.remove('open');
    return;
  }
  const statusButton = event.target.closest('[data-student][data-status]');
  if (statusButton) {
    saveStatus(statusButton.dataset.student, statusButton.dataset.status);
    return;
  }
  const action = event.target.closest('[data-action]');
  if (action) handleAction(action.dataset.action, action);
});

document.addEventListener('change', (event) => {
  if (event.target.id === 'role-select') {
    state.role = event.target.value;
    state.page = 'dashboard';
    tableSearch = '';
    persist(); render();
  } else if (event.target.id === 'register-class' || event.target.id === 'register-date' || event.target.id === 'register-subject') {
    if (event.target.id === 'register-date') state.selectedDate = event.target.value;
    render();
  } else if (event.target.id === 'admin-date') {
    state.selectedDate = event.target.value;
    persist(); render();
  } else if (event.target.id === 'admin-filter' || event.target.id === 'attendance-filter' || event.target.id === 'history-filter') {
    activeFilter = event.target.value;
    document.querySelectorAll('tbody tr[data-status]').forEach((row) => { row.hidden = activeFilter !== 'all' && row.dataset.status !== activeFilter; });
  } else if (event.target.id === 'late-cutoff') {
    state.lateCutoff = event.target.value;
    persist();
  }
});

document.addEventListener('input', (event) => {
  if (event.target.id === 'register-search') {
    registerSearch = event.target.value;
    const register = document.querySelector('#take-register');
    if (register) {
      const replacement = document.createElement('div');
      replacement.innerHTML = teacherRegister();
      register.replaceWith(replacement.firstElementChild);
    }
  }
  if (event.target.id === 'table-search' || event.target.id === 'global-search') {
    tableSearch = event.target.value;
    if (state.page === 'students') {
      const body = document.querySelector('.table-panel tbody');
      if (body) {
        const rows = seedStudents.filter((student) => `${student.name} ${student.id} ${student.className}`.toLowerCase().includes(tableSearch.toLowerCase()));
        body.innerHTML = rows.map((student) => `<tr><td>${studentCell(student)}</td><td>${student.className}</td><td>${student.gender}</td><td><span class="attendance-rate"><span class="mini-track"><span style="width:${student.rate}%"></span></span><b>${student.rate}%</b></span></td><td><span class="status status-present">Active</span></td><td><button class="row-action" aria-label="More options for ${student.name}" data-action="student-menu" type="button">···</button></td></tr>`).join('') || '<tr><td colspan="6" class="empty-state">No students match that search.</td></tr>';
      }
    }
  }
});

document.querySelector('#mobile-menu').addEventListener('click', () => document.querySelector('#sidebar').classList.toggle('open'));
document.querySelector('#notifications-button').addEventListener('click', () => showToast('You are all caught up on school updates.'));
document.querySelector('#profile-button').addEventListener('click', signOut);
document.addEventListener('submit', (event) => {
  if (event.target.id !== 'sign-in-form') return;
  event.preventDefault();
  const formData = new FormData(event.target);
  const email = String(formData.get('email')).trim().toLowerCase();
  const password = String(formData.get('password'));
  const account = demoAccounts[email];
  if (!account || password !== DEMO_PASSWORD) {
    const error = document.querySelector('#auth-error');
    error.textContent = 'The email or password is incorrect. Check the demo accounts and try again.';
    error.hidden = false;
    return;
  }
  authSession = { email, role: account.role };
  state.role = account.role;
  state.page = 'dashboard';
  persistAuthSession();
  render();
});
document.querySelector('#global-search').addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && state.role === 'admin') {
    state.page = 'students';
    tableSearch = event.target.value;
    persist(); render();
  }
});
document.addEventListener('keydown', (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    document.querySelector('#global-search').focus();
  }
});

render();