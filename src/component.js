const USERS = [
  { id: 'u1', name: 'Cleaner A', role: 'staff', roleLabel: 'Housekeeping' },
  { id: 'u2', name: 'Cleaner B', role: 'staff', roleLabel: 'Housekeeping' },
  { id: 'm1', name: 'House Manager', role: 'manager', roleLabel: 'House Manager' },
  { id: 'f1', name: 'Facilities tech', role: 'facilities', roleLabel: 'Facilities' },
  { id: 'd1', name: 'Driver 1', role: 'driver', roleLabel: 'Driver' },
  { id: 's1', name: 'Security / PSO', role: 'security', roleLabel: 'Security' },
  { id: 'a1', name: 'Admin', role: 'admin', roleLabel: 'Admin' },
  { id: 'o1', name: 'Owner', role: 'owner', roleLabel: 'Owner' },
  { id: 'x1', name: 'Unknown Telegram user', role: 'none', roleLabel: 'Not registered' }
];
const ROLE_COL = { staff: ['#DBEAFE', '#1E40AF'], manager: ['#EDE9FE', '#5B21B6'], facilities: ['#E0F2FE', '#075985'], driver: ['#CCFBF1', '#115E59'], security: ['#E5E7EB', '#1F2937'], admin: ['#FFEDD5', '#9A3412'], owner: ['#FCE7F3', '#9D174D'], none: ['#F3F4F6', '#4B5563'] };
const HOME = { staff: 'sHome', manager: 'mHome', facilities: 'fHome', driver: 'dHome', security: 'secHome', admin: 'aHome', owner: 'oHome', none: 'noAccess' };
const TABS = {
  staff: [['Today', 'sHome']],
  manager: [['Home', 'mHome'], ['Checklists', 'mChecklists'], ['Assign', 'mAssign']],
  admin: [['Setup', 'aHome'], ['Audit', 'aAudit']],
  owner: [['Overview', 'oHome'], ['Reports', 'oReport']]
};
const TITLES = { pick: 'Demo: open as', noAccess: 'GS House Manager', sHome: 'My tasks', task: 'Task', list: '', form: '', mHome: 'Home', mAlert: 'Alert', mRound: 'Inspection round', mVerify: 'To verify', mInspect: 'Inspect', mChecklists: 'Checklists', mRun: 'Checklist', mGenerator: 'Generator', mClasses: "Children's classes", mAssign: 'Assign', fHome: 'My jobs', dHome: 'My trips', dTrip: 'Trip', secHome: 'Expected visitors', aHome: 'Setup', aFreq: 'Frequencies', aStaff: 'Staff and roles', aRooms: 'Rooms and assets', aException: 'Exceptions', aEsc: 'Escalation', aAudit: 'Audit history', oHome: 'Overview', oReport: 'Reports' };
const SCREENS = Object.keys(TITLES);
const TAB_SCREENS = ['sHome', 'mHome', 'mChecklists', 'mAssign', 'aHome', 'aAudit', 'oHome', 'oReport', 'fHome', 'dHome', 'secHome', 'pick', 'noAccess'];
const FLOORS = ['Ground floor', 'First floor', 'Second floor', 'Third floor', 'Stairs and lift', 'Outside'];
const OPEN = ['todo', 'accepted', 'rework'];
const PILL = { todo: ['To do', '#F3F4F6', '#374151'], accepted: ['Accepted', '#DBEAFE', '#1E40AF'], done: ['Waiting check', '#FEF3C7', '#92400E'], verified: ['Verified', '#DCFCE7', '#166534'], rework: ['Rework', '#FEE2E2', '#991B1B'], overdue: ['Overdue', '#FEE2E2', '#991B1B'], skipped: ['Skipped (N/A)', '#F3F4F6', '#374151'], declined: ['Rejected', '#FEE2E2', '#991B1B'], rejected: ['Superseded', '#F3F4F6', '#374151'] };
const CHECKLISTS = [
  ['Daily', ['M Square morning (6:30–8:00)', 'Staff attendance and cover', 'Kitchen and meals', 'Laundry', 'Utilities', 'End-of-day review']],
  ['Daily or event', ['Family transport', 'Maintenance log', 'Generator', 'Provisions']],
  ['Event-based', ['Guest reception', 'Security coordination', 'Vendor and expenses', 'Family travel and return']],
  ['Weekly', ['Preventive servicing']],
  ['Per class', ["Children's classes"]]
];
const CLASS_ST = ['Scheduled', 'Attended', 'Missed', 'Cancelled', 'Planned absence'];
const pillStyle = (bg, fg) => 'font-size:11px;font-weight:600;background:' + bg + ';color:' + fg + ';padding:4px 8px;border-radius:999px;white-space:nowrap';
const nameOf = (id) => (USERS.find((u) => u.id === id) || { name: id }).name;
const keyOf = (t) => (t.overdue && OPEN.indexOf(t.status) >= 0 ? 'overdue' : t.status);
const pillOf = (t) => { const p = PILL[keyOf(t)] || PILL.todo; return { pill: pillStyle(p[1], p[2]), pillText: p[0] }; };
const rt = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
const uid = (p) => p + Date.now().toString(36) + Math.floor(Math.random() * 1000).toString(36);
const NAV_KEYS = ['screen', 'taskId', 'list', 'alertId', 'form', 'fv', 'roundFloor', 'tripId'];

