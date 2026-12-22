
import { useCallback, useEffect, useState } from 'react';
import { getBoardApprovedApplications } from '../../Service/api';

const BoardApprovedApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await getBoardApprovedApplications();

      setApplications(Array.isArray(response) ? response : []);
    } catch (err) {
      console.error('Approved applications error:', err);

      setError(
        err.response?.data?.message ||
        'Unable to load approved applications.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const formatAmount = (amount) =>
    amount == null
      ? 'Not available'
      : `KES ${Number(amount).toLocaleString('en-KE')}`;

  return (
    <div className="min-h-screen bg-gray-100 p-3 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-green-900 sm:text-3xl">
              Approved Applications
            </h1>
            <p className="mt-1 text-sm text-gray-600">
              Applications successfully approved by the Board.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchApplications}
            disabled={loading}
            className="rounded-lg bg-green-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-900 disabled:opacity-50"
          >
            {loading ? 'Refreshing...' : 'Refresh Applications'}
          </button>
        </div>

        <div className="mb-6 rounded-xl border border-green-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">
            Total approved applications
          </p>
          <p className="mt-2 text-3xl font-bold text-green-800">
            {applications.length}
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-xl bg-white p-10 text-center text-gray-500 shadow-sm">
            Loading approved applications...
          </div>
        ) : applications.length === 0 ? (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            <p className="text-lg font-semibold text-gray-700">
              No approved applications yet.
            </p>
            <p className="mt-2 text-sm text-gray-500">
              Applications approved by the Board will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="min-w-[750px] w-full text-left text-sm">
                <thead className="bg-green-950 text-white">
                  <tr>
                    <th className="px-5 py-4">Applicant</th>
                    <th className="px-5 py-4">Application Number</th>
                    <th className="px-5 py-4">School</th>
                    <th className="px-5 py-4">Score</th>
                    <th className="px-5 py-4">Approved Amount</th>
                    <th className="px-5 py-4">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {applications.map((application) => (
                    <tr key={application.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4 font-semibold text-gray-800">
                        {application.applicantName}
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        {application.applicationNumber}
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        {application.educationDetails?.schoolName || 'Not available'}
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        {application.calculatedScore ?? 'Not available'}
                      </td>
                      <td className="px-5 py-4 font-semibold text-gray-800">
                        {formatAmount(application.approvedAmount)}
                      </td>
                      <td className="px-5 py-4">
                        <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
                          {application.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BoardApprovedApplications;
