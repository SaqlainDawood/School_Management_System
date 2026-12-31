import React from 'react';
import { formatCurrency, formatDate } from '../../utils/helpers';
import './SchoolFeeVoucher.css';

const COPY_TYPES = [
  { key: 'student', label: 'Student Copy' },
  { key: 'school', label: 'School Copy' },
  { key: 'bank', label: 'Bank Copy' },
];

const FEE_TYPE_LABELS = {
  tuition: 'Tuition Fee',
  transport: 'Transport Fee',
  library: 'Library Fee',
  lab: 'Computer / Lab Fee',
  exam: 'Examination Fee',
  admission: 'Admission Fee',
  other: 'Other Charges',
};

const ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
];

const TENS = [
  '',
  '',
  'Twenty',
  'Thirty',
  'Forty',
  'Fifty',
  'Sixty',
  'Seventy',
  'Eighty',
  'Ninety',
];

function convertChunk(num) {
  if (num === 0) return '';
  if (num < 20) return ONES[num];
  if (num < 100) {
    return `${TENS[Math.floor(num / 10)]}${num % 10 ? ` ${ONES[num % 10]}` : ''}`;
  }
  return `${ONES[Math.floor(num / 100)]} Hundred${num % 100 ? ` ${convertChunk(num % 100)}` : ''}`;
}

/**
 * Frontend-only display formatter for PKR amount in words.
 * Does not modify underlying numeric fee values.
 */
function formatAmountInWordsPKR(rawAmount) {
  const n = Math.round(Number(rawAmount) || 0);
  if (n <= 0) return 'Zero rupees only.';

  const scales = [
    { value: 10000000, label: 'Crore' },
    { value: 100000, label: 'Lakh' },
    { value: 1000, label: 'Thousand' },
    { value: 1, label: '' },
  ];

  let rem = n;
  const parts = [];
  for (const s of scales) {
    const q = Math.floor(rem / s.value);
    if (q > 0) {
      parts.push(`${convertChunk(q)}${s.label ? ` ${s.label}` : ''}`);
      rem %= s.value;
    }
  }
  const sentence = parts.join(' ').toLowerCase();
  return `${sentence.charAt(0).toUpperCase()}${sentence.slice(1)} rupees only.`;
}

function formatNumberOnly(val) {
  const num = Number(val) || 0;
  return new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 }).format(num);
}

/**
 * Approved Three-Copy School Fee Voucher Component (297mm x 210mm A4 Landscape)
 * Renders Student Copy, School Copy, and Bank Copy from a single authoritative fee record.
 */
