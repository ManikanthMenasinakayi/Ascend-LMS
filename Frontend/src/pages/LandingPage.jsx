import { Link } from 'react-router-dom';
import {
  BookOpen,
  ShieldCheck,
  Award,
  PlayCircle,
  CheckCircle2,
  ArrowRight,
  BarChart3,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    icon: PlayCircle,
    title: '50% Anti-Skip Watch Tracking',
    description:
      'Tracks real cumulative playback time—accounting for 1x to 2x playback speeds—so lessons mark complete only after genuine engagement.',
  },
  {
    icon: Award,
    title: 'Verifiable Completion Certificates',
    description:
      'Automatically unlocks a personalized credential upon 100% course completion with instant high-resolution PDF and PNG export.',
  },
  {
    icon: ShieldCheck,
    title: 'Public Credential Verification',
    description:
      'Every issued certificate is backed by MongoDB with a unique Credential ID that recruiters and evaluators can verify publicly.',
  },
  {
    icon: BarChart3,
    title: 'Admin Studio & Learner Analytics',
    description:
      'Publish courses, manage curated video lessons, and monitor student completion percentages across your entire catalog.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Enroll & Pick a Course',
    detail: 'Create a free student account and browse structured multi-lesson video courses.',
  },
  {
    step: '02',
    title: 'Watch & Reach 50% per Lesson',
    detail: 'Progress saves automatically as you watch—even across page refreshes or fullscreen playback.',
  },
  {
    step: '03',
    title: 'Claim & Verify Your Credential',
    detail: 'Finish all lessons in a course to download your PDF/PNG certificate and share its verification link.',
  },
];

const LandingPage = () => {
  const { user } = useAuth();
  const dashboardPath = user?.role === 'admin' ? '/admin' : '/dashboard';

  return (
    <div className="min-h-screen bg-[#1F1F1F] text-white flex flex-col">
      {/* Sticky Top Navbar */}
      <header className="border-b border-gray-800 bg-[#262626]/95 backdrop-blur-xs px-4 sm:px-6 py-3.5 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <BookOpen className="w-6 h-6 text-emerald-400" />
            <span className="text-lg sm:text-xl font-bold text-emerald-400">
              Ascend - LMS
            </span>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/verify"
              className="px-3 py-1.5 rounded-lg bg-[#1F1F1F] border border-gray-700 hover:border-emerald-400 text-xs sm:text-sm text-gray-200 transition"
            >
              Verify ID
            </Link>

            {user ? (
              <Link
                to={dashboardPath}
                className="flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-black font-semibold text-xs sm:text-sm transition"
              >
                <span>Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3 py-1.5 rounded-lg text-xs sm:text-sm text-gray-300 hover:text-white transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-3.5 sm:px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-black font-semibold text-xs sm:text-sm transition"
                >
                  Get Started
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-14 sm:pt-20 sm:pb-20">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              Verified Video Learning Platform
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight text-white">
              Master Structured Courses with{' '}
              <span className="text-emerald-400">Verified Progress</span>
            </h1>

            <p className="text-sm sm:text-lg text-gray-400 max-w-2xl mx-auto leading-relaxed">
              Ascend - LMS pairs curated video curricula with anti-skip watch tracking and
              database-backed completion certificates you can download and verify anywhere.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
              {user ? (
                <Link
                  to={dashboardPath}
                  className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-black font-semibold text-sm sm:text-base transition shadow-lg"
                >
                  <span>Continue to {user.role === 'admin' ? 'Admin Studio' : 'My Courses'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-black font-semibold text-sm sm:text-base transition shadow-lg"
                  >
                    <span>Start Learning Free</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/login"
                    className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#2A2A2A] hover:bg-gray-800 text-white border border-gray-700 hover:border-emerald-400 font-semibold text-sm sm:text-base transition"
                  >
                    Sign In
                  </Link>
                </>
              )}

              <Link
                to="/verify"
                className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#262626] hover:bg-[#2A2A2A] text-emerald-400 border border-emerald-500/30 font-medium text-sm sm:text-base transition"
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Verify a Certificate</span>
              </Link>
            </div>

            {/* Trust Highlights */}
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-4 text-xs sm:text-sm text-gray-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Anti-Skip 50% Watch Rule
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Instant PDF & PNG Export
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Public Credential Lookup
              </span>
            </div>
          </div>
        </section>

        {/* Core Platform Features Grid */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 border-t border-gray-800/80">
          <div className="text-center max-w-xl mx-auto mb-10 space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold">Built for Accountable Learning</h2>
            <p className="text-sm text-gray-400">
              Every lesson, progress bar, and certificate is engineered to reflect real watch effort.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="bg-[#2A2A2A] p-5 sm:p-6 rounded-xl border border-gray-800 hover:border-emerald-500/40 transition space-y-3"
              >
                <div className="w-10 h-10 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-white">{title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 border-t border-gray-800/80">
          <div className="text-center max-w-xl mx-auto mb-10 space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold">How It Works</h2>
            <p className="text-sm text-gray-400">
              Three straightforward steps from enrollment to a verified credential.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {STEPS.map(({ step, title, detail }) => (
              <div
                key={step}
                className="bg-[#262626] p-5 sm:p-6 rounded-xl border border-gray-800 space-y-2.5"
              >
                <span className="inline-block text-xs font-mono font-bold px-2.5 py-1 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  STEP {step}
                </span>
                <h3 className="text-base sm:text-lg font-bold text-white">{title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{detail}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 bg-[#262626] px-4 sm:px-6 py-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-gray-400">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-emerald-400" />
            <span className="font-semibold text-gray-200">Ascend - LMS</span>
            <span>— MERN Stack Learning Management System</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/verify" className="hover:text-emerald-400 transition">
              Verify Certificate
            </Link>
            <Link to="/login" className="hover:text-emerald-400 transition">
              Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;