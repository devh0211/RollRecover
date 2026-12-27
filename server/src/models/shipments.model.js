const mongoose = require('mongoose');

const shipmentSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
  },

  orgId: {
    type: String,
    required: true,
    index: true,
  },

  bookingId: {
    type: String,
    required: true,
  },

  sailingId: {
    type: String,
    required: true,
  },

  origin: String,

  destination: String,

  cargoTonnes: {
    type: Number,
    required: true,
    min: 0,
  },

  cargoType: String,

  priority: {
    type: String,
    enum: ['critical', 'high', 'standard'],
    default: 'standard',
  },

  cutOff: Date,

  freightPerTonne: Number,

  storagePerDay: Number,

  demurragePerDay: Number,

  contractPenaltyPerDay: Number,

  slaGraceDays: Number,

  status: {
    type: String,
    default: 'booked',
  },

  rollCount: {
    type: Number,
    default: 0,
  },

  lastRolledEvent: {
    type: String,
    default: null,
  },

  recoveryOptions: {
    type: [mongoose.Schema.Types.Mixed],
    default: [],
  },

  cards: {
    type: [mongoose.Schema.Types.Mixed],
    default: [],
  },

  source: {
    type: String,
    default: 'seed',
  },

  seed: {
    type: Boolean,
    default: false,
  },
}, 
    {
        timestamps: true,
        versionKey: false,
    }
);

const shipmentModel = mongoose.model('Shipment', shipmentSchema);

module.exports = shipmentModel;