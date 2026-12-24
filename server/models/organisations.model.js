const mongoose = require('mongoose')

const organisationSchema = new mongoose.Schema({
    orgID : {
        type : String,
        required : true,
        unique : true,
        trim : true
    }, 

    name : {
        type : String,
        required : true,
        trim : true
    },

    settings : {
        type : mongoose.Schema.Types.Mixed,
        default : () => ({})
    },
},

    {
        timestamps : true, // auto manages createdAt and updatedAt
        versionKey : false
    }
);

const organisationModel = mongoose.model("organisation", organisationSchema);

module.exports = organisationModel