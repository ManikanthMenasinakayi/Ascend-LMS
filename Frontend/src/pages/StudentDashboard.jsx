import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Award } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import CertificateModal from '../components/CertificateModal';

const CARD_GRADIENTS = [
  'from-emerald-600 via-teal-600 to-cyan-700',
  'from-indigo-600 via-purple-600 to-pink-600',
  'from-amber-500 via-orange-600 to-rose-600',
  'from-sky-600 via-blue-600 to-indigo-700',
];

const StudentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [completedIds, setCompletedIds] = useState(user?.completedConcepts || []);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [certCourse, setCertCourse] = useState(null);

  useEffect(() => {
    const loadCourses = async () => {
      try {
        const { data } = await api.get('/courses');
        const courseList = Array.isArray(data) ? data : data.courses || [];
        setCourses(courseList);

        if (data.completedConcepts) {
          setCompletedIds(data.completedConcepts);
        }
      } catch (err) {
        console.error('Error loading courses:', err);
      } finally {
        setLoading(false);
      }
    };
    loadCourses();
  }, []);

  const filteredCourses = courses.filter(
    (course) =>
      course.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#1F1F1F] text-white">
      <Navbar />

      <main className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
        {/* Header & Search Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold">My Courses</h2>
            <p className="text-sm text-gray-400">
              Select a course below to start or resume learning
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search courses..."
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-[#2A2A2A] border border-gray-700 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-emerald-400"
            />
          </div>
        </div>

        {/* Course Cards Grid */}
        {loading ? (
          <div className="text-center py-12 text-gray-400">Loading your courses...</div>
        ) : filteredCourses.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {filteredCourses.map((course, index) => {
              const totalConcepts = course.concepts?.length || 0;
              const completedInCourse =
                course.concepts?.filter((c) => completedIds.includes(c._id)).length || 0;
              const progressPercent =
                totalConcepts > 0 ? Math.round((completedInCourse / totalConcepts) * 100) : 0;

              const isCompleted = progressPercent === 100 && totalConcepts > 0;
              const gradientClass = CARD_GRADIENTS[index % CARD_GRADIENTS.length];
              const buttonLabel = isCompleted
                ? 'Review Course'
                : progressPercent > 0
                ? 'Continue'
                : 'Start Course';

              return (
                <div
                  key={course._id}
                  onClick={() => navigate(`/dashboard/${course._id}`)}
                  className="bg-[#2A2A2A] rounded-xl border border-gray-800 overflow-hidden flex flex-col justify-between hover:border-emerald-500/50 hover:-translate-y-1 transition-all duration-200 cursor-pointer shadow-lg"
                >
                  <div>
                    <div
                      className={`h-32 sm:h-36 bg-gradient-to-br ${gradientClass} p-4 sm:p-5 flex flex-col justify-between`}
                    >
                      <span className="self-start text-xs font-semibold px-2.5 py-1 rounded bg-black/35 text-white backdrop-blur-xs">
                        {totalConcepts} {totalConcepts === 1 ? 'Lesson' : 'Lessons'}
                      </span>
                      <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight drop-shadow-sm line-clamp-2">
                        {course.title}
                      </h3>
                    </div>

                    <div className="p-4 sm:p-5">
                      <p className="text-sm text-gray-400 line-clamp-2 min-h-[2.5rem]">
                        {course.description}
                      </p>
                    </div>
                  </div>

                  {/* Progress & Action Footer */}
                  <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-1 space-y-3">
                    <div>
                      <div className="flex justify-between items-center text-xs font-bold tracking-wider mb-1.5">
                        <span className="text-gray-300">{progressPercent}% COMPLETE</span>
                        <span className="text-gray-400">
                          {completedInCourse}/{totalConcepts}
                        </span>
                      </div>
                      <div className="w-full h-2 bg-[#1F1F1F] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 transition-all duration-300"
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/dashboard/${course._id}`);
                        }}
                        className="flex-1 py-2.5 px-3 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-black font-semibold text-sm transition"
                      >
                        {buttonLabel}
                      </button>

                      {isCompleted && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setCertCourse(course);
                          }}
                          className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-[#1F1F1F] hover:bg-gray-800 text-emerald-400 border border-emerald-500/40 text-sm font-semibold transition shrink-0"
                          title="View & Download Certificate"
                        >
                          <Award className="w-4 h-4" />
                          <span>Certificate</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-[#2A2A2A] p-8 rounded-xl border border-gray-800 text-center text-gray-400">
            {searchQuery
              ? `No courses matched "${searchQuery}".`
              : 'No courses published yet. Ask an Admin to create a course!'}
          </div>
        )}
      </main>

      <CertificateModal
        isOpen={Boolean(certCourse)}
        onClose={() => setCertCourse(null)}
        studentName={user?.name}
        course={certCourse}
        userId={user?.id || user?._id}
      />
    </div>
  );
};

export default StudentDashboard;