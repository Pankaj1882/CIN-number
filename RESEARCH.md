# CIN Checker — Research, format rules and assumptions

Research snapshot: 27 December 2026. This document distinguishes official government material from secondary references. It is a format decoder, not a registration verification service.

## Sources

### Primary / government sources

1. Ministry of Statistics and Programme Implementation (MoSPI), *Annual Survey of Industries — Instruction Manual 2023–24*, page 21 (PDF page numbering): https://mospi.gov.in/sites/default/files/asi_results/Instruction-Manual-2023-24.pdf
   - Documents the 21-character CIN structure: listing status (1), industry code (5), state code (2), year (4), ownership code (3), ROC registration number (6).
   - Says the industry code is based on NIC-2004.
   - Explicitly lists L = listed and U = unlisted, and documents PLC, PTC, FLC, FTC, GOI and SGC ownership examples.
2. MCA, SPICe+ / company incorporation FAQs: https://www.mca.gov.in/content/mca/global/en/help-faq/faqs/company-services/incorporation.html
   - Confirms that incorporation flow selects company type/class/category/subcategory and a five-digit NIC code.
3. MCA, Find LLPIN: https://www.mca.gov.in/content/mca/global/en/mca/fo-llp-services/find-llpin.html
   - Confirms MCA offers an official LLPIN lookup. It does not publish a human-readable LLPIN grammar on this page.
4. MCA, Form FiLLiP instruction kit: https://www.mca.gov.in/content/dam/mca-aem-forms/instructionkits/Instruction%20Kit_Form%20FiLLiP.pdf
   - Confirms LLPIN is issued as part of LLP incorporation / registration process.
5. MCA, Certificate of Incorporation format: https://www.mca.gov.in/bin/ebook/dms/getdocument?actionType=open&doc=MjcxODA%3D&docCategory=Forms
   - Includes an LLP Identification Number field in the certificate template.
6. Reserve Bank of India, Report on Currency and Finance / corporate database discussion: https://rbi.org.in/SCRIPTs/PublicationReportDetails.aspx?FromDate=3%2F18%2F2009&SECID=21&SUBSECID=0
   - Independently describes the 21-character CIN segments and NIC 2004 basis.

### Secondary reference used for detailed code tables

7. CS Pratik K Shah, *State Codes and CIN Format Guide*: https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/
   - Provides a detailed state/UT code table, a broader set of 3-letter company classification labels, and common NIC descriptions.
   - This is not a government source. Its expanded mappings are included as reference data with explicit limitations, not represented as an exhaustive authoritative MCA master list.
8. Data Galactica, LLPIN format discussion: https://datagalactica.com/blog/llpin-number-format-check-india
   - Explicitly notes that it could not find an official MCA page defining the complete `AAA-0000` grammar.

## Verified CIN structure

A CIN is 21 characters in this order:

| Position | Length | Segment | Structural rule |
|---|---:|---|---|
| 1 | 1 | Listing status | `L` or `U` |
| 2–6 | 5 | Industry code | Five digits |
| 7–8 | 2 | State / UT code | Two letters, checked against supported mapping |
| 9–12 | 4 | Incorporation year | Four digits; future years rejected |
| 13–15 | 3 | Company classification / ownership code | Three letters, checked against supported mapping |
| 16–21 | 6 | ROC registration number | Six digits; leading zeros preserved |

The example `L17110MH1973PLC019786` parses into `L` / `17110` / `MH` / `1973` / `PLC` / `019786`.

### Listing status

- `L`: listed.
- `U`: unlisted.
- No other character is accepted by this implementation.

This is the encoded status convention documented in the MoSPI manual. It is not a check of present-day exchange listing status.

### State / Union Territory codes

The implementation currently recognizes the following mappings from the secondary reference:

| Code | Name |
|---|---|
| AN | Andaman and Nicobar Islands |
| AP | Andhra Pradesh |
| AR | Arunachal Pradesh |
| AS | Assam |
| BR | Bihar |
| CH | Chandigarh |
| CG | Chhattisgarh |
| DD | Daman and Diu (historical) |
| DL | Delhi |
| DN | Dadra and Nagar Haveli (historical) |
| GA | Goa |
| GJ | Gujarat |
| HP | Himachal Pradesh |
| HR | Haryana |
| JH | Jharkhand |
| JK | Jammu and Kashmir |
| KA | Karnataka |
| KL | Kerala |
| LD | Lakshadweep |
| MH | Maharashtra |
| ML | Meghalaya |
| MN | Manipur |
| MP | Madhya Pradesh |
| MZ | Mizoram |
| NL | Nagaland |
| OR | Odisha (historical code) |
| OD | Odisha |
| PB | Punjab |
| PY | Puducherry |
| RJ | Rajasthan |
| SK | Sikkim |
| TN | Tamil Nadu |
| TG | Telangana |
| TR | Tripura |
| UP | Uttar Pradesh |
| UT | Uttarakhand |
| WB | West Bengal |

