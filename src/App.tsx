import { useDeferredValue, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  FileSpreadsheet,
  Info,
  Loader2,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import {
  parseBatch,
  SAMPLE_INPUT,
  type ParsedIdentifier,
} from './lib/cinParser';
import { SegmentBreakdown } from './components/SegmentBreakdown';
import { FormatGuideModal } from './components/FormatGuideModal';

type FilterKind = 'all' | 'valid' | 'invalid' | 'company' | 'llp' | 'duplicate';

const PAGE_SIZE = 50;

function escapeCsvCell(value: string): string {
  const str = value ?? '';
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function App() {
  const [input, setInput] = useState<string>('');
  const deferredInput = useDeferredValue(input);
  const [filter, setFilter] = useState<FilterKind>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedValidAll, setCopiedValidAll] = useState<boolean>(false);
  const [visibleLimit, setVisibleLimit] = useState<number>(PAGE_SIZE);
  const [guideOpen, setGuideOpen] = useState<boolean>(false);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isProcessing = input !== deferredInput || isUploading;

  const { results, summary } = useMemo(() => parseBatch(deferredInput), [deferredInput]);

  const filteredResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return results.filter((item) => {
      if (filter === 'valid' && !item.valid) return false;
      if (filter === 'invalid' && item.valid) return false;
      if (filter === 'company' && item.entityKind !== 'Company') return false;
      if (filter === 'llp' && item.entityKind !== 'LLP') return false;
      if (filter === 'duplicate' && !item.isDuplicate) return false;

      if (!q) return true;
      const haystack = [
        item.normalized,
        item.raw,
        item.entityKind,
        item.listingStatus,
        item.stateName ?? '',
        item.stateCode ?? '',
        item.yearOfIncorporation?.toString() ?? '',
        item.companyTypeName ?? '',
        item.companyTypeCode ?? '',
        item.industrySector ?? '',
        ...item.errors,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [results, filter, searchQuery]);

  const visibleResults = useMemo(
    () => filteredResults.slice(0, visibleLimit),
    [filteredResults, visibleLimit]
  );

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1500);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const handleCopyAllValid = async () => {
    const validList = results.filter((r) => r.valid).map((r) => r.normalized).join('\n');
    if (!validList) return;
    try {
      await navigator.clipboard.writeText(validList);
      setCopiedValidAll(true);
      setTimeout(() => setCopiedValidAll(false), 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const handleLoadSample = () => {
    setUploadError(null);
    setInput(SAMPLE_INPUT);
    setFilter('all');
    setSearchQuery('');
    setVisibleLimit(PAGE_SIZE);
    setExpandedIds(new Set());
  };

  const handleClear = () => {
    setUploadError(null);
    setInput('');
    setFilter('all');
    setSearchQuery('');
    setVisibleLimit(PAGE_SIZE);
    setExpandedIds(new Set());
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    if (ext !== 'txt' && ext !== 'csv') {
      setUploadError(`Unsupported file ".${ext}". Please upload a .txt or .csv file.`);
      e.target.value = '';
      return;
    }

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = typeof ev.target?.result === 'string' ? ev.target.result : '';
      const cleanedLines = text
        .split(/\r?\n/)
        .map((line) => line.split(',')[0]?.trim() ?? '')
        .filter(Boolean)
        .join('\n');

      if (!cleanedLines) {
        setUploadError(`"${file.name}" did not contain any non-empty lines.`);
      } else {
        setInput(cleanedLines);
        setFilter('all');
        setVisibleLimit(PAGE_SIZE);
      }
      setIsUploading(false);
    };
    reader.onerror = () => {
      setUploadError(`Failed to read "${file.name}". Please check file permissions and try again.`);
      setIsUploading(false);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExportCsv = () => {
    const headers = [
      'Line',
      'Input',
      'Normalized',
      'Format Status',
      'Entity',
      'Listing Status',
      'State / ROC',
      'Year of Incorporation',
      'Company Type',
      'NIC Code',
      'Industry Sector',
      'ROC Reg. No.',
      'Duplicate',
      'Diagnostics / Errors',
      'Verification Note',
    ];
    const rows = filteredResults.map((r) => [
      String(r.lineNumber),
      r.raw,
      r.normalized,
      r.valid ? 'Structurally Valid' : 'Invalid Format',
      r.entityKind,
      r.listingStatus,
      r.stateName ? `${r.stateName} (${r.stateCode})` : r.entityKind === 'LLP' ? 'N/A (LLPIN)' : '',
      r.yearOfIncorporation ? String(r.yearOfIncorporation) : r.entityKind === 'LLP' ? 'N/A (LLPIN)' : '',
      r.companyTypeName ?? '',
      r.industryCode ?? '',
      r.industrySector ?? '',
      r.registrationNumber ?? '',
      r.isDuplicate ? `Yes (first on line ${r.firstSeenLine})` : 'No',
      r.errors.join(' | '),
      'Format check only — not verified against live MCA21 registry',
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCsvCell).join(','))
      .join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cin-llpin-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const nonEmptyLineCount = useMemo(
    () => input.split(/\r?\n/).filter((l) => l.trim().length > 0).length,
    [input]
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-700 text-white shadow-xs">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                  CIN &amp; LLPIN Checker
                </span>
                <span className="hidden rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 ring-1 ring-blue-200/80 sm:inline-block">
                  MCA India Format
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Structural validation &amp; decoding for CAs, lawyers &amp; compliance teams
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200/70 md:inline-flex">
              <ShieldCheck className="h-3.5 w-3.5" />
              100% Client-Side
            </span>
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-2xs transition-colors hover:bg-slate-50 hover:text-slate-900"
            >
              <BookOpen className="h-3.5 w-3.5 text-blue-600" />
              <span>Format Guide</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {/* Input Panel */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <label htmlFor="cin-input" className="text-sm font-semibold text-slate-900">
                Paste CINs or LLPINs (one per line)
              </label>
              <p className="mt-0.5 text-xs text-slate-500">
                Supports 21-character CINs (e.g. <span className="font-mono text-slate-700">L17110MH1973PLC019786</span>) and LLPINs (e.g. <span className="font-mono text-slate-700">AAA-1234</span>). Case-insensitive; quotes &amp; trailing commas are cleaned automatically.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleLoadSample}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 ring-1 ring-blue-200 transition-colors hover:bg-blue-100"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Try Sample List
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.csv"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60"
              >
                {isUploading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600" />
                ) : (
                  <Upload className="h-3.5 w-3.5 text-slate-500" />
                )}
                {isUploading ? 'Reading file...' : 'Import .txt / .csv'}
              </button>

              {input.length > 0 && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear
                </button>
              )}
            </div>
          </div>

          {uploadError && (
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              <XCircle className="h-4 w-4 shrink-0" />
              <span>{uploadError}</span>
            </div>
          )}

          <div className="mt-3 relative">
            <textarea
              id="cin-input"
              value={input}
              onChange={(e) => {
                setUploadError(null);
                setInput(e.target.value);
                setVisibleLimit(PAGE_SIZE);
              }}
              rows={5}
              spellCheck={false}
              placeholder={`L17110MH1973PLC019786\nU74999KA2015PTC082456\nAAA-1234\n\nPaste one or hundreds of CINs / LLPINs here...`}
              className="w-full resize-y rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-3 font-mono text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
            />
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                {isProcessing && <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600" />}
                {nonEmptyLineCount === 0
                  ? 'Waiting for input — results update instantly as you paste'
                  : `${nonEmptyLineCount.toLocaleString()} identifier${nonEmptyLineCount === 1 ? '' : 's'} detected`}
              </span>
              {summary.duplicates > 0 && (
                <span className="font-medium text-amber-700">
                  {summary.duplicates} duplicate{summary.duplicates === 1 ? '' : 's'} in batch
                </span>
              )}
            </div>
          </div>
        </section>

        {/* Empty State */}
        {results.length === 0 ? (
          <section className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center sm:p-10">
            <div className="mx-auto max-w-xl">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                <FileSpreadsheet className="h-6 w-6" />
              </div>
              <h1 className="mt-4 text-lg font-semibold text-slate-900 sm:text-xl">
                Paste any list of CINs or LLPINs above
              </h1>
              <p className="mt-1.5 text-sm text-slate-600">
                Instantly check structural validity, pinpoint exact character-level errors, and decode
                entity type, listing status, state/ROC, incorporation year, and company classification.
              </p>

              {/* Visual 6-block CIN preview */}
              <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50/80 p-4 text-left">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  How a 21-character CIN is decoded
                </div>
                <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-6">
                  {[
                    { val: 'L', lbl: 'Listing', sub: 'Listed / Unlisted', cls: 'bg-sky-50 border-sky-200' },
                    { val: '17110', lbl: 'Industry', sub: '5-digit NIC', cls: 'bg-indigo-50 border-indigo-200' },
                    { val: 'MH', lbl: 'State', sub: 'Maharashtra', cls: 'bg-emerald-50 border-emerald-200' },
                    { val: '1973', lbl: 'Year', sub: 'Incorporated', cls: 'bg-amber-50 border-amber-200' },
                    { val: 'PLC', lbl: 'Company type', sub: 'Public Ltd.', cls: 'bg-pink-50 border-pink-200' },
                    { val: '019786', lbl: 'ROC number', sub: 'Serial number', cls: 'bg-purple-50 border-purple-200' },
                  ].map((item) => (
                    <div key={item.lbl} className={`rounded-lg border p-2 text-center ${item.cls}`}>
                      <div className="font-mono text-sm font-bold text-slate-900">{item.val}</div>
                      <div className="mt-0.5 text-[11px] font-semibold text-slate-800">{item.lbl}</div>
                      <div className="text-[10px] text-slate-600">{item.sub}</div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={handleLoadSample}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-800"
              >
                <Sparkles className="h-4 w-4" />
                Load Sample CINs &amp; LLPINs (Valid + Tricky Errors)
              </button>
            </div>
          </section>
        ) : (
          <>
            {/* Format vs Official MCA Disclaimer + Batch Status Banner */}
            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              {summary.invalid === 0 ? (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-2 text-xs font-medium text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    All {summary.total.toLocaleString()} identifier{summary.total === 1 ? '' : 's'} passed structural &amp; regulatory format checks.
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-600">
                  <Info className="h-4 w-4 shrink-0 text-blue-600" />
                  <span>
                    <strong className="font-semibold text-slate-800">Format validation only:</strong>{' '}
                    Passing checks confirms MCA syntax, not active registration on the live MCA21 portal.
                  </span>
                </div>
              )}

              {summary.invalid === 0 && (
                <span className="text-[11px] text-slate-500 sm:text-right">
                  Format validation only — does not query live MCA21 records.
                </span>
              )}
            </div>

            {/* Summary KPI Strip */}
            <section className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {[
                {
                  key: 'all' as FilterKind,
                  label: 'Total Parsed',
                  value: summary.total,
                  ring: 'ring-slate-200',
                  activeBg: 'bg-slate-900 text-white ring-slate-900',
                  text: 'text-slate-900',
                },
                {
                  key: 'valid' as FilterKind,
                  label: 'Structurally Valid',
                  value: summary.valid,
                  ring: 'ring-emerald-200',
                  activeBg: 'bg-emerald-700 text-white ring-emerald-700',
                  text: 'text-emerald-700',
                },
                {
                  key: 'invalid' as FilterKind,
                  label: 'Invalid',
                  value: summary.invalid,
                  ring: 'ring-rose-200',
                  activeBg: 'bg-rose-700 text-white ring-rose-700',
                  text: 'text-rose-700',
                },
                {
                  key: 'company' as FilterKind,
                  label: 'Companies (CIN)',
                  value: summary.companies,
                  ring: 'ring-blue-200',
                  activeBg: 'bg-blue-700 text-white ring-blue-700',
                  text: 'text-blue-700',
                },
                {
                  key: 'llp' as FilterKind,
                  label: 'LLPs (LLPIN)',
                  value: summary.llps,
                  ring: 'ring-indigo-200',
                  activeBg: 'bg-indigo-700 text-white ring-indigo-700',
                  text: 'text-indigo-700',
                },
                {
                  key: 'duplicate' as FilterKind,
                  label: 'Duplicates',
                  value: summary.duplicates,
                  ring: 'ring-amber-200',
                  activeBg: 'bg-amber-600 text-white ring-amber-600',
                  text: 'text-amber-700',
                },
              ].map((card) => {
                const isActive = filter === card.key;
                return (
                  <button
                    key={card.key}
                    type="button"
                    onClick={() => {
                      setFilter(card.key);
                      setVisibleLimit(PAGE_SIZE);
                    }}
                    className={`rounded-xl p-3.5 text-left ring-1 transition-all ${
                      isActive
                        ? `${card.activeBg} shadow-sm`
                        : `bg-white ${card.ring} hover:bg-slate-50`
                    }`}
                  >
                    <div
                      className={`text-xs font-medium ${
                        isActive ? 'text-white/85' : 'text-slate-500'
                      }`}
                    >
                      {card.label}
                    </div>
                    <div
                      className={`mt-1 text-2xl font-bold tabular-nums ${
                        isActive ? 'text-white' : card.text
                      }`}
                    >
                      {card.value.toLocaleString()}
                    </div>
                  </button>
                );
              })}
            </section>

            {/* Toolbar: Search, Copy Valid & Export */}
            <section className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setVisibleLimit(PAGE_SIZE);
                  }}
                  placeholder="Filter by CIN, state, year, type, or error..."
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
                <span className="mr-1 text-xs text-slate-500">
                  Showing{' '}
                  <strong className="font-semibold text-slate-800">
                    {visibleResults.length.toLocaleString()}
                  </strong>{' '}
                  of{' '}
                  <strong className="font-semibold text-slate-800">
                    {filteredResults.length.toLocaleString()}
                  </strong>{' '}
                  match{filteredResults.length === 1 ? '' : 'es'}
                </span>

                <button
                  type="button"
                  onClick={handleCopyAllValid}
                  disabled={summary.valid === 0}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {copiedValidAll ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-slate-500" />
                  )}
                  {copiedValidAll ? 'Copied Valid' : 'Copy Valid'}
                </button>

                <button
                  type="button"
                  onClick={handleExportCsv}
                  disabled={filteredResults.length === 0}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5 text-blue-600" />
                  Export CSV
                </button>
              </div>
            </section>

            {/* Results: No matches for filter */}
            {filteredResults.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-8 text-center">
                <p className="text-sm font-medium text-slate-700">
                  No identifiers match the current filter or search query.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setFilter('all');
                    setSearchQuery('');
                  }}
                  className="mt-3 text-xs font-semibold text-blue-700 hover:underline"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <>
                {/* Desktop Table View (md and up) */}
                <div className="mt-4 hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs md:block">
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                          <th className="py-3 pl-4 pr-2 w-12">Line</th>
                          <th className="px-3 py-3">Identifier</th>
                          <th className="px-3 py-3">Format Status</th>
                          <th className="px-3 py-3">Entity</th>
                          <th className="px-3 py-3">Listing</th>
                          <th className="px-3 py-3">State / ROC</th>
                          <th className="px-3 py-3">Year</th>
                          <th className="px-3 py-3">Company Type</th>
                          <th className="py-3 pl-3 pr-4">Diagnosis</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {visibleResults.map((item) => (
                          <DesktopRow
                            key={item.id}
                            item={item}
                            expanded={expandedIds.has(item.id)}
                            copied={copiedId === item.id}
                            onToggle={() => toggleExpand(item.id)}
                            onCopy={() => handleCopy(item.normalized, item.id)}
                          />
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Mobile Card View (< md) */}
                <div className="mt-4 space-y-3 md:hidden">
                  {visibleResults.map((item) => (
                    <MobileCard
                      key={item.id}
                      item={item}
                      expanded={expandedIds.has(item.id)}
                      copied={copiedId === item.id}
                      onToggle={() => toggleExpand(item.id)}
                      onCopy={() => handleCopy(item.normalized, item.id)}
                    />
                  ))}
                </div>

                {/* Pagination for very long inputs */}
                {filteredResults.length > visibleLimit && (
                  <div className="mt-4 flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setVisibleLimit((v) => v + PAGE_SIZE)}
                      className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50"
                    >
                      Show {Math.min(PAGE_SIZE, filteredResults.length - visibleLimit)} more
                    </button>
                    <button
                      type="button"
                      onClick={() => setVisibleLimit(filteredResults.length)}
                      className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                    >
                      Show all ({filteredResults.length.toLocaleString()})
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <span>
            Checks MCA India CIN &amp; LLPIN structural rules only — does not verify active registration on MCA21.
          </span>
          <span>Click any row to expand its character-by-character segment breakdown.</span>
        </div>
      </footer>

      <FormatGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
    </div>
  );
}

interface RowProps {
  item: ParsedIdentifier;
  expanded: boolean;
  copied: boolean;
  onToggle: () => void;
  onCopy: () => void;
}

function DesktopRow({ item, expanded, copied, onToggle, onCopy }: RowProps) {
  return (
    <>
      <tr
        onClick={onToggle}
        className={`cursor-pointer transition-colors ${
          item.valid ? 'hover:bg-slate-50/90' : 'bg-rose-50/25 hover:bg-rose-50/50'
        }`}
      >
        <td className="py-3 pl-4 pr-2 font-mono text-xs text-slate-400 align-top">
          <div className="flex items-center gap-1 pt-0.5">
            {item.segments.length > 0 &&
              (expanded ? (
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
              ))}
            <span>{item.lineNumber}</span>
          </div>
        </td>

        <td className="px-3 py-3 align-top">
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-[13px] font-semibold text-slate-900">
              {item.normalized}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onCopy();
              }}
              title="Copy identifier"
              className="rounded p-1 text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
          {item.isDuplicate && (
            <span className="mt-1 inline-block rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 ring-1 ring-amber-200">
              Duplicate (line {item.firstSeenLine})
            </span>
          )}
        </td>

        <td className="px-3 py-3 align-top">
          {item.valid ? (
            <span
              title="Structurally valid per MCA format rules (not verified against live MCA21 registry)"
              className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200/80"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Valid Format
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 ring-1 ring-rose-200/80">
              <XCircle className="h-3.5 w-3.5" />
              Invalid
            </span>
          )}
        </td>

        <td className="px-3 py-3 align-top text-xs font-medium text-slate-700">
          {item.entityKind === 'Company' && (
            <span className="rounded-md bg-blue-50 px-2 py-0.5 font-semibold text-blue-700">
              Company
            </span>
          )}
          {item.entityKind === 'LLP' && (
            <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-semibold text-indigo-700">
              LLP
            </span>
          )}
          {item.entityKind === 'Unknown' && (
            <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-600">
              Unrecognized
            </span>
          )}
        </td>

        <td className="px-3 py-3 align-top text-xs">
          {item.listingStatus === 'Listed' && (
            <span className="font-semibold text-emerald-700">Listed</span>
          )}
          {item.listingStatus === 'Unlisted' && (
            <span className="text-slate-700">Unlisted</span>
          )}
          {item.listingStatus === 'N/A' && (
            <span className="text-slate-400">N/A (LLP)</span>
          )}
          {item.listingStatus === 'Invalid' && (
            <span className="font-medium text-rose-600">—</span>
          )}
        </td>

        <td className="px-3 py-3 align-top text-xs">
          {item.stateName ? (
            <div>
              <span className="font-medium text-slate-800">{item.stateName}</span>
              <span className="ml-1 font-mono text-[11px] text-slate-400">({item.stateCode})</span>
            </div>
          ) : item.entityKind === 'LLP' ? (
            <span className="text-slate-400">Not encoded</span>
          ) : (
            <span className="font-medium text-rose-600">—</span>
          )}
        </td>

        <td className="px-3 py-3 align-top font-mono text-xs">
          {item.yearOfIncorporation ? (
            <span className="font-medium text-slate-800">{item.yearOfIncorporation}</span>
          ) : item.entityKind === 'LLP' ? (
            <span className="font-sans text-slate-400">Not encoded</span>
          ) : (
            <span className="font-sans font-medium text-rose-600">—</span>
          )}
        </td>

        <td className="px-3 py-3 align-top text-xs">
          {item.companyTypeName ? (
            <div>
              <span className="font-medium text-slate-800">{item.companyTypeName}</span>
              {item.companyTypeCode && item.companyTypeCode !== 'LLP' && (
                <span className="ml-1 font-mono text-[11px] text-slate-400">
                  ({item.companyTypeCode})
                </span>
              )}
            </div>
          ) : (
            <span className="font-medium text-rose-600">—</span>
          )}
        </td>

        <td className="py-3 pl-3 pr-4 align-top text-xs max-w-xs">
          {item.valid ? (
            <div className="text-slate-600">
              {item.industrySector ? (
                <span>
                  NIC <span className="font-mono">{item.industryCode}</span> · {item.industrySector}
                </span>
              ) : (
                <span>Valid LLPIN serial #{item.registrationNumber}</span>
              )}
              {item.warnings.map((w, idx) => (
                <div key={idx} className="mt-1 flex items-start gap-1 text-[11px] text-amber-700">
                  <AlertCircle className="mt-0.5 h-3 w-3 shrink-0" />
                  <span>{w}</span>
                </div>
              ))}
            </div>
          ) : (
            <ul className="space-y-1 text-rose-700">
              {item.errors.map((err, idx) => (
                <li key={idx} className="flex items-start gap-1.5 leading-snug">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-rose-500" />
                  <span>{err}</span>
                </li>
              ))}
            </ul>
          )}
        </td>
      </tr>

      {expanded && item.segments.length > 0 && (
        <tr className="bg-slate-50/40">
          <td colSpan={9} className="px-4 pb-4 pt-1">
            <SegmentBreakdown item={item} />
          </td>
        </tr>
      )}
    </>
  );
}

function MobileCard({ item, expanded, copied, onToggle, onCopy }: RowProps) {
  return (
    <div
      className={`rounded-2xl border p-4 shadow-2xs ${
        item.valid ? 'border-slate-200 bg-white' : 'border-rose-200 bg-rose-50/20'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-slate-400">#{item.lineNumber}</span>
            <span className="truncate font-mono text-sm font-bold text-slate-900">
              {item.normalized}
            </span>
            <button
              type="button"
              onClick={onCopy}
              className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Copy identifier"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
          {item.isDuplicate && (
            <span className="mt-1 inline-block rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 ring-1 ring-amber-200">
              Duplicate (first on line {item.firstSeenLine})
            </span>
          )}
        </div>

        {item.valid ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Valid Format
          </span>
        ) : (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 ring-1 ring-rose-200">
            <XCircle className="h-3.5 w-3.5" />
            Invalid
          </span>
        )}
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-slate-100 pt-3 text-xs">
        <div>
          <dt className="text-slate-400">Entity</dt>
          <dd className="font-semibold text-slate-800">
            {item.entityKind === 'Unknown' ? 'Unrecognized' : item.entityKind}
          </dd>
        </div>
        <div>
          <dt className="text-slate-400">Listing</dt>
          <dd className="font-medium text-slate-800">{item.listingStatus}</dd>
        </div>
        <div>
          <dt className="text-slate-400">State / ROC</dt>
          <dd className="font-medium text-slate-800">
            {item.stateName
              ? `${item.stateName} (${item.stateCode})`
              : item.entityKind === 'LLP'
                ? 'Not encoded in LLPIN'
                : '—'}
          </dd>
        </div>
        <div>
          <dt className="text-slate-400">Year</dt>
          <dd className="font-medium text-slate-800">
            {item.yearOfIncorporation ?? (item.entityKind === 'LLP' ? 'Not encoded in LLPIN' : '—')}
          </dd>
        </div>
        <div className="col-span-2">
          <dt className="text-slate-400">Company Type</dt>
          <dd className="font-medium text-slate-800">{item.companyTypeName ?? '—'}</dd>
        </div>
      </dl>

      {!item.valid && item.errors.length > 0 && (
        <ul className="mt-3 space-y-1 rounded-lg bg-rose-50 p-2.5 text-xs text-rose-700">
          {item.errors.map((err, idx) => (
            <li key={idx} className="flex items-start gap-1.5">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-rose-500" />
              <span>{err}</span>
            </li>
          ))}
        </ul>
      )}

      {item.segments.length > 0 && (
        <div className="mt-3">
          <button
            type="button"
            onClick={onToggle}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700"
          >
            {expanded ? (
              <>
                <ChevronDown className="h-3.5 w-3.5" /> Hide segment breakdown
              </>
            ) : (
              <>
                <ChevronRight className="h-3.5 w-3.5" /> Show segment breakdown
              </>
            )}
          </button>
          {expanded && <SegmentBreakdown item={item} />}
        </div>
      )}
    </div>
  );
}

export default App;
