
const mongoose = require('mongoose');

const SystemAuditLogSchema = new mongoose.Schema(
  {
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    action: {
      type: String,
      enum: [
        'School-Registered',
        'School-Updated',
        'School-Verified',
        'School-Activated',
        'School-Deactivated'
      ],
      required: true
    },

    entityType: {
      type: String,
      enum: ['School'],
      required: true,
      default: 'School'
    },

    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'School'
    },

    details: {
      type: String,
      default: null,
      maxlength: 2000
    },

    ipAddress: {
      type: String,
      default: null
    }
  },
  {
    timestamps: true
  }
);

SystemAuditLogSchema.index({
  entityType: 1,
  entityId: 1,
  createdAt: -1
});

SystemAuditLogSchema.index({
  performedBy: 1,
  createdAt: -1
});

module.exports = mongoose.model(
  'SystemAuditLog',
  SystemAuditLogSchema
);
