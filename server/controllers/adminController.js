
const mongoose = require('mongoose');
const crypto = require('crypto');

const Application = require('../models/Application');
const School = require('../models/School');
const Transaction = require('../models/Transaction');
const Period = require('../models/Period');
const AuditLog = require('../models/AuditLog');
const SystemAuditLog = require('../models/SystemAuditLog');
const cache = require('../utils/cache');

// ============================================================
// HELPER: RECORD ADMINISTRATIVE SCHOOL ACTIVITY
// ============================================================

const recordSchoolAudit = async (req, school, action, details) => {
  await SystemAuditLog.create({
    performedBy: req.user.id,
    action,
    entityType: 'School',
    entityId: school._id,
    details,
    ipAddress: req.ip
  });
};


// ============================================================
// 0. REGISTER A SCHOOL (ADMIN ONLY)
// POST /api/admin/schools
// ============================================================

exports.createSchool = async (req, res) => {
  try {
    const {
      schoolName,
      category,
      county,
      subCounty,
      bankDetails,
      contactEmail,
      contactPhone
    } = req.body;

    const allowedCategories = [
      'Primary',
      'Junior Secondary',
      'Senior Secondary',
      'TVET / Polytechnic',
      'College',
      'University'
    ];

    const requiredFields = {
      schoolName,
      category,
      bankName: bankDetails?.bankName,
      accountName: bankDetails?.accountName,
      accountNumber: bankDetails?.accountNumber,
      contactEmail,
      contactPhone
    };

    const missingFields = Object.entries(requiredFields)
      .filter(([, value]) => typeof value !== 'string' || !value.trim())
      .map(([field]) => field);

    if (
      missingFields.length > 0 ||
      !allowedCategories.includes(category)
    ) {
      return res.status(400).json({
        message: 'Please provide all required school details.',
        missingFields
      });
    }

    const cleanSchoolName = schoolName.trim();

    const existingSchool = await School.findOne({
      schoolName: {
        $regex: `^${cleanSchoolName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
        $options: 'i'
      }
    });

    if (existingSchool) {
      return res.status(409).json({
        message: 'This school is already registered.'
      });
    }

    const school = await School.create({
      schoolName: cleanSchoolName,
      category,
      county:
        typeof county === 'string' && county.trim()
          ? county.trim()
          : 'Kilifi',
      subCounty:
        typeof subCounty === 'string' && subCounty.trim()
          ? subCounty.trim()
          : 'Ganze',
      bankDetails: {
        bankName: bankDetails.bankName.trim(),
        accountName: bankDetails.accountName.trim(),
        accountNumber: bankDetails.accountNumber.trim(),
        paybillNumber:
          typeof bankDetails.paybillNumber === 'string'
            ? bankDetails.paybillNumber.trim() || null
            : null
      },
      contactEmail: contactEmail.trim().toLowerCase(),
      contactPhone: contactPhone.trim(),
      isVerified: false,
      isActive: false,
      verifiedBy: null,
      verifiedAt: null
    });

    await recordSchoolAudit(
      req,
      school,
      'School-Registered',
      `Registered school: ${school.schoolName}`
    );

    return res.status(201).json({
      message:
        'School registered successfully. Verification is required before activation.',
      data: {
        _id: school._id,
        schoolName: school.schoolName,
        category: school.category,
        county: school.county,
        subCounty: school.subCounty,
        contactEmail: school.contactEmail,
        contactPhone: school.contactPhone,
        isVerified: school.isVerified,
        isActive: school.isActive,
        createdAt: school.createdAt
      }
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'A school with this name already exists.'
      });
    }

    if (error.name === 'ValidationError') {
      console.error('School validation error:', error.message);

      return res.status(400).json({
        message: 'Invalid school details.',
        errors: Object.values(error.errors).map(item => item.message)
      });
    }

    console.error('Create school error:', error);

    return res.status(500).json({
      message: 'Failed to register school.'
    });
  }
};


// ============================================================
// 1. GET ALL REGISTERED SCHOOLS (ADMIN ONLY)
// GET /api/admin/schools
// ============================================================

exports.getAllSchools = async (req, res) => {
  try {
    const {
      search,
      category,
      status,
      page = 1,
      limit = 20
    } = req.query;

    const pageNumber = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(limit) || 20));

    const filter = {};

    if (category) filter.category = category;

    if (status === 'pending') {
      filter.isVerified = false;
      filter.isActive = false;
    } else if (status === 'verified') {
      filter.isVerified = true;
      filter.isActive = false;
    } else if (status === 'active') {
      filter.isVerified = true;
      filter.isActive = true;
    } else if (status === 'inactive') {
      filter.isActive = false;
    }

    if (typeof search === 'string' && search.trim()) {
      filter.schoolName = {
        $regex: search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
        $options: 'i'
      };
    }

    const [schools, total] = await Promise.all([
      School.find(filter)
        .select('-bankDetails.accountNumber -bankDetails.paybillNumber')
        .populate('verifiedBy', 'profile.fullName')
        .sort({ createdAt: -1 })
        .skip((pageNumber - 1) * pageSize)
        .limit(pageSize)
        .lean(),

      School.countDocuments(filter)
    ]);

    return res.status(200).json({
      count: schools.length,
      total,
      page: pageNumber,
      pages: Math.ceil(total / pageSize),
      data: schools
    });

  } catch (error) {
    console.error('Get schools error:', error);

    return res.status(500).json({
      message: 'Unable to retrieve registered schools.'
    });
  }
};


// ============================================================
// 2. GET ONE SCHOOL (ADMIN ONLY)
// GET /api/admin/schools/:id
// ============================================================

exports.getSchoolById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: 'Invalid school ID.'
      });
    }

    const school = await School.findById(id)
      .populate('verifiedBy', 'profile.fullName')
      .lean();

    if (!school) {
      return res.status(404).json({
        message: 'School not found.'
      });
    }

    return res.status(200).json({
      data: school
    });

  } catch (error) {
    console.error('Get school details error:', error);

    return res.status(500).json({
      message: 'Unable to retrieve school details.'
    });
  }
};


// ============================================================
// 3. UPDATE SCHOOL DETAILS (ADMIN ONLY)
// PUT /api/admin/schools/:id
// ============================================================

exports.updateSchool = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: 'Invalid school ID.'
      });
    }

    const school = await School.findById(id);

    if (!school) {
      return res.status(404).json({
        message: 'School not found.'
      });
    }

    const {
      schoolName,
      category,
      county,
      subCounty,
      bankDetails,
      contactEmail,
      contactPhone
    } = req.body;

    const allowedCategories = [
      'Primary',
      'Junior Secondary',
      'Senior Secondary',
      'TVET / Polytechnic',
      'College',
      'University'
    ];

    if (
      category !== undefined &&
      !allowedCategories.includes(category)
    ) {
      return res.status(400).json({
        message: 'Invalid school category.'
      });
    }

    if (
      schoolName !== undefined &&
      (typeof schoolName !== 'string' || !schoolName.trim())
    ) {
      return res.status(400).json({
        message: 'Invalid school name.'
      });
    }

    if (
      schoolName !== undefined &&
      schoolName.trim().toLowerCase() !== school.schoolName.toLowerCase()
    ) {
      const duplicate = await School.findOne({
        _id: { $ne: id },
        schoolName: {
          $regex: `^${schoolName.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
          $options: 'i'
        }
      });

      if (duplicate) {
        return res.status(409).json({
          message: 'Another school already uses this name.'
        });
      }

      school.schoolName = schoolName.trim();
    }

    if (category !== undefined) school.category = category;

    if (county !== undefined) {
      if (typeof county !== 'string' || !county.trim()) {
        return res.status(400).json({
          message: 'Invalid county.'
        });
      }
      school.county = county.trim();
    }

    if (subCounty !== undefined) {
      if (typeof subCounty !== 'string' || !subCounty.trim()) {
        return res.status(400).json({
          message: 'Invalid sub-county.'
        });
      }
      school.subCounty = subCounty.trim();
    }

    if (contactEmail !== undefined) {
      if (typeof contactEmail !== 'string' || !contactEmail.trim()) {
        return res.status(400).json({
          message: 'Invalid contact email.'
        });
      }
      school.contactEmail = contactEmail.trim().toLowerCase();
    }

    if (contactPhone !== undefined) {
      if (typeof contactPhone !== 'string' || !contactPhone.trim()) {
        return res.status(400).json({
          message: 'Invalid contact phone.'
        });
      }
      school.contactPhone = contactPhone.trim();
    }

    if (bankDetails !== undefined) {
      if (
        !bankDetails ||
        typeof bankDetails !== 'object' ||
        Array.isArray(bankDetails)
      ) {
        return res.status(400).json({
          message: 'Invalid bank details.'
        });
      }

      const fields = [
        'bankName',
        'accountName',
        'accountNumber'
      ];

      for (const field of fields) {
        if (
          bankDetails[field] !== undefined &&
          (
            typeof bankDetails[field] !== 'string' ||
            !bankDetails[field].trim()
          )
        ) {
          return res.status(400).json({
            message: `Invalid bank ${field}.`
          });
        }
      }

      if (bankDetails.bankName !== undefined) {
        school.bankDetails.bankName = bankDetails.bankName.trim();
      }

      if (bankDetails.accountName !== undefined) {
        school.bankDetails.accountName = bankDetails.accountName.trim();
      }

      if (bankDetails.accountNumber !== undefined) {
        school.bankDetails.accountNumber = bankDetails.accountNumber.trim();
      }

      if (bankDetails.paybillNumber !== undefined) {
        if (
          bankDetails.paybillNumber !== null &&
          typeof bankDetails.paybillNumber !== 'string'
        ) {
          return res.status(400).json({
            message: 'Invalid paybill number.'
          });
        }

        school.bankDetails.paybillNumber =
          typeof bankDetails.paybillNumber === 'string'
            ? bankDetails.paybillNumber.trim() || null
            : null;
      }

      school.markModified('bankDetails');
    }

    await school.save();

    await recordSchoolAudit(
      req,
      school,
      'School-Updated',
      `Updated school details: ${school.schoolName}`
    );

    return res.status(200).json({
      message: 'School updated successfully.',
      data: {
        _id: school._id,
        schoolName: school.schoolName,
        category: school.category,
        county: school.county,
        subCounty: school.subCounty,
        contactEmail: school.contactEmail,
        contactPhone: school.contactPhone,
        isVerified: school.isVerified,
        isActive: school.isActive,
        updatedAt: school.updatedAt
      }
    });

  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        message: 'Invalid school details.'
      });
    }

    console.error('Update school error:', error);

    return res.status(500).json({
      message: 'Unable to update school.'
    });
  }
};


