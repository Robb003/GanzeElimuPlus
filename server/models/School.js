
const mongoose = require('mongoose');

const SchoolSchema = new mongoose.Schema(
  {
    // Official registered school name.
    schoolName: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 2,
      maxlength: 200
    },

    // School education category.
    category: {
      type: String,
      enum: [
        'Primary',
        'Junior Secondary',
        'Senior Secondary',
        'TVET / Polytechnic',
        'College',
        'University'
      ],
      required: true
    },

    // School location.
    county: {
      type: String,
      required: true,
      trim: true,
      default: 'Kilifi'
    },

    subCounty: {
      type: String,
      required: true,
      trim: true,
      default: 'Ganze'
    },

    // Official school payment information.
    bankDetails: {
      bankName: {
        type: String,
        required: true,
        trim: true
      },

      accountName: {
        type: String,
        required: true,
        trim: true
      },

      accountNumber: {
        type: String,
        required: true,
        trim: true
      },

      paybillNumber: {
        type: String,
        default: null,
        trim: true
      }
    },

    // Official school contact information.
    contactEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true
    },

    contactPhone: {
      type: String,
      required: true,
      trim: true
    },

    // Administrative verification.
    isVerified: {
      type: Boolean,
      default: false
    },

    // Only active schools can receive new applications.
    isActive: {
      type: Boolean,
      default: false
    },

    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },

    verifiedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Improve school filtering.
SchoolSchema.index({
  category: 1,
  county: 1,
  subCounty: 1,
  isActive: 1,
  isVerified: 1
});

// Prevent applicants from using inactive or unverified schools
// through application submission logic.

module.exports = mongoose.model('School', SchoolSchema);