class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.stack = [];
    this.state = {
      user: null, screen: 'pick', taskId: null, alertId: null, tripId: null, list: null, form: null, fv: {}, roundFloor: null,
      rejectReason: null, note: '', toast: '', fuelInput: '', fuel: '[35%] at 07:10', threshold: 40,
      run: '', runChecks: [false, false, false], freqEdit: null, newFreq: null, freqReason: '', exTask: null, exReason: null, weekly: false, reqReason: {},
      done: { 'M Square morning (6:30–8:00)': '07:45' },
      tasks: [
        { id: 't1', kind: 'hk', floor: 'First floor', room: 'Master bedroom', title: 'Clean sofa and chairs', freq: 'Every 7 days · fixed', due: '12:00', who: 'u1', status: 'todo' },
        { id: 't2', kind: 'hk', floor: 'First floor', room: 'Master bedroom', title: 'Floor mop', freq: 'Daily', due: '11:00', who: 'u1', status: 'accepted', acceptedAt: '10:41', draft: [] },
        { id: 't3', kind: 'hk', floor: 'First floor', room: 'Bathroom 1F', title: 'Bathroom clean', freq: 'Daily', due: '11:00', who: 'u1', status: 'done', doneAt: '10:42', photos: [] },
        { id: 't4', kind: 'hk', floor: 'First floor', room: 'Bathroom 1F', title: 'Shower glass', freq: 'Weekly', due: '13:00', who: 'u1', status: 'rework', reason: 'Not clean: water marks', fails: 1 },
        { id: 't5', kind: 'hk', floor: 'Second floor', room: 'Guest bedroom', title: 'Mattress', freq: 'Every 14 days · fixed', due: '15:00', who: 'u1', status: 'todo' },
        { id: 't6', kind: 'hk', floor: 'Ground floor', room: 'Living room', title: 'Door glass', freq: 'Every 3 days · fixed', due: '10:00', who: 'u2', status: 'done', doneAt: '09:55', photos: [] },
        { id: 't7', kind: 'hk', floor: 'Ground floor', room: 'Kitchen', title: 'Kitchen clean', freq: 'Daily', due: '09:00', who: 'u2', status: 'verified' },
        { id: 't8', kind: 'hk', floor: 'Stairs and lift', room: 'Main stairs', title: 'Stairs and lift touch points', freq: 'Daily', due: 'yesterday', who: 'u2', status: 'todo', overdue: true },
        { id: 't9', kind: 'hk', floor: 'Third floor', room: 'Terrace', title: 'Terrace sweep', freq: 'Daily', due: '10:30', who: 'u2', status: 'todo' },
        { id: 't10', kind: 'hk', floor: 'Ground floor', room: 'Living room', title: 'Sofa vacuum', freq: 'Every 7 days · fixed', due: '11:00', who: 'u2', status: 'todo' },
        { id: 't11', kind: 'hk', floor: 'Second floor', room: 'Guest bedroom', title: 'Floor mop', freq: 'Daily', due: '12:00', who: 'u2', status: 'todo' },
        { id: 't12', kind: 'hk', floor: 'Third floor', room: 'Terrace', title: 'Drain cleaning', freq: 'Weekly', due: '09:00', who: 'u2', status: 'todo', overdue: true },
        { id: 't13', kind: 'hk', floor: 'Outside', room: 'Porch', title: 'Sweep and wash', freq: 'Daily', due: '08:30', who: 'u2', status: 'verified' },
        { id: 'f1', kind: 'fac', floor: 'Ground floor', room: 'Guest bath', title: 'Fix tap leaking under the sink', freq: 'Repair job', due: 'today', who: 'f1', status: 'todo' },
        { id: 'f2', kind: 'fac', floor: 'Second floor', room: 'Guest bedroom', title: 'AC servicing', freq: 'Servicing', due: 'today', who: 'f1', status: 'todo' }
      ],
      trips: [
        { id: 'tr1', driver: 'd1', name: 'School drop', pick: '07:40 · [Pick-up point]', drop: '08:10 · [Drop point]', type: 'Pick-up and drop', times: {}, completed: null, notes: [] },
        { id: 'tr2', driver: 'd1', name: 'Class drop · Music', pick: '16:30 · [Home]', drop: '16:50 · [Class venue]', type: 'Drop only', times: {}, completed: null, notes: [] }
      ],
      visitors: [{ id: 'v1', time: '11:30', gate: 'Service gate', name: '[Vendor name]', purpose: 'AC servicing', vehicle: '[Vehicle no.]', ackAt: null, arrivedAt: null, leftAt: null, issues: [] }],
      classes: [
        { id: 'c1', child: '[Child 1]', cls: 'Music', time: '17:00', venue: '[Class venue]', status: 'Scheduled', trip: 'tr2' },
        { id: 'c2', child: '[Child 2]', cls: 'Swimming', time: '18:00', venue: '[Pool]', status: 'Planned absence', trip: null }
      ],
      alerts: [{ id: 'a0', text: 'Generator fuel below threshold', sub: 'Last reading 07:10', level: 'red', status: 'open', taskId: null }],
      exRequests: [],
      audit: [{ t: '9 Dec 18:30', who: 'Admin', text: 'approved skip: Terrace sweep (guest present)' }],
      freqs: [
        { id: 'q1', name: 'Sofas and upholstered chairs', freq: 'Every 7 days', fixed: true },
        { id: 'q2', name: 'Mattresses', freq: 'Every 14 days', fixed: true },
        { id: 'q3', name: 'All door glass', freq: 'Every 3 days', fixed: true },
        { id: 'q4', name: 'Shower glass', freq: 'Weekly', fixed: false },
        { id: 'q5', name: 'Skirting', freq: 'Weekly', fixed: false },
        { id: 'q6', name: 'Curtains', freq: 'Monthly', fixed: false },
        { id: 'q7', name: 'Pest check', freq: 'Quarterly', fixed: false }
      ]
    };
  }

  // ---------- navigation ----------
  me() { return USERS.find((u) => u.id === this.state.user) || null; }
  snap() { const o = {}; NAV_KEYS.forEach((k) => { o[k] = this.state[k]; }); return o; }
  nav(screen, extra) { this.stack.push(this.snap()); this.setState(Object.assign({ screen: screen, toast: '' }, extra || {})); }
  go(screen, extra) { this.stack = []; this.setState(Object.assign({ screen: screen, toast: '' }, extra || {})); }  // reset (tabs/home)
  goBack(extra) { const s = this.stack.pop(); if (s) this.setState(Object.assign({ toast: '' }, s, extra || {})); else this.go(HOME[(this.me() || {}).role] || 'pick', extra); }
  // ---------- helpers ----------
  log(text) { const me = this.me(); return [{ t: '10 Dec ' + rt(), who: me ? me.name : '', text: text }].concat(this.state.audit); }
  upd(id, patch) { return this.state.tasks.map((t) => (t.id === id ? Object.assign({}, t, patch) : t)); }
  addAlert(text, sub, level, taskId) { return [{ id: uid('a'), text: text, sub: sub, level: level, status: 'open', taskId: taskId || null }].concat(this.state.alerts); }
  chips(list, cur, key) { return list.map((x) => ({ label: x, cls: cur === x ? 'chipOn' : 'chip', pick: () => this.setState({ [key]: x }) })); }
  fchips(group, list) { const cur = this.state.fv[group]; return list.map((x) => ({ label: x, cls: cur === x ? 'chipOn' : 'chip', pick: () => this.setState({ fv: Object.assign({}, this.state.fv, { [group]: x }) }) })); }
  fset(k, val) { this.setState({ fv: Object.assign({}, this.state.fv, { [k]: val }) }); }
  openForm(kind, ctx, fv) { this.nav('form', { form: Object.assign({ kind: kind }, ctx || {}), fv: fv || {} }); }
  taskOpen(t) { const role = (this.me() || {}).role; this.nav(role === 'manager' && t.status === 'done' ? 'mInspect' : 'task', { taskId: t.id, rejectReason: null, note: '' }); }
  alertOpen(a) { this.nav('mAlert', { alertId: a.id }); }
  setList(kind, extra) { this.nav('list', { list: Object.assign({ kind: kind }, extra || {}) }); }

  // ---------- actions ----------
  accept(t) { this.setState({ tasks: this.upd(t.id, { status: 'accepted', acceptedAt: rt(), draft: t.draft || [] }), audit: this.log('accepted: ' + t.title), toast: 'Accepted at ' + rt() + '.' }); }
  addPhotos(t, files) {
    const urls = Array.prototype.map.call(files || [], (f) => URL.createObjectURL(f));
    if (urls.length) this.setState({ tasks: this.upd(t.id, { draft: (t.draft || []).concat(urls) }), toast: urls.length + ' photo(s) added.' });
  }
  removePhoto(t, i) { this.setState({ tasks: this.upd(t.id, { draft: (t.draft || []).filter((_, j) => j !== i) }) }); }
  markDone(t) {
    const n = (t.draft || []).length;
    if (t.kind === 'hk' && n === 0) { this.setState({ toast: 'Add at least one photo before marking done.' }); return; }
    this.go(t.kind === 'fac' ? 'fHome' : 'sHome', { tasks: this.upd(t.id, { status: 'done', doneAt: rt(), photos: t.draft || [], draft: [] }), audit: this.log('marked done: ' + t.title), toast: 'Sent to the House Manager to check.' });
  }
  reject(t) {
    const r = this.state.rejectReason;
    if (!r) { this.setState({ toast: 'Pick a reason first. The server refuses a rejection without one.' }); return; }
    const fails = (t.fails || 0) + 1;
    const rw = Object.assign({}, t, { id: t.id + 'r' + fails, status: 'rework', reason: r + (this.state.note ? ': ' + this.state.note : ''), reworkOf: t.id, fails: fails, doneAt: null, photos: [], draft: [] });
    let alerts = this.state.alerts;
    if (fails >= 2) alerts = [{ id: uid('a'), text: 'Repeated failure: ' + t.title, sub: t.room + ' · rejected ' + fails + ' times', level: 'red', status: 'open', taskId: t.id }].concat(alerts);
    this.goBack({ tasks: this.upd(t.id, { status: 'rejected' }).concat([rw]), alerts: alerts, audit: this.log('rejected ' + t.title + ' (' + r + '); rework created'), rejectReason: null, note: '', toast: 'Rejected. Rework sent to ' + nameOf(t.who) + '.' });
  }

  formSpec() {
    const st = this.state, f = st.form || {}, fv = st.fv, me = this.me() || {};
    const fld = (id, label, type, ph) => ({ label: label, type: type || 'text', ph: ph || '', value: fv[id] || '', on: (e) => this.fset(id, e.target.value) });
    const drivers = USERS.filter((u) => u.role === 'driver').map((u) => u.name);
    if (f.kind === 'trip') return { title: 'Assign a trip', intro: 'Sent to the driver privately. Time, route and who is travelling.', groups: [{ label: 'Driver', chips: this.fchips('driver', drivers) }, { label: 'Trip type', chips: this.fchips('type', ['Pick-up and drop', 'Drop only', 'Pick-up only']) }], fields: [fld('time', 'Pick-up time', 'time'), fld('pick', 'Pick-up point', 'text', 'e.g. Home'), fld('drop', 'Drop point', 'text', 'e.g. School'), fld('who', 'Who is travelling', 'text', 'e.g. Child 1'), fld('notes', 'Notes (optional)', 'text')], submit: 'Send to driver',
      go: () => { if (!fv.driver || !fv.time || !fv.pick || !fv.drop) { this.setState({ toast: 'Pick a driver and fill time, pick-up and drop.' }); return; }
        const d = USERS.find((u) => u.name === fv.driver); const tr = { id: uid('tr'), driver: d.id, name: (fv.who ? fv.who + ' · ' : '') + fv.pick + ' → ' + fv.drop, pick: fv.time + ' · ' + fv.pick, drop: fv.drop, type: fv.type || 'Pick-up and drop', times: {}, completed: null, notes: [], sent: rt() };
        this.goBack({ trips: this.state.trips.concat([tr]), audit: this.log('assigned trip to ' + fv.driver + ': ' + tr.name), toast: 'Trip sent to ' + fv.driver + '.' }); } };
    if (f.kind === 'visitor') return { title: 'Visitor notice', intro: 'Goes to Security privately. Family plans and children are never shared.', groups: [{ label: 'Gate', chips: this.fchips('gate', ['Gate 1', 'Gate 2', 'Service gate']) }], fields: [fld('name', 'Visitor name', 'text'), fld('purpose', 'Purpose of visit', 'text', 'e.g. AC servicing'), fld('time', 'Expected arrival', 'time'), fld('vehicle', 'Vehicle number', 'text', 'e.g. KA-09-MX-4410'), fld('notes', 'Entry instruction (optional)', 'text')], submit: 'Send to Security',
      go: () => { if (!(fv.name || '').trim() || !fv.time) { this.setState({ toast: 'Enter the visitor name and arrival time.' }); return; }
        const v = { id: uid('v'), time: fv.time, gate: fv.gate || 'Gate 1', name: fv.name, purpose: fv.purpose || '—', vehicle: fv.vehicle || '—', notes: fv.notes || '', ackAt: null, arrivedAt: null, leftAt: null, issues: [], sent: rt() };
        this.goBack({ visitors: this.state.visitors.concat([v]), alerts: this.addAlert('Visitor expected ' + v.time + ' · ' + v.name, 'Sent privately to Security', 'amber'), audit: this.log('sent visitor notice to Security: ' + v.name), toast: 'Sent privately to Security.' }); } };
    if (f.kind === 'issue') return { title: 'Report an issue', intro: '', groups: [{ label: "What's the issue?", chips: this.fchips('type', ['Damage', 'Supplies needed', 'Room occupied', 'Safety hazard', 'Other']) }], fields: [fld('room', 'Room or area', 'text', 'e.g. Bathroom 1F'), fld('note', 'Describe (required for Other)', 'text')], submit: 'Send to House Manager', note: 'Safety hazards are sent as urgent alerts.',
      go: () => { if (!fv.type) { this.setState({ toast: 'Pick what the issue is.' }); return; } if (fv.type === 'Other' && !(fv.note || '').trim()) { this.setState({ toast: 'Describe the issue.' }); return; }
        const red = fv.type === 'Safety hazard';
        this.goBack({ alerts: this.addAlert(fv.type + ' reported' + (fv.note ? ': ' + fv.note : ''), (fv.room || f.room || 'No room given') + ' · by ' + nameOf(st.user), red ? 'red' : 'amber', f.taskId), audit: this.log('reported issue: ' + fv.type), toast: red ? 'Sent to the House Manager as urgent.' : 'Sent to the House Manager.' }); } };
    if (f.kind === 'reject') return { title: 'Reject job', intro: 'Say why you cannot do this job. The House Manager is told.', groups: [], fields: [fld('why', 'Reason (required)', 'text', 'e.g. Part not in stock')], submit: 'Send reason',
      go: () => { if (!(fv.why || '').trim()) { this.setState({ toast: 'A reason is required.' }); return; }
        const t = st.tasks.find((x) => x.id === f.taskId); this.goBack({ tasks: this.upd(t.id, { status: 'declined', declineReason: fv.why }), alerts: this.addAlert('Facilities rejected: ' + t.title, 'Reason: ' + fv.why, 'amber', t.id), audit: this.log('rejected job: ' + t.title + ' (' + fv.why + ')'), toast: 'Sent to the House Manager.' }); } };
    if (f.kind === 'problem') return { title: 'Report a problem', intro: 'Goes to the House Manager and is saved in this trip’s notes.', groups: [{ label: 'What happened?', chips: this.fchips('type', ['Delayed', 'Child not at pick-up point', 'Vehicle problem', 'Other']) }], fields: [fld('note', 'Note (required)', 'text', 'What is happening?')], submit: 'Send',
      go: () => { if (!fv.type || !(fv.note || '').trim()) { this.setState({ toast: 'Pick a type and write a short note.' }); return; }
        const tr = st.trips.find((x) => x.id === f.tripId); const red = fv.type === 'Child not at pick-up point' || fv.type === 'Vehicle problem';
        this.goBack({ trips: st.trips.map((x) => (x.id === tr.id ? Object.assign({}, x, { notes: x.notes.concat([{ t: rt(), kind: fv.type, text: fv.note }]) }) : x)), alerts: this.addAlert((red ? 'Urgent · ' : 'Driver · ') + fv.type, tr.name + ' · ' + fv.note, red ? 'red' : 'amber'), audit: this.log(tr.name + ' problem: ' + fv.type + ' (' + fv.note + ')'), toast: red ? 'Urgent alert sent to the House Manager.' : 'Sent to the House Manager.' }); } };
    if (f.kind === 'secIssue') return { title: 'Report an issue', intro: 'Sent to the House Manager as an urgent alert.', groups: [{ label: 'Type', chips: this.fchips('type', ['Access problem', 'Unknown person', 'Vehicle', 'Other']) }], fields: [fld('note', 'Describe (required)', 'text')], submit: 'Send urgent alert',
      go: () => { if (!fv.type || !(fv.note || '').trim()) { this.setState({ toast: 'Pick a type and describe it.' }); return; }
        const vid = f.visitorId; this.goBack({ visitors: st.visitors.map((x) => (x.id === vid ? Object.assign({}, x, { issues: x.issues.concat([rt() + ' ' + fv.type + ': ' + fv.note]) }) : x)), alerts: this.addAlert('Security: ' + fv.type, fv.note, 'red'), audit: this.log('security issue: ' + fv.type + ' (' + fv.note + ')'), toast: 'Urgent alert sent to the House Manager.' }); } };
    return { title: '', intro: '', groups: [], fields: [], submit: 'OK', go: () => this.goBack() };
  }

  renderVals() {
    const st = this.state, me = this.me(), role = me ? me.role : null, scr = st.screen;
    const v = {};
    SCREENS.forEach((s) => { v['is_' + s] = s === scr; });
    const fs = scr === 'form' ? this.formSpec() : null;
    const task0 = st.tasks.find((t) => t.id === st.taskId) || {};
    const live = st.tasks.filter((t) => t.status !== 'rejected');
    const hk = live.filter((t) => t.kind === 'hk');
    const alertsOpen = st.alerts.filter((a) => a.status !== 'resolved');

    // ----- list screen spec -----
    let listTitle = '', listIntro = '', listRows = [];
    const L = st.list || {};
    const taskRow = (t) => Object.assign({ title: t.title, sub: t.floor + ' › ' + t.room + ' · ' + nameOf(t.who) + ' · due ' + t.due, open: () => this.taskOpen(t) }, pillOf(t));
    if (scr === 'list') {
      if (L.kind === 'due') { listTitle = 'Due today'; listIntro = 'All tasks scheduled for today, every floor.'; listRows = live.filter((t) => t.status !== 'skipped' && t.kind === 'hk').map(taskRow); }
      else if (L.kind === 'wait') { listTitle = 'To verify'; listIntro = 'Marked done. Nothing closes until you verify it.'; listRows = live.filter((t) => t.status === 'done').map(taskRow); }
      else if (L.kind === 'over') { listTitle = 'Overdue'; listIntro = 'Open and past due.'; listRows = live.filter((t) => keyOf(t) === 'overdue').map(taskRow); }
      else if (L.kind === 'rework') { listTitle = 'Rework'; listIntro = 'Rejected and sent back to staff.'; listRows = live.filter((t) => t.status === 'rework').map(taskRow); }
      else if (L.kind === 'new') { listTitle = 'New alerts'; listIntro = 'Issues and alerts waiting for you.'; listRows = alertsOpen.map((a) => ({ title: a.text, sub: a.sub, pill: pillStyle(a.level === 'red' ? '#FEE2E2' : '#FEF3C7', a.level === 'red' ? '#991B1B' : '#92400E'), pillText: a.status === 'open' ? 'New' : a.status, open: () => this.alertOpen(a) })); }
      else if (L.kind === 'floor') {
        listTitle = L.fl; listIntro = 'Rooms on this floor. Tap a room to see its tasks.';
        listRows = Array.from(new Set(hk.filter((t) => t.floor === L.fl).map((t) => t.room))).map((rm) => { const ts = hk.filter((t) => t.floor === L.fl && t.room === rm && t.status !== 'skipped'); const n = ts.filter((t) => t.status === 'verified').length; return { title: rm, sub: ts.length + ' tasks · ' + n + ' verified', pill: pillStyle(n === ts.length ? '#DCFCE7' : '#F3F4F6', n === ts.length ? '#166534' : '#374151'), pillText: n + ' / ' + ts.length, open: () => this.setList('room', { fl: L.fl, room: rm }) }; });
      } else if (L.kind === 'room') { listTitle = L.room; listIntro = L.fl + ' › ' + L.room + ' · tasks'; listRows = hk.filter((t) => t.floor === L.fl && t.room === L.room).map(taskRow); }
    }
    v.listIntro = listIntro; v.listRows = listRows; v.listEmpty = listRows.length === 0;

    v.title = scr === 'list' ? listTitle : (scr === 'form' ? fs.title : (TITLES[scr] || ''));
    v.hasBack = this.stack.length > 0 && TAB_SCREENS.indexOf(scr) < 0;
    v.goBack = () => this.goBack();
    v.notPick = scr !== 'pick';
    v.switchUser = () => this.go('pick', { user: null });
    v.showRole = !!me && scr !== 'pick';
    v.meName = me ? me.name : ''; v.roleLabel = me ? me.roleLabel : '';
    const rc = ROLE_COL[role] || ROLE_COL.none; v.rolePill = pillStyle(rc[0], rc[1]);
    v.toast = st.toast; v.hasToast = !!st.toast;
    const tabs = (TABS[role] || []);
    v.hasTabs = tabs.length > 0 && scr !== 'pick';
    v.tabBar = 'flex-shrink:0;height:60px;background:#fff;border-top:1px solid #E3E5E8;display:grid;grid-template-columns:repeat(' + Math.max(tabs.length, 1) + ',minmax(0,1fr))';
    v.tabs = tabs.map((t) => ({ label: t[0], go: () => this.go(t[1]), style: 'border:0;background:none;font-size:12px;font-family:inherit;' + (scr === t[1] ? 'font-weight:600;color:#2563EB' : 'color:#4B5563') }));
    v.pickRows = USERS.map((u) => { const c = ROLE_COL[u.role]; return { name: u.name, role: u.roleLabel, pill: pillStyle(c[0], c[1]), open: () => this.go(HOME[u.role], { user: u.id }) }; });

    // ----- generic form -----
    v.fmIntro = fs ? fs.intro : ''; v.fmGroups = fs ? fs.groups : []; v.fmFields = fs ? fs.fields : []; v.fmSubmitLabel = fs ? fs.submit : ''; v.fmSubmit = fs ? fs.go : () => {}; v.fmNote = fs ? (fs.note || '') : '';

    // ----- staff -----
    const rowOf = (t) => Object.assign({ title: t.title, sub: t.status === 'rework' ? 'Rework · ' + t.reason : (t.status === 'accepted' ? 'Accepted ' + (t.acceptedAt || '') : t.freq + ' · ' + (t.status === 'done' ? 'done ' + t.doneAt : 'due ' + t.due)), open: () => this.taskOpen(t) }, pillOf(t));
    const mine = live.filter((t) => t.who === st.user && t.kind === 'hk' && t.status !== 'skipped');
    v.sTodo = mine.filter((t) => t.status === 'todo' || t.status === 'accepted').length;
    v.sWait = mine.filter((t) => t.status === 'done').length;
    v.sRework = mine.filter((t) => t.status === 'rework').length;
    v.myFloors = FLOORS.map((f) => { const rows = mine.filter((t) => t.floor === f).map(rowOf); return { name: f, count: rows.length + (rows.length === 1 ? ' task' : ' tasks'), rows: rows }; }).filter((f) => f.rows.length);
    v.myEmpty = mine.length === 0;
    v.goIssue0 = () => this.openForm('issue', {}, {});
    const jobs = live.filter((t) => t.who === st.user && t.kind === 'fac');
    v.jobRows = jobs.map(rowOf); v.jobsEmpty = jobs.length === 0;

    // ----- task detail -----
    const c = task0, isFac = c.kind === 'fac', actor = role === 'staff' || role === 'facilities';
    v.cCrumb = (c.floor || '') + ' › ' + (c.room || ''); v.cTitle = c.title || ''; v.cFreq = c.freq || ''; v.cDue = c.due || ''; v.cDoneAt = c.doneAt || '';
    const cp = c.id ? pillOf(c) : { pill: '', pillText: '' }; v.cPill = cp.pill; v.cPillText = cp.pillText;
    v.cHasReason = c.status === 'rework'; v.cReason = c.reason || '';
    v.cIsFac = isFac;
    v.cShowAccept = actor && (c.status === 'todo' || c.status === 'rework');
    v.cIsAccepted = actor && c.status === 'accepted';
    v.cAcceptedAt = c.acceptedAt || '';
    const draft = c.draft || [];
    v.cNextHint = isFac ? 'Fix it, then tap Mark done (photo optional).' : 'Add your photos, then tap Mark done.';
    v.photoTitle = isFac ? 'Photos (optional)' : 'Photos (' + draft.length + ') · required';
    v.cPhotos = draft.map((src, i) => ({ src: src, remove: () => this.removePhoto(c, i) }));
    v.photoBtn = draft.length ? 'Add another photo' : 'Take photo';
    v.photoHint = isFac ? 'Opens the camera. Tap a photo to remove it.' : (draft.length ? 'Tap a photo to remove it. Add more if needed.' : 'Opens the camera. Add as many as needed.');
    v.onPhotos = (e) => { this.addPhotos(c, e.target.files); try { e.target.value = ''; } catch (x) {} };
    v.doneCls = (isFac || draft.length) ? 'btn' : 'btn dis';
    v.cIsWaiting = c.status === 'done' && actor; v.cIsVerified = c.status === 'verified' && actor;
    v.cIsDeclined = c.status === 'declined'; v.cDeclineReason = c.declineReason || '';
    v.cCanReport = role === 'staff' && OPEN.indexOf(c.status) >= 0;
    v.cBy = nameOf(c.who);
    v.doAccept = () => this.accept(c); v.doDone = () => this.markDone(c);
    v.doReject = () => this.openForm('reject', { taskId: c.id }, {});
    v.goIssue = () => this.openForm('issue', { room: c.room, taskId: c.id }, {});

    // ----- manager home -----
    v.mDue = hk.filter((t) => t.status !== 'skipped').length;
    v.mWait = live.filter((t) => t.status === 'done').length;
    v.mOver = live.filter((t) => keyOf(t) === 'overdue').length;
    v.mRework = live.filter((t) => t.status === 'rework').length;
    v.mNew = alertsOpen.filter((a) => a.status === 'open').length;
    v.goDue = () => this.setList('due'); v.goWait = () => this.setList('wait'); v.goOver = () => this.setList('over'); v.goRework = () => this.setList('rework'); v.goNew = () => this.setList('new');
    v.alertRows = alertsOpen.slice(0, 6).map((a) => ({ text: a.text, sub: a.sub, status: a.status === 'open' ? 'Open' : a.status, dot: 'width:8px;height:8px;border-radius:50%;margin-top:6px;flex-shrink:0;background:' + (a.level === 'red' ? '#B91C1C' : '#D97706'), open: () => this.alertOpen(a) }));
    v.noAlerts = alertsOpen.length === 0;
    v.floorProg = FLOORS.slice(0, 5).map((f) => {
      const ft = hk.filter((t) => t.floor === f && t.status !== 'skipped'); const n = ft.filter((t) => t.status === 'verified').length; const all = ft.length > 0 && n === ft.length;
      return { name: f, label: ft.length === 0 ? 'No tasks today' : (all ? 'Complete' : n + ' / ' + ft.length), labelStyle: all ? 'color:#166534;font-weight:600' : 'color:#4B5563', bar: 'display:block;height:6px;border-radius:3px;width:' + (ft.length ? Math.round(n / ft.length * 100) : 0) + '%;background:' + (all ? '#16A34A' : '#2563EB'), open: () => this.setList('floor', { fl: f }) };
    });
    v.goRound = () => this.nav('mRound', { roundFloor: null });

    // ----- alert detail -----
    const al = st.alerts.find((a) => a.id === st.alertId) || {};
    v.alText = al.text || ''; v.alSub = al.sub || '';
    v.alStatus = al.status === 'open' ? 'Open' : (al.status === 'ack' ? 'Acknowledged' : (al.status === 'admin' ? 'Sent to Admin' : (al.status === 'resolved' ? 'Resolved' : al.status || '')));
    v.alPill = pillStyle(al.level === 'red' ? '#FEE2E2' : '#FEF3C7', al.level === 'red' ? '#991B1B' : '#92400E');
    v.alHasTask = !!al.taskId && !!st.tasks.find((t) => t.id === al.taskId);
    v.alOpenTask = () => { const t = st.tasks.find((x) => x.id === al.taskId); if (t) this.taskOpen(t); };
    v.alCanAck = al.status === 'open';
    v.alCanRequest = al.status === 'open' || al.status === 'ack';
    v.alCanResolve = al.status !== 'resolved';
    const setAl = (patch, msg, auditText) => this.setState({ alerts: st.alerts.map((a) => (a.id === al.id ? Object.assign({}, a, patch) : a)), toast: msg, audit: auditText ? this.log(auditText) : st.audit });
    v.alAck = () => setAl({ status: 'ack' }, 'Acknowledged.', 'acknowledged alert: ' + al.text);
    v.alResolve = () => { this.goBack({ alerts: st.alerts.map((a) => (a.id === al.id ? Object.assign({}, a, { status: 'resolved' }) : a)), audit: this.log('resolved alert: ' + al.text), toast: 'Resolved.' }); };
    v.alRequest = () => this.setState({ alerts: st.alerts.map((a) => (a.id === al.id ? Object.assign({}, a, { status: 'admin' }) : a)), exRequests: st.exRequests.concat([{ id: uid('q'), text: al.text, sub: al.sub, by: 'House Manager', at: rt(), status: 'pending', alertId: al.id }]), audit: this.log('requested exception from Admin: ' + al.text), toast: 'Sent to the Admin to approve or decline.' });

    // ----- inspection round / verify -----
    v.roundRows = FLOORS.map((f) => { const n = live.filter((t) => t.floor === f && t.status === 'done').length; return { name: f, pill: pillStyle(n ? '#FEF3C7' : '#DCFCE7', n ? '#92400E' : '#166534'), pillText: n ? n + ' to verify' : 'Nothing waiting', open: () => this.nav('mVerify', { roundFloor: f }) }; });
    const queueTasks = live.filter((t) => t.status === 'done' && (!st.roundFloor || t.floor === st.roundFloor));
    v.verifyIntro = st.roundFloor ? st.roundFloor + ' · marked done by staff or facilities. Nothing closes until you verify it.' : 'Marked done by staff or facilities. Nothing closes until you verify it.';
    v.queue = queueTasks.map((t) => ({ title: t.title, sub: t.room + ' · ' + nameOf(t.who) + ' · ' + t.doneAt, tag: t.kind === 'fac' ? 'Facilities' : 'Housekeeping', open: () => this.taskOpen(t) }));
    v.queueEmpty = v.queue.length === 0;
    v.emptyMsg = st.roundFloor ? st.roundFloor + ' is checked. Move to the next floor.' : 'Nothing waiting. Everything marked done has been checked.';
    v.nextFloor = () => this.goBack({ roundFloor: null, toast: (st.roundFloor || 'Floor') + ' complete.' });
    v.cHasPhotos = (c.photos || []).length > 0; v.cNoPhotos = !v.cHasPhotos;
    if (scr === 'mInspect') v.cPhotos = (c.photos || []).map((src) => ({ src: src }));
    v.reasonChips = this.chips(['Not clean', 'Area missed', 'Wrong method', 'Damaged', 'Other'], st.rejectReason, 'rejectReason');
    v.note = st.note; v.onNote = (e) => this.setState({ note: e.target.value });
    v.doVerify = () => this.goBack({ tasks: this.upd(c.id, { status: 'verified' }), audit: this.log('verified: ' + c.title), toast: 'Verified and closed.' });
    v.doReject2 = () => this.reject(c);

    // ----- checklists -----
    const shortName = (n) => n;
    v.checkGroups = CHECKLISTS.map((g) => ({ group: g[0], items: g[1].map((n) => ({ name: n, mark: st.done[n] ? '✓' : '○', doneAt: st.done[n] ? 'Done ' + st.done[n] : '', open: () => {
      if (n === 'Generator') this.nav('mGenerator', { fuelInput: '' });
      else if (n === "Children's classes") this.nav('mClasses');
      else if (n === 'Guest reception') this.openForm('visitor', {}, {});
      else this.nav('mRun', { run: n, runChecks: [false, false, false], note: '' });
    } })) }));
    v.runName = st.run;
    v.runItems = [0, 1, 2].map((i) => ({ label: '[Item ' + (i + 1) + ' of ' + st.run + ']', checked: st.runChecks[i], toggle: () => { const rc2 = st.runChecks.slice(); rc2[i] = !rc2[i]; this.setState({ runChecks: rc2 }); } }));
    v.saveRun = () => this.goBack({ done: Object.assign({}, st.done, { [st.run]: rt() }), audit: this.log('completed checklist: ' + st.run + (st.note ? ' (note: ' + st.note + ')' : '')), note: '', toast: st.run + ' submitted ✓' });
    v.fuel = st.fuel; v.threshold = st.threshold; v.fuelInput = st.fuelInput;
    v.onFuel = (e) => this.setState({ fuelInput: e.target.value });
    v.saveFuel = () => {
      const n = parseFloat(st.fuelInput);
      if (isNaN(n)) { this.setState({ toast: 'Type the reading as a number.' }); return; }
      const low = n < st.threshold, at = rt();
      this.goBack({ fuel: n + '% at ' + at, fuelInput: '', done: Object.assign({}, st.done, { Generator: at }), alerts: low ? this.addAlert('Generator fuel low: ' + n + '%', 'Reading at ' + at, 'red') : st.alerts, audit: this.log('generator reading ' + n + '%'), toast: low ? 'Below threshold. Alert sent to manager and owner.' : 'Reading saved ✓' });
    };
    v.classRows = st.classes.map((cl) => { const tr = st.trips.find((x) => x.id === cl.trip);
      const transport = !tr ? 'No transport linked' : (tr.times.dropped ? 'Dropped off at ' + tr.times.dropped + ' by ' + nameOf(tr.driver) + ' (attendance not set by this)' : 'Not dropped off yet · ' + tr.drop);
      return { child: cl.child, cls: cl.cls, time: cl.time, venue: cl.venue, transport: transport, opts: CLASS_ST.map((s) => ({ label: s, cls: cl.status === s ? 'chipOn' : 'chip', pick: () => this.setState({ classes: st.classes.map((x) => (x.id === cl.id ? Object.assign({}, x, { status: s }) : x)) }) })) }; });
    v.saveClasses = () => this.goBack({ done: Object.assign({}, st.done, { "Children's classes": rt() }), audit: this.log("children's classes saved: " + st.classes.map((x) => x.cls + ' ' + x.status).join(', ')), toast: "Children's classes saved ✓" });

    // ----- assign tab -----
    v.goTripForm = () => this.openForm('trip', {}, { type: 'Pick-up and drop' });
    v.goVisitorForm = () => this.openForm('visitor', {}, { gate: 'Gate 1' });
    v.sentRows = st.trips.filter((t) => t.sent).map((t) => ({ title: 'Trip · ' + t.name, sub: nameOf(t.driver) + ' · ' + t.pick + ' · sent ' + t.sent, pill: pillStyle('#CCFBF1', '#115E59'), pillText: t.completed ? 'Completed' : 'Sent' }))
      .concat(st.visitors.filter((x) => x.sent).map((x) => ({ title: 'Visitor · ' + x.name, sub: x.gate + ' · ' + x.time + ' · sent ' + x.sent, pill: pillStyle('#E5E7EB', '#1F2937'), pillText: x.arrivedAt ? 'Arrived' : 'Sent' })));
    if (v.sentRows.length === 0) v.sentRows = [{ title: 'Nothing sent yet', sub: 'Trips and visitor notices you send appear here.', pill: '', pillText: '' }];

    // ----- driver -----
    const myTrips = st.trips.filter((t) => t.driver === st.user);
    const tripStat = (t) => (t.completed ? ['Completed', pillStyle('#DCFCE7', '#166534')] : (Object.keys(t.times).length ? ['In progress', pillStyle('#DBEAFE', '#1E40AF')] : ['Not started', pillStyle('#F3F4F6', '#374151')]));
    v.tripRows = myTrips.map((t) => { const s = tripStat(t); return { name: t.name, sub: 'Pick-up ' + t.pick + ' · ' + t.type, pill: s[1], pillText: s[0], open: () => this.nav('dTrip', { tripId: t.id }) }; });
    v.noTrips = myTrips.length === 0;
    const tr = st.trips.find((t) => t.id === st.tripId) || { times: {}, notes: [] };
    v.tName = tr.name || ''; v.tPick = tr.pick || ''; v.tDrop = tr.drop || ''; v.tType = tr.type || '';
    const STEPS = [['started', 'Started'], ['picked', 'Picked up'], ['dropped', 'Dropped off']];
    v.tSteps = STEPS.map((s) => ({ label: s[1], state: tr.times[s[0]] ? '✓ ' + tr.times[s[0]] : 'Tap to log', style: tr.times[s[0]] ? 'font-weight:600;color:#166534' : 'color:#2563EB;font-weight:600',
      tap: () => { if (tr.completed) { this.setState({ toast: 'Trip is already completed.' }); return; } if (tr.times[s[0]]) { this.setState({ toast: s[1] + ' already logged at ' + tr.times[s[0]] + '.' }); return; }
        this.setState({ trips: st.trips.map((x) => (x.id === tr.id ? Object.assign({}, x, { times: Object.assign({}, x.times, { [s[0]]: rt() }) }) : x)), audit: this.log(tr.name + ': ' + s[1].toLowerCase()), toast: s[1] + ' logged at ' + rt() + '.' }); } }));
    v.tOpen = !!tr.id && !tr.completed; v.tIsDone = !!tr.completed; v.tDoneAt = tr.completed || '';
    v.tComplete = () => { if (!tr.times.picked && !tr.times.dropped) { this.setState({ toast: 'Log Picked up or Dropped off first.' }); return; } this.goBack({ trips: st.trips.map((x) => (x.id === tr.id ? Object.assign({}, x, { completed: rt() }) : x)), audit: this.log(tr.name + ': trip completed'), toast: 'Trip completed ✓' }); };
    v.tProblem = () => this.openForm('problem', { tripId: tr.id }, {});
    v.tHasNotes = tr.notes.length > 0; v.tNotes = tr.notes;

    // ----- security -----
    v.visitorRows = st.visitors.map((x) => {
      const status = x.leftAt ? 'Left' : (x.arrivedAt ? 'Arrived' : (x.ackAt ? 'Acknowledged' : 'Expected'));
      const pill = x.leftAt ? pillStyle('#F3F4F6', '#374151') : (x.arrivedAt ? pillStyle('#DCFCE7', '#166534') : (x.ackAt ? pillStyle('#DBEAFE', '#1E40AF') : pillStyle('#FEF3C7', '#92400E')));
      const set = (patch, msg, alert) => this.setState({ visitors: st.visitors.map((y) => (y.id === x.id ? Object.assign({}, y, patch) : y)), alerts: alert ? this.addAlert(alert, x.name + ' · ' + x.gate, 'amber') : st.alerts, audit: this.log(msg + ': ' + x.name), toast: msg + ' at ' + rt() + '.' });
      const actions = [];
      if (!x.ackAt) actions.push({ label: 'Acknowledge', cls: 'btn2', go: () => set({ ackAt: rt() }, 'Acknowledged') });
      if (!x.arrivedAt) actions.push({ label: 'Arrived', cls: 'btn', go: () => set({ arrivedAt: rt(), ackAt: x.ackAt || rt() }, 'Arrived', 'Visitor arrived') });
      if (x.arrivedAt && !x.leftAt) actions.push({ label: 'Left', cls: 'btn2', go: () => set({ leftAt: rt() }, 'Left') });
      actions.push({ label: 'Report issue', cls: 'btnR', go: () => this.openForm('secIssue', { visitorId: x.id }, {}) });
      return { time: x.time, gate: x.gate, name: x.name, detail: 'Purpose: ' + (x.purpose || '—') + ' · Vehicle: ' + (x.vehicle || '—') + (x.notes ? ' · ' + x.notes : ''), status: status, pill: pill, times: [x.ackAt ? 'Acknowledged ' + x.ackAt : '', x.arrivedAt ? 'Arrived ' + x.arrivedAt : '', x.leftAt ? 'Left ' + x.leftAt : ''].filter(Boolean).join(' · ') || 'No times logged yet', hasIssues: x.issues.length > 0, issues: x.issues.join(' | '), actions: actions };
    });
    v.secIssue0 = () => this.openForm('secIssue', { visitorId: (st.visitors[0] || {}).id }, {});

    // ----- admin -----
    v.adminMenu = [['Rooms and assets', 'Import sheet', 'aRooms'], ['Tasks and frequencies', '', 'aFreq'], ['Staff and roles', '', 'aStaff'], ['Exceptions and overrides', (st.exRequests.filter((q) => q.status === 'pending').length ? st.exRequests.filter((q) => q.status === 'pending').length + ' waiting' : 'Needs reason'), 'aException'], ['Escalation and reminders', '', 'aEsc']].map((m) => ({ label: m[0], hint: m[1], open: () => this.nav(m[2], { freqEdit: null }) }));
    const fe = st.freqs.find((f) => f.id === st.freqEdit);
    v.editing = !!fe; v.editName = fe ? fe.name + ' · now ' + fe.freq : '';
    v.freqOpts = this.chips(['Weekly', 'Every 14 days', 'Monthly', 'Quarterly'], st.newFreq, 'newFreq');
    v.freqReason = st.freqReason; v.onFreqReason = (e) => this.setState({ freqReason: e.target.value });
    v.cancelEdit = () => this.setState({ freqEdit: null });
    v.saveFreq = () => {
      if (!st.freqReason.trim()) { this.setState({ toast: 'A reason is required. The server refuses changes without one.' }); return; }
      this.setState({ freqs: st.freqs.map((f) => (f.id === fe.id ? Object.assign({}, f, { freq: st.newFreq }) : f)), audit: this.log('changed ' + fe.name + ': ' + fe.freq + ' → ' + st.newFreq + ' (' + st.freqReason + ')'), freqEdit: null, freqReason: '', toast: 'Saved. Applies from the next planned cycle.' });
    };
    v.freqRows = st.freqs.map((f) => ({ name: f.name, freq: f.freq, fixed: f.fixed, notFixed: !f.fixed, edit: () => this.setState({ freqEdit: f.id, newFreq: f.freq, freqReason: '' }) }));
    v.staffRows = USERS.filter((u) => u.role !== 'none').map((u) => { const cc = ROLE_COL[u.role]; return { name: u.name, role: u.roleLabel, pill: pillStyle(cc[0], cc[1]) }; });
    v.addPerson = () => this.setState({ toast: 'Admin enters name, role and Telegram ID. The person can then open the app.' });
    v.roomRows = ['Ground floor', 'First floor', 'Second floor', 'Third floor', 'Stairs and lift', 'Terraces and outside'].map((f) => ({ name: f, count: '[n] rooms' }));
    v.importSheet = () => this.setState({ toast: 'Send the room-mapping spreadsheet in this chat to import it.' });
    v.addRoom = () => this.setState({ toast: 'Form: floor, room, type, materials, assets, cleaner, inspector, restricted notes.' });
    v.escRows = [['Reminder before deadline', '[30 min]'], ['Unverified → House Manager', '[2 h]'], ['Still unverified → Admin', '[6 h]'], ['Failed 2+ times → Owner', 'On']].map((r) => ({ label: r[0], val: r[1] }));
    v.exTaskChips = hk.filter((t) => ['todo', 'accepted'].indexOf(t.status) >= 0).map((t) => ({ label: t.title + ' · ' + t.room, cls: st.exTask === t.id ? 'chipOn' : 'chip', pick: () => this.setState({ exTask: t.id }) }));
    v.exReasonChips = this.chips(['Room occupied', 'Guest present', 'Holiday'], st.exReason, 'exReason');
    v.approveEx = () => {
      const t = st.tasks.find((x) => x.id === st.exTask);
      if (!t || !st.exReason) { this.setState({ toast: 'Pick a task and a reason.' }); return; }
      this.setState({ tasks: this.upd(t.id, { status: 'skipped' }), audit: this.log('approved skip: ' + t.title + ' (' + st.exReason + ')'), exTask: null, exReason: null, toast: 'Exception approved and logged.' });
    };
    const decide = (q, ok) => {
      const why = (st.reqReason[q.id] || '').trim();
      if (!ok && !why) { this.setState({ toast: 'A reason is required to decline.' }); return; }
      this.setState({ exRequests: st.exRequests.map((x) => (x.id === q.id ? Object.assign({}, x, { status: ok ? 'approved' : 'declined', why: why }) : x)), alerts: st.alerts.map((a) => (a.id === q.alertId ? Object.assign({}, a, { status: 'ack', sub: a.sub + ' · Admin ' + (ok ? 'approved' : 'declined') + ' exception' }) : a)), audit: this.log((ok ? 'approved' : 'declined') + ' exception: ' + q.text + (why ? ' (' + why + ')' : '')), toast: ok ? 'Approved and logged.' : 'Declined and logged.' });
    };
    v.reqRows = st.exRequests.map((q) => ({ text: q.text, sub: 'From ' + q.by + ' · ' + q.at + ' · ' + q.sub, pending: q.status === 'pending', decided: q.status !== 'pending', statusText: (q.status === 'approved' ? 'Approved' : 'Declined') + (q.why ? ': ' + q.why : ''), pill: pillStyle(q.status === 'approved' ? '#DCFCE7' : '#FEE2E2', q.status === 'approved' ? '#166534' : '#991B1B'), reason: st.reqReason[q.id] || '', onReason: (e) => this.setState({ reqReason: Object.assign({}, st.reqReason, { [q.id]: e.target.value }) }), approve: () => decide(q, true), decline: () => decide(q, false) }));
    v.noReq = st.exRequests.length === 0;
    v.auditRows = st.audit;

    // ----- owner (derived from what was actually done) -----
    const tot = hk.filter((t) => t.status !== 'skipped');
    const cnt = (arr, f) => arr.filter(f).length;
    const ver = cnt(tot, (t) => t.status === 'verified');
    v.oPct = (tot.length ? Math.round(ver / tot.length * 100) : 0) + '%';
    v.ownerEx = alertsOpen.filter((a) => a.level === 'red').map((a) => ({ text: a.text, sub: a.sub })).concat(st.exRequests.filter((q) => q.status === 'pending').map((q) => ({ text: 'Exception requested: ' + q.text, sub: 'Waiting for Admin' })));
    v.noEx = v.ownerEx.length === 0;
    v.repChips = [['Daily report', false], ['Weekly review', true]].map((r) => ({ label: r[0], cls: st.weekly === r[1] ? 'chipOn' : 'chip', pick: () => this.setState({ weekly: r[1] }) }));
    v.isWeekly = st.weekly;
    const facs = live.filter((t) => t.kind === 'fac');
    const rows = [['Tasks due', tot.length], ['Done by staff', cnt(tot, (t) => t.status === 'done' || t.status === 'verified')], ['Verified', ver], ['Overdue', cnt(live, (t) => keyOf(t) === 'overdue')], ['Rework', cnt(live, (t) => t.status === 'rework')], ['N/A (skipped)', cnt(hk, (t) => t.status === 'skipped')],
      ['Trips completed', cnt(st.trips, (t) => t.completed) + ' / ' + st.trips.length], ['Visitors arrived', cnt(st.visitors, (x) => x.arrivedAt) + ' / ' + st.visitors.length], ['Facilities jobs done', cnt(facs, (t) => t.status === 'done' || t.status === 'verified') + ' / ' + facs.length], ['Facilities jobs rejected', cnt(facs, (t) => t.status === 'declined')],
      ['Checklists submitted', Object.keys(st.done).length + ' / 16'], ['Open alerts', alertsOpen.length], ['Exceptions requested', st.exRequests.length]];
    if (st.weekly) rows.push(['Repeat failures', cnt(st.alerts, (a) => a.text.indexOf('Repeated failure') === 0)], ['Oldest overdue', (live.filter((t) => keyOf(t) === 'overdue')[0] || { title: 'none' }).title]);
    v.reportRows = rows.map((r) => ({ label: r[0], val: r[1] }));
    v.floorRows = FLOORS.map((f) => { const ft = hk.filter((t) => t.floor === f && t.status !== 'skipped'); const d = cnt(ft, (t) => t.status === 'done' || t.status === 'verified'); return { label: f, val: ft.length ? Math.round(d / ft.length * 100) + '% (' + d + '/' + ft.length + ')' : '—' }; });
    return v;
  }
}
