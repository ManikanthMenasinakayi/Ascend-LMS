import { useState, useEffect } from 'react';
import { PlusCircle, Video, LogOut, BookOpen } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');

  // Course creation state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  // Concept (lesson) creation state
  const [conceptTitle, setConceptTitle] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

    const fetchCourses = async () => {
        try {
            const { data } = await api.get('/courses');
            // Safely extract the array whether backend returns [...], { courses: [...] }, or { data: [...] }
            const courseList = Array.isArray(data)
              ? data
              : data.courses || data.data || [];

            setCourses(courseList);
            if (courseList.length > 0 && !selectedCourseId) {
              setSelectedCourseId(courseList[0]._id);
            }
        } catch (err) {
            setError('Failed to load courses.');
        }
    };

  useEffect(() => {
    fetchCourses();
  }, []);

    const handleCreateCourse = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');
        try {
            const { data } = await api.post('/courses', { title, description });
            const createdCourse = data.course || data.data || data;

            setTitle('');
            setDescription('');
            setMessage('Course created successfully!');
            await fetchCourses();

            if (createdCourse?._id) {
                setSelectedCourseId(createdCourse._id);
            }
        }catch (err) {
            setError(err.response?.data?.message || 'Could not create course.');
        }
    };

  const handleAddConcept = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    if (!selectedCourseId) {
      setError('Please select or create a course first.');
      return;
    }
    try {
      await api.post(`/courses/${selectedCourseId}/concepts`, {
        conceptName: conceptTitle,
        youtubeUrl,
      });
      setConceptTitle('');
      setYoutubeUrl('');
      setMessage('Concept lesson added!');
      fetchCourses();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not add concept.');
    }
  };

  return (
    <div className="min-h-screen bg-[#1F1F1F] text-white">
      {/* Top Navbar */}
      <header className="border-b border-gray-800 bg-[#262626] px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-emerald-400" />
          <h1 className="text-xl font-bold text-emerald-400">Ascend - Admin Studio</h1>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-300">Admin: {user?.name}</span>
          <button
            onClick={logout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/15 text-red-400 border border-red-500/30 hover:bg-red-500/25 text-sm"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-6 space-y-6">
        {message && (
          <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/40 text-emerald-400 text-sm">
            {message}
          </div>
        )}
        {error && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/40 text-red-400 text-sm">
            {error}
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6">
          {/* Form 1: Create Course */}
          <form
            onSubmit={handleCreateCourse}
            className="bg-[#2A2A2A] p-6 rounded-xl border border-gray-800 space-y-4"
          >
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <PlusCircle className="w-5 h-5 text-emerald-400" /> Create New Course
            </h2>
            <div>
              <label className="block text-sm text-gray-300 mb-1">Course Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Full-Stack MERN Bootcamp"
                className="w-full px-3 py-2 rounded-lg bg-[#1F1F1F] border border-gray-700 text-white focus:outline-none focus:border-emerald-400"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-1">Description</label>
              <textarea
                rows="3"
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief course summary..."
                className="w-full px-3 py-2 rounded-lg bg-[#1F1F1F] border border-gray-700 text-white focus:outline-none focus:border-emerald-400"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-black font-semibold transition"
            >
              Create Course
            </button>
          </form>

          {/* Form 2: Add YouTube Concept */}
          <form
            onSubmit={handleAddConcept}
            className="bg-[#2A2A2A] p-6 rounded-xl border border-gray-800 space-y-4"
          >
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Video className="w-5 h-5 text-emerald-400" /> Add YouTube Concept
            </h2>
            <div>
              <label className="block text-sm text-gray-300 mb-1">Select Course</label>
              <select
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#1F1F1F] border border-gray-700 text-white focus:outline-none focus:border-emerald-400"
              >
                {courses.length === 0 && <option value="">No courses available</option>}
                {courses.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.title} ({c.concepts?.length || 0} lessons)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-1">Concept / Lesson Title</label>
              <input
                type="text"
                required
                value={conceptTitle}
                onChange={(e) => setConceptTitle(e.target.value)}
                placeholder="e.g., 01. Introduction to Node.js"
                className="w-full px-3 py-2 rounded-lg bg-[#1F1F1F] border border-gray-700 text-white focus:outline-none focus:border-emerald-400"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-1">YouTube Video URL</label>
              <input
                type="url"
                required
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full px-3 py-2 rounded-lg bg-[#1F1F1F] border border-gray-700 text-white focus:outline-none focus:border-emerald-400"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-black font-semibold transition"
            >
              Add Lesson to Course
            </button>
          </form>
        </div>

        {/* Course Overview List */}
        <section className="bg-[#2A2A2A] p-6 rounded-xl border border-gray-800">
          <h2 className="text-lg font-semibold mb-4">Published Courses ({courses.length})</h2>
          <div className="space-y-3">
            {courses.map((course) => (
              <div
                key={course._id}
                className="p-4 rounded-lg bg-[#1F1F1F] border border-gray-800 flex justify-between items-center"
              >
                <div>
                  <h3 className="font-semibold text-white">{course.title}</h3>
                  <p className="text-sm text-gray-400">{course.description}</p>
                </div>
                <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  {course.concepts?.length || 0} Concepts
                </span>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default AdminDashboard;