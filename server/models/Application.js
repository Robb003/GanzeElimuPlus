
const mongoose = require('mongoose');
const calculateScore = require('../utils/scoreCalculator');

/*
|--------------------------------------------------------------------------
| Stored Document Schema
|--------------------------------------------------------------------------
*/

const StoredDocumentSchema = new mongoose.Schema(
  {
    publicId: {
      type: String,
      required: true,
      trim: true
    },
    resourceType: {
      type: String,
      enum: ['raw'],
      default: 'raw',
      required: true
    },
    format: {
      type: String,
      enum: ['pdf'],
      default: 'pdf',
      required: true
    },
    originalName: {
      type: String,
      required: true,
      trim: true
    },
    bytes: {
      type: Number,
      required: true,
      min: 1
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  },
  { _id: false }
);

/*
|--------------------------------------------------------------------------
| Document Review Schema
|--------------------------------------------------------------------------
*/

const DocumentReviewSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['Pending', 'Verified', 'Rejected'],
      default: 'Pending'
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    notes: {
      type: String,
      default: null,
      maxlength: 2000
    },
    reviewedAt: {
      type: Date,
      default: null
    }
  },
  { _id: false }
);

/*
|--------------------------------------------------------------------------
| Application Schema
|--------------------------------------------------------------------------
*/

const ApplicationSchema = new mongoose.Schema(
  {
    applicationNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

    applicantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    applicationYear: {
      type: Number,
      required: true,
      immutable: true,
      min: 2020
    },

    /*
    |--------------------------------------------------------------------------
    | Vulnerability Information
    |--------------------------------------------------------------------------
    */

    vulnerabilityMetrics: {
      familyStatus: {
        type: String,
        enum: [
          'total-orphan',
          'partial-orphan-single-parent',
          'both-parents-alive'
        ],
        required: true
      },

      householdIncomeBracket: {
        type: String,
        enum: [
          'under-10k',
          '10k-30k',
          'above-30k'
        ],
        required: true
      },

      disabledParents: {
        type: Boolean,
        default: false
      },

      chronicIllnessInFamily: {
        type: Boolean,
        default: false
      },

      siblingsInSchool: {
        type: Number,
        default: 0,
        min: 0,
        validate: {
          validator: Number.isInteger,
          message: 'Siblings in school must be a whole number.'
        }
      }
    },

    /*
    |--------------------------------------------------------------------------
    | Confidential Award Scoring
    |--------------------------------------------------------------------------
    */

    calculatedScore: {
      type: Number,
      default: 0,
      min: 0
    },

    /*
    |--------------------------------------------------------------------------
    | Education Information
    |--------------------------------------------------------------------------
    | Applicants select a registered school.
    | The school name and category are retrieved from School.
    */

    educationDetails: {
      schoolId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'School',
        required: true
      },

      admissionNumber: {
        type: String,
        required: true,
        trim: true,
        maxlength: 50
      },

      outstandingFees: {
        type: Number,
        required: true,
        min: 0
      }
    },

    /*
    |--------------------------------------------------------------------------
    | Supporting Documents - Cloudinary
    |--------------------------------------------------------------------------
    */

    documents: {
      chiefLetter: {
        type: StoredDocumentSchema,
        required: true
      },
      feeStructure: {
        type: StoredDocumentSchema,
        required: true
      },
      reportCard: {
        type: StoredDocumentSchema,
        required: true
      },
      parentIDOrDeathCertificate: {
        type: StoredDocumentSchema,
        required: true
      },
      studentIDOrBirthCert: {
        type: StoredDocumentSchema,
        required: true
      }
    },

    /*
    |--------------------------------------------------------------------------
    | Individual Document Reviews
    |--------------------------------------------------------------------------
    */

    documentReviews: {
      chiefLetter: {
        type: DocumentReviewSchema,
        default: () => ({})
      },
      feeStructure: {
        type: DocumentReviewSchema,
        default: () => ({})
      },
      reportCard: {
        type: DocumentReviewSchema,
        default: () => ({})
      },
      parentIDOrDeathCertificate: {
        type: DocumentReviewSchema,
        default: () => ({})
      },
      studentIDOrBirthCert: {
        type: DocumentReviewSchema,
        default: () => ({})
      }
    },

    /*
    |--------------------------------------------------------------------------
    | Award and Application Status
    |--------------------------------------------------------------------------
    */

    awardDetails: {
      proposedAmount: {
        type: Number,
        default: null,
        min: 0
      },

      approvedAmount: {
        type: Number,
        default: null,
        min: 0
      },

      status: {
        type: String,
        enum: [
          'Submitted',
          'Verified',
          'Rejected',
          'Board-Approved',
          'Disbursed'
        ],
        default: 'Submitted'
      },

      rejectionReason: {
        type: String,
        default: null
      },

      reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
      },

      approvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
      },

      approvedAt: {
        type: Date,
        default: null
      }
    }
  },
  {
    timestamps: true
  }
);

/*
|--------------------------------------------------------------------------
| Automatic Vulnerability Score Calculation
|--------------------------------------------------------------------------
*/

ApplicationSchema.pre('validate', function () {
  if (this.isNew || this.isModified('vulnerabilityMetrics')) {
    this.calculatedScore = calculateScore(
      this.vulnerabilityMetrics?.toObject
        ? this.vulnerabilityMetrics.toObject()
        : this.vulnerabilityMetrics
    );
  }
});

/*
|--------------------------------------------------------------------------
| Prevent Duplicate Applications Per Calendar Year
|--------------------------------------------------------------------------
*/

ApplicationSchema.index(
  { applicantId: 1, applicationYear: 1 },
  {
    unique: true,
    partialFilterExpression: {
      applicationYear: { $type: 'number' }
    }
  }
);

module.exports = mongoose.model(
  'Application',
  ApplicationSchema
);
