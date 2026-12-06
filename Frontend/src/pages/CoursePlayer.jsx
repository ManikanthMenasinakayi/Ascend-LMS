import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Circle,
  PlayCircle,
  LogOut,
  ArrowLeft,
  ChevronRight,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const getEmbedUrl = (url) => {
  if (!url) return '';
  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : url;
};

const CoursePlayer = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [course, setCourse] = useState(null);
  const [activeConcept, setActiveConcept] = useState(null);
  const [completedIds, setCompletedIds] = useState(user?.completedConcepts || []);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCourseData = async () => {
      try {
        const { data } = await api.get('/courses');
        const courseList = Array.isArray(data) ? data : data.courses || [];
        const matched = courseList.find((c) => c._id === courseId);

        if (data.completedConcepts) {
          setCompletedIds(data.completedConcepts);
        }

        if (matched) {
          setCourse(matched);
          // Auto-select first incomplete lesson, or default to lesson 1
          const firstIncomplete = matched.concepts?.find(
            (c) => !(data.completedConcepts || []).includes(c._id)
          );
          setActiveConcept(firstIncomplete || matched.concepts?.[0] || null);
        }
      } catch (err) {
        console.error('Error loading course:', err);
      } finally {
        setLoading(false);
      }
    };
    loadCourseData();
  }, [courseId]);

  const handleToggleComplete = async (conceptId) => {
    try {
      const { data } = await api.put(`/courses/concepts/${conceptId}/toggle`);
      if (data.completedConcepts) {
        setCompletedIds(data.completedConcepts);
        const savedUser = JSON.parse(localStorage.getItem('user') || '{}');
        localStorage.setItem(
          'user',
          JSON.stringify({ ...savedUser, completedConcepts: data.completedConcepts })
        );
      }
    } catch (err) {
      console.error('Failed to toggle concept:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#1F1F1F] text-gray-400 flex items-center justify-center">
        Loading course workspace...
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-[#1F1F1F] text-white flex flex-col items-center justify-center gap-4">
        <p className="text-gray-400">Course not found.</p>
        <button
          onClick={() => navigate('/dashboard')}
          className="px-4 py-2 rounded-lg bg-emerald-500 text-black font-semibold text-sm"
        >
          Back to All Courses
        </button>
      </div>
    );
  }

  const concepts = course.concepts || [];
  const currentIndex = concepts.findIndex((c) => c._id === activeConcept?._id);
  const nextConcept = currentIndex >= 0 ? concepts[currentIndex + 1] : null;

  const totalConcepts = concepts.length;
  const completedInCourse = concepts.filter((c) => completedIds.includes(c._id)).length;
  const progressPercent =
    totalConcepts > 0 ? Math.round((completedInCourse / totalConcepts) * 100) : 0;

  return (
    <div className="min-h-screen bg-[#1F1F1F] text-white">
      {/* Top Navbar with Back Button */}
      <header className="border-b border-gray-800 bg-[#262626] px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1F1F1F] border border-gray-700 hover:border-emerald-400 text-sm text-gray-200 transition"
          >
            <ArrowLeft className="w-4 h-4 text-emerald-400" /> All Courses
          </button>
          <h1 className="text-lg font-bold text-emerald-400 truncate max-w-md">
            {course.title}
          </h1>
        </div>
        <div className="flex items-center gap-4">
          <span className="hidden sm:inline text-sm text-gray-300">{user?.name}</span>
          <button
            onClick={logout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/15 text-red-400 border border-red-500/30 hover:bg-red-500/25 text-sm"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left 2 Columns: Video Player */}
          <div className="lg:col-span-2 space-y-4">
            <div className="aspect-video w-full rounded-xl overflow-hidden bg-black border border-gray-800">
              {activeConcept ? (
                <iframe
                  src={getEmbedUrl(activeConcept.youtubeUrl)}
                  title={activeConcept.conceptName}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-500">
                  No video lessons added to this course yet.
                </div>
              )}
            </div>

            {activeConcept && (
              <div className="bg-[#2A2A2A] p-4 rounded-xl border border-gray-800 flex flex-wrap justify-between items-center gap-3">
                <div>
                  <h2 className="text-lg font-bold">{activeConcept.conceptName}</h2>
                  <p className="text-sm text-gray-400">
                    Lesson {currentIndex + 1} of {totalConcepts}
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    onClick={() => handleToggleComplete(activeConcept._id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition ${
                      completedIds.includes(activeConcept._id)
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                        : 'bg-emerald-500 text-black hover:bg-emerald-600'
                    }`}
                  >
                    {completedIds.includes(activeConcept._id) ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" /> Completed
                      </>
                    ) : (
                      <>
                        <Circle className="w-4 h-4" /> Mark as Complete
                      </>
                    )}
                  </button>

                  {nextConcept && (
                    <button
                      onClick={() => setActiveConcept(nextConcept)}
                      className="flex items-center gap-1 px-3.5 py-2 rounded-lg bg-[#1F1F1F] border border-gray-700 hover:border-emerald-400 text-sm font-medium transition"
                    >
                      Next <ChevronRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Progress Bar & Playlist */}
          <div className="bg-[#2A2A2A] p-5 rounded-xl border border-gray-800 space-y-4 h-fit">
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-gray-300 font-medium">Course Progress</span>
                <span className="text-emerald-400 font-semibold">{progressPercent}%</span>
              </div>
              <div className="w-full h-2.5 bg-[#1F1F1F] rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <p className="text-xs text-gray-400 mt-1">
                {completedInCourse} of {totalConcepts} concepts completed
              </p>
            </div>

            <div className="divide-y divide-gray-800">
              {concepts.map((concept, idx) => {
                const isDone = completedIds.includes(concept._id);
                const isCurrent = activeConcept?._id === concept._id;
                return (
                  <div
                    key={concept._id}
                    onClick={() => setActiveConcept(concept)}
                    className={`py-3 px-2 flex items-center justify-between gap-3 cursor-pointer rounded-lg transition ${
                      isCurrent ? 'bg-[#1F1F1F]' : 'hover:bg-[#1F1F1F]/50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <PlayCircle
                        className={`w-4 h-4 shrink-0 ${
                          isCurrent ? 'text-emerald-400' : 'text-gray-500'
                        }`}
                      />
                      <span className="text-sm truncate">
                        {idx + 1}. {concept.conceptName}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleComplete(concept._id);
                      }}
                      className="text-emerald-400 hover:scale-110 transition"
                      title="Toggle completion"
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <Circle className="w-5 h-5 text-gray-600" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CoursePlayer;