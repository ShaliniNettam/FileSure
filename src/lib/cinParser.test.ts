import { describe, expect, it } from 'vitest';
import { parseBatch, parseSingleIdentifier, SAMPLE_INPUT } from './cinParser';

describe('parseSingleIdentifier - CIN', () => {
  it('parses a valid listed public limited CIN (Reliance example)', () => {
    const res = parseSingleIdentifier('L17110MH1973PLC019786');
    expect(res.valid).toBe(true);
    expect(res.entityKind).toBe('Company');
    expect(res.listingStatus).toBe('Listed');
    expect(res.industryCode).toBe('17110');
    expect(res.industrySector).toBe('Manufacturing');
    expect(res.stateCode).toBe('MH');
    expect(res.stateName).toBe('Maharashtra');
    expect(res.yearOfIncorporation).toBe(1973);
    expect(res.companyTypeCode).toBe('PLC');
    expect(res.companyTypeName).toBe('Public Limited Company');
    expect(res.registrationNumber).toBe('019786');
    expect(res.errors).toHaveLength(0);
    expect(res.segments).toHaveLength(6);
    expect(res.segments.every((s) => s.valid)).toBe(true);
  });

  it('parses valid unlisted PTC, OPC, GOI, SGC, NPL, FTC CINs', () => {
    const cases: Array<[string, string, string]> = [
      ['U74999KA2015PTC082456', 'Karnataka', 'PTC'],
      ['U74999DL2019OPC345678', 'Delhi', 'OPC'],
      ['U40101MH1994GOI081414', 'Maharashtra', 'GOI'],
      ['U85300TN2016NPL112233', 'Tamil Nadu', 'NPL'],
      ['U65999GJ2010SGC061234', 'Gujarat', 'SGC'],
      ['U72200TS2018FTC123456', 'Telangana', 'FTC'],
    ];

    for (const [cin, expectedState, expectedType] of cases) {
      const res = parseSingleIdentifier(cin);
      expect(res.valid).toBe(true);
      expect(res.stateName).toBe(expectedState);
      expect(res.companyTypeCode).toBe(expectedType);
    }
  });

  it('normalizes lowercase and surrounding quotes/commas', () => {
    const res = parseSingleIdentifier('  "l17110mh1973plc019786",  ');
    expect(res.valid).toBe(true);
    expect(res.normalized).toBe('L17110MH1973PLC019786');
  });

  it('handles incorrect lengths gracefully with expected vs actual and preserves segments', () => {
    const shortRes = parseSingleIdentifier('L17110MH1973PLC01978');
    expect(shortRes.valid).toBe(false);
    expect(shortRes.errors).toHaveLength(1);
    expect(shortRes.errors[0]).toContain('Found 20 characters');
    expect(shortRes.errors[0]).toContain('expected exactly 21 characters');
    expect(shortRes.segments).toHaveLength(6);
    expect(shortRes.segments[5].valid).toBe(false);

    const longRes = parseSingleIdentifier('L17110MH1973PLC0197869');
    expect(longRes.valid).toBe(false);
    expect(longRes.errors.some((e) => e.includes('Found 22 characters') && e.includes('expected exactly 21'))).toBe(true);
  });

  it('reports all independent positional errors with expected and actual values', () => {
    const res = parseSingleIdentifier('X17A10XX2099XYZ08245A');
    expect(res.valid).toBe(false);
    expect(res.errors).toHaveLength(6);
    expect(res.errors.some((e) => e.includes('Position 1 (Listing Status)') && e.includes('Found "X"'))).toBe(true);
    expect(res.errors.some((e) => e.includes('Positions 2–6 (NIC Industry Code)') && e.includes('Found "17A10"'))).toBe(true);
    expect(res.errors.some((e) => e.includes('Positions 7–8 (State / ROC Code)') && e.includes('Found "XX"'))).toBe(true);
    expect(res.errors.some((e) => e.includes('Positions 9–12 (Incorporation Year)') && e.includes('Found "2099"'))).toBe(true);
    expect(res.errors.some((e) => e.includes('Positions 13–15 (Company Type)') && e.includes('Found "XYZ"'))).toBe(true);
    expect(res.errors.some((e) => e.includes('Positions 16–21 (ROC Registration No.)') && e.includes('Found "08245A"'))).toBe(true);
    expect(res.segments.every((s) => !s.valid)).toBe(true);
  });

  it('suggests NPL when NPO is used as company type', () => {
    const res = parseSingleIdentifier('U85300TN2016NPO112233');
    expect(res.valid).toBe(false);
    expect(res.companyTypeName).toBeNull();
    expect(res.errors[0]).toContain('Did you mean "NPL"');
  });

  it('rejects invalid state codes without showing misleading state details', () => {
    const res = parseSingleIdentifier('U72900ZZ2015PTC082456');
    expect(res.valid).toBe(false);
    expect(res.stateName).toBeNull();
    expect(res.stateCode).toBeNull();
    expect(res.errors[0]).toContain('Positions 7–8 (State / ROC Code)');
  });

  it('catches regulatory mismatch: Listed Private Limited (L...PTC)', () => {
    const res = parseSingleIdentifier('L17110MH1973PTC019786');
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes('Regulatory mismatch') && e.includes('PTC'))).toBe(true);
  });

  it('catches regulatory mismatch: OPC incorporated before 2014', () => {
    const res = parseSingleIdentifier('U74999DL2010OPC345678');
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes('Companies Act, 2013'))).toBe(true);
  });

  it('catches all-zero registration number 000000', () => {
    const res = parseSingleIdentifier('U72900KA2015PTC000000');
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes('Found "000000"'))).toBe(true);
  });

  it('flags internal spaces in CIN', () => {
    const res = parseSingleIdentifier('L17110 MH 1973 PLC 019786');
    expect(res.valid).toBe(false);
    expect(res.errors[0]).toContain('internal spaces');
  });
});

