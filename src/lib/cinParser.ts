export type EntityKind = 'Company' | 'LLP' | 'Unknown';
export type ListingStatus = 'Listed' | 'Unlisted' | 'N/A' | 'Invalid';

export interface SegmentInfo {
  key: 'listing' | 'industry' | 'state' | 'year' | 'companyType' | 'rocNumber' | 'series' | 'separator' | 'serial';
  label: string;
  value: string;
  range: string;
  meaning: string;
  expected: string;
  valid: boolean;
  error?: string;
}

export interface ParsedIdentifier {
  id: string;
  lineNumber: number;
  raw: string;
  normalized: string;
  entityKind: EntityKind;
  valid: boolean;
  errors: string[];
  warnings: string[];
  listingStatus: ListingStatus;
  industryCode: string | null;
  industrySector: string | null;
  stateCode: string | null;
  stateName: string | null;
  yearOfIncorporation: number | null;
  companyTypeCode: string | null;
  companyTypeName: string | null;
  registrationNumber: string | null;
  segments: SegmentInfo[];
  isDuplicate: boolean;
  firstSeenLine?: number;
}

export interface BatchSummary {
  total: number;
  valid: number;
  invalid: number;
  companies: number;
  llps: number;
  unknown: number;
  listed: number;
  unlisted: number;
  duplicates: number;
}

export const CURRENT_YEAR = new Date().getFullYear();

export const STATE_ROC_CODES: Record<string, { name: string; note?: string }> = {
  AN: { name: 'Andaman & Nicobar Islands' },
  AP: { name: 'Andhra Pradesh' },
  AD: { name: 'Andhra Pradesh', note: 'Alternate ROC code' },
  AR: { name: 'Arunachal Pradesh' },
  AS: { name: 'Assam' },
  BR: { name: 'Bihar' },
  BH: { name: 'Bihar', note: 'Legacy ROC code' },
  CH: { name: 'Chandigarh' },
  CT: { name: 'Chhattisgarh' },
  CG: { name: 'Chhattisgarh', note: 'Alternate code' },
  DN: { name: 'Dadra & Nagar Haveli and Daman & Diu' },
  DD: { name: 'Daman & Diu', note: 'Legacy code (merged into DN)' },
  DL: { name: 'Delhi' },
  DC: { name: 'Delhi', note: 'ROC Delhi-II' },
  GA: { name: 'Goa' },
  GJ: { name: 'Gujarat' },
  HR: { name: 'Haryana' },
  HP: { name: 'Himachal Pradesh' },
  JK: { name: 'Jammu & Kashmir' },
  JH: { name: 'Jharkhand' },
  KA: { name: 'Karnataka' },
  KL: { name: 'Kerala' },
  LA: { name: 'Ladakh' },
  LD: { name: 'Lakshadweep' },
  MP: { name: 'Madhya Pradesh' },
  MH: { name: 'Maharashtra' },
  PN: { name: 'Maharashtra', note: 'ROC Pune' },
  MR: { name: 'Maharashtra', note: 'ROC Mumbai-II' },
  ME: { name: 'Maharashtra / Meghalaya', note: 'ROC Nagpur / Meghalaya' },
  MN: { name: 'Manipur' },
  ML: { name: 'Meghalaya' },
  MZ: { name: 'Mizoram' },
  MI: { name: 'Mizoram', note: 'Alternate code' },
  NL: { name: 'Nagaland' },
  OD: { name: 'Odisha' },
  OR: { name: 'Odisha', note: 'Legacy code (now OD)' },
  PY: { name: 'Puducherry' },
  PB: { name: 'Punjab' },
  RJ: { name: 'Rajasthan' },
  SK: { name: 'Sikkim' },
  TN: { name: 'Tamil Nadu' },
  TZ: { name: 'Tamil Nadu', note: 'ROC Coimbatore' },
  TS: { name: 'Telangana' },
  TG: { name: 'Telangana', note: 'Legacy code (now TS)' },
  TR: { name: 'Tripura' },
  UP: { name: 'Uttar Pradesh' },
  UW: { name: 'Uttar Pradesh', note: 'ROC Noida / UP-II' },
  UT: { name: 'Uttarakhand' },
  UR: { name: 'Uttarakhand', note: 'Legacy code (now UT)' },
  WB: { name: 'West Bengal' },
  WR: { name: 'West Bengal', note: 'ROC Kolkata-II' },
};

