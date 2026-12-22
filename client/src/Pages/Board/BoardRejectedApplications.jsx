
import { useCallback, useEffect, useState } from 'react';
import BoardLayout from '../../Components/Board/BoardLayout';
import { getBoardRejectedApplications } from '../../Service/api';

const BoardRejectedApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await getBoardRejectedApplications();

      const applicationList = Array.isArray(response)
        ? response
        : Array.isArray(response?.applications)
          ? response.applications
          : Array.isArray(response?.data)
            ? response.data
            : [];

      setApplications(applicationList);
    } catch (err) {
      console.error('Rejected applications error:', err);

      setError(
        err.response?.data?.message ||
        'Unable to load rejected applications.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  return (
    <BoardLayout>
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 md:text-3xl">
            Rejected Applications
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Applications rejected by the Board.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchApplications}
          disabled={loading}
          className="w-full rounded-lg bg-green-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-50 sm:w-auto"
        >
          {loading ? 'Refreshing...' : 'Refresh Applications'}
        </button>
      </div>

      <div className="mb-6 rounded-xl bg-white p-5 shadow-sm">
        <p className="text-sm font-medium text-gray-500">
          Total rejected applications
        </p>
        <p className="mt-2 text-3xl font-bold text-red-700">
          {applications.length}
        </p>
      </div>

      {error && (
        <div role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl bg-white p-10 text-center text-gray-500 shadow-sm">
          Loading rejected applications...
        </div>
      ) : applications.length === 0 ? (
        <div className="rounded-xl bg-white p-10 text-center shadow-sm">
          <p className="text-lg font-semibold text-gray-700">
            No rejected applications yet.
          </p>
          <p className="mt-2 text-sm text-gray-500">
            Applications rejected by the Board will appear here.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead className="bg-green-950 text-white">
                <tr>
                  <th className="px-5 py-4">Applicant</th>
                  <th className="px-5 py-4">Application Number</th>
                  <th className="px-5 py-4">School</th>
                  <th className="px-5 py-4">Score</th>
                  <th className="px-5 py-4">Rejection Reason</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {applications.map((application) => (
                  <tr key={application.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 font-semibold text-gray-800">
                      {application.applicantName || 'Not available'}
                    </td>
                    <td className="px-5 py-4 text-gray-600">
                      {application.applicationNumber || 'Not available'}
                    </td>
                    <td className="px-5 py-4 text-gray-600">
                      {application.educationDetails?.schoolName || 'Not available'}
                    </td>
                    <td className="px-5 py-4 text-gray-600">
                      {application.calculatedScore ?? 'Not available'}
                    </td>
                    <td className="px-5 py-4 text-gray-600">
                      {application.rejectionReason || 'Not provided'}
                    </td>
                    <td className="px-5 py-4">
                      <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-800">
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
    </BoardLayout>
  );
};

export default BoardRejectedApplications;