// ============================================================
// 4. VERIFY A SCHOOL (ADMIN ONLY)
// PATCH /api/admin/schools/:id/verify
// ============================================================

exports.verifySchool = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: 'Invalid school ID.'
      });
    }

    const school = await School.findById(id);

    if (!school) {
      return res.status(404).json({
        message: 'School not found.'
      });
    }

    if (school.isVerified) {
      return res.status(409).json({
        message: 'This school has already been verified.'
      });
    }

    school.isVerified = true;
    school.verifiedBy = req.user.id;
    school.verifiedAt = new Date();

    await school.save();

    await recordSchoolAudit(
      req,
      school,
      'School-Verified',
      `Verified school: ${school.schoolName}`
    );

    return res.status(200).json({
      message: 'School verified successfully. It can now be activated.',
      data: {
        _id: school._id,
        schoolName: school.schoolName,
        isVerified: school.isVerified,
        isActive: school.isActive,
        verifiedAt: school.verifiedAt
      }
    });

  } catch (error) {
    console.error('Verify school error:', error);

    return res.status(500).json({
      message: 'Unable to verify school.'
    });
  }
};


// ============================================================
// 5. ACTIVATE A SCHOOL (ADMIN ONLY)
// PATCH /api/admin/schools/:id/activate
// ============================================================