export const COMPANY_TYPES: Record<string, { name: string; short: string }> = {
  PTC: { name: 'Private Limited Company', short: 'Private Limited' },
  PLC: { name: 'Public Limited Company', short: 'Public Limited' },
  OPC: { name: 'One Person Company', short: 'One Person Company' },
  GOI: { name: 'Government of India Company (Central PSU)', short: 'Govt. of India Co.' },
  SGC: { name: 'State Government Company (State PSU)', short: 'State Govt. Co.' },
  NPL: { name: 'Not-for-Profit Company (Section 8)', short: 'Section 8 / Non-Profit' },
  FTC: { name: 'Subsidiary of a Foreign Company', short: 'Foreign Subsidiary' },
  FLC: { name: 'Financial Leasing Company', short: 'Financial Leasing Co.' },
  ULL: { name: 'Public Company with Unlimited Liability', short: 'Public Unlimited' },
  ULT: { name: 'Private Company with Unlimited Liability', short: 'Private Unlimited' },
  GAP: { name: 'General Association – Public', short: 'General Assoc. (Public)' },
  GAT: { name: 'General Association – Private', short: 'General Assoc. (Private)' },
};

const NIC_SECTORS: Array<{ min: number; max: number; sector: string }> = [
  { min: 1, max: 3, sector: 'Agriculture, Forestry & Fishing' },
  { min: 5, max: 9, sector: 'Mining & Quarrying' },
  { min: 10, max: 33, sector: 'Manufacturing' },
  { min: 35, max: 35, sector: 'Electricity, Gas & Steam Supply' },
  { min: 36, max: 39, sector: 'Water Supply, Sewerage & Waste Management' },
  { min: 41, max: 43, sector: 'Construction' },
  { min: 45, max: 47, sector: 'Wholesale & Retail Trade' },
  { min: 49, max: 53, sector: 'Transportation & Storage' },
  { min: 55, max: 56, sector: 'Accommodation & Food Service' },
  { min: 58, max: 61, sector: 'Publishing, Media & Telecommunications' },
  { min: 62, max: 63, sector: 'IT, Software & Information Services' },
  { min: 64, max: 66, sector: 'Financial & Insurance Activities' },
  { min: 68, max: 68, sector: 'Real Estate Activities' },
  { min: 69, max: 75, sector: 'Professional, Scientific & Technical Services' },
  { min: 77, max: 82, sector: 'Administrative & Support Services' },
  { min: 84, max: 84, sector: 'Public Administration & Defence' },
  { min: 85, max: 85, sector: 'Education' },
  { min: 86, max: 88, sector: 'Human Health & Social Work' },
  { min: 90, max: 93, sector: 'Arts, Entertainment & Recreation' },
  { min: 94, max: 96, sector: 'Other Service Activities' },
  { min: 97, max: 99, sector: 'Household & Extraterritorial Activities' },
];

export function getNicSector(nic5: string): string | null {
  if (!/^\d{5}$/.test(nic5)) return null;
  const div = parseInt(nic5.slice(0, 2), 10);
  const found = NIC_SECTORS.find((s) => div >= s.min && div <= s.max);
  return found ? found.sector : 'Other / Legacy NIC Classification';
}

function dedupeMessages(messages: string[]): string[] {
  return Array.from(new Set(messages));
}

function looksLikeLlpinAttempt(cleaned: string): boolean {
  if (cleaned.includes('-') || cleaned.includes('–') || cleaned.includes('—')) {
    return cleaned.length <= 12;
  }
  if (/^[A-Z]{2,4}\s?\d{3,5}$/.test(cleaned)) {
    return true;
  }
  return false;
}

function looksLikeCinAttempt(cleaned: string): boolean {
  if (cleaned.length >= 16 && cleaned.length <= 25) return true;
  if (/^[LU]\d/.test(cleaned) && cleaned.length >= 8) return true;
  return false;
}

