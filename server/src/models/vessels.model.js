const mongoose = require('mongoose');

const vesselSchema = new mongoose.Schema({
    id: {
      type: String,
      required: true,
      index: true,
    },
    
    orgId: {
      type: String,
      default: 'demo',
      index: true,
    },
    
    vessel: String,
    
    service: String,
    
    from: String,
    
    to: String,
    
    departure: Date,
    
    arrival: Date,
    
    capacityTonnes: Number,
    
    bookedTonnes: {
      type: Number,
      default: 0,
    },
    
    reservedTonnes: {
      type: Number,
      default: 0,
    },
    
    freightPerTonne: Number,
    
    delayDays: {
      type: Number,
      default: 0,
    },
    
    status: {
      type: String,
      default: 'scheduled',
    },
    
    isCutOff: {
      type: Boolean,
      default: false,
    },
    
    seed: {
      type: Boolean,
      default: false,
    },
    
    capacityConfidence: {
      status: {
        type: String,
        default: 'confirmed',
      },
      
      confirmedOn: {
        type: Date,
        default: null,
      },
      
      note: {
        type: String,
        default: '',
      },
    },
},
    {
        timestamps: true,
        versionKey: false,
    }
);

const vesselModel = mongoose.model('Vessel', vesselSchema);

module.exports = vesselModel;