exports.activateSchool = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: 'Invalid school ID.'
      });
    }

    const school = await School.findById(id);

    if (!school) {
      return res.status(404).json({
        message: 'School not found.'
      });
    }

    if (!school.isVerified) {
      return res.status(403).json({
        message: 'Verify the school before activating it.'
      });
    }

    if (school.isActive) {
      return res.status(409).json({
        message: 'This school is already active.'
      });
    }

    school.isActive = true;
    await school.save();

    await recordSchoolAudit(
      req,
      school,
      'School-Activated',
      `Activated school: ${school.schoolName}`
    );

    return res.status(200).json({
      message: 'School activated successfully.',
      data: {
        _id: school._id,
        schoolName: school.schoolName,
        isVerified: school.isVerified,
        isActive: school.isActive
      }
    });

  } catch (error) {
    console.error('Activate school error:', error);

    return res.status(500).json({
      message: 'Unable to activate school.'
    });
  }
};


// ============================================================
// 6. DEACTIVATE A SCHOOL (ADMIN ONLY)
// PATCH /api/admin/schools/:id/deactivate
// ============================================================

exports.deactivateSchool = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: 'Invalid school ID.'
      });
    }

    const school = await School.findById(id);

    if (!school) {
      return res.status(404).json({
        message: 'School not found.'
      });
    }

    if (!school.isActive) {
      return res.status(409).json({
        message: 'This school is already inactive.'
      });
    }

    school.isActive = false;
    await school.save();

    await recordSchoolAudit(
      req,
      school,
      'School-Deactivated',
      `Deactivated school: ${school.schoolName}`
    );

    return res.status(200).json({
      message: 'School deactivated successfully.',
      data: {
        _id: school._id,
        schoolName: school.schoolName,
        isVerified: school.isVerified,
        isActive: school.isActive
      }
    });

  } catch (error) {
    console.error('Deactivate school error:', error);

    return res.status(500).json({
      message: 'Unable to deactivate school.'
    });
  }
};


