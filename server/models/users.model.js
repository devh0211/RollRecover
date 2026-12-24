const { default: mongoose, model, Model } = require("mongoose");

const userSchema = new mongoose.Schema({
    orgID : {
        type : String,
        required : true,
        index : true,
        trim : true
    },

    name : {
        type : String,
        required : true,
        trim : true
    },

    email : {
        type: String,
        required: true,
        lowercase: true,
        trim: true
    },

    passwordHash : {
        type: String,
        required: true,
        select: false,
    },

    role : {
        type: String,
        enum: ['admin', 'manager', 'viewer'],
        default: 'viewer',
        required: true,
    }
},
    {
        timestamps : true,
        versionKey : false
    }
);

userSchema.index({ orgId: 1, email: 1 }, { unique: true });

const userModel = mongoose.model("users", userSchema);

module.exports = userModel