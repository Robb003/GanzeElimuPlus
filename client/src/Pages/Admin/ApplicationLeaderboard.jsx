
import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getApplicationLeaderboard } from '../../Service/api';

const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    maximumFractionDigits: 0,
  }).format(amount || 0);

const ApplicationLeaderboard = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchLeaderboard = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await getApplicationLeaderboard();
      setApplications(response.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load the application leaderboard.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  const averageScore = applications.length
    ? (
        applications.reduce(
          (total, application) =>
            total + Number(application.calculatedScore || 0),
          0
        ) / applications.length
      ).toFixed(1)
    : '0.0';

  const totalProposed = applications.reduce(
    (total, application) =>
      total + Number(application.proposedAmount || 0),
    0
  );

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">

        {/* Page Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-green-700">
              Administration Portal
            </p>

            <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
              Application Leaderboard
            </h1>

            <p className="mt-2 text-sm text-slate-600">
              Ranked overview of verified bursary applications.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/admin-dashboard"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              ← Back to Dashboard
            </Link>

            <button
              type="button"
              onClick={fetchLeaderboard}
              disabled={loading}
              className="rounded-lg bg-green-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Refreshing...' : '↻ Refresh'}
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Verified Applications
            </p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {applications.length}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Average Vulnerability Score
            </p>
            <p className="mt-2 text-3xl font-bold text-green-800">
              {averageScore}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Total Proposed Awards
            </p>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {formatCurrency(totalProposed)}
            </p>
          </div>
        </div>

        {/* Leaderboard Table */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-lg font-bold text-slate-900">
              Ranked Applicants
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Highest vulnerability score appears first.
            </p>
          </div>

          {loading ? (
            <div className="p-12 text-center text-slate-500">
              Loading leaderboard...
            </div>
          ) : applications.length === 0 ? (
            <div className="p-12 text-center">
              <p className="font-semibold text-slate-700">
                No verified applications found.
              </p>
              <p className="mt-2 text-sm text-slate-500">
                Applications will appear here after clerk verification.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left text-sm">
                <thead className="bg-slate-100 text-xs uppercase text-slate-600">
                  <tr>
                    <th className="px-5 py-4">Rank</th>
                    <th className="px-5 py-4">Applicant</th>
                    <th className="px-5 py-4">Application No.</th>
                    <th className="px-5 py-4">Location</th>
                    <th className="px-5 py-4">School</th>
                    <th className="px-5 py-4">Score</th>
                    <th className="px-5 py-4">Proposed Award</th>
                    <th className="px-5 py-4">Outstanding Fees</th>
                    <th className="px-5 py-4">Fee Check</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {applications.map((application) => (
                    <tr
                      key={application._id}
                      className="hover:bg-slate-50"
                    >
                      <td className="px-5 py-4 font-bold text-green-800">
                        #{application.rank}
                      </td>

                      <td className="px-5 py-4 font-semibold text-slate-800">
                        {application.applicant?.fullName || 'Unavailable'}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {application.applicationNumber || 'N/A'}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {application.applicant?.ward || 'N/A'}
                        <span className="block text-xs text-slate-400">
                          {application.applicant?.village || 'N/A'}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {application.school?.schoolName || 'Unavailable'}
                        <span className="block text-xs text-slate-400">
                          {application.school?.category || ''}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-full bg-green-100 px-3 py-1 font-bold text-green-800">
                          {application.calculatedScore ?? 0}
                        </span>
                      </td>

                      <td className="px-5 py-4 font-semibold text-slate-800">
                        {formatCurrency(application.proposedAmount)}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {formatCurrency(application.outstandingFees)}
                      </td>

                      <td className="px-5 py-4">
                        {application.awardWithinOutstandingFees ? (
                          <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
                            Within fees
                          </span>
                        ) : (
                          <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-800">
                            Exceeds fees
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <p className="mt-5 text-xs text-slate-500">
          This leaderboard supports administrative prioritisation only.
          It does not approve awards or initiate disbursements. Final
          award decisions remain subject to the established approval process.
        </p>

      </div>
    </div>
  );
};

export default ApplicationLeaderboard;
