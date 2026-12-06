'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import {
  FileText,
  Globe,
  Link2,
  Loader2,
  Mail,
  MessageSquare,
  RotateCcw,
  ScanSearch,
  ShieldAlert,
  Smartphone,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useAuth } from '@/hooks/useAuth';
import { SAMPLE_THREAT_PRESETS } from '@/lib/demo-data';
import { cn } from '@/lib/utils';
import type { AnalysisReport, InputType } from '@/types/threat';
import { AnalysisReportView } from './AnalysisReportView';

const analyzerFormSchema = z.object({
  inputType: z.enum(['url', 'text', 'email', 'sms', 'message']),
  content: z
    .string()
    .trim()
    .min(3, 'Enter at least 3 characters or a URL to analyze.')
    .max(25000, 'Content exceeds the 25,000 character maximum.'),
  senderEmail: z.string().max(320).optional(),
  replyToEmail: z.string().max(320).optional(),
  subject: z.string().max(500).optional(),
  attachmentNames: z.string().max(500).optional(),
  externalIntelConsent: z.boolean(),
  aiAnalysisConsent: z.boolean(),
});

type AnalyzerFormValues = z.infer<typeof analyzerFormSchema>;

const INPUT_MODES: Array<{ id: InputType; label: string; icon: typeof Link2 }> = [
  { id: 'url', label: 'URL Analysis', icon: Link2 },
  { id: 'text', label: 'Text Analysis', icon: FileText },
  { id: 'email', label: 'Email Analysis', icon: Mail },
  { id: 'sms', label: 'SMS Analysis', icon: Smartphone },
  { id: 'message', label: 'Message Analysis', icon: MessageSquare },
];