// ============================================================
// 7. GET VERIFIED AND ACTIVE SCHOOLS (PUBLIC)
// GET /api/admin/available-schools
// ============================================================

exports.getAvailableSchools = async (req, res) => {
  try {
    const schools = await School.find({
      isVerified: true,
      isActive: true
    })
      .select('schoolName category county subCounty')
      .sort({ schoolName: 1 })
      .lean();

    return res.status(200).json({
      count: schools.length,
      data: schools
    });

  } catch (error) {
    console.error('Available schools error:', error);

    return res.status(500).json({
      message: 'Unable to retrieve available schools.'
    });
  }
};


// ============================================================
// 8. FETCH APPLICATIONS FOR PRIORITIZATION
// GET /api/admin/getleaderboard
// ADMIN ONLY
// ============================================================

exports.getLeaderboard = async (req, res) => {
  try {
    const applications = await Application.find({
      'awardDetails.status': 'Verified'
    })
      .select(
        'applicationNumber applicantId educationDetails.schoolId educationDetails.outstandingFees calculatedScore awardDetails.proposedAmount awardDetails.status createdAt'
      )
      .populate(
        'applicantId',
        'profile.fullName profile.ward profile.village'
      )
      .populate(
        'educationDetails.schoolId',
        'schoolName category'
      )
      .sort({
        calculatedScore: -1,
        createdAt: 1
      })
      .lean();

    const leaderboard = applications.map((application, index) => {
      const proposedAmount =
        application.awardDetails?.proposedAmount ?? null;

      const outstandingFees =
        application.educationDetails?.outstandingFees ?? 0;

      return {
        rank: index + 1,

        _id: application._id,
        applicationNumber: application.applicationNumber,

        applicant: application.applicantId
          ? {
              fullName:
                application.applicantId.profile?.fullName ||
                'Name unavailable',
              ward:
                application.applicantId.profile?.ward ||
                'Not provided',
              village:
                application.applicantId.profile?.village ||
                'Not provided'
            }
          : null,

        school: application.educationDetails?.schoolId
          ? {
              schoolName:
                application.educationDetails.schoolId.schoolName,
              category:
                application.educationDetails.schoolId.category
            }
          : null,

        calculatedScore: application.calculatedScore,

        proposedAmount,
        outstandingFees,

        awardWithinOutstandingFees:
          proposedAmount !== null &&
          proposedAmount <= outstandingFees,

        status: application.awardDetails.status,
        submittedAt: application.createdAt
      };
    });

    return res.status(200).json({
      success: true,
      count: leaderboard.length,
      data: leaderboard
    });

  } catch (error) {
    console.error('Leaderboard error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch the application leaderboard.'
    });
  }
};


