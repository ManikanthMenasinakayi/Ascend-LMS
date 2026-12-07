import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Circle,
  PlayCircle,
  LogOut,
  ArrowLeft,
  ChevronRight,
  Clock,
  Award,
} from 'lucide-react';
import CertificateModal from '../components/CertificateModal';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const extractYoutubeId = (url) => {
  if (!url) return null;
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : null;
};

// Load YouTube IFrame API script once across the app
let ytApiPromise = null;
const loadYouTubeAPI = () => {
  if (window.YT && window.YT.Player) {
    return Promise.resolve(window.YT);
  }
  if (!ytApiPromise) {
    ytApiPromise = new Promise((resolve) => {
      const existingScript = document.querySelector(
        'script[src="https://www.youtube.com/iframe_api"]'
      );
      if (!existingScript) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        document.body.appendChild(tag);
      }
      const prevCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (prevCallback) prevCallback();
        resolve(window.YT);
      };
    });
  }
  return ytApiPromise;
};

const CoursePlayer = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { user, logout, updateCompletedConcepts } = useAuth();

  const [course, setCourse] = useState(null);
  const [activeConcept, setActiveConcept] = useState(null);
  const [completedIds, setCompletedIds] = useState(user?.completedConcepts || []);
  const [loading, setLoading] = useState(true);
  const [isCertOpen, setIsCertOpen] = useState(false);

  // Live watch progress state for the active lesson (0 to 50%)
  const [watchedPercent, setWatchedPercent] = useState(0);

  // Refs for YouTube Player & interval cleanup
  const playerContainerRef = useRef(null);
  const playerInstanceRef = useRef(null);
  const watchIntervalRef = useRef(null);
  const completingRef = useRef(false);

  const userId = user?.id || user?._id || 'guest';

  // Fetch course & user progress on mount
  useEffect(() => {
    const loadCourseData = async () => {
      try {
        const { data } = await api.get('/courses');
        const courseList = Array.isArray(data) ? data : data.courses || [];
        const matched = courseList.find((c) => c._id === courseId);

        const initialCompleted = data.completedConcepts || user?.completedConcepts || [];
        setCompletedIds(initialCompleted);

        if (matched) {
          setCourse(matched);
          const firstIncomplete = matched.concepts?.find(
            (c) => !initialCompleted.includes(c._id)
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

  // One-way completion trigger when watched time reaches 50%
  const markConceptCompleted = async (conceptId, storageKey) => {
    if (completingRef.current) return;
    completingRef.current = true;

    try {
      const { data } = await api.put(`/courses/concepts/${conceptId}/toggle`);
      if (data.completedConcepts) {
        setCompletedIds(data.completedConcepts);
        updateCompletedConcepts(data.completedConcepts);
        localStorage.removeItem(storageKey);
      }
    } catch (err) {
      console.error('Failed to mark concept complete:', err);
      completingRef.current = false; // Allow retry if network failed
    }
  };

  // Mount YouTube Player & track cumulative playback for the active lesson
  useEffect(() => {
    if (!activeConcept) return;

    const conceptId = activeConcept._id;
    const videoId = extractYoutubeId(activeConcept.youtubeUrl);
    const storageKey = `ascend_watch_${userId}_${conceptId}`;
    const alreadyCompleted = completedIds.includes(conceptId);

    completingRef.current = false;

    // Restore any saved partial watch seconds from localStorage
    let watchedSeconds = Number(localStorage.getItem(storageKey)) || 0;
    setWatchedPercent(alreadyCompleted ? 50 : 0);

    const stopTimer = () => {
      if (watchIntervalRef.current) {
        clearInterval(watchIntervalRef.current);
        watchIntervalRef.current = null;
      }
    };

    const startTimer = (player) => {
      stopTimer();
      if (alreadyCompleted || completingRef.current) return;

      // Tick every 500ms for smooth progress updates
      watchIntervalRef.current = setInterval(() => {
        if (!player || typeof player.getDuration !== 'function') return;

        const duration = player.getDuration();
        if (!duration || duration <= 0) return; // Wait until metadata loads

        const playbackRate =
          typeof player.getPlaybackRate === 'function' ? player.getPlaybackRate() : 1;

        watchedSeconds += 0.5 * playbackRate;
        localStorage.setItem(storageKey, watchedSeconds.toFixed(2));

        const currentPct = Math.min(50, Math.floor((watchedSeconds / duration) * 100));
        setWatchedPercent(currentPct);

        if (watchedSeconds >= duration * 0.5) {
          stopTimer();
          setWatchedPercent(50);
          markConceptCompleted(conceptId, storageKey);
        }
      }, 500);
    };

    let isCancelled = false;

    if (videoId && playerContainerRef.current) {
      loadYouTubeAPI().then((YT) => {
        if (isCancelled || !playerContainerRef.current) return;

        // Destroy any previous player instance cleanly
        if (playerInstanceRef.current) {
          playerInstanceRef.current.destroy();
          playerInstanceRef.current = null;
        }

        // Create a fresh mount node inside container so YouTube API replaces it safely
        playerContainerRef.current.innerHTML = '';
        const mountEl = document.createElement('div');
        mountEl.className = 'w-full h-full';
        playerContainerRef.current.appendChild(mountEl);

        playerInstanceRef.current = new YT.Player(mountEl, {
          videoId,
          width: '100%',
          height: '100%',
          playerVars: {
            rel: 0,
            modestbranding: 1,
          },
          events: {
            onReady: (event) => {
              const dur = event.target.getDuration();
              if (dur > 0 && watchedSeconds > 0 && !alreadyCompleted) {
                setWatchedPercent(Math.min(50, Math.floor((watchedSeconds / dur) * 100)));
              }
            },
            onStateChange: (event) => {
              if (event.data === YT.PlayerState.PLAYING) {
                startTimer(event.target);
              } else {
                stopTimer();
              }
            },
          },
        });
      });
    }

    return () => {
      isCancelled = true;
      stopTimer();
      if (playerInstanceRef.current) {
        playerInstanceRef.current.destroy();
        playerInstanceRef.current = null;
      }
    };
  }, [activeConcept?._id]);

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

  const isActiveLessonDone = activeConcept && completedIds.includes(activeConcept._id);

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
          {/* Left 2 Columns: YouTube IFrame API Player */}
          <div className="lg:col-span-2 space-y-4">
            <div className="aspect-video w-full rounded-xl overflow-hidden bg-black border border-gray-800">
              {activeConcept ? (
                <div ref={playerContainerRef} className="w-full h-full" />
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
                  {/* Read-only Auto-Completion Status Pill */}
                  {isActiveLessonDone ? (
                    <span className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                      <CheckCircle2 className="w-4 h-4" /> Completed
                    </span>
                  ) : (
                    <span className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-amber-500/15 text-amber-300 border border-amber-500/30">
                      <Clock className="w-4 h-4 animate-pulse" />
                      Watch 50% to complete ({watchedPercent}% / 50%)
                    </span>
                  )}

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

          {/* Right Column: Progress Bar & Read-Only Status Playlist */}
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

              {progressPercent === 100 && totalConcepts > 0 && (
                <button
                  onClick={() => setIsCertOpen(true)}
                  className="mt-3 w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-black font-semibold text-sm transition shadow-md"
                >
                  <Award className="w-4 h-4" /> View & Download Certificate
                </button>
              )}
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

                    {/* Non-clickable completion status indicator */}
                    <span
                      title={
                        isDone
                          ? 'Completed (50%+ watched)'
                          : 'Watch 50% of video to complete'
                      }
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                      ) : (
                        <Circle className="w-5 h-5 text-gray-600 shrink-0" />
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      <CertificateModal
        isOpen={isCertOpen}
        onClose={() => setIsCertOpen(false)}
        studentName={user?.name}
        course={course}
        userId={user?.id || user?._id}
      />
    </div>
  );
};

export default CoursePlayer;