function parseLlpin(raw: string, cleaned: string, lineNumber: number): ParsedIdentifier {
  const errors: string[] = [];
  const warnings: string[] = [];

  const hasWrongDash = /[–—]/.test(cleaned);
  const hasSpaceSep = /^[A-Z]{3}\s+\d{4}$/.test(cleaned);
  const missingHyphen = /^[A-Z]{3}\d{4}$/.test(cleaned);

  let series = '';
  let sep = '';
  let serial = '';

  if (cleaned.includes('-') || hasWrongDash) {
    const parts = cleaned.split(/[-–—]/);
    series = parts[0] ?? '';
    sep = cleaned.match(/[-–—]/)?.[0] ?? '-';
    serial = parts.slice(1).join('-');
    if (parts.length > 2) {
      errors.push(
        `Format (Separator): Found ${parts.length - 1} hyphens in "${cleaned}", expected exactly 1 hyphen (format: AAA-1234).`
      );
    }
  } else if (/^[A-Z]+\s+\d+$/.test(cleaned)) {
    const parts = cleaned.split(/\s+/);
    series = parts[0] ?? '';
    sep = ' ';
    serial = parts[1] ?? '';
  } else {
    series = cleaned.slice(0, 3);
    serial = cleaned.slice(3);
  }

  if (hasWrongDash) {
    errors.push(
      `Position 4 (Separator): Found "${sep}", expected a standard ASCII hyphen "-" (format: AAA-1234).`
    );
  } else if (hasSpaceSep) {
    errors.push(
      'Position 4 (Separator): Found a space " ", expected a hyphen "-" (format: AAA-1234).'
    );
  } else if (missingHyphen) {
    errors.push(
      'Position 4 (Separator): Missing hyphen "-", expected format AAA-1234.'
    );
  }

  const seriesValid = /^[A-Z]{3}$/.test(series);
  if (!seriesValid) {
    errors.push(
      `Positions 1–3 (Series Prefix): Found "${series || '(empty)'}", expected 3 uppercase letters (A–Z).`
    );
  }

  const serialDigits = /^\d{4}$/.test(serial);
  const serialValid = serialDigits && serial !== '0000';
  if (!serialDigits) {
    errors.push(
      `Positions 5–8 (Serial Number): Found "${serial || '(empty)'}", expected 4 numeric digits (0001–9999).`
    );
  } else if (serial === '0000') {
    errors.push(
      'Positions 5–8 (Serial Number): Found "0000", expected a serial number from 0001 to 9999.'
    );
  }

  if (raw.trim() !== cleaned && /^[a-z]{3}-\d{4}$/.test(raw.trim())) {
    warnings.push('Lowercase letters were normalized to uppercase.');
  }

  const segments: SegmentInfo[] = [
    {
      key: 'series',
      label: 'Series',
      value: series || '—',
      range: 'Pos 1–3',
      meaning: seriesValid ? `Chronological series "${series}"` : 'Invalid series prefix',
      expected: '3 uppercase letters (A–Z)',
      valid: seriesValid,
      error: seriesValid ? undefined : 'Expected 3 letters (A–Z)',
    },
    {
      key: 'separator',
      label: 'Separator',
      value: sep || '(none)',
      range: 'Pos 4',
      meaning: sep === '-' ? 'Standard hyphen' : 'Missing or invalid separator',
      expected: 'Hyphen "-"',
      valid: sep === '-',
      error: sep === '-' ? undefined : 'Expected "-"',
    },
    {
      key: 'serial',
      label: 'Serial No.',
      value: serial || '—',
      range: 'Pos 5–8',
      meaning: serialValid ? `LLP registration #${serial}` : 'Invalid serial number',
      expected: '4 digits (0001–9999)',
      valid: serialValid,
      error: serialValid ? undefined : 'Expected 4 digits (not 0000)',
    },
  ];

  return {
    id: `${lineNumber}-${cleaned}`,
    lineNumber,
    raw,
    normalized: cleaned,
    entityKind: 'LLP',
    valid: errors.length === 0,
    errors: dedupeMessages(errors),
    warnings: dedupeMessages(warnings),
    listingStatus: 'N/A',
    industryCode: null,
    industrySector: null,
    stateCode: null,
    stateName: null,
    yearOfIncorporation: null,
    companyTypeCode: 'LLP',
    companyTypeName: 'Limited Liability Partnership (LLP)',
    registrationNumber: serialValid ? serial : null,
    segments,
    isDuplicate: false,
  };
}

