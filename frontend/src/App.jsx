import React, { useEffect, useState } from 'react';
import { HelpCircle, X } from 'lucide-react';
import AuthPage from './components/AuthPage';
import Navbar from './components/Navbar';
import AdminDashboard from './components/AdminDashboard';
import StudentDashboard from './components/StudentDashboard';
import CourseCatalog from './components/CourseCatalog';
import LevelSidebar from './components/LevelSidebar';
import LessonReader from './components/LessonReader';
import WorkspaceBoard from './components/WorkspaceBoard';

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const AUTH_STORAGE_KEY = 'tracelogic_auth';

function getStoredAuth() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : { user: null, token: null };
  } catch {
    return { user: null, token: null };
  }
}

export default function App() {
  // [LOKASI EDIT: State Autentikasi JWT & Peran User (Siswa / Admin)]
  const initialAuth = getStoredAuth();
  const [user, setUser] = useState(initialAuth.user);
  const [token, setToken] = useState(initialAuth.token);
  const [activeTab, setActiveTab] = useState(
    initialAuth.user?.role === 'admin' ? 'admin' : 'dashboard'
  ); // 'dashboard' | 'catalog' | 'workspace' | 'admin'

  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(false);

  const [activeCourse, setActiveCourse] = useState(null);
  const [syllabus, setSyllabus] = useState([]);
  const [activeLevel, setActiveLevel] = useState(1);
  const [learningStage, setLearningStage] = useState('lesson'); // 'lesson' | 'practice'
  const [demoMode, setDemoMode] = useState(false);

  const [activeQuestion, setActiveQuestion] = useState(null);
  const [traceInputs, setTraceInputs] = useState({});
  const [selectedOption, setSelectedOption] = useState('');
  const [attemptResult, setAttemptResult] = useState(null);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const [showLogsModal, setShowLogsModal] = useState(false);
  const [attemptLogs, setAttemptLogs] = useState([]);
  const [adminOverview, setAdminOverview] = useState(null);
  const [gamification, setGamification] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);

  const fetchCourses = async (targetUserId = 1) => {
    try {
      setLoadingCourses(true);
      const res = await fetch(`${API_BASE_URL}/courses/${targetUserId}`);
      const json = await res.json();
      const list = Array.isArray(json)
        ? json
        : json?.data || json?.courses || [];
      setCourses(list);
    } catch (err) {
      console.error('Gagal memuat katalog:', err);
    } finally {
      setLoadingCourses(false);
    }
  };

  const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};

  const fetchAttemptLogs = async (targetUserId = 1) => {
    try {
      const res = await fetch(`${API_BASE_URL}/logs/${targetUserId}`, {
        headers: authHeaders,
      });
      if (res.status === 401) {
        handleLogout();
        return;
      }
      const json = await res.json();
      if (json.success) setAttemptLogs(json.data || []);
    } catch (err) {
      console.error('Gagal memuat riwayat:', err);
    }
  };

  const fetchAdminOverview = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/overview`, {
        headers: authHeaders,
      });
      if (res.status === 401) {
        handleLogout();
        return;
      }
      const json = await res.json();
      if (json.success) setAdminOverview(json);
    } catch (err) {
      console.error('Gagal memuat overview admin:', err);
    }
  };

  const fetchGamification = async (targetUserId = 1) => {
    try {
      const res = await fetch(`${API_BASE_URL}/gamification/${targetUserId}`, {
        headers: authHeaders,
      });
      if (res.status === 401) {
        handleLogout();
        return;
      }
      const json = await res.json();
      if (json.success) setGamification(json.data);
    } catch (err) {
      console.error('Gagal memuat data gamifikasi:', err);
    }
  };

  const fetchLeaderboard = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/leaderboard`, {
        headers: authHeaders,
      });
      if (res.status === 401) return;
      const json = await res.json();
      if (json.success) setLeaderboard(json.data || []);
    } catch (err) {
      console.error('Gagal memuat leaderboard:', err);
    }
  };

  useEffect(() => {
    if (!user) return;
    const queryUserId = user.role === 'admin' ? 1 : user.id;
    fetchCourses(queryUserId);
    fetchAttemptLogs(queryUserId);
    fetchGamification(queryUserId);
    fetchLeaderboard();
    if (user.role === 'admin') {
      fetchAdminOverview();
    }
  }, [user]);

  const handleAuthSuccess = ({ user: loggedInUser, token: jwtToken }) => {
    setUser(loggedInUser);
    setToken(jwtToken);
    try {
      localStorage.setItem(
        AUTH_STORAGE_KEY,
        JSON.stringify({ user: loggedInUser, token: jwtToken })
      );
    } catch {
      // Abaikan jika localStorage penuh
    }
    setActiveCourse(null);
    setActiveTab(loggedInUser.role === 'admin' ? 'admin' : 'dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Abaikan
    }
    setActiveCourse(null);
    setSyllabus([]);
    setActiveQuestion(null);
    setAttemptResult(null);
  };

  const fetchSyllabus = async (slug) => {
    const queryUserId = user?.role === 'admin' ? 1 : user?.id || 1;
    const res = await fetch(
      `${API_BASE_URL}/courses/${slug}/syllabus/${queryUserId}`
    );
    return res.json();
  };

  const handlePracticeWeakness = async (target) => {
    if (!target?.courseSlug) return;
    try {
      const json = await fetchSyllabus(target.courseSlug);
      const syllabusList = json?.syllabus || json?.levels || [];
      if (json && (json.success || json.course || syllabusList.length > 0)) {
        const matchedCourse =
          json.course || courses.find((c) => c.slug === target.courseSlug);
        setActiveCourse(matchedCourse || { slug: target.courseSlug });
        setSyllabus(syllabusList);
        setActiveLevel(target.levelNumber || 1);
        setActiveTab('workspace');
        if (target.questionId) {
          await loadQuestionById(target.questionId);
        } else {
          setLearningStage('lesson');
          setActiveQuestion(null);
          setAttemptResult(null);
        }
      }
    } catch (err) {
      console.error('Gagal membuka latihan kelemahan:', err);
    }
  };

  const handleSelectCourse = async (course) => {
    try {
      const json = await fetchSyllabus(course.slug);
      const syllabusList = json?.syllabus || json?.levels || [];
      if (json && (json.success || json.course || syllabusList.length > 0)) {
        setActiveCourse(json.course || course);
        setSyllabus(syllabusList);
        setActiveLevel(1);
        setLearningStage('lesson');
        setActiveQuestion(null);
        setAttemptResult(null);
        setActiveTab('workspace');
      } else {
        alert(json?.message || 'Silabus kelas belum tersedia di server.');
      }
    } catch (err) {
      console.error('Gagal memuat silabus:', err);
      alert(
        `Tidak dapat terhubung ke server backend (${API_BASE_URL}). Pastikan VITE_API_URL di Vercel sudah benar dan server backend berjalan.`
      );
    }
  };

  const currentModule =
    syllabus.find((mod) => mod.level_number === activeLevel) || null;

  const loadQuestionById = async (questionId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/questions/${questionId}`);
      const json = await res.json();
      if (json && (json.success || json.data || json.id)) {
        setActiveQuestion(json.data || json);
        setTraceInputs({});
        setSelectedOption('');
        setAttemptResult(null);
        setFailedAttempts(0);
        setLearningStage('practice');
      } else {
        alert(json?.message || 'Detail soal tidak ditemukan di server.');
      }
    } catch (err) {
      console.error('Gagal memuat soal:', err);
      const fallbackQuestion = currentModule?.questions?.find(
        (q) => q.id === questionId
      );
      if (fallbackQuestion && fallbackQuestion.code_lines) {
        setActiveQuestion({
          ...fallbackQuestion,
          file_name: activeCourse?.file_name,
          course_slug: activeCourse?.slug,
        });
        setTraceInputs({});
        setSelectedOption('');
        setAttemptResult(null);
        setFailedAttempts(0);
        setLearningStage('practice');
      } else {
        alert('Gagal memuat soal dari server. Pastikan backend sudah di-restart.');
      }
    }
  };

  const handleStartPractice = () => {
    if (!currentModule || currentModule.questions.length === 0) return;
    loadQuestionById(currentModule.questions[0].id);
  };

  const handleTraceCellChange = (rowNum, col, value) => {
    setTraceInputs((prev) => ({
      ...prev,
      [rowNum]: {
        ...(prev[rowNum] || {}),
        [col]: value,
      },
    }));
  };

  const handleSubmitAnswer = async (e) => {
    e.preventDefault();
    if (!activeQuestion) return;

    const submittedAnswer =
      activeQuestion.question_type === 'trace_table'
        ? { rows: traceInputs }
        : { selected: selectedOption };

    try {
      setSubmitting(true);
      const res = await fetch(`${API_BASE_URL}/attempts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
        },
        body: JSON.stringify({
          userId: user?.role === 'admin' ? 1 : user?.id || 1,
          questionId: activeQuestion.id,
          submittedAnswer,
          durationSeconds: 30,
        }),
      });
      if (res.status === 401) {
        handleLogout();
        return;
      }
      const json = await res.json();
      setAttemptResult(json);

      const queryUserId = user?.role === 'admin' ? 1 : user?.id || 1;
      fetchAttemptLogs(queryUserId);
      fetchGamification(queryUserId);
      fetchLeaderboard();

      if (json.isCorrect) {
        setFailedAttempts(0);
        if (activeCourse) {
          const refreshed = await fetchSyllabus(activeCourse.slug);
          const refreshedList = refreshed?.syllabus || refreshed?.levels || [];
          if (refreshedList.length > 0) setSyllabus(refreshedList);
          fetchCourses(queryUserId);
        }
      } else {
        setFailedAttempts((prev) => prev + 1);
      }
    } catch (err) {
      console.error('Gagal mengirim jawaban:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenLogs = async () => {
    setShowLogsModal(true);
    await fetchAttemptLogs(user?.role === 'admin' ? 1 : user?.id || 1);
  };

  // Jika belum login, tampilkan AuthPage (Masuk & Daftar sesuai Figma)
  if (!user) {
    return (
      <AuthPage
        apiBaseUrl={API_BASE_URL}
        onAuthSuccess={handleAuthSuccess}
      />
    );
  }

  const activeCourseStats = courses.find((c) => c.id === activeCourse?.id);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <Navbar
        user={user}
        activeTab={activeTab}
        activeCourse={activeCourse}
        completedCount={activeCourseStats?.completed_questions || 0}
        totalCount={activeCourseStats?.total_questions || 0}
        onNavigate={(tab) => {
          if (tab === 'logs') {
            handleOpenLogs();
            return;
          }
          setActiveTab(tab);
        }}
        onOpenLogs={handleOpenLogs}
        onLogout={handleLogout}
      />

      {/* [LOKASI EDIT: Routing Layar Utama Berdasarkan Peran & Tab Aktif] */}
      {activeTab === 'admin' && user.role === 'admin' ? (
        <AdminDashboard
          courses={courses}
          attemptLogs={attemptLogs}
          adminOverview={adminOverview}
          onOpenStudentLogs={handleOpenLogs}
          onNavigateCatalog={() => setActiveTab('catalog')}
        />
      ) : activeTab === 'dashboard' && user.role !== 'admin' ? (
        <StudentDashboard
          user={user}
          courses={courses}
          attemptLogs={attemptLogs}
          gamification={gamification}
          leaderboard={leaderboard}
          onSelectCourse={handleSelectCourse}
          onPracticeWeakness={handlePracticeWeakness}
          onNavigateCatalog={() => setActiveTab('catalog')}
          onOpenLogs={handleOpenLogs}
        />
      ) : activeTab === 'catalog' ? (
        <CourseCatalog
          courses={courses}
          loading={loadingCourses}
          onSelectCourse={handleSelectCourse}
        />
      ) : (
        <main className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-8 lg:grid-cols-12">
          <LevelSidebar
            syllabus={syllabus}
            activeLevel={activeLevel}
            activeStage={learningStage}
            activeQuestionId={activeQuestion?.id}
            demoMode={demoMode}
            onToggleDemoMode={() => setDemoMode((prev) => !prev)}
            onSelectModule={(lvl) => {
              setActiveLevel(lvl);
              setLearningStage('lesson');
              setAttemptResult(null);
            }}
            onSelectQuestion={(lvl, qId) => {
              setActiveLevel(lvl);
              loadQuestionById(qId);
            }}
          />

          <section className="space-y-6 lg:col-span-9">
            {/* Stepper 2-Tahap sesuai Frame Figma 4:5 & 4:8 */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3">
              <div className="flex items-center gap-4 text-[14px] font-semibold">
                <button
                  type="button"
                  onClick={() => setLearningStage('lesson')}
                  className={`relative pb-2 transition ${
                    learningStage === 'lesson'
                      ? 'text-[#2563EB]'
                      : 'text-[#94A3B8] hover:text-[#0F172A]'
                  }`}
                >
                  1. Modul Materi
                  {learningStage === 'lesson' && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#2563EB]" />
                  )}
                </button>
                <span className="pb-2 text-[#64748B]">→</span>
                <button
                  type="button"
                  disabled={!currentModule || currentModule.questions.length === 0}
                  onClick={handleStartPractice}
                  className={`relative pb-2 transition disabled:opacity-40 ${
                    learningStage === 'practice'
                      ? 'text-[#2563EB]'
                      : 'text-[#94A3B8] hover:text-[#0F172A]'
                  }`}
                >
                  2. Latihan Soal
                  {learningStage === 'practice' && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#2563EB]" />
                  )}
                </button>
              </div>

              {learningStage === 'practice' && (
                <button
                  type="button"
                  onClick={() => setLearningStage('lesson')}
                  className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#E2E8F0] bg-white px-3.5 py-1.5 text-[12px] font-semibold text-[#475569] transition hover:border-[#2563EB] hover:text-[#2563EB]"
                >
                  <HelpCircle className="h-3.5 w-3.5 text-[#2563EB]" />
                  Lupa Sintaks? Buka Modul Materi
                </button>
              )}
            </div>

            {learningStage === 'lesson' ? (
              <LessonReader
                moduleData={currentModule}
                fileName={activeCourse?.file_name}
                userId={user?.id || 1}
                hasQuestions={(currentModule?.questions?.length || 0) > 0}
                onStartPractice={handleStartPractice}
              />
            ) : (
              <WorkspaceBoard
                question={activeQuestion}
                traceInputs={traceInputs}
                selectedOption={selectedOption}
                submitting={submitting}
                attemptResult={attemptResult}
                failedAttempts={failedAttempts}
                hasNextLevel={syllabus.some(
                  (m) => m.level_number === activeLevel + 1
                )}
                demoMode={demoMode}
                onChangeTraceCell={handleTraceCellChange}
                onSelectOption={setSelectedOption}
                onSubmitAnswer={handleSubmitAnswer}
                onNextLevel={() => {
                  setActiveLevel((prev) => prev + 1);
                  setLearningStage('lesson');
                  setAttemptResult(null);
                  setFailedAttempts(0);
                }}
                onPracticeAgain={() => {
                  setTraceInputs({});
                  setSelectedOption('');
                  setAttemptResult(null);
                  setFailedAttempts(0);
                }}
              />
            )}
          </section>
        </main>
      )}

      {/* Modal Riwayat attempt_logs */}
      {showLogsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[80vh] w-full max-w-2xl overflow-hidden rounded-[12px] border border-[#E2E8F0] bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4">
              <h3 className="text-[16px] font-bold text-[#0F172A]">
                Riwayat Percobaan (attempt_logs)
              </h3>
              <button
                type="button"
                onClick={() => setShowLogsModal(false)}
                className="rounded-lg p-1 text-[#475569] hover:bg-[#F8FAFC]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto p-6">
              {attemptLogs.length === 0 ? (
                <p className="text-center text-[14px] text-[#475569]">
                  Belum ada riwayat percobaan.
                </p>
              ) : (
                <div className="space-y-3">
                  {attemptLogs.map((log) => (
                    <div
                      key={log.id}
                      className="rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-[12px]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#0F172A]">
                          {log.language_name} · Level {log.level_number} —{' '}
                          {log.question_title}
                        </span>
                        <span
                          className={`rounded px-2 py-0.5 font-bold ${
                            log.status === 'PASSED'
                              ? 'bg-emerald-100 text-[#059669]'
                              : 'bg-amber-100 text-[#D97706]'
                          }`}
                        >
                          {log.status}
                        </span>
                      </div>
                      {log.feedback_given && (
                        <p className="mt-1.5 text-[#475569]">{log.feedback_given}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
