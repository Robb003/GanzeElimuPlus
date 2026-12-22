
import { useCallback, useEffect, useState } from 'react';

import AdminLayout from '../../Components/Admin/AdminLayout';
import AdminStatCard from '../../Components/Admin/AdminStatCard';

import { getAdminDashboardStats } from '../../Service/api';

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
};

const AdminDashboard = () => {
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStatistics = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await getAdminDashboardStats();

      setStatistics(response.statistics);
    } catch (err) {
      console.error('Admin dashboard error:', err);

      setError(
        err.response?.data?.message ||
        'Unable to load Admin dashboard statistics.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStatistics();
  }, [fetchStatistics]);

  const schools = statistics?.schools || {};
  const applications = statistics?.applications || {};
  const payments = statistics?.payments || {};
  const activeCycle = statistics?.activeCycle;

  // Determine the application cycle status using calendar dates.
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const closingDate = activeCycle
    ? new Date(activeCycle.closingDate)
    : null;

  if (closingDate) {
    closingDate.setHours(0, 0, 0, 0);
  }

  const cycleIsClosed = closingDate
    ? today > closingDate
    : false;

  return (
    <AdminLayout>
      {/* Dashboard Heading */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 md:text-3xl">
            Admin Dashboard
          </h1>

          <p className="mt-2 text-sm text-gray-600">
            Monitor and manage the Ganze NG-CDF Bursary Programme.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchStatistics}
          disabled={loading}
          className="w-full rounded-lg bg-green-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {loading ? 'Refreshing...' : 'Refresh Dashboard'}
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div
          role="alert"
          className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}

          <button
            type="button"
            onClick={fetchStatistics}
            className="ml-2 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading && !statistics && (
        <div className="rounded-xl bg-white p-8 text-center shadow-sm">
          <p className="font-medium text-gray-600">
            Loading Admin dashboard statistics...
          </p>
        </div>
      )}

      {/* Dashboard Content */}
      {statistics && (
        <>
          {/* School Statistics */}
          <section className="mb-8">
            <h2 className="mb-4 text-lg font-bold text-gray-800">
              School Management
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <AdminStatCard
                title="Registered Schools"
                value={schools.total}
                description="Total schools registered"
                icon="🏫"
                color="blue"
              />

              <AdminStatCard
                title="Verified Schools"
                value={schools.verified}
                description="Schools verified by administration"
                icon="✓"
                color="green"
              />

              <AdminStatCard
                title="Active Schools"
                value={schools.active}
                description="Schools available for applications"
                icon="🟢"
                color="purple"
              />

              <AdminStatCard
                title="Pending Verification"
                value={schools.pendingVerification}
                description="Schools awaiting verification"
                icon="⏳"
                color="yellow"
              />
            </div>
          </section>

          {/* Application Statistics */}
          <section className="mb-8">
            <h2 className="mb-4 text-lg font-bold text-gray-800">
              Bursary Applications
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <AdminStatCard
                title="Total Applications"
                value={applications.total}
                description="All submitted applications"
                icon="📋"
                color="blue"
              />

              <AdminStatCard
                title="Submitted"
                value={applications.submitted}
                description="Awaiting clerk review"
                icon="📥"
                color="yellow"
              />

              <AdminStatCard
                title="Verified"
                value={applications.verified}
                description="Passed clerk verification"
                icon="✓"
                color="green"
              />

              <AdminStatCard
                title="Board Approved"
                value={applications.boardApproved}
                description="Approved by the Board"
                icon="🏆"
                color="purple"
              />

              <AdminStatCard
                title="Rejected"
                value={applications.rejected}
                description="Applications rejected"
                icon="✕"
                color="red"
              />

              <AdminStatCard
                title="Disbursed"
                value={applications.disbursed}
                description="Applications marked as disbursed"
                icon="💰"
                color="green"
              />
            </div>
          </section>

          {/* Financial Statistics */}
          <section className="mb-8">
            <h2 className="mb-4 text-lg font-bold text-gray-800">
              Financial Overview
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <AdminStatCard
                title="Total Disbursed"
                value={formatCurrency(payments.totalDisbursed)}
                description="Completed transaction amounts"
                icon="💵"
                color="green"
              />

              <AdminStatCard
                title="Completed Payments"
                value={payments.completed}
                description="Successfully completed transactions"
                icon="✓"
                color="green"
              />

              <AdminStatCard
                title="Pending Payments"
                value={payments.pending}
                description="Transactions awaiting confirmation"
                icon="⏳"
                color="yellow"
              />

              <AdminStatCard
                title="Failed Payments"
                value={payments.failed}
                description="Transactions that failed"
                icon="⚠️"
                color="red"
              />
            </div>
          </section>

          {/* Current Bursary Cycle */}
          <section className="rounded-xl border border-green-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-bold text-gray-800">
              Current Bursary Cycle
            </h2>

            {activeCycle ? (
              <div className="mt-4">
                <p className="text-xl font-semibold text-green-800">
                  {activeCycle.cycleName}
                </p>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-sm text-gray-500">
                      Opening Date
                    </p>

                    <p className="mt-1 font-medium text-gray-800">
                      {new Date(activeCycle.openingDate).toLocaleDateString('en-KE')}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">
                      Closing Date
                    </p>

                    <p className="mt-1 font-medium text-gray-800">
                      {new Date(activeCycle.closingDate).toLocaleDateString('en-KE')}
                    </p>
                  </div>
                </div>

                <span
                  className={`mt-5 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                    cycleIsClosed
                      ? 'bg-red-100 text-red-700'
                      : 'bg-green-100 text-green-700'
                  }`}
                >
                  {cycleIsClosed ? 'Closed' : 'Active'}
                </span>
              </div>
            ) : (
              <p className="mt-3 text-sm text-gray-500">
                No active bursary cycle is currently configured.
              </p>
            )}
          </section>
        </>
      )}
    </AdminLayout>
  );
};

export default AdminDashboard;
