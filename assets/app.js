/* NovaTech prototype: shared shell (menu per role), access check, form validation, tiny state.
   No backend: the only thing kept is the chosen role and three demo flags in localStorage. */

// id -> [title, file roles (null = public), use case, user story, requirement, DFD process]
const SCREENS = {
  'login':                ['Login', null, 'Log In', 'US-02', 'FR-01, NFR-01', '1.0'],
  'client-registration':  ['Client Registration', null, 'Register Client Account', 'US-01', 'FR-01, NFR-04', '1.0'],
  'supplier-registration':['Supplier Registration', null, 'Register Supplier Account', 'US-23', 'FR-16', '7.0'],
  'project-request':      ['Project Request Form', ['client'], 'Submit Project Request', 'US-03', 'FR-02', '2.0'],
  'proposal-builder':     ['Proposal Builder', ['pm'], 'Prepare Project Proposal', 'US-04', 'FR-03', '2.0'],
  'proposal-review':      ['Proposal Review', ['client'], 'Approve Project Proposal (extended by Cancel Expired Proposal)', 'US-05, US-08, US-31', 'FR-04, FR-05, FR-22', '2.0'],
  'initial-payment':      ['Initial Payment', ['client'], 'Make Initial Payment', 'US-06', 'FR-06, NFR-02', '3.0'],
  'payment-confirmation': ['Payment Confirmation', ['client'], 'Make Initial Payment', 'US-07', 'FR-06', '3.0'],
  'project-schedule':     ['Project Schedule', ['pm'], 'Create Project Schedule', 'US-09', 'FR-07', '4.0'],
  'team-assignment':      ['Team Assignment', ['pm'], 'Assign Team Members (included in Create Project Schedule)', 'US-10', 'FR-07', '4.0'],
  'user-management':      ['User Management', ['admin'], 'Manage Users and Permissions', 'US-11', 'FR-19, NFR-01', '1.0'],
  'my-tasks':             ['My Tasks', ['engineer'], 'Update Task Progress', 'US-12', 'FR-08', '4.0'],
  'issue-report':         ['Issue Report', ['engineer'], 'Report Issue', 'US-13', 'FR-08', '4.0'],
  'milestone-overview':   ['Milestone Overview', ['pm'], 'Monitor Project Milestones', 'US-14', 'FR-09', '4.0'],
  'project-progress':     ['Project Progress', ['client'], 'View Project Progress', 'US-15', 'FR-10', '5.0'],
  'meeting-scheduler':    ['Meeting Scheduler', ['client'], 'Schedule Meeting', 'US-16', 'FR-11', '5.0'],
  'change-request-form':  ['Change Request Form', ['pm', 'engineer'], 'Create Change Request', 'US-17', 'FR-12', '5.0'],
  'change-request-list':  ['Change Request List', ['pm'], 'Create Change Request', 'US-18', 'FR-12', '5.0'],
  'impact-assessment':    ['Impact Assessment', ['pm'], 'Assess Change Impact (UC-002)', 'US-19', 'FR-13', '5.0'],
  'change-approval':      ['Change Approval', ['client'], 'Approve Change Request (extends Assess Change Impact)', 'US-20', 'FR-13, NFR-03', '5.0'],
  'project-acceptance':   ['Project Acceptance', ['client'], 'Accept Completed Project', 'US-21', 'FR-14', '6.0'],
  'rating-feedback':      ['Rating and Feedback', ['client'], 'Submit Rating and Feedback', 'US-22', 'FR-15', '6.0'],
  'supplier-approval':    ['Supplier Approval', ['admin'], 'Approve Supplier Registration', 'US-24', 'FR-16', '7.0'],
  'payment-statement':    ['Payment Statement', ['supplier'], 'View Payment Statement', 'US-26 (US-25 runs in the background)', 'FR-17, NFR-09', '7.0'],
  'supplier-payments':    ['Supplier Payments', ['finance'], 'Process Supplier Payments', 'US-27', 'FR-18, NFR-02', '7.0'],
  'financial-records':    ['Financial Records', ['finance'], 'Manage Financial Records', 'US-28', 'FR-18, NFR-03', '7.0'],
  'management-dashboard': ['Management Dashboard', ['management'], 'View Dashboards and Reports', 'US-29', 'FR-21, NFR-09', '8.0'],
  'system-settings':      ['System Settings', ['admin'], 'Configure System Settings', 'US-30', 'FR-20', '1.0'],
};

// Role -> display name, user, home screen and menu in the order of the case.
const ROLES = {
  client:     ['Client', 'Ali Rahman, Alpha Tech Sdn Bhd', 'project-request', ['project-request','proposal-review','initial-payment','payment-confirmation','project-progress','meeting-scheduler','change-approval','project-acceptance','rating-feedback']],
  pm:         ['Project Manager', 'Nurul Aina', 'proposal-builder', ['proposal-builder','project-schedule','team-assignment','milestone-overview','change-request-list','change-request-form','impact-assessment']],
  engineer:   ['Software Engineer', 'Daniel Lim', 'my-tasks', ['my-tasks','issue-report','change-request-form']],
  supplier:   ['Supplier', 'CloudHost Sdn Bhd', 'payment-statement', ['payment-statement']],
  finance:    ['Finance Officer', 'Farid Hassan', 'supplier-payments', ['supplier-payments','financial-records']],
  admin:      ['Administrator', 'Siti Zulaikha', 'user-management', ['user-management','supplier-approval','system-settings']],
  management: ['Management', 'Tan Wei Ming', 'management-dashboard', ['management-dashboard']],
};
const DEMO = { // demo accounts shown on the Login screen
  client:['ali@alphatech.my','Alpha#2027'], pm:['nurul@novatech.my','demo1234'], engineer:['daniel@novatech.my','demo1234'],
  supplier:['accounts@cloudhost.my','demo1234'], finance:['farid@novatech.my','demo1234'], admin:['siti@novatech.my','demo1234'], management:['wm.tan@novatech.my','demo1234'],
};

