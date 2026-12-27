export type Severity = 'error' | 'warning';
export interface Issue { code: string; message: string; severity: Severity }
export interface Segment { label: string; value: string; meaning: string; position: string }
export interface DecodedIdentifier {
  original: string; normalized: string; kind: 'CIN' | 'LLPIN' | 'Unknown'; valid: boolean; duplicate: boolean;
  entityType: string; listingStatus: string; industryCode: string; state: string; incorporationYear: string;
  companyCode: string; companyType: string; registrationNumber: string; segments: Segment[]; errors: Issue[]; warnings: Issue[];
}

// State/UT abbreviations collated from published CIN references. Historical abbreviations are retained.
const STATES: Record<string, string> = {
  AN: 'Andaman and Nicobar Islands', AP: 'Andhra Pradesh', AR: 'Arunachal Pradesh', AS: 'Assam', BR: 'Bihar',
  CH: 'Chandigarh', CG: 'Chhattisgarh', DD: 'Daman and Diu (historical)', DL: 'Delhi', DN: 'Dadra and Nagar Haveli (historical)',
  GA: 'Goa', GJ: 'Gujarat', HP: 'Himachal Pradesh', HR: 'Haryana', JH: 'Jharkhand', JK: 'Jammu and Kashmir',
  KA: 'Karnataka', KL: 'Kerala', LD: 'Lakshadweep', MH: 'Maharashtra', ML: 'Meghalaya', MN: 'Manipur', MP: 'Madhya Pradesh',
  MZ: 'Mizoram', NL: 'Nagaland', OR: 'Odisha (historical code)', PB: 'Punjab', PY: 'Puducherry',
  RJ: 'Rajasthan', SK: 'Sikkim', TN: 'Tamil Nadu', TG: 'Telangana', TR: 'Tripura', UP: 'Uttar Pradesh', UT: 'Uttarakhand', WB: 'West Bengal'
};
const COMPANY_TYPES: Record<string, string> = {
  PLC: 'Public Limited Indian Non-Government Company', PTC: 'Private Limited Indian Non-Government Company',
  OPC: 'One Person Company', NPL: 'Not-for-Profit / Section 8 Company', FLC: 'Public Limited Foreign Company',
  FTC: 'Private Limited Foreign Company', GAP: 'General Association – Public', GAT: 'General Association – Private',
  GOI: 'Union Government Company', SGC: 'State Government Company', ULL: 'Public Limited Company with Unlimited Liability',
  ULT: 'Private Limited Company with Unlimited Liability'
};
const INDUSTRIES: Record<string, string> = {
  '01100': 'Growing of cereals and other crops', '05000': 'Mining of coal and lignite', '10000': 'Manufacture of food products',
  '13100': 'Preparation and spinning of textile fibres', '15000': 'Manufacture of leather products', '19000': 'Manufacture of coke and refined petroleum products',
  '20000': 'Manufacture of chemicals and chemical products', '22000': 'Manufacture of rubber and plastics products',
  '26000': 'Manufacture of computer, electronic and optical products', '28000': 'Manufacture of machinery and equipment',
  '29000': 'Manufacture of motor vehicles', '35100': 'Electric power generation, transmission and distribution',
  '41000': 'Construction of buildings', '45000': 'Wholesale and retail trade of motor vehicles', '46000': 'Wholesale trade',
  '47000': 'Retail trade', '49100': 'Passenger rail transport', '51000': 'Air transport', '55000': 'Hotel and similar accommodation',
  '58000': 'Publishing activities', '60000': 'Broadcasting activities', '62000': 'Computer programming and consultancy',
  '63000': 'Information service activities', '64000': 'Financial service activities (excluding insurance)', '65000': 'Insurance, reinsurance and pension funding',
  '66000': 'Activities auxiliary to financial services', '68000': 'Real estate activities', '69000': 'Legal and accounting activities',
  '70000': 'Activities of head offices; management consultancy', '71000': 'Architectural and engineering activities',
  '72000': 'Scientific research and development', '73000': 'Advertising and market research', '74000': 'Other professional, scientific and technical activities',
  '74900': 'Other professional, scientific and technical activities n.e.c.', '75000': 'Veterinary activities', '77000': 'Rental and leasing activities',
  '78000': 'Employment activities', '79000': 'Travel agency and tour operator activities', '80000': 'Security and investigation activities',
  '82000': 'Office administrative and business support activities', '85000': 'Education', '86000': 'Human health activities',
  '88000': 'Social work activities without accommodation', '90000': 'Creative, arts and entertainment activities',
  '91000': 'Libraries, archives, museums and other cultural activities', '92000': 'Gambling and betting activities',
  '93000': 'Sports activities and amusement and recreation activities', '94000': 'Activities of membership organisations',
  '95000': 'Repair of computers and personal household goods', '96000': 'Other personal service activities', '97000': 'Activities of households as employers of domestic personnel'
};

