import { X } from 'lucide-react';
import { COMPANY_TYPES, STATE_ROC_CODES } from '../lib/cinParser';

interface FormatGuideModalProps {
  open: boolean;
  onClose: () => void;
}

export function FormatGuideModal({ open, onClose }: FormatGuideModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="format-guide-title"
    >
      <div
        className="max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 id="format-guide-title" className="text-lg font-semibold text-slate-900">
              MCA CIN &amp; LLPIN Reference Guide
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">
              Official Ministry of Corporate Affairs (MCA) identifier structure and code tables.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close reference guide"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-6">
          {/* CIN Anatomy */}
          <section>
            <h3 className="text-sm font-semibold text-slate-900">
              1. Corporate Identity Number (CIN) — 21 Characters
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              Example: <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-800">L17110MH1973PLC019786</code>
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-6">
              {[
                { code: 'L', title: 'Pos 1', desc: 'L = Listed, U = Unlisted' },
                { code: '17110', title: 'Pos 2–6', desc: '5-digit NIC industry code' },
                { code: 'MH', title: 'Pos 7–8', desc: '2-letter State / ROC code' },
                { code: '1973', title: 'Pos 9–12', desc: 'Year of incorporation' },
                { code: 'PLC', title: 'Pos 13–15', desc: 'Company type code' },
                { code: '019786', title: 'Pos 16–21', desc: '6-digit ROC serial no.' },
              ].map((b) => (
                <div key={b.title} className="rounded-lg border border-slate-200 bg-slate-50 p-2.5">
                  <div className="font-mono text-sm font-bold text-blue-700">{b.code}</div>
                  <div className="mt-0.5 text-[11px] font-semibold text-slate-700">{b.title}</div>
                  <div className="mt-0.5 text-[11px] text-slate-500">{b.desc}</div>
                </div>
              ))}
            </div>
          </section>

          {/* LLPIN Anatomy */}
          <section>
            <h3 className="text-sm font-semibold text-slate-900">
              2. Limited Liability Partnership Identification Number (LLPIN)
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              Format: <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-800">AAA-1234</code> —
              3 uppercase series letters, a hyphen, and 4 digits. Unlike a CIN, an LLPIN is purely sequential and
              does not encode listing status, state, year, or sub-type.
            </p>
          </section>

          {/* Company Types */}
          <section>
            <h3 className="text-sm font-semibold text-slate-900">3. Company Type Codes (Pos 13–15)</h3>
            <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {Object.entries(COMPANY_TYPES).map(([code, info]) => (
                <div
                  key={code}
                  className="flex items-center gap-2.5 rounded-lg border border-slate-200/80 px-3 py-2 text-xs"
                >
                  <span className="rounded bg-blue-50 px-1.5 py-0.5 font-mono font-semibold text-blue-700">
                    {code}
                  </span>
                  <span className="text-slate-700">{info.name}</span>
                </div>
              ))}
            </div>
          </section>

          {/* State / ROC Codes */}
          <section>
            <h3 className="text-sm font-semibold text-slate-900">4. State &amp; ROC Codes (Pos 7–8)</h3>
            <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {Object.entries(STATE_ROC_CODES).map(([code, info]) => (
                <div
                  key={code}
                  className="flex items-baseline gap-2 rounded-md border border-slate-200/70 px-2.5 py-1.5 text-xs"
                >
                  <span className="font-mono font-semibold text-slate-900">{code}</span>
                  <span className="truncate text-slate-600" title={info.note ? `${info.name} (${info.note})` : info.name}>
                    {info.name}
                    {info.note ? ` (${info.note})` : ''}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
