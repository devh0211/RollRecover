const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
  },

  orgId: {
    type: String,
    required: true,
    index: true,
  },

  type: {
    type: String,
    required: true,
  },

  title: {
    type: String,
    required: true,
  },

  detail: String,

  tonnes: {
    type: Number,
    min: 0,
  },

  sailingId: String,

  status: {
    type: String,
    default: 'pending',
  },

  seed: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
  versionKey: false,
});

const requestModel = mongoose.model('Request', requestSchema);

module.exports = requestModel;