function issue(code: string, message: string, severity: Severity = 'error'): Issue { return { code, message, severity }; }
function emptyResult(original: string, normalized: string): DecodedIdentifier {
  return { original, normalized, kind: 'Unknown', valid: false, duplicate: false, entityType: 'Unrecognized', listingStatus: '—', industryCode: '—', state: '—', incorporationYear: '—', companyCode: '—', companyType: '—', registrationNumber: '—', segments: [], errors: [], warnings: [] };
}

export function decodeIdentifier(original: string, currentYear = new Date().getFullYear()): DecodedIdentifier {
  const normalized = original.trim().toUpperCase();
  const result = emptyResult(original, normalized);
  if (!normalized) { result.errors.push(issue('EMPTY', 'Enter an identifier to validate.')); return result; }
  if (/\s/.test(normalized)) { result.errors.push(issue('INTERNAL_WHITESPACE', 'Internal whitespace is not allowed. Remove spaces or tabs inside the identifier.')); return result; }
  if (/[^A-Z0-9-]/.test(normalized)) { result.errors.push(issue('SPECIAL_CHARACTERS', 'Unsupported special characters found. Use only letters, digits and the LLPIN separator hyphen.')); return result; }

  if (/^[A-Z]{3}-[0-9]{4}$/.test(normalized)) {
    result.kind = 'LLPIN'; result.entityType = 'Limited Liability Partnership'; result.valid = true;
    result.listingStatus = 'Not applicable'; result.industryCode = 'Not encoded in LLPIN'; result.state = 'Not encoded in LLPIN';
    result.incorporationYear = 'Not encoded in LLPIN'; result.companyCode = 'Not applicable'; result.companyType = 'Limited Liability Partnership';
    result.registrationNumber = normalized;
    result.segments = [
      { label: 'Alphabetic series', value: normalized.slice(0, 3), meaning: 'Identifier series; no further public semantic decoding is established.', position: '1–3' },
      { label: 'Serial number', value: normalized.slice(4), meaning: 'Numeric serial component.', position: '5–8' }
    ];
    result.warnings.push(issue('LLPIN_FORMAT_ASSUMPTION', 'AAA-0000 is a commonly documented LLPIN format; the MCA source reviewed does not publish a definitive public grammar.', 'warning'));
    return result;
  }

  if (normalized.length !== 21) {
    if (normalized.length <= 10 && (/^[A-Z]{1,3}/.test(normalized) || normalized.includes('-'))) {
      result.errors.push(issue('LLPIN_STRUCTURE', 'Incorrect LLPIN structure. Expected three letters, a hyphen, and four digits (for example, AAA-1234).'));
    } else {
      result.errors.push(issue('LENGTH', `CIN must contain exactly 21 characters; received ${normalized.length}.`));
      result.errors.push(issue('UNRECOGNIZED_FORMAT', 'Unrecognized identifier format. Expected a 21-character CIN or an LLPIN in AAA-1234 format.'));
    }
    result.kind = 'Unknown';
    return result;
  }
  result.kind = 'CIN'; result.entityType = 'Company';
  const listing = normalized.slice(0, 1), industry = normalized.slice(1, 6), stateCode = normalized.slice(6, 8);
  const yearText = normalized.slice(8, 12), companyCode = normalized.slice(12, 15), registration = normalized.slice(15, 21);
  result.listingStatus = listing === 'L' ? 'Listed' : listing === 'U' ? 'Unlisted' : 'Unrecognized';
  result.industryCode = industry; result.state = STATES[stateCode] ?? `Unrecognized state code (${stateCode})`;
  result.incorporationYear = yearText; result.companyCode = companyCode;
  result.companyType = COMPANY_TYPES[companyCode] ?? `Unrecognized company code (${companyCode})`;
  result.registrationNumber = registration;

  if (!/^[LU]$/.test(listing)) result.errors.push(issue('LISTING_STATUS', `Invalid listing status '${listing}'. Expected L (listed) or U (unlisted).`));
  if (!/^\d{5}$/.test(industry)) result.errors.push(issue('INDUSTRY_CODE', 'Industry segment must contain exactly five digits.'));
  else if (!INDUSTRIES[industry]) result.warnings.push(issue('INDUSTRY_UNMAPPED', `Industry code ${industry} has a valid five-digit shape, but its description is not included in this reference set.`, 'warning'));
  if (!/^[A-Z]{2}$/.test(stateCode)) result.errors.push(issue('STATE_FORMAT', 'State segment must contain exactly two letters.'));
  else if (!STATES[stateCode]) result.errors.push(issue('STATE_CODE', `Unrecognized state/UT code '${stateCode}'.`));
  if (!/^\d{4}$/.test(yearText)) result.errors.push(issue('YEAR_FORMAT', 'Incorporation year must contain exactly four digits.'));
  else {
    const year = Number(yearText);
    if (year < 1 || year > currentYear) result.errors.push(issue('YEAR_RANGE', `Incorporation year ${yearText} must be between 0001 and ${currentYear}.`));
  }
  if (!/^[A-Z]{3}$/.test(companyCode)) result.errors.push(issue('COMPANY_CODE_FORMAT', 'Company classification segment must contain exactly three letters.'));
  else if (!COMPANY_TYPES[companyCode]) result.errors.push(issue('COMPANY_CODE', `Unrecognized company classification code '${companyCode}'.`));
  if (!/^\d{6}$/.test(registration)) result.errors.push(issue('REGISTRATION_NUMBER', 'ROC registration number must contain exactly six digits.'));

  result.segments = [
    { label: 'Listing status', value: listing, meaning: listing === 'L' ? 'Listed' : listing === 'U' ? 'Unlisted' : 'Unrecognized status code', position: '1' },
    { label: 'Industry code', value: industry, meaning: INDUSTRIES[industry] ?? 'Five-digit NIC-based activity code; description not mapped in this reference set.', position: '2–6' },
    { label: 'State / UT', value: stateCode, meaning: STATES[stateCode] ?? 'Unrecognized state/UT code', position: '7–8' },
    { label: 'Incorporation year', value: yearText, meaning: 'Calendar year encoded in the CIN.', position: '9–12' },
    { label: 'Company classification', value: companyCode, meaning: COMPANY_TYPES[companyCode] ?? 'Unrecognized classification code', position: '13–15' },
    { label: 'ROC registration number', value: registration, meaning: 'Six-digit ROC registration component; leading zeros are significant.', position: '16–21' }
  ];
  result.valid = result.errors.length === 0;
  return result;
}

export function decodeBatch(input: string, currentYear = new Date().getFullYear()): { results: DecodedIdentifier[]; error?: string } {
  const lines = input.split(/\r\n|\n|\r/).filter((line) => line.trim().length > 0);
  if (lines.length > 5000) return { results: [], error: `Batch limit exceeded: ${lines.length.toLocaleString()} non-empty lines found. Please submit no more than 5,000 identifiers at a time.` };
  const seen = new Set<string>();
  const results = lines.map((line) => {
    const decoded = decodeIdentifier(line, currentYear);
    if (decoded.normalized && seen.has(decoded.normalized)) decoded.duplicate = true;
    if (decoded.normalized) seen.add(decoded.normalized);
    return decoded;
  });
  return { results };
}

export function industryDescription(code: string): string { return INDUSTRIES[code] ?? 'Not available in the built-in reference list'; }
export const sampleIdentifiers = ['L17110MH1973PLC019786', 'U74900DL2015PTC282029', 'AAA-1234', 'U62099TN2020PTC135790', 'X17110MH1973PLC019786'];
