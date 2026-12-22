
import { useCallback, useEffect, useMemo, useState } from 'react';
import API from '../../Service/api';
import AdminLayout from '../../Components/Admin/AdminLayout';

const SCHOOL_CATEGORIES = [
  'Primary',
  'Junior Secondary',
  'Senior Secondary',
  'TVET',
  'Polytechnic',
  'College',
  'University',
];

const emptyForm = {
  schoolName: '',
  category: 'Primary',
  county: 'Kilifi',
  subCounty: 'Ganze',
  bankName: '',
  accountName: '',
  accountNumber: '',
  contactEmail: '',
  contactPhone: '',
};

const getSchoolsFromResponse = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.schools)) return data.schools;
  if (Array.isArray(data.data)) return data.data;
  return [];
};

const SchoolManagement = () => {
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [verificationFilter, setVerificationFilter] = useState('All');

  const [showForm, setShowForm] = useState(false);
  const [editingSchool, setEditingSchool] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  const fetchSchools = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await API.get('/admin/schools');

      setSchools(getSchoolsFromResponse(response.data));
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load schools. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSchools();
  }, [fetchSchools]);

  const statistics = useMemo(() => ({
    total: schools.length,
    verified: schools.filter((school) => school.isVerified).length,
    pending: schools.filter((school) => !school.isVerified).length,
    active: schools.filter((school) => school.isActive).length,
  }), [schools]);

  const filteredSchools = useMemo(() => {
    return schools.filter((school) => {
      const matchesSearch =
        school.schoolName?.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        categoryFilter === 'All' || school.category === categoryFilter;

      const matchesVerification =
        verificationFilter === 'All' ||
        (verificationFilter === 'Verified' && school.isVerified) ||
        (verificationFilter === 'Pending' && !school.isVerified);

      return matchesSearch && matchesCategory && matchesVerification;
    });
  }, [schools, search, categoryFilter, verificationFilter]);

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const openRegisterForm = () => {
    setEditingSchool(null);
    setFormData(emptyForm);
    setError('');
    setSuccess('');
    setShowForm(true);
  };

  const openEditForm = (school) => {
    setEditingSchool(school);

    setFormData({
      schoolName: school.schoolName || '',
      category: school.category || 'Primary',
      county: school.county || 'Kilifi',
      subCounty: school.subCounty || 'Ganze',
      bankName: school.bankDetails?.bankName || '',
      accountName: school.bankDetails?.accountName || '',
      accountNumber: school.bankDetails?.accountNumber || '',
      contactEmail: school.contactEmail || '',
      contactPhone: school.contactPhone || '',
    });

    setError('');
    setSuccess('');
    setShowForm(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const payload = {
        schoolName: formData.schoolName.trim(),
        category: formData.category,
        county: formData.county.trim(),
        subCounty: formData.subCounty.trim(),
        bankDetails: {
          bankName: formData.bankName.trim(),
          accountName: formData.accountName.trim(),
          accountNumber: formData.accountNumber.trim(),
        },
        contactEmail: formData.contactEmail.trim(),
        contactPhone: formData.contactPhone.trim(),
      };

      if (editingSchool) {
        await API.put(
          `/admin/schools/${editingSchool._id}`,
          payload
        );
        setSuccess('School updated successfully.');
      } else {
        await API.post('/admin/schools', payload);
        setSuccess('School registered successfully.');
      }

      setShowForm(false);
      setFormData(emptyForm);
      setEditingSchool(null);

      await fetchSchools();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to save school details. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSchoolAction = async (school, action) => {
    const messages = {
      verify: 'Verify this school?',
      activate: 'Activate this school?',
      deactivate: 'Deactivate this school?',
    };

    if (!window.confirm(messages[action])) return;

    try {
      setError('');
      setSuccess('');

      await API.patch(`/admin/schools/${school._id}/${action}`);

      const successMessages = {
        verify: 'School verified successfully.',
        activate: 'School activated successfully.',
        deactivate: 'School deactivated successfully.',
      };

      setSuccess(successMessages[action]);
      await fetchSchools();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'The requested school action failed.'
      );
    }
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingSchool(null);
    setFormData(emptyForm);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">

        {/* PAGE HEADER */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              School Management
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Register, verify and manage schools participating
              in the Ganze NG-CDF Bursary Programme.
            </p>
          </div>

          <button
            onClick={openRegisterForm}
            className="rounded-lg bg-green-800 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-green-900"
          >
            + Register New School
          </button>
        </div>

        {/* NOTIFICATIONS */}
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            {success}
          </div>
        )}

        {/* STATISTICS */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <StatCard
            title="Total Schools"
            value={statistics.total}
            description="Registered schools"
            icon="🏫"
          />

          <StatCard
            title="Verified Schools"
            value={statistics.verified}
            description="Successfully verified"
            icon="✓"
          />

          <StatCard
            title="Pending Verification"
            value={statistics.pending}
            description="Awaiting verification"
            icon="⏳"
          />

          <StatCard
            title="Active Schools"
            value={statistics.active}
            description="Available for applicants"
            icon="●"
          />

        </div>

        {/* SCHOOL DIRECTORY */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

          <div className="flex flex-col gap-4 border-b border-gray-200 p-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Registered Schools
              </h2>
              <p className="text-sm text-gray-500">
                Manage school registration and verification.
              </p>
            </div>

            <button
              onClick={fetchSchools}
              disabled={loading}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              {loading ? 'Refreshing...' : '↻ Refresh'}
            </button>
          </div>

          {/* SEARCH AND FILTERS */}
          <div className="grid grid-cols-1 gap-3 border-b border-gray-100 p-5 md:grid-cols-3">

            <input
              type="search"
              placeholder="Search school name..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-green-700 focus:ring-1 focus:ring-green-700"
            />

            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-green-700"
            >
              <option value="All">All Categories</option>
              {SCHOOL_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <select
              value={verificationFilter}
              onChange={(event) => setVerificationFilter(event.target.value)}
              className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-green-700"
            >
              <option value="All">All Verification Statuses</option>
              <option value="Verified">Verified</option>
              <option value="Pending">Pending</option>
            </select>

          </div>

          {/* TABLE */}
          <div className="overflow-x-auto">

            <table className="w-full min-w-[850px] text-left text-sm">

              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">School Name</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Location</th>
                  <th className="px-5 py-4">Verification</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">

                {loading ? (
                  <tr>
                    <td colSpan="6" className="px-5 py-12 text-center text-gray-500">
                      Loading registered schools...
                    </td>
                  </tr>
                ) : filteredSchools.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-5 py-12 text-center text-gray-500">
                      No schools found.
                    </td>
                  </tr>
                ) : (
                  filteredSchools.map((school) => (

                    <tr key={school._id} className="hover:bg-gray-50">

                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900">
                          {school.schoolName}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          {school.contactPhone || 'No contact phone'}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {school.category}
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {school.subCounty}, {school.county}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge
                          active={school.isVerified}
                          activeText="Verified"
                          inactiveText="Pending"
                        />
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge
                          active={school.isActive}
                          activeText="Active"
                          inactiveText="Inactive"
                        />
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-2">

                          <button
                            onClick={() => openEditForm(school)}
                            className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100"
                          >
                            Edit
                          </button>

                          {!school.isVerified && (
                            <button
                              onClick={() => handleSchoolAction(school, 'verify')}
                              className="rounded-md bg-green-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-800"
                            >
                              Verify
                            </button>
                          )}

                          {school.isVerified && !school.isActive && (
                            <button
                              onClick={() => handleSchoolAction(school, 'activate')}
                              className="rounded-md bg-blue-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800"
                            >
                              Activate
                            </button>
                          )}

                          {school.isActive && (
                            <button
                              onClick={() => handleSchoolAction(school, 'deactivate')}
                              className="rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
                            >
                              Deactivate
                            </button>
                          )}

                        </div>
                      </td>

                    </tr>

                  ))
                )}

              </tbody>

            </table>

          </div>

          <div className="border-t border-gray-100 px-5 py-4 text-xs text-gray-500">
            Showing {filteredSchools.length} of {schools.length} registered schools
          </div>

        </div>

        {/* REGISTRATION / EDIT FORM */}
        {showForm && (

          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">

            <div className="my-8 w-full max-w-2xl rounded-xl bg-white shadow-2xl">

              <div className="flex items-center justify-between border-b border-gray-200 p-5">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {editingSchool ? 'Edit School' : 'Register New School'}
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Enter the school's official information.
                  </p>
                </div>

                <button
                  onClick={closeForm}
                  className="text-2xl text-gray-400 hover:text-gray-700"
                  aria-label="Close form"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5 p-5">

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                  <FormField label="School Name">
                    <input
                      required
                      name="schoolName"
                      value={formData.schoolName}
                      onChange={handleInputChange}
                      className="form-input"
                      placeholder="Enter school name"
                    />
                  </FormField>

                  <FormField label="School Category">
                    <select
                      required
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      className="form-input"
                    >
                      {SCHOOL_CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </FormField>

                  <FormField label="County">
                    <input
                      required
                      name="county"
                      value={formData.county}
                      onChange={handleInputChange}
                      className="form-input"
                    />
                  </FormField>

                  <FormField label="Sub-County">
                    <input
                      required
                      name="subCounty"
                      value={formData.subCounty}
                      onChange={handleInputChange}
                      className="form-input"
                    />
                  </FormField>

                </div>

                <div className="border-t border-gray-100 pt-4">
                  <h3 className="mb-4 font-semibold text-gray-900">
                    Banking Information
                  </h3>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                    <FormField label="Bank Name">
                      <input
                        required
                        name="bankName"
                        value={formData.bankName}
                        onChange={handleInputChange}
                        className="form-input"
                        placeholder="Bank name"
                      />
                    </FormField>

                    <FormField label="Account Name">
                      <input
                        required
                        name="accountName"
                        value={formData.accountName}
                        onChange={handleInputChange}
                        className="form-input"
                        placeholder="Official account name"
                      />
                    </FormField>

                    <div className="sm:col-span-2">
                      <FormField label="Account Number">
                        <input
                          required
                          name="accountNumber"
                          value={formData.accountNumber}
                          onChange={handleInputChange}
                          className="form-input"
                          placeholder="Bank account number"
                        />
                      </FormField>
                    </div>

                  </div>
                </div>

                <div className="border-t border-gray-100 pt-4">
                  <h3 className="mb-4 font-semibold text-gray-900">
                    Contact Information
                  </h3>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                    <FormField label="Contact Email">
                      <input
                        type="email"
                        name="contactEmail"
                        value={formData.contactEmail}
                        onChange={handleInputChange}
                        className="form-input"
                        placeholder="school@example.com"
                      />
                    </FormField>

                    <FormField label="Contact Phone">
                      <input
                        name="contactPhone"
                        value={formData.contactPhone}
                        onChange={handleInputChange}
                        className="form-input"
                        placeholder="School phone number"
                      />
                    </FormField>

                  </div>
                </div>

                <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">

                  <button
                    type="button"
                    onClick={closeForm}
                    className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-green-800 px-6 py-2.5 text-sm font-semibold text-white hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving
                      ? 'Saving...'
                      : editingSchool
                        ? 'Update School'
                        : 'Register School'}
                  </button>

                </div>

              </form>

            </div>

          </div>

        )}

      </div>

      <style>{`
        .form-input {
          width: 100%;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          padding: 10px 12px;
          font-size: 14px;
          outline: none;
          background: white;
        }

        .form-input:focus {
          border-color: #15803d;
          box-shadow: 0 0 0 1px #15803d;
        }
      `}</style>

    </AdminLayout>
  );
};

const StatCard = ({ title, value, description, icon }) => (
  <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
    <div className="flex items-center justify-between">
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-50 text-xl text-green-800">
        {icon}
      </span>
    </div>

    <p className="mt-3 text-3xl font-bold text-gray-900">{value}</p>
    <p className="mt-1 text-xs text-gray-500">{description}</p>
  </div>
);

const StatusBadge = ({ active, activeText, inactiveText }) => (
  <span
    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
      active
        ? 'bg-green-100 text-green-800'
        : 'bg-amber-100 text-amber-800'
    }`}
  >
    {active ? activeText : inactiveText}
  </span>
);

const FormField = ({ label, children }) => (
  <div>
    <label className="mb-1.5 block text-sm font-medium text-gray-700">
      {label}
    </label>
    {children}
  </div>
);

export default SchoolManagement;
