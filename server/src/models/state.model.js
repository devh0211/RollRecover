const mongoose = require('mongoose');

const stateSchema = new mongoose.Schema({
  key: {
    type: String,
    required: true,
    unique: true,
  },

  value: {
    type: mongoose.Schema.Types.Mixed,
    default: () => ({}),
  },
}, {
  timestamps: true,
  versionKey: false,
});

const stateModel = mongoose.model('State', stateSchema);

module.exports = stateModel;