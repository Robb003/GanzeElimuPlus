
import React from "react";

const ApplicationTable = ({
  applications = [],
  loading = false,
  onReview,
}) => {
  const formatAmount = (amount) => {
    if (amount === undefined || amount === null) {
      return "Not available";
    }

    return `KES ${Number(amount).toLocaleString("en-KE")}`;
  };

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-KE", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-8 text-center">
        <p className="text-gray-500">
          Loading applications...
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Table Heading */}
      <div className="px-6 py-5 border-b border-gray-200">
        <h2 className="text-lg font-bold text-gray-800">
          Applications Awaiting Board Review
        </h2>

        <p className="text-sm text-gray-500 mt-1">
          Review verified applications and make approval decisions.
        </p>
      </div>

      {/* Empty State */}
      {applications.length === 0 ? (
        <div className="p-10 text-center">
          <div className="text-4xl mb-3" aria-hidden="true">
            📋
          </div>

          <h3 className="text-gray-800 font-semibold">
            No applications available
          </h3>

          <p className="text-sm text-gray-500 mt-2">
            Applications awaiting Board review will appear here.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
              <tr>
                <th className="px-6 py-4">Application Number</th>
                <th className="px-6 py-4">Applicant</th>
                <th className="px-6 py-4">School</th>
                <th className="px-6 py-4">Proposed Amount</th>
                <th className="px-6 py-4">Date Submitted</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-center">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {applications.map((application) => (
                <tr
                  key={application.id || application.applicationNumber}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="px-6 py-4 font-semibold text-green-800 whitespace-nowrap">
                    {application.applicationNumber || "N/A"}
                  </td>

                  <td className="px-6 py-4 text-gray-700 whitespace-nowrap">
                    {application.applicantName || "Not available"}
                  </td>

                  <td className="px-6 py-4 text-gray-700 whitespace-nowrap">
                    {application.school?.name ||
                      application.educationDetails?.schoolName ||
                      "Not available"}
                  </td>

                  <td className="px-6 py-4 font-medium text-gray-800 whitespace-nowrap">
                    {formatAmount(application.proposedAmount)}
                  </td>

                  <td className="px-6 py-4 text-gray-600 whitespace-nowrap">
                    {formatDate(application.submittedAt)}
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800">
                      {application.status || "Verified"}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-center">
                    <button
                      type="button"
                      onClick={() => onReview?.(application)}
                      className="bg-green-800 hover:bg-green-900 text-white px-4 py-2 rounded-lg text-xs font-semibold transition-colors"
                    >
                      Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Table Footer */}
      <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
        <p className="text-sm text-gray-500">
          Total applications:{" "}
          <span className="font-semibold text-gray-800">
            {applications.length}
          </span>
        </p>
      </div>
    </div>
  );
};

export default ApplicationTable;
