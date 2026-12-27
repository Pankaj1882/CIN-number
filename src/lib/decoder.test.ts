import { describe, expect, it } from 'vitest';
import { decodeBatch, decodeIdentifier } from './decoder';

describe('decodeIdentifier', () => {
  it('decodes the supplied CIN and preserves registration zeros', () => {
    const result = decodeIdentifier('L17110MH1973PLC019786', 2026);
    expect(result.valid).toBe(true); expect(result.listingStatus).toBe('Listed');
    expect(result.state).toBe('Maharashtra'); expect(result.incorporationYear).toBe('1973');
    expect(result.registrationNumber).toBe('019786');
  });
  it('normalizes lowercase and outer whitespace', () => { expect(decodeIdentifier('  l17110mh1973plc019786 ').normalized).toBe('L17110MH1973PLC019786'); });
  it('recognizes LLPIN structure and marks undocumented grammar caveat', () => {
    const result = decodeIdentifier('aaa-1234'); expect(result.kind).toBe('LLPIN'); expect(result.valid).toBe(true); expect(result.warnings.length).toBe(1);
    expect(result.state).toBe('Not encoded in LLPIN');
  });
  it('reports independently identifiable CIN errors', () => {
    const result = decodeIdentifier('X12A45ZZ2099ABC12A456');
    expect(result.errors.map((e) => e.code)).toEqual(expect.arrayContaining(['LISTING_STATUS', 'INDUSTRY_CODE', 'STATE_CODE', 'YEAR_RANGE', 'COMPANY_CODE', 'REGISTRATION_NUMBER']));
  });
  it('rejects internal whitespace and unsupported characters', () => {
    expect(decodeIdentifier('L17110 MH1973PLC019786').errors[0]?.code).toBe('INTERNAL_WHITESPACE');
    expect(decodeIdentifier('L17110@H1973PLC019786').errors[0]?.code).toBe('SPECIAL_CHARACTERS');
  });
  it('flags future years', () => { expect(decodeIdentifier('U62099TN2099PTC135790', 2026).errors.some((e) => e.code === 'YEAR_RANGE')).toBe(true); });
});

describe('decodeBatch', () => {
  it('handles mixed line endings, blank lines and duplicate identifiers', () => {
    const { results } = decodeBatch('L17110MH1973PLC019786\r\n\nAAA-1234\rL17110MH1973PLC019786');
    expect(results).toHaveLength(3); expect(results[2]?.duplicate).toBe(true);
  });
  it('enforces the 5,000 non-empty line limit', () => { expect(decodeBatch(Array(5001).fill('AAA-1234').join('\n')).error).toContain('5,000'); });
});