// ============================================================
// 9. INITIATE BULK DISBURSEMENTS
// ============================================================

exports.executeBatchDisbursement = async (req, res) => {
  const { applicationIds } = req.body;

  if (!Array.isArray(applicationIds) || applicationIds.length === 0) {
    return res.status(400).json({
      message: 'Provide at least one application ID for the batch.'
    });
  }

  if (applicationIds.length > 100) {
    return res.status(400).json({
      message: 'A batch cannot contain more than 100 applications.'
    });
  }

  if (!applicationIds.every((id) => mongoose.isValidObjectId(id))) {
    return res.status(400).json({
      message: 'One or more application IDs are invalid.'
    });
  }

  const uniqueIds = [...new Set(applicationIds.map(String))];

  if (uniqueIds.length !== applicationIds.length) {
    return res.status(400).json({
      message: 'The batch contains duplicate application IDs.'
    });
  }

  try {
    const results = {
      pending: [],
      failed: []
    };

    const batchReference = `ELP-BATCH-${crypto.randomUUID()}`;

    for (const applicationId of uniqueIds) {
      try {
        const application = await Application.findById(applicationId);

        if (!application) {
          results.failed.push({
            applicationId,
            reason: 'Application not found.'
          });
          continue;
        }

        if (application.awardDetails?.status !== 'Board-Approved') {
          results.failed.push({
            applicationId,
            applicationNumber: application.applicationNumber,
            reason: 'Application has not been approved by the board.'
          });
          continue;
        }

        const approvedAmount = application.awardDetails.approvedAmount;

        if (
          typeof approvedAmount !== 'number' ||
          !Number.isFinite(approvedAmount) ||
          approvedAmount <= 0
        ) {
          results.failed.push({
            applicationId,
            applicationNumber: application.applicationNumber,
            reason: 'Application has no valid approved amount.'
          });
          continue;
        }

        const schoolId = application.educationDetails?.schoolId;

        if (!schoolId) {
          results.failed.push({
            applicationId,
            applicationNumber: application.applicationNumber,
            reason: 'Application has no linked school.'
          });
          continue;
        }

        const school = await School.findById(schoolId);

        if (!school) {
          results.failed.push({
            applicationId,
            applicationNumber: application.applicationNumber,
            reason: 'The linked school could not be found.'
          });
          continue;
        }

        if (!school.isVerified || !school.isActive) {
          results.failed.push({
            applicationId,
            applicationNumber: application.applicationNumber,
            reason: 'The linked school is not verified and active.'
          });
          continue;
        }

        const existingTransaction = await Transaction.findOne({
          applicationId: application._id,
          status: { $in: ['Pending', 'Completed'] }
        }).select('_id paymentReference status');

        if (existingTransaction) {
          results.failed.push({
            applicationId,
            applicationNumber: application.applicationNumber,
            reason: 'A pending or completed transaction already exists.',
            paymentReference: existingTransaction.paymentReference,
            transactionStatus: existingTransaction.status
          });
          continue;
        }

        const paymentReference = `ELP-${crypto.randomUUID()}`;

        const transaction = await Transaction.create({
          applicationId: application._id,
          schoolId: school._id,
          amountDisbursed: approvedAmount,
          batchReference,
          paymentReference,
          status: 'Pending',
          processedBy: req.user.id
        });

        results.pending.push({
          applicationNumber: application.applicationNumber,
          school: school.schoolName,
          amount: transaction.amountDisbursed,
          batchReference: transaction.batchReference,
          paymentReference: transaction.paymentReference,
          transactionStatus: transaction.status
        });

      } catch (innerError) {
        console.error(
          `Batch item failed for ${applicationId}:`,
          innerError
        );

        results.failed.push({
          applicationId,
          reason: 'Unable to initiate this transaction.'
        });
      }
    }

    return res.status(200).json({
      message: 'Batch processing finished. Eligible payments are pending confirmation.',
      batchReference,
      summary: {
        requested: applicationIds.length,
        pendingCount: results.pending.length,
        failedCount: results.failed.length
      },
      details: results
    });

  } catch (error) {
    console.error('Bulk disbursement error:', error);

    return res.status(500).json({
      message: 'Unable to process the disbursement batch.'
    });
  }
};


