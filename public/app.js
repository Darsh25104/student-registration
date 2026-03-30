const API = 'http://localhost:5000/api';

// ─── Helpers ──────────────────────────────────────────────
function getToken() { return localStorage.getItem('token'); }
function getStudent() { return JSON.parse(localStorage.getItem('student') || '{}'); }

function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.style.display = 'block';
  setTimeout(() => t.style.display = 'none', 3000);
}

function clearErrors() {
  document.querySelectorAll('.error-msg').forEach(el => el.textContent = '');
}

// ─── Auth Guard (dashboard) ───────────────────────────────
if (window.location.pathname.includes('dashboard')) {
  if (!getToken()) window.location.href = 'index.html';
  document.getElementById('studentName').textContent = getStudent().name || '';
  loadCourses();
  loadEnrollments();
}

// ─── Login ────────────────────────────────────────────────
async function login() {
  clearErrors();
  const email    = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();

  // Validation
  let valid = true;
  if (!email) { document.getElementById('emailErr').textContent = 'Email is required'; valid = false; }
  else if (!/\S+@\S+\.\S+/.test(email)) { document.getElementById('emailErr').textContent = 'Enter a valid email'; valid = false; }
  if (!password) { document.getElementById('passErr').textContent = 'Password is required'; valid = false; }
  if (!valid) return;

  try {
    const res  = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) { document.getElementById('loginErr').textContent = data.message; return; }

    localStorage.setItem('token', data.token);
    localStorage.setItem('student', JSON.stringify(data.student));
    window.location.href = 'dashboard.html';
  } catch (err) {
    document.getElementById('loginErr').textContent = 'Network error. Try again.';
  }
}

// ─── Register ─────────────────────────────────────────────
async function register() {
  clearErrors();
  const name     = document.getElementById('name').value.trim();
  const rollNo   = document.getElementById('rollNo').value.trim();
  const email    = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();

  // Validation
  let valid = true;
  if (!name)     { document.getElementById('nameErr').textContent = 'Name is required'; valid = false; }
  if (!rollNo)   { document.getElementById('rollErr').textContent = 'Roll number is required'; valid = false; }
  if (!email)    { document.getElementById('emailErr').textContent = 'Email is required'; valid = false; }
  else if (!/\S+@\S+\.\S+/.test(email)) { document.getElementById('emailErr').textContent = 'Enter a valid email'; valid = false; }
  if (!password) { document.getElementById('passErr').textContent = 'Password is required'; valid = false; }
  else if (password.length < 6) { document.getElementById('passErr').textContent = 'Password must be at least 6 characters'; valid = false; }
  if (!valid) return;

  try {
    const res  = await fetch(`${API}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, rollNo, email, password })
    });
    const data = await res.json();
    if (!res.ok) { document.getElementById('regErr').textContent = data.message; return; }

    alert('Registered successfully! Please login.');
    window.location.href = 'index.html';
  } catch (err) {
    document.getElementById('regErr').textContent = 'Network error. Try again.';
  }
}

// ─── Logout ───────────────────────────────────────────────
function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('student');
  window.location.href = 'index.html';
}

// ─── Load Courses ─────────────────────────────────────────
async function loadCourses() {
  try {
    const res     = await fetch(`${API}/courses`, {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    });
    const courses = await res.json();
    const tbody   = document.getElementById('coursesTable');
    if (!courses.length) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:24px;">No courses available</td></tr>';
      return;
    }
    tbody.innerHTML = courses.map(c => `
      <tr>
        <td><span class="badge badge-blue">${c.courseCode}</span></td>
        <td>${c.courseName}</td>
        <td>${c.instructor}</td>
        <td>${c.credits}</td>
        <td>${c.seats}</td>
        <td><button class="btn btn-success" style="padding:6px 14px;" onclick="enroll('${c._id}')">Enroll</button></td>
      </tr>`).join('');
  } catch (err) {
    console.error('Error loading courses:', err);
  }
}

// ─── Load Enrollments ─────────────────────────────────────
async function loadEnrollments() {
  try {
    const res         = await fetch(`${API}/enrollments/my`, {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    });
    const enrollments = await res.json();
    const tbody       = document.getElementById('enrolledTable');
    if (!enrollments.length) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:24px;">You have not enrolled in any course yet.</td></tr>';
      return;
    }
    tbody.innerHTML = enrollments.map(e => `
      <tr>
        <td><span class="badge badge-green">${e.course.courseCode}</span></td>
        <td>${e.course.courseName}</td>
        <td>${e.course.instructor}</td>
        <td>${e.course.credits}</td>
        <td>${new Date(e.enrolledAt).toLocaleDateString()}</td>
        <td><button class="btn btn-danger" style="padding:6px 14px;" onclick="dropCourse('${e._id}')">Drop</button></td>
      </tr>`).join('');
  } catch (err) {
    console.error('Error loading enrollments:', err);
  }
}

// ─── Enroll ───────────────────────────────────────────────
async function enroll(courseId) {
  try {
    const res  = await fetch(`${API}/enrollments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getToken()}`
      },
      body: JSON.stringify({ courseId })
    });
    const data = await res.json();
    showToast(data.message);
    if (res.ok) loadEnrollments();
  } catch (err) {
    showToast('Error enrolling. Try again.');
  }
}

// ─── Drop Course ──────────────────────────────────────────
async function dropCourse(enrollmentId) {
  if (!confirm('Are you sure you want to drop this course?')) return;
  try {
    const res  = await fetch(`${API}/enrollments/${enrollmentId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${getToken()}` }
    });
    const data = await res.json();
    showToast(data.message);
    loadEnrollments();
  } catch (err) {
    showToast('Error dropping course. Try again.');
  }
}

// ─── Tab Switching ────────────────────────────────────────
function showTab(tab) {
  document.getElementById('available-tab').style.display = tab === 'available' ? 'block' : 'none';
  document.getElementById('enrolled-tab').style.display  = tab === 'enrolled'  ? 'block' : 'none';
  document.querySelectorAll('.tab-btn').forEach((btn, i) => {
    btn.classList.toggle('active', (i === 0 && tab === 'available') || (i === 1 && tab === 'enrolled'));
  });
}