// ---- state (localStorage, with a memory fallback if the browser blocks it on file://) ----
const mem = {};
const S = {
  get(k, d) { try { const v = localStorage.getItem('nt:' + k); return v === null ? d : v; } catch (e) { return k in mem ? mem[k] : d; } },
  set(k, v) { try { localStorage.setItem('nt:' + k, v); } catch (e) { mem[k] = v; } },
  del(k) { try { localStorage.removeItem('nt:' + k); } catch (e) { delete mem[k]; } },
};
// demo flags: change request status (open > assessed > approved|rejected), supplier payment, approval
const FLAGS = ['change', 'ccost', 'cdays', 'cres', 'supplierPaid', 'supplierApproved', 'period'];

function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 3200);
}
const money = n => (n < 0 ? '-' : '') + 'RM' + Math.abs(Number(n)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const go = f => { location.href = f; };
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// Validate a form with the browser's own rules (required, min, pattern); show a message under each bad field.
// Then run ok(form). Messages come from data-msg on the field or the browser text.
function onSubmit(form, ok) {
  form.noValidate = true;
  form.addEventListener('submit', e => {
    e.preventDefault();
    $$('.err', form).forEach(x => x.remove()); $$('.f.bad', form).forEach(x => x.classList.remove('bad'));
    const bad = [...form.elements].filter(el => el.willValidate && !el.checkValidity());
    bad.forEach(el => {
      const box = el.closest('.f') || el.parentElement; box.classList.add('bad');
      const m = document.createElement('div'); m.className = 'err'; m.textContent = el.dataset.msg || el.validationMessage; box.appendChild(m);
    });
    if (bad.length) { bad[0].focus(); return; }
    ok(form);
  });
}
// Show a status banner at the top of the content area.
function banner(kind, html) {
  $$('.banner.live').forEach(b => b.remove());
  const b = document.createElement('div'); b.className = 'banner live ' + kind; b.setAttribute('role', 'status'); b.innerHTML = html;
  const h = $('.trace'); h.parentNode.insertBefore(b, h.nextSibling); b.scrollIntoView({ block: 'nearest' });
}

// ---- shell ----
let DENIED = false;
const page = fn => { if (!DENIED) fn(); }; // page scripts run only when the role may see the screen
(function build() {
  const id = document.body.dataset.screen, s = SCREENS[id], main = $('main'); if (!s) return;
  document.title = s[0] + ' | NovaTech Projects';
  const trace = document.createElement('p'); trace.className = 'trace';
  trace.innerHTML = 'Use case: <b>' + s[2] + '</b> &middot; Story: <b>' + s[3] + '</b> &middot; Requirement: <b>' + s[4] + '</b> &middot; DFD process: <b>' + s[5] + '</b>';
  $('h1', main).after(trace);
  const role = S.get('role', ''), isPublic = s[1] === null;
  if (isPublic) { document.body.classList.add('pubpage'); main.className = 'pub'; main.insertAdjacentHTML('afterbegin', '<div class="brandline">NovaTech Solutions &middot; IT Project Management System</div>'); return; }
  if (!ROLES[role]) { DENIED = true; go('login.html'); return; }
  const [rlabel, user, , menu] = ROLES[role];
  if (!s[1].includes(role)) { DENIED = true; // NFR-01: a role sees only its own functions
    main.innerHTML = '<h1>Access denied</h1><div class="banner bad">Your role (' + rlabel + ') cannot open <b>' + s[0] + '</b>. Use the menu for your own functions.</div>';
  }
  const shell = document.createElement('div'); shell.className = 'shell';
  shell.innerHTML = '<aside class="side"><div class="brand">NovaTech Projects<small>' + rlabel + '</small></div><nav>' +
    menu.map(m => '<a href="' + m + '.html"' + (m === id ? ' class="on" aria-current="page"' : '') + '>' + SCREENS[m][0] + '</a>').join('') +
    '</nav><div class="foot">Prototype only, no data is saved on a server.<a id="reset">Reset demo data</a><a href="login.html" id="logout">Log out</a></div></aside>' +
    '<div><div class="top"><span class="who">Signed in as <b>' + user + '</b> (' + rlabel + ')</span>' +
    '<span><label for="swrole">Prototype: switch role </label><select id="swrole">' +
    Object.keys(ROLES).map(r => '<option value="' + r + '"' + (r === role ? ' selected' : '') + '>' + ROLES[r][0] + '</option>').join('') + '</select></span></div></div>';
  document.body.prepend(shell); main.classList.add('content'); shell.lastChild.appendChild(main);
  $('#swrole').onchange = e => { S.set('role', e.target.value); go(ROLES[e.target.value][2] + '.html'); };
  $('#reset').onclick = () => { FLAGS.forEach(k => S.del(k)); toast('Demo data reset'); setTimeout(() => location.reload(), 600); };
  $('#logout').onclick = () => S.del('role');
})();