// ============================================================
// 10. CONFIGURE THE BURSARY CALENDAR CYCLE
// ============================================================

exports.configureBursaryCycle = async (req, res) => {
  const { cycleName, openingDate, closingDate } = req.body;

  if (
    typeof cycleName !== 'string' ||
    !cycleName.trim() ||
    !openingDate ||
    !closingDate
  ) {
    return res.status(400).json({
      message: 'Cycle name, opening date, and closing date are required.'
    });
  }

  const opening = new Date(openingDate);
  const closing = new Date(closingDate);

  if (
    Number.isNaN(opening.getTime()) ||
    Number.isNaN(closing.getTime()) ||
    closing <= opening
  ) {
    return res.status(400).json({
      message: 'Provide valid dates, with closing after opening.'
    });
  }

  try {
    await Period.updateMany({}, { isActive: false });

    cache.del('activeBursaryCycle');

    const newPeriod = await Period.create({
      cycleName: cycleName.trim(),
      openingDate: opening,
      closingDate: closing,
      isActive: true
    });

    cache.del('activeBursaryCycle');

    return res.status(201).json({
      message: 'Bursary cycle configured successfully.',
      data: newPeriod
    });

  } catch (error) {
    console.error('Configure bursary cycle error:', error);

    return res.status(500).json({
      message: 'Unable to configure the bursary cycle.'
    });
  }
};


// ============================================================
// 11. GET ACTIVE BURSARY CYCLE
// ============================================================

exports.getActiveBursaryCycle = async (req, res) => {
  try {
    let period = cache.get('activeBursaryCycle');

    if (period === undefined) {
      period = await Period.findOne({ isActive: true })
        .select('cycleName openingDate closingDate isActive -_id')
        .sort({ createdAt: -1 })
        .lean();

      cache.set('activeBursaryCycle', period);
    }

    if (!period) {
      return res.status(200).json({
        message: 'No active bursary cycle is configured.',
        data: null,
        applicationWindowOpen: false
      });
    }

    const now = new Date();

    const openingDate = new Date(period.openingDate);
    const closingDate = new Date(period.closingDate);

    const applicationWindowOpen =
      period.isActive &&
      now >= openingDate &&
      now <= closingDate;

    return res.status(200).json({
      message: 'Active bursary cycle retrieved successfully.',
      data: {
        cycleName: period.cycleName,
        openingDate: period.openingDate,
        closingDate: period.closingDate,
        isActive: period.isActive,
        applicationWindowOpen
      }
    });

  } catch (error) {
    console.error('Get active bursary cycle error:', error);

    return res.status(500).json({
      message: 'Unable to retrieve the active bursary cycle.'
    });
  }
};


// ============================================================
// 12. TESTING ONLY: SIMULATE PAYMENT CONFIRMATION
// ============================================================

