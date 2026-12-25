const mongoose = require('mongoose');

const portSchema = new mongoose.Schema({
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },

    name: {
      type: String,
      required: true,
    },

    country: String,
    
    lat: Number,
    
    lng: Number,
    
    congestion: {
      type: Number,
      default: 0,
    },
    
    eastCoast: {
      type: Boolean,
      default: false,
    },
},
    {
        timestamps: true,
        versionKey: false,
    }
);

const portModel = mongoose.model('Port', portSchema);

module.exports = portModel;