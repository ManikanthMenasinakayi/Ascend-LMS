import { useEffect, useRef, useState } from 'react';
import { Award, Download, FileText, X, ShieldCheck, ExternalLink } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import api from '../api/axios';

const CertificateModal = ({ isOpen, onClose, studentName, course, userId }) => {
  const certificateRef = useRef(null);
  const [downloading, setDownloading] = useState(false);
  const [certRecord, setCertRecord] = useState(null);

  useEffect(() => {
    if (!isOpen || !course?._id) return;

    let isMounted = true;
    api
      .post(`/certificates/issue/${course._id}`)
      .then(({ data }) => {
        if (isMounted && data.certificate) {
          setCertRecord(data.certificate);
        }
      })
      .catch((err) => {
        console.error('Failed to sync certificate with database:', err);
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, course?._id]);

  if (!isOpen || !course) return null;

  const fallbackCourseId = (course._id || '0000').slice(-6).toUpperCase();
  const fallbackUserId = (userId || '0000').slice(-6).toUpperCase();
  const verificationId =
    certRecord?.credentialId || `ASCEND-${fallbackCourseId}-${fallbackUserId}`;

  const displayStudentName = certRecord?.studentName || studentName || 'Student';
  const displayCourseTitle = certRecord?.courseTitle || course.title;
  const displayLessonsCount =
    certRecord?.lessonsCompleted ?? (course.concepts?.length || 0);

  const formattedDate = new Date(
    certRecord?.issuedAt || Date.now()
  ).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const safeFileName = `${(displayCourseTitle || 'Course')
    .replace(/[^a-z0-9]/gi, '_')
    .toLowerCase()}_certificate`;

  const captureCertificate = async () => {
    if (!certificateRef.current) return null;
    return await html2canvas(certificateRef.current, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#16181D',
    });
  };

  const handleDownloadPNG = async () => {
    setDownloading(true);
    try {
      const canvas = await captureCertificate();
      if (!canvas) return;
      const link = document.createElement('a');
      link.download = `${safeFileName}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error('PNG export failed:', err);
    } finally {
      setDownloading(false);
    }
  };

  const handleDownloadPDF = async () => {
    setDownloading(true);
    try {
      const canvas = await captureCertificate();
      if (!canvas) return;
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'px',
        format: [canvas.width / 2, canvas.height / 2],
      });
      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width / 2, canvas.height / 2);
      pdf.save(`${safeFileName}.pdf`);
    } catch (err) {
      console.error('PDF export failed:', err);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#262626] border border-gray-700 rounded-2xl w-full max-w-4xl p-6 space-y-5 shadow-2xl">
        {/* Modal Header */}
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-emerald-400" />
            <h3 className="text-lg font-bold text-white">Course Completion Certificate</h3>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={`/verify/${verificationId}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1F1F1F] hover:bg-gray-800 text-emerald-400 border border-emerald-500/30 text-sm font-medium transition"
            >
              <ExternalLink className="w-4 h-4" />
              Verify Link
            </a>

            <button
              onClick={handleDownloadPNG}
              disabled={downloading}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1F1F1F] hover:bg-gray-800 text-gray-200 border border-gray-700 hover:border-emerald-400 text-sm font-medium transition disabled:opacity-50"
            >
              <Download className="w-4 h-4 text-emerald-400" />
              {downloading ? 'Exporting...' : 'Download PNG'}
            </button>

            <button
              onClick={handleDownloadPDF}
              disabled={downloading}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-black font-semibold text-sm transition disabled:opacity-50"
            >
              <FileText className="w-4 h-4" />
              {downloading ? 'Exporting...' : 'Download PDF'}
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-[#1F1F1F] transition"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Certificate Canvas */}
        <div className="overflow-x-auto pb-1">
          <div
            ref={certificateRef}
            style={{
              backgroundColor: '#16181D',
              border: '2px solid #10B981',
              color: '#F9FAFB',
              minWidth: '720px',
              padding: '36px',
              borderRadius: '14px',
              position: 'relative',
              fontFamily: 'system-ui, -apple-system, sans-serif',
            }}
          >
            <div
              style={{
                border: '1px solid rgba(16, 185, 129, 0.3)',
                borderRadius: '10px',
                padding: '36px 40px',
                textAlign: 'center',
                background:
                  'radial-gradient(circle at top right, rgba(16, 185, 129, 0.12), transparent 55%)',
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '6px 14px',
                  borderRadius: '999px',
                  backgroundColor: 'rgba(16, 185, 129, 0.15)',
                  border: '1px solid rgba(16, 185, 129, 0.35)',
                  color: '#34D399',
                  fontSize: '12px',
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  marginBottom: '18px',
                }}
              >
                <ShieldCheck style={{ width: '16px', height: '16px' }} />
                Ascend - LMS Verified Credential
              </div>

              <h1
                style={{
                  fontSize: '32px',
                  fontWeight: 800,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  color: '#FFFFFF',
                  margin: '0 0 8px 0',
                }}
              >
                Certificate of Completion
              </h1>

              <p style={{ color: '#9CA3AF', fontSize: '14px', margin: '0 0 24px 0' }}>
                This is to certify that
              </p>

              <div
                style={{
                  fontSize: '34px',
                  fontWeight: 700,
                  color: '#34D399',
                  borderBottom: '1px solid #374151',
                  display: 'inline-block',
                  padding: '0 32px 8px 32px',
                  marginBottom: '22px',
                }}
              >
                {displayStudentName}
              </div>

              <p style={{ color: '#D1D5DB', fontSize: '15px', margin: '0 0 10px 0' }}>
                has successfully completed all{' '}
                <strong style={{ color: '#FFFFFF' }}>{displayLessonsCount} lessons</strong> in
                the course
              </p>

              <h2
                style={{
                  fontSize: '22px',
                  fontWeight: 700,
                  color: '#FFFFFF',
                  textTransform: 'uppercase',
                  letterSpacing: '0.03em',
                  margin: '0 0 32px 0',
                }}
              >
                {displayCourseTitle}
              </h2>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-end',
                  borderTop: '1px solid #2D3139',
                  paddingTop: '18px',
                  fontSize: '12px',
                  color: '#9CA3AF',
                  textAlign: 'left',
                }}
              >
                <div>
                  <div style={{ color: '#6B7280', textTransform: 'uppercase', fontSize: '10px' }}>
                    Date Issued
                  </div>
                  <div style={{ color: '#E5E7EB', fontWeight: 600, marginTop: '2px' }}>
                    {formattedDate}
                  </div>
                </div>

                <div style={{ textAlign: 'center' }}>
                  <div style={{ color: '#34D399', fontWeight: 700, fontSize: '14px' }}>
                    Ascend - LMS
                  </div>
                  <div style={{ color: '#6B7280', fontSize: '11px' }}>
                    Verify at /verify/{verificationId}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ color: '#6B7280', textTransform: 'uppercase', fontSize: '10px' }}>
                    Credential ID
                  </div>
                  <div
                    style={{
                      color: '#E5E7EB',
                      fontFamily: 'monospace',
                      fontWeight: 600,
                      marginTop: '2px',
                    }}
                  >
                    {verificationId}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CertificateModal;