exports.simulatePaymentConfirmation = async (req, res) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({
      message: 'Payment simulation is disabled in production.'
    });
  }

  const { paymentReference } = req.params;

  if (
    typeof paymentReference !== 'string' ||
    !paymentReference.trim()
  ) {
    return res.status(400).json({
      message: 'A payment reference is required.'
    });
  }

  const session = await mongoose.startSession();

  try {
    let responseData;

    await session.withTransaction(async () => {
      const transaction = await Transaction.findOne({
        paymentReference: paymentReference.trim()
      }).session(session);

      if (!transaction) {
        const error = new Error('Transaction not found.');
        error.statusCode = 404;
        throw error;
      }

      if (transaction.status !== 'Pending') {
        const error = new Error(
          `Only Pending transactions can be confirmed. Current status: ${transaction.status}.`
        );
        error.statusCode = 409;
        throw error;
      }

      const completedTransaction =
        await Transaction.findOneAndUpdate(
          {
            _id: transaction._id,
            status: 'Pending'
          },
          {
            $set: {
              status: 'Completed',
              completedAt: new Date(),
              failureReason: null,
              simulationOnly: true
            }
          },
          {
            new: true,
            runValidators: true,
            session
          }
        );

      if (!completedTransaction) {
        const error = new Error(
          'Transaction was already processed.'
        );
        error.statusCode = 409;
        throw error;
      }

      const application = await Application.findOneAndUpdate(
        {
          _id: transaction.applicationId,
          'awardDetails.status': 'Board-Approved'
        },
        {
          $set: {
            'awardDetails.status': 'Disbursed'
          }
        },
        {
          returnDocument: 'after',
          runValidators: true,
          session
        }
      );

      if (!application) {
        const error = new Error(
          'Application is not in Board-Approved status. No changes were committed.'
        );
        error.statusCode = 409;
        throw error;
      }

      await AuditLog.create(
        [{
          performedBy: req.user.id,
          applicationId: application._id,
          action: 'Disbursed',
          notes:
            `TEST SIMULATION ONLY. Simulated confirmation for reference ${completedTransaction.paymentReference}, amount KSh ${completedTransaction.amountDisbursed}. This does not prove that real funds were transferred.`,
          ipAddress: req.ip
        }],
        { session }
      );

      responseData = {
        applicationNumber: application.applicationNumber,
        paymentReference: completedTransaction.paymentReference,
        amount: completedTransaction.amountDisbursed,
        transactionStatus: completedTransaction.status,
        applicationStatus: application.awardDetails.status,
        completedAt: completedTransaction.completedAt,
        simulationOnly: true
      };
    });

    return res.status(200).json({
      message: 'Test payment confirmation recorded. No real funds were transferred.',
      data: responseData
    });

  } catch (error) {
    console.error('Payment simulation error:', error);

    return res.status(error.statusCode || 500).json({
      message: error.statusCode
        ? error.message
        : 'Unable to simulate payment confirmation.'
    });

  } finally {
    await session.endSession();
  }
};


// ============================================================
// ADMIN DASHBOARD STATISTICS
// GET /api/admin/dashboard-stats
// ============================================================

exports.getAdminDashboardStats = async (req, res) => {
  try {
    const [
      totalSchools,
      verifiedSchools,
      activeSchools,
      pendingSchools,
      totalApplications,
      submittedApplications,
      verifiedApplications,
      boardApprovedApplications,
      rejectedApplications,
      disbursedApplications,
      completedTransactions,
      pendingTransactions,
      failedTransactions,
      activeCycle
    ] = await Promise.all([
      School.countDocuments(),

      School.countDocuments({ isVerified: true }),

      School.countDocuments({ isActive: true }),

      School.countDocuments({ isVerified: false }),

      Application.countDocuments(),

      Application.countDocuments({
        'awardDetails.status': 'Submitted'
      }),

      Application.countDocuments({
        'awardDetails.status': 'Verified'
      }),

      Application.countDocuments({
        'awardDetails.status': 'Board-Approved'
      }),

      Application.countDocuments({
        'awardDetails.status': 'Rejected'
      }),

      Application.countDocuments({
        'awardDetails.status': 'Disbursed'
      }),

      Transaction.aggregate([
        {
          $match: { status: 'Completed' }
        },
        {
          $group: {
            _id: null,
            totalAmount: { $sum: '$amountDisbursed' },
            count: { $sum: 1 }
          }
        }
      ]),

      Transaction.countDocuments({ status: 'Pending' }),

      Transaction.countDocuments({ status: 'Failed' }),

      Period.findOne({ isActive: true })
        .sort({ createdAt: -1 })
        .select('cycleName openingDate closingDate isActive')
    ]);

    const completedPaymentStats =
      completedTransactions[0] || {
        totalAmount: 0,
        count: 0
      };

    return res.status(200).json({
      success: true,
      message: 'Admin dashboard statistics retrieved successfully.',

      statistics: {
        schools: {
          total: totalSchools,
          verified: verifiedSchools,
          active: activeSchools,
          pendingVerification: pendingSchools
        },

        applications: {
          total: totalApplications,
          submitted: submittedApplications,
          verified: verifiedApplications,
          boardApproved: boardApprovedApplications,
          rejected: rejectedApplications,
          disbursed: disbursedApplications
        },

        payments: {
          completed: completedPaymentStats.count,
          pending: pendingTransactions,
          failed: failedTransactions,
          totalDisbursed: completedPaymentStats.totalAmount
        },

        activeCycle
      }
    });

  } catch (error) {
    console.error('Admin dashboard statistics error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve Admin dashboard statistics.'
    });
  }
};