export function ThreatAnalyzerWorkspace({
  initialInputType = 'email',
  initialContent = '',
}: {
  initialInputType?: InputType;
  initialContent?: string;
}) {
  const { user } = useAuth();
  const [activeMode, setActiveMode] = useState<InputType>(initialInputType);
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [submittedRawText, setSubmittedRawText] = useState<string>('');
  const [savedToHistory, setSavedToHistory] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<AnalyzerFormValues>({
    resolver: zodResolver(analyzerFormSchema),
    defaultValues: {
      inputType: initialInputType,
      content: initialContent,
      senderEmail: '',
      replyToEmail: '',
      subject: '',
      attachmentNames: '',
      externalIntelConsent: user?.preferences.defaultExternalIntelConsent ?? false,
      aiAnalysisConsent: user?.preferences.defaultAiAnalysisConsent ?? false,
    },
  });

  const selectInputMode = (mode: InputType) => {
    setActiveMode(mode);
    setValue('inputType', mode);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.endsWith('.txt') && file.type !== 'text/plain') {
      setServerError('Please upload a plain text (.txt) file.');
      return;
    }
    if (file.size > 200_000) {
      setServerError('Uploaded .txt file must be under 200 KB.');
      return;
    }
    const text = await file.text();
    setValue('content', text.slice(0, 25000), { shouldValidate: true });
    selectInputMode('text');
    setServerError(null);
  };

  const onSubmit = async (values: AnalyzerFormValues) => {
    setServerError(null);
    setIsScanning(true);
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: values.content,
          inputType: values.inputType,
          externalIntelConsent: values.externalIntelConsent,
          aiAnalysisConsent: values.aiAnalysisConsent,
          saveToHistory: Boolean(user),
          emailMetadata:
            values.inputType === 'email'
              ? {
                  senderEmail: values.senderEmail || undefined,
                  replyToEmail: values.replyToEmail || undefined,
                  subject: values.subject || undefined,
                  attachmentNames: values.attachmentNames || undefined,
                }
              : undefined,
        }),
      });

      const data = (await res.json()) as {
        report?: AnalysisReport;
        savedToHistory?: boolean;
        error?: string;
      };

      if (!res.ok || !data.report) {
        setServerError(data.error || 'Analysis failed. Please verify your input and try again.');
        return;
      }

      setSubmittedRawText(values.content);
      setReport(data.report);
      setSavedToHistory(Boolean(data.savedToHistory));
    } catch {
      setServerError('Network error while contacting the CyberShield AI analysis endpoint.');
    } finally {
      setIsScanning(false);
    }
  };

  const handleReset = () => {
    reset({
      inputType: 'email',
      content: '',
      senderEmail: '',
      replyToEmail: '',
      subject: '',
      attachmentNames: '',
      externalIntelConsent: false,
      aiAnalysisConsent: false,
    });
    setActiveMode('email');
    setReport(null);
    setServerError(null);
    setSavedToHistory(false);
  };

  return (
    <div className="space-y-8">
      <div className="glass-panel rounded-3xl p-5 sm:p-8">
        {/* Mode Tabs */}
        <div className="flex flex-wrap gap-2">
          {INPUT_MODES.map((mode) => {
            const Icon = mode.icon;
            const selected = activeMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => selectInputMode(mode.id)}
                className={cn(
                  'inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition sm:text-sm',
                  selected
                    ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-200 shadow-[0_0_20px_rgba(0,229,255,0.18)]'
                    : 'border-white/10 bg-slate-900/50 text-slate-300 hover:border-white/25 hover:text-white'
                )}
              >
                <Icon className="h-4 w-4" />
                {mode.label}
              </button>
            );
          })}
        </div>

        {/* Sample Presets */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-400">Load sample test case:</span>
          {SAMPLE_THREAT_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                selectInputMode(preset.inputType);
                setValue('content', preset.content, { shouldValidate: true });
                setServerError(null);
              }}
              className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-300 transition hover:border-cyan-400/40 hover:text-cyan-200"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-5">
          {/* Email Metadata Fields */}
          {activeMode === 'email' && (
            <div className="grid gap-3 rounded-2xl border border-cyan-500/15 bg-slate-950/50 p-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Sender Email (optional)
                </label>
                <input
                  {...register('senderEmail')}
                  placeholder="e.g. support@paypa1-verify.xyz"
                  className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Reply-To Email (optional)
                </label>
                <input
                  {...register('replyToEmail')}
                  placeholder="e.g. collector@unrelated-domain.top"
                  className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Subject Line (optional)
                </label>
                <input
                  {...register('subject')}
                  placeholder="e.g. Urgent action required: Account suspended"
                  className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Attachment Names (optional)
                </label>
                <input
                  {...register('attachmentNames')}
                  placeholder="e.g. invoice_2026.html, payment.zip"
                  className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* Main Input Textarea */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label htmlFor="threat-content" className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Suspicious URL, Message, Email, or Text
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-medium text-cyan-300 transition hover:border-cyan-400/50">
                <Upload className="h-3.5 w-3.5" />
                Upload .txt
                <input
                  type="file"
                  accept=".txt,text/plain"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
            <textarea
              id="threat-content"
              rows={6}
              {...register('content')}
              placeholder="Paste suspicious URLs (one or multiple), phishing emails, SMS alerts, or social media messages here. CyberShield AI treats all input as untrusted text and never visits links."
              className="w-full rounded-2xl border border-cyan-500/20 bg-slate-950/85 p-4 font-mono text-sm text-slate-100 placeholder:font-sans placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400/40"
            />
            {errors.content && (
              <p className="mt-1.5 text-xs text-red-400">{errors.content.message}</p>
            )}
          </div>

          {/* Consent Controls */}
          <div className="grid gap-3 md:grid-cols-2">
            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-slate-950/60 p-3.5 transition hover:border-cyan-400/35">
              <input
                type="checkbox"
                {...register('externalIntelConsent')}
                className="mt-0.5 h-4 w-4 rounded border-slate-600 bg-slate-900 text-cyan-400 focus:ring-cyan-400"
              />
              <div className="text-xs">
                <div className="flex items-center gap-1.5 font-semibold text-slate-200">
                  <Globe className="h-3.5 w-3.5 text-cyan-400" />
                  External Threat Intelligence Consent
                </div>
                <p className="mt-0.5 text-slate-400">
                  Allow server-side reputation lookup via configured Safe Browsing, VirusTotal, or
                  URLhaus APIs. Off by default to keep URLs local.
                </p>
              </div>
            </label>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-slate-950/60 p-3.5 transition hover:border-violet-400/35">
              <input
                type="checkbox"
                {...register('aiAnalysisConsent')}
                className="mt-0.5 h-4 w-4 rounded border-slate-600 bg-slate-900 text-violet-400 focus:ring-violet-400"
              />
              <div className="text-xs">
                <div className="flex items-center gap-1.5 font-semibold text-slate-200">
                  <Sparkles className="h-3.5 w-3.5 text-violet-400" />
                  Server-Side AI Contextual Analysis
                </div>
                <p className="mt-0.5 text-slate-400">
                  Include optional server-side LLM triage when an AI API key is configured. Falls
                  back seamlessly to deterministic rules otherwise.
                </p>
              </div>
            </label>
          </div>

          {serverError && (
            <div className="flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-200">
              <ShieldAlert className="h-4 w-4 shrink-0 text-red-400" />
              {serverError}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-400">
              {user
                ? `Signed in as ${user.email} — scans auto-save to Analysis History.`
                : 'No sign-in required for one-time scans. Sign in to save history.'}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                <RotateCcw className="h-4 w-4" />
                Clear & Reset
              </button>

              <button
                type="submit"
                disabled={isScanning}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 via-cyan-500 to-emerald-400 px-6 py-2.5 text-sm font-bold text-slate-950 shadow-[0_0_28px_rgba(0,229,255,0.35)] transition hover:brightness-110 disabled:opacity-60"
              >
                {isScanning ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Scanning Threat Patterns…
                  </>
                ) : (
                  <>
                    <ScanSearch className="h-4 w-4" />
                    Analyze Threat
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Scanning Animation State */}
      {isScanning && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass-panel relative overflow-hidden rounded-2xl p-6 text-center"
        >
          <motion.div
            className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent"
            animate={{ x: ['-100%', '100%'] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
          />
          <p className="font-mono text-sm text-cyan-300">
            Parsing URLs • Evaluating IDN/Punycode • Matching Phishing Heuristics • Checking DNS…
          </p>
        </motion.div>
      )}

      {/* Results */}
      {report && !isScanning && (
        <AnalysisReportView
          report={report}
          rawTextForHighlight={submittedRawText}
          savedToHistory={savedToHistory}
        />
      )}
    </div>
  );
}
