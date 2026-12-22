
import { useCallback, useEffect, useState } from 'react';

import BoardLayout from '../../Components/Board/BoardLayout';
import BoardStatCard from '../../Components/Board/BoardStatCard';
import ApplicationTable from '../../Components/Board/ApplicationTable';
import ApplicationReview from '../../Components/Board/ApplicationReview';

import {
  getBoardReviewQueue,
  processBoardDecision,
} from '../../Service/api';

const BoardDashboard = () => {
  const [applications, setApplications] = useState([]);
  const [selectedApplication, setSelectedApplication] = useState(null);

  const [loading, setLoading] = useState(true);
  const [decisionLoading, setDecisionLoading] = useState(false);

  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Fetch applications awaiting Board review
  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await getBoardReviewQueue();

      const applicationList = Array.isArray(response)
        ? response
        : Array.isArray(response?.applications)
          ? response.applications
          : Array.isArray(response?.data)
            ? response.data
            : Array.isArray(response?.data?.applications)
              ? response.data.applications
              : [];

      setApplications(applicationList);
    } catch (err) {
      console.error('Board application fetch error:', err);

      setError(
        err.response?.data?.message ||
        'Unable to load applications awaiting Board review.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch applications when the dashboard loads
  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  // Open an application for review
  const handleReview = (application) => {
    setSelectedApplication(application);
    setError('');
    setSuccessMessage('');
  };

  // Submit an approval or rejection decision
  const handleDecision = async (action) => {
    if (!selectedApplication) return;

    const applicationId =
      selectedApplication._id || selectedApplication.id;

    if (!applicationId) {
      setError('Application ID is missing. Cannot submit this decision.');
      return;
    }

    let notes = '';

    // Rejection requires a reason from the Board member
    if (action === 'Rejected') {
      notes = window.prompt(
        'Please enter the reason for rejecting this application:'
      );

      if (notes === null) return;

      if (!notes.trim()) {
        setError('A rejection reason is required.');
        return;
      }
    }

    try {
      setDecisionLoading(true);
      setError('');
      setSuccessMessage('');

      await processBoardDecision(applicationId, action, notes);

      setSuccessMessage(
        `Application successfully ${action.toLowerCase()}.`
      );

      setSelectedApplication(null);

      // Refresh the queue after the decision
      await fetchApplications();
    } catch (err) {
      console.error('Board decision error:', err);

      setError(
        err.response?.data?.message ||
        'Unable to process the Board decision. Please try again.'
      );
    } finally {
      setDecisionLoading(false);
    }
  };

  // Dashboard statistics
  const totalApplications = applications.length;

  const averageScore =
    totalApplications > 0
      ? (
          applications.reduce(
            (total, application) =>
              total + Number(application.calculatedScore || 0),
            0
          ) / totalApplications
        ).toFixed(1)
      : 0;

  const fullyVerified = applications.filter((application) => {
    const reviews = application.documentReviews || {};

    return Object.values(reviews).length === 5 &&
      Object.values(reviews).every(
        (review) => review.status === 'Verified'
      );
  }).length;

  return (
    <BoardLayout>

      {/* Dashboard Heading */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <h1 className="text-2xl font-bold text-gray-800 md:text-3xl">
            Board Dashboard
          </h1>

          <p className="mt-2 text-sm text-gray-600">
            Review and make decisions on verified bursary applications.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchApplications}
          disabled={loading}
          className="w-full rounded-lg bg-green-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {loading ? 'Refreshing...' : 'Refresh Applications'}
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div
          role="alert"
          className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Success Message */}
      {successMessage && (
        <div
          role="status"
          className="mb-6 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800"
        >
          {successMessage}
        </div>
      )}

      {/* Dashboard Statistics */}
      <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

        <BoardStatCard
          title="Awaiting Board Review"
          value={totalApplications}
          description="Applications in the review queue"
          icon="📋"
          color="blue"
        />

        <BoardStatCard
          title="Average Application Score"
          value={averageScore}
          description="Average calculated score"
          icon="📊"
          color="green"
        />

        <BoardStatCard
          title="Fully Verified"
          value={fullyVerified}
          description="Applications with five verified documents"
          icon="✓"
          color="purple"
        />

      </section>

      {/* Application Review Panel */}
      {selectedApplication ? (

        <section className="min-w-0 w-full overflow-hidden rounded-xl bg-white p-3 shadow-sm sm:p-4 md:p-6">

          <ApplicationReview
            application={selectedApplication}
            onApprove={() => handleDecision('Approved')}
            onReject={() => handleDecision('Rejected')}
            onClose={() => setSelectedApplication(null)}
            loading={decisionLoading}
          />

        </section>

      ) : (

        /* Application Queue */
        <section className="min-w-0 w-full overflow-hidden rounded-xl bg-white p-3 shadow-sm sm:p-4 md:p-6">

          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-800">
              Applications Awaiting Review
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Select an application to inspect its details and make a decision.
            </p>
          </div>

          <ApplicationTable
            applications={applications}
            loading={loading}
            onReview={handleReview}
          />

        </section>
      )}

    </BoardLayout>
  );
};

export default BoardDashboard;