// ============================================================
// ADMIN APPLICATION MANAGEMENT
// GET /api/admin/applications
// ============================================================

exports.getAllApplications = async (req, res) => {
  try {
    const validStatuses = [
      'Submitted',
      'Verified',
      'Rejected',
      'Board-Approved',
      'Disbursed'
    ];

    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);

    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 20, 1),
      100
    );

    const skip = (page - 1) * limit;

    const filter = {};

    if (req.query.status) {
      if (!validStatuses.includes(req.query.status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid application status.',
          validStatuses
        });
      }

      filter['awardDetails.status'] = req.query.status;
    }

    const [applications, totalApplications] = await Promise.all([
      Application.find(filter)
        .select(
          'applicationNumber applicantId applicationYear calculatedScore educationDetails.schoolId educationDetails.admissionNumber educationDetails.outstandingFees awardDetails createdAt updatedAt'
        )
        .populate({
          path: 'applicantId',
          select: 'profile.fullName'
        })
        .populate({
          path: 'educationDetails.schoolId',
          select: 'schoolName category'
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Application.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      message: 'Applications retrieved successfully.',
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalApplications / limit),
        totalApplications,
        limit
      },
      applications
    });

  } catch (error) {
    console.error('Get All Applications Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve applications.',
      error: error.message
    });
  }
};

// ============================================================
// GET ALL TRANSACTION RECORDS
// ============================================================

exports.getAllTransactions = async (req, res) => {
  try {
    // Pagination
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);

    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 20, 1),
      100
    );

    const skip = (page - 1) * limit;

    // Allowed transaction statuses
    const validStatuses = ['Pending', 'Completed', 'Failed'];

    // Build database filter
    const filter = {};

    if (req.query.status) {
      if (!validStatuses.includes(req.query.status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid transaction status.',
          validStatuses
        });
      }

      filter.status = req.query.status;
    }

    // Batch reference search
    if (req.query.batchReference) {
      filter.batchReference = req.query.batchReference.trim();
    }

    // Individual payment reference search
    if (req.query.paymentReference) {
      filter.paymentReference = req.query.paymentReference.trim();
    }

    // Retrieve records and total count
    const [transactions, totalTransactions] = await Promise.all([
      Transaction.find(filter)
        .select(
          'applicationId schoolId amountDisbursed batchReference paymentReference status simulationOnly processedBy completedAt failureReason createdAt updatedAt'
        )
        .populate({
          path: 'applicationId',
          select: 'applicationNumber applicationYear'
        })
        .populate({
          path: 'schoolId',
          select: 'schoolName category'
        })
        .populate({
          path: 'processedBy',
          select: 'profile.fullName'
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Transaction.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      message: 'Transaction records retrieved successfully.',
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalTransactions / limit),
        totalTransactions,
        limit
      },
      transactions
    });

  } catch (error) {
    console.error('Get All Transactions Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve transaction records.',
      error: error.message
    });
  }
};