const SchoolFeeVoucher = ({
  fee,
  schoolInfo = null,
  bankDetails = null,
  isPreviewFixture = false,
}) => {
  if (!fee) return null;

  const student = fee.student || {};
  const studentUser = student.user || {};
  const classData = student.class || {};

  // Authoritative school info (never invent a legal school name if unconfigured)
  const resolvedSchoolName =
    schoolInfo?.name ||
    fee.school?.name ||
    student.school?.name ||
    null;
  const hasSchoolBranding = Boolean(resolvedSchoolName);
  const schoolName = resolvedSchoolName || 'School Name Not Configured';
  const schoolLogo = schoolInfo?.logo || fee.school?.logo || null;
  const schoolInitial = resolvedSchoolName
    ? resolvedSchoolName.trim().charAt(0).toUpperCase()
    : 'E';

  // Authoritative voucher & student fields
  const voucherRef =
    fee.voucherNumber ||
    fee.receiptNumber ||
    (fee._id ? String(fee._id).slice(-8).toUpperCase() : 'N/A');

  const billingPeriod =
    fee.billingMonth ||
    fee.month ||
    (fee.semester && fee.academicYear
      ? `${String(fee.semester).replace(/^./, (c) => c.toUpperCase())} · ${fee.academicYear}`
      : fee.academicYear || 'N/A');

  const studentName = studentUser.name || fee.studentName || 'N/A';
  const className = classData.name || fee.className || 'N/A';
  const section = student.section || classData.section || '';
  const classDisplay = section ? `${className} · ${section}` : className;
  const rollNumber = student.rollNumber || student.studentId || 'N/A';
  const guardianName =
    student.guardianName ||
    student.fatherName ||
    student.parentName ||
    student.guardian?.name ||
    null;

  // Authoritative financial fields (no independent recalculation)
  const totalAmount = Number(fee.amount) || 0;
  const paidAmount = Number(fee.paidAmount) || 0;
  const remainingAmount =
    fee.remainingAmount !== undefined && fee.remainingAmount !== null
      ? Number(fee.remainingAmount)
      : Math.max(0, totalAmount - paidAmount);
  const discountAmount = Number(fee.discount || fee.concession || fee.discountAmount) || 0;
  const lateFeeAmount = Number(fee.lateFee || fee.fine) || 0;
  const status = (fee.status || 'pending').toLowerCase();

  // Line items: use existing fee.items if present, otherwise map real fee.feeType
  const lineItems =
    Array.isArray(fee.items) && fee.items.length > 0
      ? fee.items.map((item, idx) => ({
          key: item._id || idx,
          label: item.label || item.title || item.description || 'Fee Charge',
          amount: Number(item.amount) || 0,
          kind: item.kind || 'charge',
        }))
      : [
          {
            key: 'primary-fee',
            label:
              FEE_TYPE_LABELS[fee.feeType] ||
              (fee.feeType ? `${fee.feeType} Fee` : 'School Fee'),
            amount: totalAmount,
            kind: 'charge',
          },
        ];

  const primaryDisplayAmount = status === 'paid' ? totalAmount : remainingAmount;
  const totalBoxLabel =
    status === 'paid'
      ? 'Total Paid'
      : status === 'partial'
        ? 'Balance Due'
        : 'Amount Due';

  return (
    <div className="edu-voucher-sheet" data-testid="school-fee-voucher-sheet">
      {COPY_TYPES.map((copy) => {
        const isBankCopy = copy.key === 'bank';
        const hasBankInfo = Boolean(
          bankDetails?.bankName || bankDetails?.accountNumber || bankDetails?.iban
        );

        let instructionText =
          'Please pay on or before the due date. Present this challan at the school accounts office.';
        if (status === 'paid') {
          instructionText = `Paid${fee.paymentDate ? ` on ${formatDate(fee.paymentDate)}` : ''}${
            fee.paymentMethod ? ` via ${fee.paymentMethod}` : ''
          }. Keep this voucher for your official record.`;
        } else if (isBankCopy) {
          instructionText = hasBankInfo
            ? `Bank: ${bankDetails.bankName || 'Authorized Bank'}${
                bankDetails.accountNumber ? ` · A/C: ${bankDetails.accountNumber}` : ''
              }${bankDetails.iban ? ` · IBAN: ${bankDetails.iban}` : ''}`
            : 'Bank payment instructions are not configured for this school. Please pay at the school accounts office.';
        }

        return (
          <article key={copy.key} className="edu-voucher-card">
            {/* Header */}
            <div className="edu-voucher-top">
              <div className="edu-voucher-top-row">
                <div className="edu-voucher-mark">
                  {schoolLogo ? (
                    <img src={schoolLogo} alt={schoolName} />
                  ) : (
                    <span>{schoolInitial}</span>
                  )}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div className="edu-voucher-school">{schoolName}</div>
                  <div className="edu-voucher-tagline">Powered by EduManage</div>
                </div>
              </div>
              <div className="edu-voucher-heading">School Fee Challan</div>
              <div className="edu-voucher-copy-row">
                <span className="edu-voucher-copy-pill">{copy.label}</span>
                <span className={`edu-voucher-status-pill ${status}`}>{status}</span>
              </div>
            </div>

            {/* Body */}
            <div className="edu-voucher-body">
              {isPreviewFixture && (
                <div className="edu-voucher-preview-flag">
                  ISOLATED TEST FIXTURE PREVIEW — NOT A LIVE DEMAND
                </div>
              )}
              {!isPreviewFixture && !hasSchoolBranding && (
                <div className="edu-voucher-preview-flag">
                  INCOMPLETE CONFIGURATION — SCHOOL BRANDING NOT SET
                </div>
              )}

              <div className="edu-voucher-details">
                <div className="edu-voucher-field">
                  <div className="edu-voucher-key">Voucher No.</div>
                  <div className="edu-voucher-val small">{voucherRef}</div>
                </div>
                <div className="edu-voucher-field">
                  <div className="edu-voucher-key">Billing Period</div>
                  <div className="edu-voucher-val small">{billingPeriod}</div>
                </div>
                <div className="edu-voucher-field span2">
                  <div className="edu-voucher-key">Student Name</div>
                  <div className="edu-voucher-val">{studentName}</div>
                </div>
                <div className="edu-voucher-field">
                  <div className="edu-voucher-key">Class / Section</div>
                  <div className="edu-voucher-val">{classDisplay}</div>
                </div>
                <div className="edu-voucher-field">
                  <div className="edu-voucher-key">Roll Number</div>
                  <div className="edu-voucher-val">{rollNumber}</div>
                </div>
                {guardianName && (
                  <div className="edu-voucher-field span2">
                    <div className="edu-voucher-key">Parent / Guardian</div>
                    <div className="edu-voucher-val">{guardianName}</div>
                  </div>
                )}
              </div>

              <hr className="edu-voucher-divider" />
              <div className="edu-voucher-block-label">Fee Breakdown</div>

              <table className="edu-voucher-fees" aria-label="Fee breakdown">
                <thead>
                  <tr>
                    <th>Description</th>
                    <th>Amount (PKR)</th>
                  </tr>
                </thead>
                <tbody>
                  {lineItems.map((item) => (
                    <tr key={item.key}>
                      <td>{item.label}</td>
                      <td>{formatNumberOnly(item.amount)}</td>
                    </tr>
                  ))}
                  {lateFeeAmount > 0 && (
                    <tr>
                      <td>Late Fee / Surcharge</td>
                      <td>{formatNumberOnly(lateFeeAmount)}</td>
                    </tr>
                  )}
                  {discountAmount > 0 && (
                    <tr className="discount">
                      <td>Concession / Discount</td>
                      <td>−{formatNumberOnly(discountAmount)}</td>
                    </tr>
                  )}
                  {paidAmount > 0 && status === 'partial' && (
                    <tr className="paid-row">
                      <td>Amount Paid</td>
                      <td>−{formatNumberOnly(paidAmount)}</td>
                    </tr>
                  )}
                </tbody>
              </table>

              <div className="edu-voucher-total">
                <div className="edu-voucher-total-label">{totalBoxLabel}</div>
                <div className="edu-voucher-total-amount">
                  {formatCurrency(primaryDisplayAmount)}
                </div>
              </div>

              <div className="edu-voucher-words">
                In words: {formatAmountInWordsPKR(primaryDisplayAmount)}
              </div>

              <div className="edu-voucher-terms">
                <div className="edu-voucher-due">
                  <span className="edu-voucher-due-l">Payment Due Date</span>
                  <span className="edu-voucher-due-v">{formatDate(fee.dueDate)}</span>
                </div>
                <div className="edu-voucher-reminder">{instructionText}</div>

                <div className="edu-voucher-signrow">
                  <div className="edu-voucher-sign">Receiving Officer</div>
                  <div className="edu-voucher-sign">Authorized Signature</div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="edu-voucher-footer">
              <span>EDUMANAGE · FEE CHALLAN</span>
              <span>Reference: {voucherRef}</span>
            </div>
          </article>
        );
      })}
    </div>
  );
};

export default SchoolFeeVoucher;
