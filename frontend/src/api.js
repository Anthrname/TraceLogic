// [LOKASI EDIT: Alamat Utama Server Backend]
const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Helper untuk memproses respons JSON dari Backend
async function handleResponse(response) {
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Terjadi kesalahan pada server');
  }
  return data;
}

// 1. Autentikasi: Daftar Akun & Masuk (Siswa / Admin)
export async function registerUser({ name, email, password, role }) {
  const res = await fetch(`${API_BASE_URL}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password, role })
  });
  return handleResponse(res);
}

export async function loginUser({ email, password, role }) {
  const res = await fetch(`${API_BASE_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, role })
  });
  return handleResponse(res);
}

// 2. Katalog & Silabus Modul Materi
export async function fetchCourses(userId) {
  const res = await fetch(`${API_BASE_URL}/courses/${userId}`);
  return handleResponse(res);
}

export async function fetchCourseSyllabus(slug, userId) {
  const res = await fetch(`${API_BASE_URL}/courses/${slug}/syllabus/${userId}`);
  return handleResponse(res);
}

// 3. Pengiriman Jawaban & Pencatatan attempt_logs
export async function submitAttempt({ userId, questionId, submittedAnswer, durationSeconds }) {
  const res = await fetch(`${API_BASE_URL}/attempts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, questionId, submittedAnswer, durationSeconds })
  });
  return handleResponse(res);
}

// 4. Monitoring Admin
export async function fetchAdminOverview() {
  const res = await fetch(`${API_BASE_URL}/admin/overview`);
  return handleResponse(res);
}