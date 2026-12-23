
const express = require('express');
const router = express.Router();

const {
  createSchool,
  getAllSchools,
  getSchoolById,
  updateSchool,
  verifySchool,
  activateSchool,
  deactivateSchool,
  getAvailableSchools,
  getLeaderboard,
  getAdminDashboardStats,
  getAllApplications,
  getAllTransactions,
  executeBatchDisbursement,
  configureBursaryCycle,
  getActiveBursaryCycle,
  simulatePaymentConfirmation
} = require('../controllers/adminController');

const {
  protect,
  authorizeRoles
} = require('../middleware/authMiddleware');

// ============================================================
// PUBLIC ROUTES
// ============================================================

// Applicants can only see verified and active schools.
router.get(
  '/available-schools',
  getAvailableSchools
);

// Active bursary cycle information.
router.get(
  '/active-cycle',
  getActiveBursaryCycle
);


// ============================================================
// ADMIN-ONLY ROUTES
// ============================================================

router.use(protect, authorizeRoles('admin'));
// ADMIN DASHBOARD STATISTICS
router.get(
  '/dashboard-stats',
  getAdminDashboardStats
);
// ADMIN APPLICATION MANAGEMENT
router.get(
  '/applications',
  getAllApplications
);

// 1. SCHOOL MANAGEMENT

// Register a school.
router.post(
  '/schools',
  createSchool
);

// List registered schools.
router.get(
  '/schools',
  getAllSchools
);

// View one school.
router.get(
  '/schools/:id',
  getSchoolById
);

// Update school information.
router.put(
  '/schools/:id',
  updateSchool
);

// Verify a school.
router.patch(
  '/schools/:id/verify',
  verifySchool
);

// Activate a verified school.
router.patch(
  '/schools/:id/activate',
  activateSchool
);

// Deactivate a school.
router.patch(
  '/schools/:id/deactivate',
  deactivateSchool
);


// 2. APPLICATION LEADERBOARD

router.get(
  '/getleaderboard',
  getLeaderboard
);


// 3. BURSARY CYCLE CONFIGURATION

router.post(
  '/set-cycle',
  configureBursaryCycle
);

// ADMIN TRANSACTION HISTORY
router.get(
  '/transactions',
  getAllTransactions
);


// 4. BULK DISBURSEMENT

router.post(
  '/disburse-batch',
  executeBatchDisbursement
);


// 5. PAYMENT SIMULATION (DEVELOPMENT ONLY)

if (process.env.NODE_ENV !== 'production') {
  router.post(
    '/test-confirm-payment/:paymentReference',
    simulatePaymentConfirmation
  );
}

module.exports = router;