describe('parseSingleIdentifier - LLPIN & Unrecognized', () => {
  it('parses a valid LLPIN', () => {
    const res = parseSingleIdentifier('AAA-1234');
    expect(res.valid).toBe(true);
    expect(res.entityKind).toBe('LLP');
    expect(res.listingStatus).toBe('N/A');
    expect(res.stateName).toBeNull();
    expect(res.yearOfIncorporation).toBeNull();
    expect(res.companyTypeName).toBe('Limited Liability Partnership (LLP)');
    expect(res.registrationNumber).toBe('1234');
  });

  it('flags missing hyphen in LLPIN', () => {
    const res = parseSingleIdentifier('AAA1234');
    expect(res.valid).toBe(false);
    expect(res.entityKind).toBe('LLP');
    expect(res.errors[0]).toContain('Missing hyphen');
  });

  it('flags 0000 serial in LLPIN', () => {
    const res = parseSingleIdentifier('AAA-0000');
    expect(res.valid).toBe(false);
    expect(res.errors[0]).toContain('0000');
  });

  it('flags invalid prefix or serial in LLPIN', () => {
    const res = parseSingleIdentifier('A1A-12B4');
    expect(res.valid).toBe(false);
    expect(res.errors.length).toBeGreaterThanOrEqual(2);
  });

  it('does not show misleading company details for unrecognized identifiers or FCRN', () => {
    for (const raw of ['HELLO', '1234567890', 'F01234']) {
      const res = parseSingleIdentifier(raw);
      expect(res.valid).toBe(false);
      expect(res.entityKind).toBe('Unknown');
      expect(res.stateName).toBeNull();
      expect(res.yearOfIncorporation).toBeNull();
      expect(res.companyTypeName).toBeNull();
      expect(res.segments).toHaveLength(0);
    }
  });
});

describe('parseBatch', () => {
  it('parses sample input, skips blank lines, and tracks duplicates preserving order', () => {
    const { results, summary } = parseBatch(`${SAMPLE_INPUT}\n\nL17110MH1973PLC019786\nAAA-1234`);
    expect(results.length).toBe(13);
    expect(summary.total).toBe(13);
    expect(summary.valid).toBe(9);
    expect(summary.invalid).toBe(4);
    expect(summary.duplicates).toBe(2);
    expect(results[11].isDuplicate).toBe(true);
    expect(results[11].firstSeenLine).toBe(1);
    expect(results[12].isDuplicate).toBe(true);
    expect(results[12].firstSeenLine).toBe(6);
  });

  it('handles very long batches (3000 lines) quickly', () => {
    const lines = Array.from({ length: 3000 }, (_, i) =>
      i % 2 === 0 ? 'L17110MH1973PLC019786' : 'AAA-1234'
    ).join('\n');
    const start = performance.now();
    const { results, summary } = parseBatch(lines);
    const elapsed = performance.now() - start;
    expect(results).toHaveLength(3000);
    expect(summary.valid).toBe(3000);
    expect(summary.duplicates).toBe(2998);
    expect(elapsed).toBeLessThan(500);
  });
});