function parseCin(raw: string, cleaned: string, lineNumber: number): ParsedIdentifier {
  const errors: string[] = [];
  const warnings: string[] = [];
  const isExactLength = cleaned.length === 21;

  if (!isExactLength) {
    const diff = cleaned.length - 21;
    const diffDesc =
      diff > 0
        ? `${diff} extra character${diff > 1 ? 's' : ''}`
        : `${Math.abs(diff)} character${Math.abs(diff) > 1 ? 's' : ''} short`;
    errors.push(
      `Length: Found ${cleaned.length} characters (${diffDesc}), expected exactly 21 characters.`
    );
  }

  // Extract best-effort positional slices for debugging
  const char1 = cleaned.slice(0, 1);
  const nic = cleaned.slice(1, 6);
  const state = cleaned.slice(6, 8);
  const yearStr = cleaned.slice(8, 12);
  const typeCode = cleaned.slice(12, 15);
  const regNo = cleaned.slice(15, 21);

  // 1. Listing status (Pos 1)
  let listingStatus: ListingStatus = 'Invalid';
  let listingFormatValid = false;
  if (char1 === 'L') {
    listingStatus = 'Listed';
    listingFormatValid = true;
  } else if (char1 === 'U') {
    listingStatus = 'Unlisted';
    listingFormatValid = true;
  } else {
    errors.push(
      `Position 1 (Listing Status): Found "${char1 || '(empty)'}", expected "L" (Listed) or "U" (Unlisted).`
    );
  }

  // 2. NIC Industry Code (Pos 2–6)
  const nicValid = /^\d{5}$/.test(nic);
  const industrySector = nicValid ? getNicSector(nic) : null;
  if (!nicValid && nic.length > 0) {
    errors.push(
      `Positions 2–6 (NIC Industry Code): Found "${nic}", expected 5 numeric digits (00000–99999).`
    );
  } else if (!nicValid && isExactLength) {
    errors.push('Positions 2–6 (NIC Industry Code): Missing, expected 5 numeric digits.');
  }

  // 3. State / ROC Code (Pos 7–8)
  const stateInfo = STATE_ROC_CODES[state];
  const stateValid = Boolean(stateInfo);
  if (!stateValid && state.length > 0) {
    errors.push(
      `Positions 7–8 (State / ROC Code): Found "${state}", expected a valid 2-letter Indian State/UT or ROC code (e.g., MH, DL, KA, TN).`
    );
  } else if (stateInfo?.note) {
    warnings.push(`${state}: ${stateInfo.name} (${stateInfo.note}).`);
  }

  // 4. Year of Incorporation (Pos 9–12)
  const yearIsDigits = /^\d{4}$/.test(yearStr);
  const yearNum = yearIsDigits ? parseInt(yearStr, 10) : null;
  let yearValid = false;
  if (!yearIsDigits) {
    if (yearStr.length > 0) {
      errors.push(
        `Positions 9–12 (Incorporation Year): Found "${yearStr}", expected a 4-digit year (1850–${CURRENT_YEAR}).`
      );
    }
  } else if (yearNum !== null && yearNum > CURRENT_YEAR) {
    errors.push(
      `Positions 9–12 (Incorporation Year): Found "${yearStr}", expected a year on or before ${CURRENT_YEAR}.`
    );
  } else if (yearNum !== null && yearNum < 1850) {
    errors.push(
      `Positions 9–12 (Incorporation Year): Found "${yearStr}", expected a year of 1850 or later.`
    );
  } else {
    yearValid = true;
  }

  // 5. Company Type (Pos 13–15)
  const typeInfo = COMPANY_TYPES[typeCode];
  const typeValid = Boolean(typeInfo);
  if (!typeValid && typeCode.length > 0) {
    const hint = typeCode === 'NPO' ? ' Did you mean "NPL" (Section 8 Not-for-Profit)?' : '';
    errors.push(
      `Positions 13–15 (Company Type): Found "${typeCode}", expected one of PTC, PLC, OPC, GOI, SGC, NPL, FTC, FLC, ULL, ULT, GAP, GAT.${hint}`
    );
  }

  // 6. ROC Registration Number (Pos 16–21)
  const regDigits = /^\d{6}$/.test(regNo);
  const regValid = regDigits && regNo !== '000000';
  if (!regDigits) {
    // Avoid redundant error if the only reason regNo is short is a truncated 16–20 char CIN
    if (isExactLength || (regNo.length > 0 && !/^\d+$/.test(regNo))) {
      errors.push(
        `Positions 16–21 (ROC Registration No.): Found "${regNo || '(empty)'}", expected 6 numeric digits (000001–999999).`
      );
    }
  } else if (regNo === '000000') {
    errors.push(
      'Positions 16–21 (ROC Registration No.): Found "000000", expected a 6-digit number from 000001 to 999999.'
    );
  }

  // Cross-field regulatory checks (only when relevant segments are structurally present)
  const listedPrivateMismatch =
    listingStatus === 'Listed' && (typeCode === 'PTC' || typeCode === 'OPC' || typeCode === 'ULT');
  if (listedPrivateMismatch) {
    errors.push(
      `Regulatory mismatch (Positions 1 & 13–15): Listing "${char1}" (Listed) is incompatible with company type "${typeCode}" (${typeInfo?.name}); private and one-person companies cannot list equity on public exchanges.`
    );
  }

  const opcPre2014Mismatch = typeCode === 'OPC' && yearValid && yearNum !== null && yearNum < 2014;
  if (opcPre2014Mismatch) {
    errors.push(
      `Regulatory mismatch (Positions 9–15): One Person Company ("OPC") was introduced in 2014 under the Companies Act, 2013; incorporation year "${yearNum}" is invalid for an OPC.`
    );
  }

  if (raw.trim() !== cleaned && /^[a-z0-9]{21}$/.test(raw.trim())) {
    warnings.push('Lowercase letters were normalized to uppercase.');
  }

  const segments: SegmentInfo[] = [
    {
      key: 'listing',
      label: 'Listing',
      value: char1 || '—',
      range: 'Pos 1',
      meaning: listingFormatValid ? listingStatus : 'Invalid listing code',
      expected: 'L or U',
      valid: listingFormatValid && !listedPrivateMismatch,
    },
    {
      key: 'industry',
      label: 'Industry',
      value: nic || '—',
      range: 'Pos 2–6',
      meaning: nicValid ? `${industrySector}` : 'Invalid NIC code',
      expected: '5 digits',
      valid: nicValid,
    },
    {
      key: 'state',
      label: 'State',
      value: state || '—',
      range: 'Pos 7–8',
      meaning: stateValid ? stateInfo.name : 'Invalid state/ROC code',
      expected: '2-letter ROC code',
      valid: stateValid,
    },
    {
      key: 'year',
      label: 'Year',
      value: yearStr || '—',
      range: 'Pos 9–12',
      meaning: yearValid ? `Incorporated ${yearStr}` : 'Invalid year',
      expected: `1850–${CURRENT_YEAR}`,
      valid: yearValid && !opcPre2014Mismatch,
    },
    {
      key: 'companyType',
      label: 'Company type',
      value: typeCode || '—',
      range: 'Pos 13–15',
      meaning: typeValid ? typeInfo.name : 'Invalid company type',
      expected: 'PTC, PLC, OPC, etc.',
      valid: typeValid && !listedPrivateMismatch,
    },
    {
      key: 'rocNumber',
      label: 'ROC number',
      value: regNo || '—',
      range: 'Pos 16–21',
      meaning: regValid ? `Serial #${regNo}` : 'Invalid ROC number',
      expected: '6 digits (not 000000)',
      valid: regValid,
    },
  ];

  // If length is wrong and there are no decoded valid segments at all, avoid showing misleading company metadata
  const hasAnyValidStructure = isExactLength || listingFormatValid || nicValid || stateValid || yearValid || typeValid;

  return {
    id: `${lineNumber}-${cleaned}`,
    lineNumber,
    raw,
    normalized: cleaned,
    entityKind: hasAnyValidStructure ? 'Company' : 'Unknown',
    valid: errors.length === 0,
    errors: dedupeMessages(errors),
    warnings: dedupeMessages(warnings),
    listingStatus: isExactLength || listingFormatValid ? listingStatus : 'Invalid',
    industryCode: nicValid ? nic : null,
    industrySector,
    stateCode: stateValid ? state : null,
    stateName: stateValid ? stateInfo.name : null,
    yearOfIncorporation: yearValid ? yearNum : null,
    companyTypeCode: typeValid ? typeCode : null,
    companyTypeName: typeValid ? typeInfo.name : null,
    registrationNumber: regValid ? regNo : null,
    segments,
    isDuplicate: false,
  };
}

