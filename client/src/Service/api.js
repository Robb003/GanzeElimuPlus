
import axios from 'axios';

const BackendBaseUrl = 'http://localhost:5000';
const APIBaseUrl = `${BackendBaseUrl}/api`;

const API = axios.create({
  baseURL: APIBaseUrl,
});

// Attach the saved token to protected API requests
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Register applicant
export const registerUser = async ({
  phoneNumber,
  password,
  fullName,
  nationalID,
  birthCertificateNumber,
  ward,
  village,
}) => {
  const response = await API.post('/auth/register', {
    phoneNumber,
    password,
    fullName,
    ...(nationalID?.trim()
      ? { nationalID: nationalID.trim() }
      : {}),
    ...(birthCertificateNumber?.trim()
      ? { birthCertificateNumber: birthCertificateNumber.trim() }
      : {}),
    ward,
    village,
  });

  return response.data;
};

// Login
export const loginUser = async ({ phoneNumber, password }) => {
  const response = await API.post('/auth/login', {
    phoneNumber,
    password,
  });

  return response.data;
};


//getting a clycle period
export const getActiveBursaryCycle = async () => {
  const response = await API.get('/admin/active-cycle');
  return response.data;
};

//Submitting an application api
// Submitting an application API
export const submitApplication = async (applicationData) => {
  const response = await API.post(
    '/applications/submit',
    applicationData
  );

  return response.data;
};

export const getMyApplicationDetails = async () => {
  const response = await API.get('/applications/my-application');
  return response.data;
};
// Record applicant privacy notice acknowledgement
export const recordPrivacyAcknowledgement = async (payload) => {
  const response = await API.post(
    '/privacy/acknowledgement',
    payload
  );

  return response.data;
};

// Get applicant's privacy acknowledgement
export const getMyPrivacyAcknowledgement = async () => {
  const response = await API.get(
    '/privacy/my-acknowledgement'
  );

  return response.data;
};

//Get submitted application

// ========================================
// CLERK API FUNCTIONS
// ========================================

// Fetch applications awaiting clerk review
export const getReviewQueue = async () => {
  const response = await API.get(
    '/applications/review-queue'
  );

  return response.data;
};

// Verify or reject an application
export const processVerification = async (
  applicationId,
  payload
) => {
  const response = await API.put(
    `/applications/${applicationId}/verify`,
    payload
  );

  return response.data;
};

// Retrieve an application document securely
export const fetchApplicationDocument = async (
  applicationId,
  documentType
) => {
  const response = await API.get(
    `/applications/${applicationId}/documents/${documentType}`,
    {
      responseType: 'blob',
    }
  );

  return response.data;
};


// ========================================
// BOARD API FUNCTIONS
// ========================================

// Fetch applications awaiting Board review
export const getBoardReviewQueue = async () => {
  const response = await API.get('/applications/board-queue');
  return response.data;
};

// Submit Board approval or rejection decision
export const processBoardDecision = async (
  applicationId,
  action,
  notes = ''
) => {
  const response = await API.put(
    `/applications/${applicationId}/approve`,
    {
      action,
      notes,
    }
  );


   return response.data;
};

// Fetch applications approved by the Board
export const getBoardApprovedApplications = async () => {
  const response = await API.get('/applications/board-approved');
  return response.data;
};

// Fetch applications rejected by the Board
export const getBoardRejectedApplications = async () => {
  const response = await API.get('/applications/board-rejected');
  return response.data;
};

 // ========================================
// ADMIN API FUNCTIONS
// ========================================
export const getApplicationLeaderboard = async () => {
  const response = await API.get('/admin/getleaderboard');
  return response.data;
};

// Fetch Admin dashboard statistics
export const getAdminDashboardStats = async () => {
  const response = await API.get('/admin/dashboard-stats');
  return response.data;
};
export const getAllApplications = async (filters = {}) => {
  const response = await API.get('/admin/applications', {
    params: filters,
  });

  return response.data;
};

export const registerSchool = async (schoolData) => {
  const response = await API.post('/admin/schools', schoolData);
  return response.data;
};


// Configure a new bursary cycle (Admin only)
export const configureBursaryCycle = async (cycleData) => {
  const response = await API.post('/admin/set-cycle', cycleData);
  return response.data;
};

// Fetch transaction history
export const getAllTransactions = async (filters = {}) => {
  const response = await API.get('/admin/transactions', {
    params: filters,
  });

  return response.data;
};

// Initiate batch disbursement
export const executeBatchDisbursement = async (applicationIds) => {
  const response = await API.post('/admin/disburse-batch', {
    applicationIds,
  });

  return response.data;
};


export default API;
