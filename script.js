// Sample company data; replace with Django API data during integration.
const companies = [
  {id: 1, name: 'TCS', role: 'Graduate Trainee', cgpa: 7, backlogs: 0, departments: ['CSE','IT','ECE','EEE']},
  {id: 2, name: 'Infosys', role: 'Systems Engineer', cgpa: 7.5, backlogs: 0, departments: ['CSE','IT']},
  {id: 3, name: 'Wipro', role: 'Project Engineer', cgpa: 6.5, backlogs: 1, departments: ['CSE','IT','ECE','EEE','Mechanical']}
];
// Demo data lives only in this browser tab. No real authentication or storage.
const accounts = [];
let student = null;
const $ = id => document.getElementById(id);
const values = form => Object.fromEntries(new FormData(form));
function showAuth(mode) {
  $('loginForm').hidden = mode !== 'login';
  $('registerForm').hidden = mode !== 'register';
  $('authMessage').textContent = '';
}
$('registerForm').addEventListener('submit', function(e) {
  e.preventDefault();
  const data = values(this);
  data.email = data.email.trim().toLowerCase();
  if (accounts.some(a => a.email === data.email)) {
    $('authMessage').textContent = 'Email already registered.'; return;
  }
  // Password is deliberately not retained in this frontend demonstration.
  accounts.push({name: data.name, roll: data.roll, email: data.email, phone: '', department: '', academic: null, resume: '', applications: []});
  this.reset(); showAuth('login');
  $('loginForm').elements.email.value = data.email;
  $('authMessage').textContent = 'Demo account created. Login with the email and any dummy password.';
});
$('loginForm').addEventListener('submit', function(e) {
  e.preventDefault();
  const data = values(this);
  student = accounts.find(a => a.email === data.email.trim().toLowerCase()) || null;
  if (!student) { $('authMessage').textContent = 'Register an account first.'; return; }
  this.reset(); $('auth').hidden = true; $('portal').hidden = false;
  showPage('dashboard');
});
function logout() {
  student = null; $('portal').hidden = true; $('auth').hidden = false; showAuth('login');
}
function showPage(page) {
  document.querySelectorAll('.page').forEach(section => section.hidden = section.id !== page);
  document.querySelectorAll('#nav button').forEach(button => button.classList.toggle('active', button.getAttribute('onclick') === "showPage('" + page + "')"));
  $('notice').textContent = '';
  refresh();
}
function eligibleCompanies() {
  if (!student.academic || !student.department) return [];
  return companies.filter(c => Number(student.academic.cgpa) >= c.cgpa && Number(student.academic.backlogs) <= c.backlogs && c.departments.includes(student.department));
}
function refresh() {
  if (!student) return;
  $('studentName').textContent = student.name;
  $('welcome').textContent = 'Welcome, ' + student.name;
  $('eligibleCount').textContent = eligibleCompanies().length;
  $('appliedCount').textContent = student.applications.length;
  $('selectedCount').textContent = student.applications.filter(a => a.status === 'Selected').length;
  for (const key of ['name','roll','email','phone','department']) $('profileForm').elements[key].value = student[key];
  $('academicForm').reset();
  if (student.academic) for (const key in student.academic) $('academicForm').elements[key].value = student.academic[key];
  $('resumeInfo').textContent = student.resume ? 'Selected resume: ' + student.resume : 'No resume selected.';
  renderCompanies(); renderApplications();
}
$('profileForm').addEventListener('submit', function(e) {
  e.preventDefault(); const data = values(this); delete data.email;
  Object.assign(student, data); refresh(); $('notice').textContent = 'Profile saved successfully.';
});
$('academicForm').addEventListener('submit', function(e) {
  e.preventDefault(); student.academic = values(this); refresh(); $('notice').textContent = 'Academic details saved.';
});
$('resumeForm').addEventListener('submit', function(e) {
  e.preventDefault(); const file = $('resumeFile').files[0];
  if (!file || !/\.pdf$/i.test(file.name) || file.size > 5 * 1024 * 1024) {
    $('notice').textContent = 'Choose a PDF file no larger than 5 MB.'; return;
  }
  student.resume = file.name; this.reset(); refresh(); $('notice').textContent = 'Resume selected for this demo.';
});
function renderCompanies() {
  const list = $('companyList'); list.replaceChildren();
  const eligible = eligibleCompanies();
  if (!eligible.length) { list.textContent = 'No eligible drives. Complete your profile and academic details first.'; return; }
  eligible.forEach(c => {
    const card = document.createElement('article');
    const title = document.createElement('h2'); title.textContent = c.name;
    const details = document.createElement('p'); details.textContent = c.role + ' | Minimum CGPA: ' + c.cgpa + ' | Maximum backlogs: ' + c.backlogs;
    const button = document.createElement('button'); button.className = 'primary';
    button.disabled = student.applications.some(a => a.id === c.id);
    button.textContent = button.disabled ? 'Applied' : 'Apply Now';
    button.onclick = () => apply(c.id);
    card.append(title, details, button); list.append(card);
  });
}
function apply(id) {
  const company = eligibleCompanies().find(c => c.id === id);
  if (!company || student.applications.some(a => a.id === id)) return;
  if (!student.resume) { $('notice').textContent = 'Select your resume before applying.'; return; }
  student.applications.push({id, name: company.name, role: company.role, date: new Date().toLocaleDateString('en-IN'), status: 'Applied'});
  refresh(); $('notice').textContent = 'Application submitted successfully (demo).';
}
function renderApplications() {
  const list = $('applicationList'); list.replaceChildren();
  if (!student.applications.length) { const row = list.insertRow(); const cell = row.insertCell(); cell.colSpan = 4; cell.textContent = 'No applications yet.'; return; }
  student.applications.forEach(a => {
    const row = list.insertRow();
    [a.name,a.role,a.date,a.status].forEach(value => row.insertCell().textContent = value);
  });
}