export function parseSingleIdentifier(rawLine: string, lineNumber = 1): ParsedIdentifier {
  const trimmed = rawLine.trim().replace(/^["']+|["',;]+$/g, '').trim();
  const cleaned = trimmed.toUpperCase();

  if (!cleaned) {
    return {
      id: `${lineNumber}-empty`,
      lineNumber,
      raw: rawLine,
      normalized: '',
      entityKind: 'Unknown',
      valid: false,
      errors: ['Empty line.'],
      warnings: [],
      listingStatus: 'Invalid',
      industryCode: null,
      industrySector: null,
      stateCode: null,
      stateName: null,
      yearOfIncorporation: null,
      companyTypeCode: null,
      companyTypeName: null,
      registrationNumber: null,
      segments: [],
      isDuplicate: false,
    };
  }

  // Detect FCRN (Foreign Company Registration Number, e.g. F01234)
  if (/^F\d{5}$/.test(cleaned)) {
    return {
      id: `${lineNumber}-${cleaned}`,
      lineNumber,
      raw: rawLine,
      normalized: cleaned,
      entityKind: 'Unknown',
      valid: false,
      errors: [
        `Format: "${cleaned}" matches an FCRN (Foreign Company Registration Number, 6 characters), expected a 21-character CIN or an 8-character LLPIN (AAA-1234).`,
      ],
      warnings: [],
      listingStatus: 'Invalid',
      industryCode: null,
      industrySector: null,
      stateCode: null,
      stateName: null,
      yearOfIncorporation: null,
      companyTypeCode: null,
      companyTypeName: null,
      registrationNumber: null,
      segments: [],
      isDuplicate: false,
    };
  }

  // Check for internal spaces inside a 21-character CIN
  const withoutSpaces = cleaned.replace(/\s+/g, '');
  if (withoutSpaces.length === 21 && cleaned.length > 21 && !looksLikeLlpinAttempt(cleaned)) {
    const res = parseCin(rawLine, withoutSpaces, lineNumber);
    res.errors.unshift(
      'Whitespace: Found internal spaces inside CIN, expected a continuous 21-character string with no spaces.'
    );
    res.errors = dedupeMessages(res.errors);
    res.valid = false;
    return res;
  }

  if (looksLikeLlpinAttempt(cleaned)) {
    return parseLlpin(rawLine, cleaned, lineNumber);
  }

  if (!looksLikeCinAttempt(cleaned)) {
    return {
      id: `${lineNumber}-${cleaned}`,
      lineNumber,
      raw: rawLine,
      normalized: cleaned,
      entityKind: 'Unknown',
      valid: false,
      errors: [
        `Unrecognized format: Found "${cleaned}" (${cleaned.length} chars), expected a 21-character CIN (e.g., L17110MH1973PLC019786) or an 8-character LLPIN (e.g., AAA-1234).`,
      ],
      warnings: [],
      listingStatus: 'Invalid',
      industryCode: null,
      industrySector: null,
      stateCode: null,
      stateName: null,
      yearOfIncorporation: null,
      companyTypeCode: null,
      companyTypeName: null,
      registrationNumber: null,
      segments: [],
      isDuplicate: false,
    };
  }

  return parseCin(rawLine, cleaned, lineNumber);
}

export function parseBatch(input: string): {
  results: ParsedIdentifier[];
  summary: BatchSummary;
} {
  const lines = input.split(/\r?\n/);
  const seen = new Map<string, number>();
  const results: ParsedIdentifier[] = [];

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    if (!raw.trim()) continue;

    const parsed = parseSingleIdentifier(raw, i + 1);
    const key = parsed.normalized;
    if (key) {
      const firstLine = seen.get(key);
      if (firstLine !== undefined) {
        parsed.isDuplicate = true;
        parsed.firstSeenLine = firstLine;
      } else {
        seen.set(key, i + 1);
      }
    }
    results.push(parsed);
  }

  const summary: BatchSummary = {
    total: results.length,
    valid: results.filter((r) => r.valid).length,
    invalid: results.filter((r) => !r.valid).length,
    companies: results.filter((r) => r.entityKind === 'Company').length,
    llps: results.filter((r) => r.entityKind === 'LLP').length,
    unknown: results.filter((r) => r.entityKind === 'Unknown').length,
    listed: results.filter((r) => r.listingStatus === 'Listed').length,
    unlisted: results.filter((r) => r.listingStatus === 'Unlisted').length,
    duplicates: results.filter((r) => r.isDuplicate).length,
  };

  return { results, summary };
}

export const SAMPLE_INPUT = `L17110MH1973PLC019786
U74999KA2015PTC082456
U74999DL2019OPC345678
U40101MH1994GOI081414
U85300TN2016NPL112233
AAA-1234
AAB-9876
L17110MH1973PTC019786
U72900XX2099XYZ08245A
AAA1234
L17110MH1973PLC01978`;
