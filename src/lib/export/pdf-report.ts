import { jsPDF } from 'jspdf';
import type { AnalysisReport } from '@/types/threat';

export function exportReportToPdf(report: AnalysisReport, submittedPreview?: string): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 44;
  const maxWidth = pageWidth - margin * 2;
  let y = 52;

  const ensureSpace = (needed: number) => {
    if (y + needed > doc.internal.pageSize.getHeight() - 50) {
      doc.addPage();
      y = 50;
    }
  };

  // Header Banner
  doc.setFillColor(5, 9, 20);
  doc.rect(0, 0, pageWidth, 88, 'F');
  doc.setTextColor(0, 229, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('CYBERSHIELD AI — SECURITY ANALYSIS REPORT', margin, 40);

  doc.setTextColor(180, 198, 220);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(`Report ID: ${report.id}   |   Generated: ${new Date(report.createdAt).toUTCString()}`, margin, 62);
  doc.text(`Input Mode: ${report.inputType.toUpperCase()}   |   Score Type: Heuristic Estimate`, margin, 76);

  y = 114;

  // Risk Summary Box
  doc.setDrawColor(0, 180, 216);
  doc.setFillColor(244, 248, 253);
  doc.roundedRect(margin, y, maxWidth, 74, 6, 6, 'FD');
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(`Risk Score: ${report.riskScore}/100  (${report.riskLevel})`, margin + 14, y + 24);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.text(`Classification: ${report.classification}`, margin + 14, y + 44);
  doc.text(
    `Phishing Likelihood Estimate: ${report.phishingProbabilityEstimate}% (non-calibrated heuristic estimate)`,
    margin + 14,
    y + 60
  );
  y += 94;

  // Redacted Content Preview
  ensureSpace(70);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(15, 23, 42);
  doc.text('Analyzed Content (Sensitive Data Redacted)', margin, y);
  y += 16;

  doc.setFont('courier', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  const previewText = submittedPreview || report.redactedPreview;
  const previewLines = doc.splitTextToSize(previewText, maxWidth);
  doc.text(previewLines, margin, y);
  y += previewLines.length * 12 + 16;

  // Explanation
  ensureSpace(60);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(15, 23, 42);
  doc.text('Assessment Summary', margin, y);
  y += 16;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(30, 41, 59);
  const expLines = doc.splitTextToSize(report.explanation, maxWidth);
  doc.text(expLines, margin, y);
  y += expLines.length * 13 + 16;

  // Detected Findings
  ensureSpace(50);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(15, 23, 42);
  doc.text(`Detected Indicators & Findings (${report.findings.length})`, margin, y);
  y += 16;

  if (report.findings.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text('• No suspicious indicators triggered in local heuristic checks.', margin + 8, y);
    y += 18;
  } else {
    for (const f of report.findings.slice(0, 18)) {
      ensureSpace(44);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(15, 23, 42);
      doc.text(`• [${f.severity.toUpperCase()} | ${f.status}] ${f.title}`, margin + 6, y);
      y += 13;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(71, 85, 105);
      const descLines = doc.splitTextToSize(f.description, maxWidth - 16);
      doc.text(descLines, margin + 14, y);
      y += descLines.length * 12 + 8;
    }
  }

  // Recommendations
  ensureSpace(60);
  y += 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(15, 23, 42);
  doc.text('Recommended Security Actions', margin, y);
  y += 16;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  for (const rec of report.recommendations) {
    ensureSpace(30);
    const recLines = doc.splitTextToSize(`• ${rec}`, maxWidth - 8);
    doc.text(recLines, margin + 6, y);
    y += recLines.length * 13 + 6;
  }

  // Limitations Footer
  ensureSpace(50);
  y += 10;
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  const disclaimer =
    'Disclaimer: CyberShield AI heuristic risk scores and probability estimates are advisory indicators, not definitive malware verdicts. Submitted URLs are never visited or executed.';
  const dLines = doc.splitTextToSize(disclaimer, maxWidth);
  doc.text(dLines, margin, y);

  doc.save(`cybershield-report-${report.id.slice(0, 8)}.pdf`);
}

