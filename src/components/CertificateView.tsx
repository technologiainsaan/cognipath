import React, { useEffect, useState } from 'react';
import {
  Award,
  Download,
  Printer,
  Sparkles,
  ShieldCheck,
  ArrowLeft,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { CertificateData } from '../types';
import confetti from 'canvas-confetti';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

interface CertificateViewProps {
  certificate: CertificateData;
  onBack: () => void;
}

export const CertificateView: React.FC<CertificateViewProps> = ({
  certificate,
  onBack,
}) => {
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  useEffect(() => {
    confetti({
      particleCount: 120,
      spread: 100,
      origin: { y: 0.4 },
    });
  }, []);

  const handleDownloadPDF = async () => {
    const certificateElement = document.getElementById('certificate-print-canvas');
    if (!certificateElement) {
      window.print();
      return;
    }

    setIsGeneratingPdf(true);
    setDownloadSuccess(false);

    try {
      // High-resolution canvas capture
      const canvas = await html2canvas(certificateElement, {
        scale: 2.5,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
      });

      const imgData = canvas.toDataURL('image/png');
      
      // Calculate landscape A4 dimensions (297 x 210 mm)
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      // Calculate aspect ratio fit
      const canvasAspectRatio = canvas.width / canvas.height;
      const pdfAspectRatio = pdfWidth / pdfHeight;
      
      let finalWidth = pdfWidth - 20; // 10mm margins
      let finalHeight = finalWidth / canvasAspectRatio;

      if (finalHeight > pdfHeight - 20) {
        finalHeight = pdfHeight - 20;
        finalWidth = finalHeight * canvasAspectRatio;
      }

      const xPos = (pdfWidth - finalWidth) / 2;
      const yPos = (pdfHeight - finalHeight) / 2;

      pdf.addImage(imgData, 'PNG', xPos, yPos, finalWidth, finalHeight, undefined, 'FAST');
      
      const fileName = `${certificate.userFullName.replace(/[^a-zA-Z0-9]/g, '_')}_CogniPath_Certificate.pdf`;
      pdf.save(fileName);
      
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 3000);
    } catch (err) {
      console.error('Direct PDF generation failed, falling back to browser print dialog:', err);
      window.print();
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Learning Journey</span>
        </button>

        <div className="flex items-center gap-2">
          {/* Main Direct PDF Download Button */}
          <button
            id="btn-print-certificate"
            onClick={handleDownloadPDF}
            disabled={isGeneratingPdf}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs font-bold transition-all shadow-md cursor-pointer disabled:opacity-60"
            title="Download PDF directly to your device"
          >
            {isGeneratingPdf ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating PDF...</span>
              </>
            ) : downloadSuccess ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                <span>Downloaded!</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Download PDF</span>
              </>
            )}
          </button>

          {/* Secondary Print Button */}
          <button
            id="btn-system-print-certificate"
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs font-semibold transition-all cursor-pointer"
            title="Open browser print dialog"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </button>
        </div>
      </div>

      {/* Main Certificate Canvas */}
      <div
        id="certificate-print-canvas"
        className="relative bg-white text-zinc-900 p-8 sm:p-14 rounded-3xl shadow-2xl border-8 border-double border-indigo-950 overflow-hidden font-serif"
      >
        {/* Ornate Corner Accents */}
        <div className="absolute top-3 left-3 w-16 h-16 border-t-2 border-l-2 border-amber-600 pointer-events-none" />
        <div className="absolute top-3 right-3 w-16 h-16 border-t-2 border-r-2 border-amber-600 pointer-events-none" />
        <div className="absolute bottom-3 left-3 w-16 h-16 border-b-2 border-l-2 border-amber-600 pointer-events-none" />
        <div className="absolute bottom-3 right-3 w-16 h-16 border-b-2 border-r-2 border-amber-600 pointer-events-none" />

        {/* Subtle Watermark Guilloche Background */}
        <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none select-none">
          <Sparkles className="w-96 h-96 text-indigo-950" />
        </div>

        {/* Certificate Header */}
        <div className="text-center space-y-3 relative z-10">
          <div className="inline-flex items-center justify-center gap-2 text-indigo-900">
            <Sparkles className="w-6 h-6 text-amber-500" />
            <span className="text-xs sm:text-sm uppercase tracking-[0.3em] font-sans font-bold text-zinc-600">
              CogniPath AI Certification Institute
            </span>
            <Sparkles className="w-6 h-6 text-amber-500" />
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-indigo-950 tracking-tight pt-2">
            Certificate of Mastery
          </h1>
          <p className="text-xs uppercase tracking-[0.25em] text-amber-700 font-sans font-semibold">
            Verified Professional Competency
          </p>
        </div>

        {/* Recipient Presentation */}
        <div className="text-center my-8 sm:my-10 space-y-4 relative z-10">
          <p className="text-xs sm:text-sm text-zinc-500 font-sans italic">
            This is proudly and officially awarded to
          </p>

          <div className="inline-block border-b-2 border-indigo-900 pb-2 px-8">
            <h2 className="text-2xl sm:text-4xl font-extrabold text-indigo-950 tracking-normal font-sans">
              {certificate.userFullName}
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-zinc-700 max-w-xl mx-auto font-sans leading-relaxed pt-2">
            Congratulations! You have successfully completed your learning journey and achieved mastery in this course:
          </p>

          <div className="text-xl sm:text-2xl font-bold text-indigo-900 font-sans tracking-tight">
            {certificate.courseTopic}
          </div>
        </div>

        {/* Verified Stats Row on Certificate */}
        <div className="grid grid-cols-3 gap-2 max-w-lg mx-auto py-3 px-4 rounded-xl bg-zinc-50 border border-zinc-200 text-center font-sans text-[11px] mb-8 relative z-10">
          <div>
            <span className="text-zinc-400 block text-[10px]">Total Hours</span>
            <strong className="text-indigo-950 font-bold">{certificate.totalHoursSpent} hrs</strong>
          </div>
          <div className="border-x border-zinc-200">
            <span className="text-zinc-400 block text-[10px]">Diagnostic GPA</span>
            <strong className="text-indigo-950 font-bold">{certificate.averageQuizScore}%</strong>
          </div>
          <div>
            <span className="text-zinc-400 block text-[10px]">Tasks Mastered</span>
            <strong className="text-indigo-950 font-bold">{certificate.tasksCompleted} Tasks</strong>
          </div>
        </div>

        {/* Signatures & Seal */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-6 border-t border-zinc-200 relative z-10 font-sans">
          {/* Left: Date & ID */}
          <div className="text-center sm:text-left space-y-1">
            <div className="text-xs text-zinc-600">
              Date Awarded:{' '}
              <strong className="text-zinc-900">{certificate.completionDate}</strong>
            </div>
            <div className="text-[10px] text-zinc-500 font-mono">
              Certificate ID: <strong>{certificate.certificateId}</strong>
            </div>
            <div className="flex items-center gap-1 text-[10px] text-emerald-700 pt-0.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Verifiable Cryptographic Proof</span>
            </div>
          </div>

          {/* Center: Gold Foil Seal Badge */}
          <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-amber-500 via-yellow-400 to-amber-300 p-1 shadow-lg shadow-amber-500/30 flex items-center justify-center shrink-0">
            <div className="w-full h-full rounded-full border-2 border-dashed border-amber-800 flex flex-col items-center justify-center text-center text-amber-950">
              <Award className="w-6 h-6 text-amber-950" />
              <span className="text-[8px] font-black uppercase tracking-tighter">
                COGNIPATH
              </span>
              <span className="text-[6px] uppercase font-bold tracking-widest -mt-0.5">
                VERIFIED
              </span>
            </div>
          </div>

          {/* Right: Signature */}
          <div className="text-center sm:text-right space-y-1">
            <div className="font-serif italic text-lg sm:text-xl text-indigo-900 border-b border-zinc-300 pb-1">
              {certificate.signatureName || 'Dipanshu Kumar'}
            </div>
            <p className="text-[10px] text-zinc-600 font-medium">
              {certificate.signatureRole || 'Head of CogniPath AI Curriculum & Verification'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
