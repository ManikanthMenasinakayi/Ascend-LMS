import { useState, useEffect } from 'react';
import {
  BookOpen,
  Users,
  Plus,
  Pencil,
  Trash2,
  Search,
  X,
  PlayCircle,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import api from '../api/axios';
import Navbar from '../components/Navbar';

const CARD_GRADIENTS = [
  'from-emerald-600 via-teal-600 to-cyan-700',
  'from-indigo-600 via-purple-600 to-pink-600',
  'from-amber-500 via-orange-600 to-rose-600',
  'from-sky-600 via-blue-600 to-indigo-700',
];

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('courses');
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

  const [courseSearch, setCourseSearch] = useState('');
  const [studentSearch, setStudentSearch] = useState('');

  const [isNewCourseOpen, setIsNewCourseOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [courseToEdit, setCourseToEdit] = useState(null);
  const [courseToDelete, setCourseToDelete] = useState(null);

  const [newCourse, setNewCourse] = useState({ title: '', description: '' });
  const [newConcept, setNewConcept] = useState({ conceptName: '', youtubeUrl: '' });
  const [submitting, setSubmitting] = useState(false);

  const showToast = (type, text) => {
    setStatusMsg({ type, text });
    setTimeout(() => setStatusMsg({ type: '', text: '' }), 3500);
  };

  const fetchDashboardData = async () => {
    try {
      const [coursesRes, studentsRes] = await Promise.all([
        api.get('/courses'),
        api.get('/auth/students'),
      ]);

      const courseList = Array.isArray(coursesRes.data)
        ? coursesRes.data
        : coursesRes.data.courses || [];
      setCourses(courseList);

      const studentList = studentsRes.data?.students || [];
      setStudents(studentList);

      if (selectedCourse) {
        const refreshed = courseList.find((c) => c._id === selectedCourse._id);
        setSelectedCourse(refreshed || null);
      }
    } catch (err) {
      console.error('Error loading admin data:', err);
      showToast('error', err.response?.data?.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    if (!newCourse.title.trim() || !newCourse.description.trim()) return;

    setSubmitting(true);
    try {
      await api.post('/courses', newCourse);
      setNewCourse({ title: '', description: '' });
      setIsNewCourseOpen(false);
      await fetchDashboardData();
      showToast('success', 'Course published successfully!');
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to create course');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateCourse = async (e) => {
    e.preventDefault();
    if (!courseToEdit || !courseToEdit.title.trim() || !courseToEdit.description.trim()) return;

    setSubmitting(true);
    try {
      const { data } = await api.put(`/courses/${courseToEdit._id}`, {
        title: courseToEdit.title,
        description: courseToEdit.description,
      });
      setCourses((prev) => prev.map((c) => (c._id === data._id ? data : c)));
      setCourseToEdit(null);
      showToast('success', 'Course updated successfully!');
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to update course');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDeleteCourse = async () => {
    if (!courseToDelete) return;

    setSubmitting(true);
    try {
      await api.delete(`/courses/${courseToDelete._id}`);
      setCourseToDelete(null);
      await fetchDashboardData();
      showToast('success', 'Course deleted successfully.');
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to delete course');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddConcept = async (e) => {
    e.preventDefault();
    if (!selectedCourse || !newConcept.conceptName.trim() || !newConcept.youtubeUrl.trim()) return;

    setSubmitting(true);
    try {
      const { data } = await api.post(`/courses/${selectedCourse._id}/concepts`, newConcept);
      setNewConcept({ conceptName: '', youtubeUrl: '' });
      setSelectedCourse(data);
      setCourses((prev) => prev.map((c) => (c._id === data._id ? data : c)));
      showToast('success', 'Lesson added to course!');
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to add lesson');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConcept = async (conceptId) => {
    if (!selectedCourse) return;

    try {
      const { data } = await api.delete(
        `/courses/${selectedCourse._id}/concepts/${conceptId}`
      );
      setSelectedCourse(data);
      setCourses((prev) => prev.map((c) => (c._id === data._id ? data : c)));
      await fetchDashboardData();
      showToast('success', 'Lesson removed.');
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to remove lesson');
    }
  };

  const filteredCourses = courses.filter(
    (c) =>
      c.title?.toLowerCase().includes(courseSearch.toLowerCase()) ||
      c.description?.toLowerCase().includes(courseSearch.toLowerCase())
  );

  const filteredStudents = students.filter(
    (s) =>
      s.name?.toLowerCase().includes(studentSearch.toLowerCase()) ||
      s.email?.toLowerCase().includes(studentSearch.toLowerCase())
  );

  const totalPlatformConcepts = courses.reduce(
    (acc, course) => acc + (course.concepts?.length || 0),
    0
  );

  return (
    <div className="min-h-screen bg-[#1F1F1F] text-white">
      <Navbar badge="Admin">
        <nav className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('courses')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition ${
              activeTab === 'courses'
                ? 'bg-emerald-500 text-black font-semibold'
                : 'bg-[#1F1F1F] text-gray-300 hover:text-white border border-gray-800'
            }`}
          >
            <BookOpen className="w-4 h-4" /> Courses ({courses.length})
          </button>
          <button
            onClick={() => setActiveTab('students')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition ${
              activeTab === 'students'
                ? 'bg-emerald-500 text-black font-semibold'
                : 'bg-[#1F1F1F] text-gray-300 hover:text-white border border-gray-800'
            }`}
          >
            <Users className="w-4 h-4" /> Students ({students.length})
          </button>
        </nav>
      </Navbar>

      {/* Toast Notification Banner */}
      {statusMsg.text && (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4">
          <div
            className={`flex items-center gap-2 px-4 py-3 rounded-lg border text-sm ${
              statusMsg.type === 'success'
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                : 'bg-red-500/15 border-red-500/40 text-red-300'
            }`}
          >
            {statusMsg.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{statusMsg.text}</span>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
        {loading ? (
          <div className="text-center py-12 text-gray-400">Loading Admin Studio...</div>
        ) : activeTab === 'courses' ? (
          <>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold">Manage Courses</h2>
                <p className="text-sm text-gray-400">
                  Add video concepts, edit details, or remove courses
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={courseSearch}
                    onChange={(e) => setCourseSearch(e.target.value)}
                    placeholder="Search courses..."
                    className="w-full pl-10 pr-4 py-2 rounded-lg bg-[#2A2A2A] border border-gray-700 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <button
                  onClick={() => setIsNewCourseOpen(true)}
                  className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-black font-semibold text-sm transition shrink-0"
                >
                  <Plus className="w-4 h-4" /> New Course
                </button>
              </div>
            </div>

            {filteredCourses.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {filteredCourses.map((course, index) => {
                  const totalConcepts = course.concepts?.length || 0;
                  const gradientClass = CARD_GRADIENTS[index % CARD_GRADIENTS.length];

                  return (
                    <div
                      key={course._id}
                      className="bg-[#2A2A2A] rounded-xl border border-gray-800 overflow-hidden flex flex-col justify-between shadow-lg hover:border-gray-700 transition"
                    >
                      <div>
                        <div
                          className={`h-28 sm:h-32 bg-gradient-to-br ${gradientClass} p-4 sm:p-5 flex flex-col justify-between`}
                        >
                          <span className="self-start text-xs font-semibold px-2.5 py-1 rounded bg-black/35 text-white backdrop-blur-xs">
                            {totalConcepts} {totalConcepts === 1 ? 'Lesson' : 'Lessons'}
                          </span>
                        </div>

                        <div className="p-4 sm:p-5 space-y-2">
                          <h3 className="text-lg font-bold text-white uppercase tracking-wide">
                            {course.title}
                          </h3>
                          <p className="text-sm text-gray-400 line-clamp-2 min-h-[2.5rem]">
                            {course.description}
                          </p>
                        </div>
                      </div>

                      <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-2 flex items-center gap-2">
                        <button
                          onClick={() => {
                            setSelectedCourse(course);
                            setNewConcept({ conceptName: '', youtubeUrl: '' });
                          }}
                          className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-black font-semibold text-sm transition"
                        >
                          <Plus className="w-4 h-4" /> Add Concept
                        </button>

                        <button
                          onClick={() =>
                            setCourseToEdit({
                              _id: course._id,
                              title: course.title,
                              description: course.description,
                            })
                          }
                          className="p-2.5 rounded-lg bg-[#1F1F1F] hover:bg-gray-800 text-gray-200 border border-gray-700 hover:border-emerald-400 transition"
                          title="Edit Course"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => setCourseToDelete(course)}
                          className="p-2.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-400 border border-red-500/30 transition"
                          title="Delete Course"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-[#2A2A2A] p-8 sm:p-10 rounded-xl border border-gray-800 text-center">
                <p className="text-gray-400">
                  {courseSearch
                    ? `No courses matched "${courseSearch}".`
                    : 'No courses created yet. Click "+ New Course" to publish your first course.'}
                </p>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold">Enrolled Students & Progress</h2>
                <p className="text-sm text-gray-400">
                  Track completion across {courses.length} courses ({totalPlatformConcepts} total
                  lessons)
                </p>
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  placeholder="Search student name or email..."
                  className="w-full pl-10 pr-4 py-2 rounded-lg bg-[#2A2A2A] border border-gray-700 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-emerald-400"
                />
              </div>
            </div>

            {filteredStudents.length > 0 ? (
              <>
                {/* Mobile Stacked Student Cards */}
                <div className="grid grid-cols-1 gap-4 md:hidden">
                  {filteredStudents.map((student) => {
                    const completedSet = new Set(student.completedConcepts || []);
                    const completedCount = completedSet.size;
                    const overallPercent =
                      totalPlatformConcepts > 0
                        ? Math.round((completedCount / totalPlatformConcepts) * 100)
                        : 0;

                    return (
                      <div
                        key={student._id}
                        className="bg-[#2A2A2A] p-4 rounded-xl border border-gray-800 space-y-3"
                      >
                        <div className="flex justify-between items-start gap-2">
                          <div className="min-w-0">
                            <div className="font-semibold text-white truncate">{student.name}</div>
                            <div className="text-xs text-gray-400 truncate">{student.email}</div>
                          </div>
                          <span className="text-xs text-gray-500 shrink-0">
                            {student.createdAt
                              ? new Date(student.createdAt).toLocaleDateString()
                              : '—'}
                          </span>
                        </div>

                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="font-semibold text-emerald-400">
                              Overall: {overallPercent}%
                            </span>
                            <span className="text-gray-400">
                              {completedCount}/{totalPlatformConcepts} lessons
                            </span>
                          </div>
                          <div className="w-full h-2 bg-[#1F1F1F] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-emerald-500"
                              style={{ width: `${overallPercent}%` }}
                            />
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {courses.map((course) => {
                            const cTotal = course.concepts?.length || 0;
                            const cDone =
                              course.concepts?.filter((c) => completedSet.has(c._id)).length || 0;
                            const cPercent =
                              cTotal > 0 ? Math.round((cDone / cTotal) * 100) : 0;

                            return (
                              <span
                                key={course._id}
                                className={`text-xs px-2 py-1 rounded border ${
                                  cPercent === 100
                                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                                    : cPercent > 0
                                    ? 'bg-sky-500/15 border-sky-500/30 text-sky-300'
                                    : 'bg-[#1F1F1F] border-gray-800 text-gray-400'
                                }`}
                              >
                                {course.title}: {cPercent}%
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop Table */}
                <div className="hidden md:block bg-[#2A2A2A] rounded-xl border border-gray-800 overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-gray-800 text-xs uppercase tracking-wider text-gray-400 bg-[#262626]">
                        <th className="py-3.5 px-5">Student</th>
                        <th className="py-3.5 px-5">Joined</th>
                        <th className="py-3.5 px-5">Overall Progress</th>
                        <th className="py-3.5 px-5">Course Breakdown</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800 text-sm">
                      {filteredStudents.map((student) => {
                        const completedSet = new Set(student.completedConcepts || []);
                        const completedCount = completedSet.size;
                        const overallPercent =
                          totalPlatformConcepts > 0
                            ? Math.round((completedCount / totalPlatformConcepts) * 100)
                            : 0;

                        return (
                          <tr key={student._id} className="hover:bg-[#1F1F1F]/50 transition">
                            <td className="py-4 px-5">
                              <div className="font-semibold text-white">{student.name}</div>
                              <div className="text-xs text-gray-400">{student.email}</div>
                            </td>

                            <td className="py-4 px-5 text-gray-400 whitespace-nowrap">
                              {student.createdAt
                                ? new Date(student.createdAt).toLocaleDateString()
                                : '—'}
                            </td>

                            <td className="py-4 px-5 min-w-[200px]">
                              <div className="flex justify-between text-xs mb-1">
                                <span className="font-semibold text-emerald-400">
                                  {overallPercent}%
                                </span>
                                <span className="text-gray-400">
                                  {completedCount}/{totalPlatformConcepts} lessons
                                </span>
                              </div>
                              <div className="w-full h-2 bg-[#1F1F1F] rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-emerald-500 transition-all duration-300"
                                  style={{ width: `${overallPercent}%` }}
                                />
                              </div>
                            </td>

                            <td className="py-4 px-5">
                              <div className="flex flex-wrap gap-1.5">
                                {courses.map((course) => {
                                  const cTotal = course.concepts?.length || 0;
                                  const cDone =
                                    course.concepts?.filter((c) => completedSet.has(c._id)).length ||
                                    0;
                                  const cPercent =
                                    cTotal > 0 ? Math.round((cDone / cTotal) * 100) : 0;

                                  return (
                                    <span
                                      key={course._id}
                                      className={`text-xs px-2.5 py-1 rounded-md border ${
                                        cPercent === 100
                                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                                          : cPercent > 0
                                          ? 'bg-sky-500/15 border-sky-500/30 text-sky-300'
                                          : 'bg-[#1F1F1F] border-gray-800 text-gray-400'
                                      }`}
                                    >
                                      {course.title}: {cPercent}%
                                    </span>
                                  );
                                })}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <div className="bg-[#2A2A2A] p-8 sm:p-10 rounded-xl border border-gray-800 text-center text-gray-400">
                {studentSearch
                  ? `No students matched "${studentSearch}".`
                  : 'No students have registered yet.'}
              </div>
            )}
          </>
        )}
      </main>

      {/* MODAL 1: CREATE NEW COURSE */}
      {isNewCourseOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#2A2A2A] border border-gray-700 rounded-xl w-full max-w-md p-5 sm:p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold">Create New Course</h3>
              <button
                onClick={() => setIsNewCourseOpen(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCourse} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
                  Course Title
                </label>
                <input
                  type="text"
                  required
                  value={newCourse.title}
                  onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                  placeholder="e.g., Full-Stack MERN Development"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#1F1F1F] border border-gray-700 text-sm text-white focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
                  Description
                </label>
                <textarea
                  rows="3"
                  required
                  value={newCourse.description}
                  onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                  placeholder="Brief summary shown on the student course card..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#1F1F1F] border border-gray-700 text-sm text-white focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewCourseOpen(false)}
                  className="px-4 py-2 rounded-lg bg-[#1F1F1F] border border-gray-700 text-sm text-gray-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-black font-semibold text-sm disabled:opacity-50"
                >
                  {submitting ? 'Creating...' : 'Publish Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ADD & MANAGE CONCEPTS */}
      {selectedCourse && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#2A2A2A] border border-gray-700 rounded-xl w-full max-w-lg p-5 sm:p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start gap-4">
              <div className="min-w-0">
                <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                  Manage Course Lessons
                </span>
                <h3 className="text-lg font-bold text-white break-words">
                  {selectedCourse.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedCourse(null)}
                className="text-gray-400 hover:text-white shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleAddConcept}
              className="bg-[#1F1F1F] p-4 rounded-lg border border-gray-800 space-y-3"
            >
              <h4 className="text-sm font-semibold text-gray-200">Add New Video Lesson</h4>
              <input
                type="text"
                required
                value={newConcept.conceptName}
                onChange={(e) =>
                  setNewConcept({ ...newConcept, conceptName: e.target.value })
                }
                placeholder="Lesson Title (e.g., 1. Introduction to Binary Trees)"
                className="w-full px-3.5 py-2 rounded-lg bg-[#2A2A2A] border border-gray-700 text-sm text-white focus:outline-none focus:border-emerald-400"
              />
              <input
                type="url"
                required
                value={newConcept.youtubeUrl}
                onChange={(e) =>
                  setNewConcept({ ...newConcept, youtubeUrl: e.target.value })
                }
                placeholder="YouTube URL (https://www.youtube.com/watch?v=...)"
                className="w-full px-3.5 py-2 rounded-lg bg-[#2A2A2A] border border-gray-700 text-sm text-white focus:outline-none focus:border-emerald-400"
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-black font-semibold text-sm transition disabled:opacity-50"
              >
                {submitting ? 'Adding...' : '+ Add Lesson to Course'}
              </button>
            </form>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Existing Lessons ({selectedCourse.concepts?.length || 0})
              </h4>

              {selectedCourse.concepts?.length > 0 ? (
                <div className="divide-y divide-gray-800 bg-[#1F1F1F] rounded-lg border border-gray-800">
                  {selectedCourse.concepts.map((concept, idx) => (
                    <div
                      key={concept._id}
                      className="px-3.5 py-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <PlayCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span className="text-sm text-gray-200 truncate">
                          {idx + 1}. {concept.conceptName}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteConcept(concept._id)}
                        className="text-gray-400 hover:text-red-400 p-1 rounded transition shrink-0"
                        title="Remove lesson"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-500 py-2">No lessons added to this course yet.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: DELETE COURSE CONFIRMATION */}
      {courseToDelete && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#2A2A2A] border border-gray-700 rounded-xl w-full max-w-sm p-5 sm:p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-white">Delete Course?</h3>
            <p className="text-sm text-gray-300">
              Are you sure you want to delete{' '}
              <span className="font-semibold text-white">"{courseToDelete.title}"</span>? This will
              permanently remove all {courseToDelete.concepts?.length || 0} lessons inside it.
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setCourseToDelete(null)}
                className="px-4 py-2 rounded-lg bg-[#1F1F1F] border border-gray-700 text-sm text-gray-300 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmDeleteCourse}
                className="px-4 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white font-semibold text-sm disabled:opacity-50"
              >
                {submitting ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: EDIT COURSE */}
      {courseToEdit && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#2A2A2A] border border-gray-700 rounded-xl w-full max-w-md p-5 sm:p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold">Edit Course</h3>
              <button
                onClick={() => setCourseToEdit(null)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateCourse} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
                  Course Title
                </label>
                <input
                  type="text"
                  required
                  value={courseToEdit.title}
                  onChange={(e) =>
                    setCourseToEdit({ ...courseToEdit, title: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#1F1F1F] border border-gray-700 text-sm text-white focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
                  Description
                </label>
                <textarea
                  rows="3"
                  required
                  value={courseToEdit.description}
                  onChange={(e) =>
                    setCourseToEdit({ ...courseToEdit, description: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#1F1F1F] border border-gray-700 text-sm text-white focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setCourseToEdit(null)}
                  className="px-4 py-2 rounded-lg bg-[#1F1F1F] border border-gray-700 text-sm text-gray-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-black font-semibold text-sm disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;