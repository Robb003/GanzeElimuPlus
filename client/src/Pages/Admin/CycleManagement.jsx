
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getActiveBursaryCycle,
  configureBursaryCycle,
} from '../../Service/api';

const CycleManagement = () => {
  const navigate = useNavigate();

  const [cycle, setCycle] = useState(null);
  const [cycleName, setCycleName] = useState(
    'Ganze NG-CDF Bursary Cycle 2026/2027'
  );
  const [openingDate, setOpeningDate] = useState('');
  const [closingDate, setClosingDate] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadCycle = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await getActiveBursaryCycle();

      setCycle(response.data || null);

      if (response.data) {
        setCycleName(response.data.cycleName);
        setOpeningDate(
          response.data.openingDate
            ? response.data.openingDate.substring(0, 10)
            : ''
        );
        setClosingDate(
          response.data.closingDate
            ? response.data.closingDate.substring(0, 10)
            : ''
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load the bursary cycle.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCycle();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setSuccess('');

    if (!cycleName.trim() || !openingDate || !closingDate) {
      setError('Please complete all cycle details.');
      return;
    }

    if (new Date(closingDate) <= new Date(openingDate)) {
      setError('Closing date must be after the opening date.');
      return;
    }

    try {
      setSaving(true);

      const response = await configureBursaryCycle({
        cycleName: cycleName.trim(),
        openingDate,
        closingDate,
      });

      setSuccess(
        response.message || 'Bursary cycle configured successfully.'
      );

      await loadCycle();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to configure the bursary cycle.'
      );
    } finally {
      setSaving(false);
    }
  };

  const getCycleStatus = () => {
    if (!cycle) return 'Not Configured';
    if (!cycle.isActive) return 'Inactive';

    const now = new Date();
    const opening = new Date(cycle.openingDate);
    const closing = new Date(cycle.closingDate);

    if (now < opening) return 'Upcoming';
    if (now > closing) return 'Closed';

    return 'Applications Open';
  };

  const status = getCycleStatus();

  const statusStyles = {
    'Applications Open': 'bg-green-100 text-green-800',
    Upcoming: 'bg-blue-100 text-blue-800',
    Closed: 'bg-red-100 text-red-800',
    Inactive: 'bg-gray-100 text-gray-700',
    'Not Configured': 'bg-gray-100 text-gray-700',
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="text-2xl font-bold text-green-900 md:text-3xl">
              Bursary Cycle Management
            </h1>
            <p className="mt-2 text-sm text-gray-600">
              Configure and monitor Ganze NG-CDF bursary application periods.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/admin-dashboard')}
            className="rounded-lg border border-green-700 px-5 py-2.5 font-semibold text-green-800 transition hover:bg-green-50"
          >
            ← Return to Dashboard
          </button>
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            {success}
          </div>
        )}

        {loading ? (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            <p className="text-gray-600">Loading bursary cycle...</p>
          </div>
        ) : (
          <>
            {/* Active Cycle */}
            <div className="mb-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <h2 className="text-lg font-bold text-gray-800">
                  Current Bursary Cycle
                </h2>

                <span
                  className={`w-fit rounded-full px-4 py-1.5 text-sm font-semibold ${
                    statusStyles[status] ||
                    'bg-gray-100 text-gray-700'
                  }`}
                >
                  {status}
                </span>
              </div>

              {cycle ? (
                <>
                  <h3 className="mb-5 text-xl font-bold text-green-900">
                    {cycle.cycleName}
                  </h3>

                  <div className="grid gap-5 md:grid-cols-3">
                    <div className="rounded-lg bg-gray-50 p-4">
                      <p className="text-sm text-gray-500">
                        Opening Date
                      </p>
                      <p className="mt-1 font-semibold text-gray-800">
                        {new Date(cycle.openingDate).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="rounded-lg bg-gray-50 p-4">
                      <p className="text-sm text-gray-500">
                        Closing Date
                      </p>
                      <p className="mt-1 font-semibold text-gray-800">
                        {new Date(cycle.closingDate).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="rounded-lg bg-gray-50 p-4">
                      <p className="text-sm text-gray-500">
                        Application Window
                      </p>
                      <p className="mt-1 font-semibold text-gray-800">
                        {cycle.applicationWindowOpen
                          ? 'Open for applications'
                          : 'Not currently open'}
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-gray-600">
                  No bursary cycle has been configured yet.
                </p>
              )}
            </div>

            {/* Configure Cycle */}
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <h2 className="mb-2 text-lg font-bold text-gray-800">
                Configure New Bursary Cycle
              </h2>

              <p className="mb-6 text-sm text-gray-500">
                Configuring a new cycle will deactivate the previous active cycle.
              </p>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Cycle Name
                  </label>
                  <input
                    type="text"
                    value={cycleName}
                    onChange={(e) => setCycleName(e.target.value)}
                    placeholder="e.g. Ganze NG-CDF Bursary Cycle 2026/2027"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
                    required
                  />
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Opening Date
                    </label>
                    <input
                      type="date"
                      value={openingDate}
                      onChange={(e) => setOpeningDate(e.target.value)}
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-700"
                      required
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Closing Date
                    </label>
                    <input
                      type="date"
                      value={closingDate}
                      min={openingDate || undefined}
                      onChange={(e) => setClosingDate(e.target.value)}
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-700"
                      required
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-3 pt-3 sm:flex-row">
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-green-800 px-6 py-3 font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving
                      ? 'Configuring Cycle...'
                      : 'Configure Bursary Cycle'}
                  </button>

                  <button
                    type="button"
                    onClick={loadCycle}
                    disabled={loading || saving}
                    className="rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60"
                  >
                    Refresh Cycle
                  </button>
                </div>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CycleManagement;
