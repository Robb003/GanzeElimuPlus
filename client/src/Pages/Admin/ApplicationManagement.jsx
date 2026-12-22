
import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAllApplications } from '../../Service/api';

const STATUSES = [
  'Submitted',
  'Verified',
  'Rejected',
  'Board-Approved',
  'Disbursed',
];

const STATUS_STYLES = {
  Submitted: 'bg-blue-100 text-blue-700',
  Verified: 'bg-purple-100 text-purple-700',
  Rejected: 'bg-red-100 text-red-700',
  'Board-Approved': 'bg-green-100 text-green-700',
  Disbursed: 'bg-emerald-100 text-emerald-700',
};

const formatCurrency = (amount) => {
  if (amount === undefined || amount === null) return 'Not available';

  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (date) => {
  if (!date) return 'Not available';

  return new Date(date).toLocaleDateString('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const getApplicantName = (application) => {
  return (
    application.applicantId?.profile?.fullName ||
    application.applicantId?.fullName ||
    'Applicant name unavailable'
  );
};

const getSchoolName = (application) => {
  return (
    application.educationDetails?.schoolId?.schoolName ||
    application.educationDetails?.schoolName ||
    'School unavailable'
  );
};

// Application lifecycle status is stored inside awardDetails.
const getApplicationStatus = (application) => {
  return application.awardDetails?.status || 'Unknown';
};

const StatusBadge = ({ status }) => (
  <span
    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
      STATUS_STYLES[status] || 'bg-gray-100 text-gray-700'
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

const ApplicationDetailsModal = ({ application, onClose }) => {
  if (!application) return null;

  const education = application.educationDetails || {};
  const award = application.awardDetails || {};

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sticky top-0 flex items-center justify-between border-b bg-white px-6 py-5">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Application Details
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {application.applicationNumber ||
                'Application number unavailable'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-3 py-2 text-gray-500 hover:bg-gray-100"
            aria-label="Close application details"
          >
            ✕
          </button>
        </div>

        <div className="space-y-6 p-6">
          <section>
            <h3 className="mb-3 font-semibold text-gray-900">
              Application status
            </h3>

            <StatusBadge status={getApplicationStatus(application)} />
          </section>

          <section>
            <h3 className="mb-3 font-semibold text-gray-900">
              Applicant information
            </h3>

            <div className="grid gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-gray-500">Applicant name</p>
                <p className="mt-1 font-medium text-gray-900">
                  {getApplicantName(application)}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Application number</p>
                <p className="mt-1 font-medium text-gray-900">
                  {application.applicationNumber || 'Not available'}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Application year</p>
                <p className="mt-1 font-medium text-gray-900">
                  {application.applicationYear || 'Not available'}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Date submitted</p>
                <p className="mt-1 font-medium text-gray-900">
                  {formatDate(application.createdAt)}
                </p>
              </div>
            </div>
          </section>

          <section>
            <h3 className="mb-3 font-semibold text-gray-900">
              Education information
            </h3>

            <div className="grid gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-gray-500">School</p>
                <p className="mt-1 font-medium text-gray-900">
                  {getSchoolName(application)}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">School category</p>
                <p className="mt-1 font-medium text-gray-900">
                  {education.schoolId?.category || 'Not available'}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Admission number</p>
                <p className="mt-1 font-medium text-gray-900">
                  {education.admissionNumber || 'Not available'}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Outstanding fees</p>
                <p className="mt-1 font-medium text-gray-900">
                  {formatCurrency(education.outstandingFees)}
                </p>
              </div>
            </div>
          </section>

          <section>
            <h3 className="mb-3 font-semibold text-gray-900">
              Assessment and award
            </h3>

            <div className="grid gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-gray-500">Calculated score</p>
                <p className="mt-1 text-lg font-bold text-gray-900">
                  {application.calculatedScore ?? 'Not available'}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Proposed amount</p>
                <p className="mt-1 font-semibold text-gray-900">
                  {formatCurrency(award.proposedAmount)}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Approved amount</p>
                <p className="mt-1 font-semibold text-green-700">
                  {formatCurrency(award.approvedAmount)}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Award status</p>
                <p className="mt-1 font-medium text-gray-900">
                  {getApplicationStatus(application)}
                </p>
              </div>
            </div>

            {award.rejectionReason && (
              <div className="mt-4 rounded-lg bg-red-50 p-4">
                <p className="text-sm font-semibold text-red-800">
                  Rejection reason
                </p>
                <p className="mt-1 text-sm text-red-700">
                  {award.rejectionReason}
                </p>
              </div>
            )}
          </section>

          <p className="text-xs text-gray-500">
            This page is for administrative monitoring. Application
            verification and Board decisions remain with their respective
            authorized officers.
          </p>
        </div>

        <div className="border-t px-6 py-4 text-right">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-gray-100 px-5 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-200"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

const ApplicationManagement = () => {
  const [applications, setApplications] = useState([]);

  const [summary, setSummary] = useState({
    total: null,
    Submitted: null,
    Verified: null,
    Rejected: null,
    'Board-Approved': null,
    Disbursed: null,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalApplications: 0,
    limit: 20,
  });

  const [selectedApplication, setSelectedApplication] = useState(null);

  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const filters = {
        page: currentPage,
        limit: 20,
      };

      if (statusFilter) {
        filters.status = statusFilter;
      }

      const response = await getAllApplications(filters);

      if (!response.success) {
        throw new Error(
          response.message || 'Unable to retrieve applications.'
        );
      }

      setApplications(response.applications || []);

      setPagination(
        response.pagination || {
          currentPage: 1,
          totalPages: 1,
          totalApplications: 0,
          limit: 20,
        }
      );
    } catch (err) {
      console.error('Admin applications error:', err);

      setError(
        err.response?.data?.message ||
          err.message ||
          'Failed to load applications. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, [currentPage, statusFilter]);

  const fetchSummary = useCallback(async () => {
    try {
      const requests = await Promise.all(
        STATUSES.map((status) =>
          getAllApplications({ status, page: 1, limit: 1 })
        )
      );

      const counts = {};

      STATUSES.forEach((status, index) => {
        counts[status] =
          requests[index].pagination?.totalApplications ?? 0;
      });

      const totalResponse = await getAllApplications({
        page: 1,
        limit: 1,
      });

      setSummary({
        total: totalResponse.pagination?.totalApplications ?? 0,
        ...counts,
      });
    } catch (err) {
      console.error('Could not load application summary:', err);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  const handleStatusChange = (event) => {
    setStatusFilter(event.target.value);
    setCurrentPage(1);
  };

  const filteredApplications = applications.filter((application) => {
    const search = searchTerm.toLowerCase().trim();

    if (!search) return true;

    return (
      (application.applicationNumber || '').toLowerCase().includes(search) ||
      getApplicantName(application).toLowerCase().includes(search) ||
      getSchoolName(application).toLowerCase().includes(search)
    );
  });

  const changePage = (newPage) => {
    if (newPage < 1 || newPage > pagination.totalPages) return;

    setCurrentPage(newPage);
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
              Application Management
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Monitor bursary applications and track their progress.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              to="/admin-dashboard"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-green-800 px-5 py-3 text-sm font-semibold text-green-800 transition hover:bg-green-50"
            >
              ← Back to Dashboard
            </Link>

            <button
              type="button"
              onClick={() => {
                fetchApplications();
                fetchSummary();
              }}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-800 px-5 py-3 text-sm font-semibold text-white hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>↻</span>
              {loading ? 'Refreshing...' : 'Refresh Applications'}
            </button>
          </div>
        </div>

        {/* Summary cards */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <SummaryCard
            title="Total Applications"
            value={summary.total}
            description="All application records"
            icon="📋"
          />

          <SummaryCard
            title="Submitted"
            value={summary.Submitted}
            description="Awaiting Clerk review"
            icon="📨"
          />

          <SummaryCard
            title="Verified"
            value={summary.Verified}
            description="Awaiting Board decision"
            icon="🔍"
          />

          <SummaryCard
            title="Rejected"
            value={summary.Rejected}
            description="Applications with rejected status"
            icon="❌"
          />

          <SummaryCard
            title="Board Approved"
            value={summary['Board-Approved']}
            description="Approved by the Board"
            icon="✅"
          />

          <SummaryCard
            title="Disbursed"
            value={summary.Disbursed}
            description="Payments processed"
            icon="💰"
          />
        </div>

        {/* Applications table */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-200 p-5">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  All Applications
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {pagination.totalApplications} matching application(s)
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search applicant, school or number..."
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100 sm:w-72"
                />

                <select
                  value={statusFilter}
                  onChange={handleStatusChange}
                  className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-green-700"
                >
                  <option value="">All statuses</option>

                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Error message */}
          {error && (
            <div className="m-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <p className="font-semibold">Unable to load applications</p>
              <p className="mt-1">{error}</p>

              <button
                type="button"
                onClick={fetchApplications}
                className="mt-3 font-semibold underline"
              >
                Try again
              </button>
            </div>
          )}

          {/* Loading and applications */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-green-100 border-t-green-800" />
              <p className="mt-4 text-sm text-gray-500">
                Loading applications...
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left">
                  <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                    <tr>
                      <th className="px-5 py-4">Applicant</th>
                      <th className="px-5 py-4">Application No.</th>
                      <th className="px-5 py-4">School</th>
                      <th className="px-5 py-4">Score</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4">Date Submitted</th>
                      <th className="px-5 py-4 text-right">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {filteredApplications.map((application) => (
                      <tr
                        key={application._id}
                        className="transition-colors hover:bg-gray-50"
                      >
                        <td className="px-5 py-4">
                          <p className="font-semibold text-gray-900">
                            {getApplicantName(application)}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {application.applicationNumber || '—'}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {getSchoolName(application)}
                        </td>

                        <td className="px-5 py-4 text-sm font-semibold text-gray-800">
                          {application.calculatedScore ?? '—'}
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge
                            status={getApplicationStatus(application)}
                          />
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {formatDate(application.createdAt)}
                        </td>

                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedApplication(application)
                            }
                            className="rounded-lg border border-green-700 px-3 py-2 text-xs font-semibold text-green-800 hover:bg-green-50"
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))}

                    {filteredApplications.length === 0 && (
                      <tr>
                        <td
                          colSpan="7"
                          className="px-5 py-12 text-center"
                        >
                          <div className="text-3xl">📂</div>

                          <p className="mt-3 font-semibold text-gray-800">
                            No applications found
                          </p>

                          <p className="mt-1 text-sm text-gray-500">
                            Try changing your search or status filter.
                          </p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="flex flex-col justify-between gap-3 border-t border-gray-200 px-5 py-4 sm:flex-row sm:items-center">
                <p className="text-sm text-gray-500">
                  Page {pagination.currentPage} of {pagination.totalPages}
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => changePage(currentPage - 1)}
                    disabled={currentPage <= 1}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <button
                    type="button"
                    onClick={() => changePage(currentPage + 1)}
                    disabled={currentPage >= pagination.totalPages}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Application details modal */}
      {selectedApplication && (
        <ApplicationDetailsModal
          application={selectedApplication}
          onClose={() => setSelectedApplication(null)}
        />
      )}
    </div>
  );
};

export default ApplicationManagement;
