import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  getAllApplications,
  getAllTransactions,
} from '../../Service/api';
import API from '../../Service/api';

const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    maximumFractionDigits: 0,
  }).format(amount || 0);

const formatDate = (date) => {
  if (!date) return '—';

  return new Date(date).toLocaleString('en-KE', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
};

const getStatusStyle = (status) => {
  const styles = {
    Pending: 'bg-yellow-100 text-yellow-800',
    Completed: 'bg-green-100 text-green-800',
    Failed: 'bg-red-100 text-red-800',
  };

  return styles[status] || 'bg-gray-100 text-gray-700';
};

const StatusBadge = ({ status }) => (
  <span
    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
      getStatusStyle(status)
    }`}
  >
    {status || 'Unknown'}
  </span>
);

const SummaryCard = ({ title, value, description, icon }) => (
  <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <h3 className="mt-2 text-2xl font-bold text-gray-900">
          {value ?? '—'}
        </h3>
        <p className="mt-1 text-xs text-gray-500">{description}</p>
      </div>

      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-2xl">
        {icon}
      </div>
    </div>
  </div>
);

const DisbursementManagement = () => {
  const [applications, setApplications] = useState([]);
  const [transactions, setTransactions] = useState([]);

  const [selectedIds, setSelectedIds] = useState([]);

  const [applicationLoading, setApplicationLoading] = useState(true);
  const [transactionLoading, setTransactionLoading] = useState(true);
  const [batchLoading, setBatchLoading] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [batchResult, setBatchResult] = useState(null);

  const [transactionStatus, setTransactionStatus] = useState('');
  const [transactionPage, setTransactionPage] = useState(1);
  const [transactionPagination, setTransactionPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalTransactions: 0,
  });

  const [searchTerm, setSearchTerm] = useState('');

  // Load Board-approved applications
  const fetchApplications = useCallback(async () => {
    try {
      setApplicationLoading(true);
      setError('');

      const response = await getAllApplications({
        status: 'Board-Approved',
        page: 1,
        limit: 100,
      });

      if (!response.success) {
        throw new Error(response.message || 'Unable to load applications.');
      }

      setApplications(response.applications || []);
      setSelectedIds([]);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          'Failed to load eligible applications.'
      );
    } finally {
      setApplicationLoading(false);
    }
  }, []);

  // Load transaction history
  const fetchTransactions = useCallback(async () => {
    try {
      setTransactionLoading(true);

      const filters = {
        page: transactionPage,
        limit: 20,
      };

      if (transactionStatus) {
        filters.status = transactionStatus;
      }

      const response = await getAllTransactions(filters);

      if (!response.success) {
        throw new Error(response.message || 'Unable to load transactions.');
      }

      setTransactions(response.transactions || []);

      setTransactionPagination(
        response.pagination || {
          currentPage: 1,
          totalPages: 1,
          totalTransactions: 0,
        }
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          'Failed to load transaction history.'
      );
    } finally {
      setTransactionLoading(false);
    }
  }, [transactionPage, transactionStatus]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  // Select or deselect an application
  const toggleSelection = (applicationId) => {
    setSelectedIds((previous) =>
      previous.includes(applicationId)
        ? previous.filter((id) => id !== applicationId)
        : [...previous, applicationId]
    );
  };

  const toggleAll = () => {
    if (selectedIds.length === filteredApplications.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredApplications.map((app) => app._id));
    }
  };

  // Initiate a batch
  const handleBatchDisbursement = async () => {
    if (selectedIds.length === 0) {
      setError('Select at least one application.');
      return;
    }

    const confirmed = window.confirm(
      `You are about to initiate ${selectedIds.length} payment transaction(s). They will remain Pending until separately confirmed. Continue?`
    );

    if (!confirmed) return;

    try {
      setBatchLoading(true);
      setError('');
      setSuccess('');
      setBatchResult(null);

      const response = await (
        await import('../../Service/api')
      ).executeBatchDisbursement(selectedIds);

      setBatchResult(response);

      setSuccess(response.message || 'Batch processing finished.');

      setSelectedIds([]);

      await Promise.all([
        fetchApplications(),
        fetchTransactions(),
      ]);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to initiate the disbursement batch.'
      );
    } finally {
      setBatchLoading(false);
    }
  };

  // Development-only payment simulation
  const handleSimulation = async (paymentReference) => {
    const confirmed = window.confirm(
      'This is a DEVELOPMENT TEST only. It will mark the transaction as completed and the application as disbursed in your database. No real money will be transferred. Continue?'
    );

    if (!confirmed) return;

    try {
      setError('');
      setSuccess('');

      await API.post(
        `/admin/test-confirm-payment/${encodeURIComponent(paymentReference)}`
      );

      setSuccess(
        'Development simulation completed. No real money was transferred.'
      );

      await Promise.all([
        fetchApplications(),
        fetchTransactions(),
      ]);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Payment simulation failed.'
      );
    }
  };

  const filteredApplications = applications.filter((application) => {
    const search = searchTerm.toLowerCase().trim();

    if (!search) return true;

    const applicantName =
      application.applicantId?.profile?.fullName || '';

    const schoolName =
      application.educationDetails?.schoolId?.schoolName || '';

    return (
      (application.applicationNumber || '')
        .toLowerCase()
        .includes(search) ||
      applicantName.toLowerCase().includes(search) ||
      schoolName.toLowerCase().includes(search)
    );
  });

  const selectedAmount = applications
    .filter((app) => selectedIds.includes(app._id))
    .reduce(
      (total, app) =>
        total + (app.awardDetails?.approvedAmount || 0),
      0
    );

  const filteredTransactions = transactions.filter((transaction) => {
    const search = searchTerm.toLowerCase().trim();

    if (!search) return true;

    return (
      (transaction.paymentReference || '')
        .toLowerCase()
        .includes(search) ||
      (transaction.batchReference || '')
        .toLowerCase()
        .includes(search) ||
      (transaction.applicationId?.applicationNumber || '')
        .toLowerCase()
        .includes(search) ||
      (transaction.schoolId?.schoolName || '')
        .toLowerCase()
        .includes(search)
    );
  });

  const changeTransactionPage = (page) => {
    if (
      page < 1 ||
      page > transactionPagination.totalPages
    ) {
      return;
    }

    setTransactionPage(page);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">

        {/* Page heading */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-green-700">
              Administration Portal
            </p>

            <h1 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">
              Bursary Disbursements
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Initiate payment batches and monitor transaction records.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              to="/admin-dashboard"
              className="inline-flex items-center justify-center rounded-lg border border-green-800 px-5 py-3 text-sm font-semibold text-green-800 hover:bg-green-50"
            >
              ← Back to Dashboard
            </Link>

            <button
              type="button"
              onClick={() => {
                fetchApplications();
                fetchTransactions();
              }}
              disabled={applicationLoading || transactionLoading}
              className="rounded-lg bg-green-800 px-5 py-3 text-sm font-semibold text-white hover:bg-green-900 disabled:opacity-60"
            >
              ↻ Refresh Records
            </button>
          </div>
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <p className="font-semibold">Something went wrong</p>
            <p className="mt-1">{error}</p>
            <button
              type="button"
              onClick={() => setError('')}
              className="mt-2 font-semibold underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            <p className="font-semibold">{success}</p>
          </div>
        )}

        {/* Summary cards */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <SummaryCard
            title="Eligible Applications"
            value={applicationLoading ? '...' : applications.length}
            description="Board-approved applications loaded"
            icon="📋"
          />

          <SummaryCard
            title="Selected Applications"
            value={selectedIds.length}
            description="Applications selected for this batch"
            icon="☑️"
          />

          <SummaryCard
            title="Selected Amount"
            value={formatCurrency(selectedAmount)}
            description="Total approved amount selected"
            icon="💰"
          />
        </div>

        {/* Batch result */}
        {batchResult && (
          <div className="mb-8 rounded-xl border border-green-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">
              Batch Processing Result
            </h2>

            <p className="mt-2 break-all text-sm text-gray-600">
              Batch reference: <strong>{batchResult.batchReference}</strong>
            </p>

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div className="rounded-lg bg-gray-50 p-4">
                <p className="text-sm text-gray-500">Requested</p>
                <p className="mt-1 text-2xl font-bold">
                  {batchResult.summary?.requested ?? 0}
                </p>
              </div>

              <div className="rounded-lg bg-green-50 p-4">
                <p className="text-sm text-green-700">Pending</p>
                <p className="mt-1 text-2xl font-bold text-green-800">
                  {batchResult.summary?.pendingCount ?? 0}
                </p>
              </div>

              <div className="rounded-lg bg-red-50 p-4">
                <p className="text-sm text-red-700">Failed</p>
                <p className="mt-1 text-2xl font-bold text-red-800">
                  {batchResult.summary?.failedCount ?? 0}
                </p>
              </div>
            </div>

            {batchResult.details?.failed?.length > 0 && (
              <div className="mt-5">
                <h3 className="font-semibold text-red-700">
                  Applications that could not be processed
                </h3>

                <ul className="mt-2 space-y-2 text-sm text-gray-700">
                  {batchResult.details.failed.map((item, index) => (
                    <li key={`${item.applicationId}-${index}`}>
                      {item.applicationNumber || item.applicationId}:
                      {' '}{item.reason}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Eligible applications */}
        <div className="mb-8 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-200 p-5">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Eligible for Disbursement
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Only Board-approved applications are displayed.
                </p>
              </div>

              <input
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search applicant, school or number..."
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-green-700 sm:w-80"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between gap-3 border-b bg-gray-50 p-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold text-gray-800">
                {selectedIds.length} application(s) selected
              </p>

              <p className="mt-1 text-xs text-gray-500">
                Maximum 100 applications per batch.
              </p>
            </div>

            <button
              type="button"
              onClick={handleBatchDisbursement}
              disabled={batchLoading || selectedIds.length === 0}
              className="rounded-lg bg-green-800 px-5 py-3 text-sm font-semibold text-white hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {batchLoading
                ? 'Processing Batch...'
                : 'Initiate Disbursement Batch'}
            </button>
          </div>

          {applicationLoading ? (
            <div className="py-16 text-center text-sm text-gray-500">
              Loading eligible applications...
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-5 py-4">
                      <input
                        type="checkbox"
                        checked={
                          filteredApplications.length > 0 &&
                          selectedIds.length === filteredApplications.length
                        }
                        onChange={toggleAll}
                        aria-label="Select all visible applications"
                      />
                    </th>
                    <th className="px-5 py-4">Applicant</th>
                    <th className="px-5 py-4">Application No.</th>
                    <th className="px-5 py-4">School</th>
                    <th className="px-5 py-4">Score</th>
                    <th className="px-5 py-4">Approved Amount</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredApplications.map((application) => (
                    <tr
                      key={application._id}
                      className="hover:bg-gray-50"
                    >
                      <td className="px-5 py-4">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(application._id)}
                          onChange={() => toggleSelection(application._id)}
                          aria-label={`Select ${application.applicationNumber}`}
                        />
                      </td>

                      <td className="px-5 py-4 font-semibold text-gray-900">
                        {application.applicantId?.profile?.fullName ||
                          'Name unavailable'}
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {application.applicationNumber || '—'}
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {application.educationDetails?.schoolId?.schoolName ||
                          'School unavailable'}
                      </td>

                      <td className="px-5 py-4 text-sm font-semibold">
                        {application.calculatedScore ?? '—'}
                      </td>

                      <td className="px-5 py-4 text-sm font-bold text-green-800">
                        {formatCurrency(application.awardDetails?.approvedAmount)}
                      </td>
                    </tr>
                  ))}

                  {filteredApplications.length === 0 && (
                    <tr>
                      <td colSpan="6" className="px-5 py-12 text-center">
                        <p className="text-3xl">📂</p>
                        <p className="mt-3 font-semibold text-gray-800">
                          No eligible applications found
                        </p>
                        <p className="mt-1 text-sm text-gray-500">
                          Board-approved applications will appear here.
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Transaction history */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-200 p-5">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Transaction History
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {transactionPagination.totalTransactions} transaction record(s)
                </p>
              </div>

              <select
                value={transactionStatus}
                onChange={(event) => {
                  setTransactionStatus(event.target.value);
                  setTransactionPage(1);
                }}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm"
              >
                <option value="">All transaction statuses</option>
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
                <option value="Failed">Failed</option>
              </select>
            </div>
          </div>

          {transactionLoading ? (
            <div className="py-16 text-center text-sm text-gray-500">
              Loading transaction history...
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1050px] text-left">
                  <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                    <tr>
                      <th className="px-5 py-4">Application</th>
                      <th className="px-5 py-4">School</th>
                      <th className="px-5 py-4">Amount</th>
                      <th className="px-5 py-4">Batch Reference</th>
                      <th className="px-5 py-4">Payment Reference</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4">Date</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {filteredTransactions.map((transaction) => (
                      <tr key={transaction._id} className="hover:bg-gray-50">
                        <td className="px-5 py-4 text-sm font-semibold text-gray-800">
                          {transaction.applicationId?.applicationNumber || '—'}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {transaction.schoolId?.schoolName || '—'}
                        </td>

                        <td className="px-5 py-4 text-sm font-bold text-gray-900">
                          {formatCurrency(transaction.amountDisbursed)}
                        </td>

                        <td className="px-5 py-4 text-xs text-gray-600">
                          {transaction.batchReference || 'Not assigned'}
                        </td>

                        <td className="px-5 py-4 text-xs text-gray-600">
                          {transaction.paymentReference}
                        </td>

                        <td className="px-5 py-4">
                          <div className="space-y-1">
                            <StatusBadge status={transaction.status} />

                            {transaction.simulationOnly && (
                              <p className="text-xs font-semibold text-amber-700">
                                Simulated
                              </p>
                            )}
                          </div>
                        </td>

                        <td className="px-5 py-4 text-xs text-gray-600">
                          {formatDate(transaction.createdAt)}
                        </td>

                      </tr>
                    ))}

                    {filteredTransactions.length === 0 && (
                      <tr>
                        <td
                          colSpan={import.meta.env.DEV ? 8 : 7}
                          className="px-5 py-12 text-center text-sm text-gray-500"
                        >
                          No transaction records found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-col justify-between gap-3 border-t px-5 py-4 sm:flex-row sm:items-center">
                <p className="text-sm text-gray-500">
                  Page {transactionPagination.currentPage} of{' '}
                  {Math.max(transactionPagination.totalPages, 1)}
                </p>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => changeTransactionPage(transactionPage - 1)}
                    disabled={transactionPage <= 1}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <button
                    type="button"
                    onClick={() => changeTransactionPage(transactionPage + 1)}
                    disabled={
                      transactionPage >= transactionPagination.totalPages
                    }
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default DisbursementManagement;