
import React from "react";

const ApplicationReview = ({
  application,
  onApprove,
  onReject,
  onClose,
  loading = false,
}) => {
  if (!application) {
    return null;
  }

  const applicantName =
    application.applicantName || "Not available";

  const schoolName =
    application.school?.name ||
    application.educationDetails?.schoolName ||
    "Not available";

  const formatAmount = (amount) => {
    if (amount === undefined || amount === null) {
      return "Not available";
    }

    return `KES ${Number(amount).toLocaleString("en-KE")}`;
  };

  const formatLabel = (key) => {
    return key
      .replace(/([A-Z])/g, " $1")
      .replace(/_/g, " ")
      .replace(/^./, (letter) => letter.toUpperCase());
  };

  const renderDetails = (details) => {
    if (!details || typeof details !== "object") {
      return <p className="text-gray-500">No information available.</p>;
    }

    const entries = Object.entries(details).filter(
      ([, value]) =>
        value !== null &&
        value !== undefined &&
        typeof value !== "object"
    );

    if (entries.length === 0) {
      return <p className="text-gray-500">No information available.</p>;
    }

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {entries.map(([key, value]) => (
          <div key={key}>
            <p className="text-xs text-gray-500 uppercase">
              {formatLabel(key)}
            </p>
            <p className="mt-1 text-sm font-medium text-gray-800 break-words">
              {String(value)}
            </p>
          </div>
        ))}
      </div>
    );
  };

  const documents = application.documents || {};

  const documentEntries = Array.isArray(documents)
    ? documents.map((document, index) => [
        document.documentType || document.type || `Document ${index + 1}`,
        document,
      ])
    : Object.entries(documents);

  const getDocumentStatus = (documentType, document) => {
    const review = application.documentReviews?.[documentType];

    return (
      review?.status ||
      review?.decision ||
      document?.status ||
      "Pending"
    );
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-6 py-5 border-b border-gray-200">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            Application Review
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Application Number:{" "}
            <span className="font-semibold text-green-800">
              {application.applicationNumber || "Not available"}
            </span>
          </p>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="text-gray-500 hover:text-gray-800 font-medium"
          >
            Close
          </button>
        )}
      </div>

      <div className="p-6 space-y-8">
        {/* Applicant Information */}
        <section>
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Applicant Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-gray-500 uppercase">
                Applicant Name
              </p>
              <p className="mt-1 font-medium text-gray-800">
                {applicantName}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500 uppercase">
                Application Number
              </p>
              <p className="mt-1 font-medium text-gray-800">
                {application.applicationNumber || "Not available"}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500 uppercase">
                School
              </p>
              <p className="mt-1 font-medium text-gray-800">
                {schoolName}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500 uppercase">
                Application Status
              </p>
              <p className="mt-1 font-medium text-green-700">
                {application.status || "Verified"}
              </p>
            </div>
          </div>
        </section>

        {/* Education Details */}
        <section className="border-t border-gray-100 pt-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Education Details
          </h3>

          {renderDetails(application.educationDetails)}
        </section>

        {/* Vulnerability Information */}
        <section className="border-t border-gray-100 pt-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Vulnerability Information
          </h3>

          {renderDetails(application.vulnerabilityMetrics)}
        </section>

        {/* Application Score and Amount */}
        <section className="border-t border-gray-100 pt-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Assessment Summary
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-green-50 rounded-lg p-4">
              <p className="text-sm text-gray-600">
                Calculated Score
              </p>
              <p className="text-2xl font-bold text-green-800 mt-2">
                {application.calculatedScore ?? "N/A"}
              </p>
            </div>

            <div className="bg-blue-50 rounded-lg p-4">
              <p className="text-sm text-gray-600">
                Proposed Amount
              </p>
              <p className="text-xl font-bold text-blue-800 mt-2">
                {formatAmount(application.proposedAmount)}
              </p>
            </div>

            <div className="bg-purple-50 rounded-lg p-4">
              <p className="text-sm text-gray-600">
                Verified Documents
              </p>
              <p className="text-2xl font-bold text-purple-800 mt-2">
                {documentEntries.filter(([documentType, document]) =>
                    String(getDocumentStatus(documentType, document)).toLowerCase() ===
                    "verified"
                ).length}/5
              </p>
            </div>
          </div>
        </section>

        {/* Document Verification */}
        <section className="border-t border-gray-100 pt-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Submitted Documents
          </h3>

          {documentEntries.length === 0 ? (
            <p className="text-sm text-gray-500">
              No document information available.
            </p>
          ) : (
            <div className="space-y-3">
              {documentEntries.map(([documentType, document]) => {
                const status = getDocumentStatus(
                  documentType,
                  document
                );

                const isVerified =
                  String(status).toLowerCase() === "verified";

                return (
                  <div
                    key={documentType}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-4 bg-gray-50 rounded-lg"
                  >
                    <div>
                      <p className="font-medium text-gray-800">
                        {formatLabel(documentType)}
                      </p>

                      <p className="text-sm text-gray-500">
                        {document?.originalName || "Document submitted"}
                      </p>
                    </div>

                    <span
                      className={`inline-block w-fit px-3 py-1 rounded-full text-xs font-semibold ${
                        isVerified
                          ? "bg-green-100 text-green-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {status}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Board Decision */}
        <section className="border-t border-gray-100 pt-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            Board Decision
          </h3>

          <p className="text-sm text-gray-500 mb-5">
            Review the verified application before making your decision.
            The final award amount is calculated by the backend.
          </p>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => onApprove?.(application)}
              disabled={loading}
              className="flex-1 bg-green-800 hover:bg-green-900 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 px-5 rounded-lg transition-colors"
            >
              Approve Application
            </button>

            <button
              type="button"
              onClick={() => onReject?.(application)}
              disabled={loading}
              className="flex-1 bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 px-5 rounded-lg transition-colors"
            >
              Reject Application
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default ApplicationReview;
