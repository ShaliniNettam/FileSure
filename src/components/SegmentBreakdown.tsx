import type { ParsedIdentifier, SegmentInfo } from '../lib/cinParser';

interface SegmentBreakdownProps {
  item: ParsedIdentifier;
}

const VALID_PASTEL_STYLES: Record<SegmentInfo['key'], string> = {
  listing: 'bg-sky-50/90 border-sky-200/80',
  industry: 'bg-indigo-50/90 border-indigo-200/80',
  state: 'bg-emerald-50/90 border-emerald-200/80',
  year: 'bg-amber-50/90 border-amber-200/80',
  companyType: 'bg-pink-50/90 border-pink-200/80',
  rocNumber: 'bg-purple-50/90 border-purple-200/80',
  series: 'bg-sky-50/90 border-sky-200/80',
  separator: 'bg-slate-100/90 border-slate-200/80',
  serial: 'bg-purple-50/90 border-purple-200/80',
};

export function SegmentBreakdown({ item }: SegmentBreakdownProps) {
  if (item.segments.length === 0) return null;

  return (
    <div className="mt-2.5 rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-semibold text-slate-700">
            {item.entityKind === 'LLP' ? 'LLPIN character breakdown' : 'CIN character breakdown'}
          </span>
          <span
            className={`font-mono text-sm font-bold tracking-wide ${
              item.valid ? 'text-emerald-700' : 'text-rose-700'
            }`}
          >
            {item.normalized}
          </span>
        </div>

        <span
          className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
            item.valid
              ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
              : 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
          }`}
        >
          {item.valid ? 'Structurally Valid (Format Only)' : 'Structural / Regulatory Errors'}
        </span>
      </div>

      <div
        className={`grid grid-cols-2 gap-2.5 sm:grid-cols-3 ${
          item.entityKind === 'LLP' ? 'lg:grid-cols-3' : 'lg:grid-cols-6'
        }`}
      >
        {item.segments.map((seg) => (
          <div
            key={`${seg.key}-${seg.range}`}
            className={`rounded-lg border p-2.5 text-left transition-colors ${
              seg.valid
                ? VALID_PASTEL_STYLES[seg.key]
                : 'border-rose-300 bg-rose-50/90'
            }`}
          >
            <div className="flex items-center justify-between gap-1">
              <span
                className={`font-mono text-sm font-bold ${
                  seg.valid ? 'text-slate-900' : 'text-rose-800'
                }`}
              >
                {seg.value}
              </span>
              <span className="text-[10px] font-medium text-slate-400">{seg.range}</span>
            </div>
            <div
              className={`mt-1 text-xs font-medium ${
                seg.valid ? 'text-slate-700' : 'text-rose-700'
              }`}
            >
              {seg.label}
            </div>
            <div
              className={`mt-0.5 text-[11px] leading-snug ${
                seg.valid ? 'text-slate-500' : 'text-rose-700'
              }`}
            >
              {seg.valid ? seg.meaning : `Expected: ${seg.expected}`}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