**Limitations:** The government CIN structure source gives `MH` as an example but does not publish a complete state-code table. The above list is a maintained secondary-source lookup, not an exhaustive official MCA registry. Historical codes are retained rather than discarded. `DD` and `DN` refer to historical territories; reorganisation and later jurisdiction changes mean the code should not be interpreted as a current administrative map. The table should be expanded only when a reliable source supports the code.

### Company classification / ownership codes

The code dictionary includes the following labels reported in the secondary reference:

| Code | Display label |
|---|---|
| PLC | Public Limited Indian Non-Government Company |
| PTC | Private Limited Indian Non-Government Company |
| OPC | One Person Company |
| NPL | Not-for-Profit / Section 8 Company |
| FLC | Public Limited Foreign Company |
| FTC | Private Limited Foreign Company |
| GAP | General Association – Public |
| GAT | General Association – Private |
| GOI | Union Government Company |
| SGC | State Government Company |
| ULL | Public Limited Company with Unlimited Liability |
| ULT | Private Limited Company with Unlimited Liability |

The MoSPI manual explicitly documents PLC, PTC, FLC, FTC, GOI and SGC. The other labels are included from the secondary code table and should be treated as secondary mappings pending MCA confirmation. The implementation rejects unrecognized three-letter codes rather than guessing their meaning.

### Industry code

The five-digit segment is NIC-based. MoSPI's 2023–24 manual describes the CIN industry segment as based on NIC-2004, while contemporary MCA incorporation guidance refers to five-digit NIC selection. These are not necessarily a single timeless codebook. The current app therefore:

- Always checks that the segment contains five digits.
- Displays a description only for codes explicitly included in its small reference dictionary.
- Treats an unmapped five-digit code as a warning, not a definitive invalid identifier.
- Does not claim that the built-in sample descriptions constitute the full NIC-2004 / NIC-2008 catalogue.

A production-grade expanded industry dictionary should be versioned by NIC revision and sourced from the appropriate official NIC publication / MCA reference data.

## LLPIN format

MCA primary sources confirm LLPIN is the identifier issued to an LLP and provide lookup / incorporation documents. The reviewed MCA pages do not explicitly publish a definitive public syntax rule. Secondary references commonly describe `AAA-0000` (three uppercase letters, hyphen, four digits), for example `AAA-1234`.

The app accepts this shape as a **commonly documented format assumption**, not a claim of an MCA-published grammar. The alphabetic series and numeric sequence are displayed without assigning unverified semantics. State, listing status, industry and incorporation year are shown as not encoded / not applicable.

## Validation policy and assumptions

- Outer whitespace is trimmed and ASCII letters are normalized to uppercase.
- Internal whitespace and unsupported special characters are rejected; no internal character is silently removed.
- CIN length is exactly 21 characters. Each segment is validated independently so multiple errors can be reported.
- The current year is the upper bound for incorporation year. The implementation does not impose an arbitrary historical lower cutoff; it rejects year `0000` because it is not a conventional calendar year representation.
- Future years are rejected.
- Industry codes are five-digit numeric strings. Unmapped descriptions create warnings, not errors.
- State and company classification codes must exist in the included reference dictionaries. Since these dictionaries are not an exhaustive official MCA master, an unrecognized code means unsupported by this tool, not proof that the identifier is fictitious.
- Six-digit ROC registration numbers are format-checked only. Leading zeroes are preserved.
- Duplicate rows remain in original order and are marked after the first occurrence.
- Empty lines are ignored. Maximum batch size: 5,000 non-empty lines.
- CSV values are quoted, embedded quotes are doubled, and formula-leading values are prefixed to mitigate spreadsheet formula injection.

## Structural validation vs MCA verification

**Structural validation** checks whether the characters and segments conform to this tool's documented / assumed format rules. It can decode only information represented in the identifier.

**MCA verification** requires querying authoritative current MCA records to confirm that the CIN / LLPIN is allocated, the entity exists, and its current name, status, registered office, filing standing or listing status. This app performs no such query and must never imply that a structurally valid identifier is a verified active entity.
