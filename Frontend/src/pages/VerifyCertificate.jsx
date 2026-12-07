import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ShieldCheck,
  Search,
  CheckCircle2,
  XCircle,
  BookOpen,
  Award,
  Calendar,
  User,
} from 'lucide-react';
import api from '../api/axios';

const VerifyCertificate = () => {
  const { credentialId: paramId } = useParams();
  const [inputId, setInputId] = useState(paramId || '');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null); // { valid: boolean, certificate?: object, message?: string }

  const runVerification = async (idToCheck) => {
    const cleaned = (idToCheck || '').trim().toUpperCase();
    if (!cleaned) return;

    setLoading(true);
    setResult(null);
    try {
      const { data } = await api.get(
        `/certificates/verify/${encodeURIComponent(cleaned)}`
      );
      setResult(data);
    } catch (err) {
      setResult({
        valid: false,
        message:
          err.response?.data?.message ||
          'No valid certificate found for this Credential ID.',
      });
    } finally {
      setLoading(false);
    }
  };

  // Auto-verify if opened directly via /verify/:credentialId
  useEffect(() => {
    if (paramId) {
      setInputId(paramId.toUpperCase());
      runVerification(paramId);
    }
  }, [paramId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    runVerification(inputId);
  };

  return (
    <div className="min-h-screen bg-[#1F1F1F] text-white flex flex-col">
      {/* Minimal Public Header */}
      <header className="border-b border-gray-800 bg-[#262626] px-4 sm:px-6 py-3.5 flex justify-between items-center gap-3">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <BookOpen className="w-6 h-6 text-emerald-400" />
          <span className="text-lg sm:text-xl font-bold text-emerald-400">
            Ascend - LMS
          </span>
        </Link>
        <Link
          to="/login"
          className="px-3.5 py-1.5 rounded-lg bg-[#1F1F1F] border border-gray-700 hover:border-emerald-400 text-xs sm:text-sm text-gray-200 transition shrink-0"
        >
          Login
        </Link>
      </header>

      {/* Main Verification Card */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-xl bg-[#2A2A2A] border border-gray-800 rounded-2xl p-5 sm:p-7 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-semibold uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" /> Credential Verification
            </div>
            <h1 className="text-xl sm:text-2xl font-bold">
              Verify an Ascend Certificate
            </h1>
            <p className="text-xs sm:text-sm text-gray-400">
              Enter the Credential ID printed on the certificate to confirm its authenticity.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={inputId}
                onChange={(e) => setInputId(e.target.value.toUpperCase())}
                placeholder="e.g., ASCEND-B7E07E-EC27A7"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#1F1F1F] border border-gray-700 text-sm font-mono text-white placeholder-gray-500 focus:outline-none focus:border-emerald-400"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-black font-semibold text-sm transition disabled:opacity-50 shrink-0"
            >
              {loading ? 'Checking...' : 'Verify ID'}
            </button>
          </form>

          {/* Verification Result */}
          {result && result.valid && result.certificate && (
            <div className="bg-[#1F1F1F] border border-emerald-500/40 rounded-xl p-4 sm:p-5 space-y-4">
              <div className="flex items-center gap-2.5 text-emerald-400">
                <CheckCircle2 className="w-6 h-6 shrink-0" />
                <div className="min-w-0">
                  <h2 className="font-bold text-base">
                    Authentic Certificate Verified
                  </h2>
                  <p className="text-xs text-gray-400 font-mono truncate">
                    ID: {result.certificate.credentialId}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-3 border-t border-gray-800 text-sm">
                <div className="flex items-start gap-2.5">
                  <User className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs text-gray-400">Awarded To</div>
                    <div className="font-semibold text-white break-words">
                      {result.certificate.studentName}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Award className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs text-gray-400">Course Completed</div>
                    <div className="font-semibold text-white break-words">
                      {result.certificate.courseTitle}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <BookOpen className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="text-xs text-gray-400">Curriculum Scope</div>
                    <div className="font-semibold text-white">
                      {result.certificate.lessonsCompleted} Lessons Completed
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Calendar className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="text-xs text-gray-400">Issue Date</div>
                    <div className="font-semibold text-white">
                      {new Date(result.certificate.issuedAt).toLocaleDateString(
                        'en-US',
                        {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        }
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {result && !result.valid && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 flex items-center gap-3 text-red-300 text-sm">
              <XCircle className="w-5 h-5 text-red-400 shrink-0" />
              <span>{result.message}</span>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default VerifyCertificate;