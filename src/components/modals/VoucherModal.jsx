import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiX,
  FiDownload,
  FiPrinter,
  FiDollarSign,
  FiCreditCard,
  FiClock,
  FiCheckCircle,
  FiAlertCircle,
  FiInfo,
  FiFileText,
} from 'react-icons/fi';
import { formatCurrency, formatDate } from '../../utils/helpers';
import { useAuth } from '../../context/AuthContext';
import SchoolFeeVoucher from '../fees/SchoolFeeVoucher';

const VoucherModal = ({
  isOpen,
  onClose,
  fee,
  onDownloadPDF,
  onPay,
  schoolInfo = null,
  bankDetails = null,
  autoPrint = false,
}) => {
  const [activeTab, setActiveTab] = useState('voucher');
  const { user } = useAuth();

  useEffect(() => {
    if (isOpen && fee && autoPrint) {
      const timer = setTimeout(() => {
        window.print();
      }, 180);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [isOpen, fee, autoPrint]);

  if (!isOpen || !fee) return null;

  const feeData = fee;
  const resolvedSchoolInfo =
    schoolInfo ||
    (user?.school && typeof user.school === 'object' ? user.school : null) ||
    (feeData.school && typeof feeData.school === 'object' ? feeData.school : null);

  const totalAmount = Number(feeData.amount) || 0;
  const paidAmount = Number(feeData.paidAmount) || 0;
  const remainingAmount =
    feeData.remainingAmount !== undefined && feeData.remainingAmount !== null
      ? Number(feeData.remainingAmount)
      : Math.max(0, totalAmount - paidAmount);

  const getStatusBadge = (status) => {
    const configs = {
      paid: {
        label: 'Paid',
        color:
          'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60',
        icon: FiCheckCircle,
      },
      pending: {
        label: 'Pending',
        color:
          'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border border-amber-200 dark:border-amber-800/60',
        icon: FiClock,
      },
      overdue: {
        label: 'Overdue',
        color:
          'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400 border border-rose-200 dark:border-rose-800/60',
        icon: FiAlertCircle,
      },
      partial: {
        label: 'Partial',
        color:
          'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800/60',
        icon: FiInfo,
      },
    };
    return configs[status] || configs.pending;
  };

  const statusConfig = getStatusBadge(feeData.status);
  const StatusIcon = statusConfig.icon;
  const voucherRef =
    feeData.voucherNumber ||
    feeData.receiptNumber ||
    (feeData._id ? String(feeData._id).slice(-8).toUpperCase() : 'N/A');

  return (
    <>
      <AnimatePresence>
        <div className="fixed inset-0 z-[9999] overflow-y-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/65 backdrop-blur-sm"
            onClick={onClose}
          />

          <div className="flex min-h-full items-center justify-center p-3 sm:p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              transition={{ duration: 0.25 }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="voucher-dialog-title"
              className="relative w-full max-w-[1260px] max-h-[95vh] overflow-y-auto bg-white dark:bg-[#162033] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800"
            >
              {/* Modal Header */}
              <div className="sticky top-0 z-10 bg-white/95 dark:bg-[#162033]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 rounded-t-2xl">
                <div className="flex items-center justify-between p-4 md:px-6 md:py-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/40 rounded-xl">
                      <FiFileText className="text-xl" />
                    </div>
                    <div>
                      <h2
                        id="voucher-dialog-title"
                        className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white"
                      >
                        Three-Copy School Fee Challan
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                        Voucher #{voucherRef} · A4 Landscape (Student, School &amp; Bank Copy)
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 ${statusConfig.color}`}
                    >
                      <StatusIcon className="text-xs" />
                      {statusConfig.label}
                    </span>
                    <button
                      type="button"
                      onClick={onClose}
                      aria-label="Close voucher dialog"
                      className="p-2 rounded-lg text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      <FiX className="text-xl" />
                    </button>
                  </div>
                </div>

                {/* Tabs + Quick Print Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 md:px-6 pb-3">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('voucher')}
                      className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors ${
                        activeTab === 'voucher'
                          ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/50 font-semibold'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      Three-Copy Challan Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('payment')}
                      className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors ${
                        activeTab === 'payment'
                          ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/50 font-semibold'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      Payment Details
                    </button>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
                    Print outputs clean white A4 landscape (297mm × 210mm)
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="p-4 md:p-6">
                {activeTab === 'voucher' ? (
                  <div className="bg-slate-100 dark:bg-slate-900/70 rounded-xl border border-slate-200 dark:border-slate-800 p-3 sm:p-5 overflow-x-auto">
                    <div className="min-w-fit shadow-lg rounded-sm overflow-hidden">
                      <SchoolFeeVoucher
                        fee={feeData}
                        schoolInfo={resolvedSchoolInfo}
                        bankDetails={bankDetails}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="bg-white dark:bg-[#162033] rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
                      <div className="bg-slate-50 dark:bg-slate-900/60 px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
                        <FiCreditCard className="text-indigo-600 dark:text-indigo-400" />
                        <h3 className="font-semibold text-slate-900 dark:text-white">
                          Payment History
                        </h3>
                      </div>
                      <div className="p-6">
                        <div className="space-y-4">
                          {(feeData.paymentHistory || []).length > 0 ? (
                            feeData.paymentHistory.map((payment, index) => (
                              <div
                                key={index}
                                className="flex items-center justify-between p-4 bg-slate-50 dark:bg-[#111827] rounded-xl border border-slate-100 dark:border-slate-800"
                              >
                                <div>
                                  <p className="font-semibold text-slate-900 dark:text-white">
                                    {formatCurrency(payment.amount)}
                                  </p>
                                  <p className="text-xs text-slate-500 dark:text-slate-400 capitalize mt-0.5">
                                    {payment.method}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                    {formatDate(payment.date)}
                                  </p>
                                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                    {payment.transactionId || '—'}
                                  </p>
                                </div>
                              </div>
                            ))
                          ) : (
                            <p className="text-center text-slate-500 dark:text-slate-400 py-8">
                              No payment history available
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-indigo-50/50 dark:bg-indigo-950/20 rounded-xl p-5 border border-indigo-200/80 dark:border-indigo-900/50">
                        <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                          Total Payments
                        </p>
                        <p className="text-2xl font-bold text-indigo-700 dark:text-indigo-300 mt-1">
                          {formatCurrency(paidAmount)}
                        </p>
                      </div>
                      <div className="bg-amber-50/50 dark:bg-amber-950/20 rounded-xl p-5 border border-amber-200/80 dark:border-amber-900/50">
                        <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                          Pending Balance
                        </p>
                        <p className="text-2xl font-bold text-amber-700 dark:text-amber-300 mt-1">
                          {formatCurrency(remainingAmount)}
                        </p>
                      </div>
                      <div className="bg-purple-50/50 dark:bg-purple-950/20 rounded-xl p-5 border border-purple-200/80 dark:border-purple-900/50">
                        <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                          Payment Status
                        </p>
                        <p className="text-2xl font-bold text-purple-700 dark:text-purple-300 mt-1 capitalize">
                          {feeData.status}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="sticky bottom-0 bg-white/95 dark:bg-[#162033]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 rounded-b-2xl px-4 py-3.5 md:px-6 flex flex-wrap gap-3 justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl transition-colors"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 text-sm font-semibold bg-slate-900 hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 text-white rounded-xl transition-colors flex items-center gap-2 shadow-sm"
                >
                  <FiPrinter /> Print / Save as PDF (A4)
                </button>
                {onDownloadPDF && (
                  <button
                    type="button"
                    onClick={onDownloadPDF}
                    className="px-4 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-colors flex items-center gap-2 shadow-sm"
                  >
                    <FiDownload /> Server PDF
                  </button>
                )}
                {feeData.status !== 'paid' && onPay && (
                  <button
                    type="button"
                    onClick={() => onPay(feeData)}
                    className="px-4 py-2 text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-colors flex items-center gap-2 shadow-sm"
                  >
                    <FiDollarSign /> Pay Now
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </AnimatePresence>

      {/* Isolated A4 Landscape Print Portal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <div className="edu-print-portal">
            <SchoolFeeVoucher
              fee={feeData}
              schoolInfo={resolvedSchoolInfo}
              bankDetails={bankDetails}
            />
          </div>,
          document.body
        )}
    </>
  );
};

export default VoucherModal;
