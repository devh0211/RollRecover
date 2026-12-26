const mongoose = require("mongoose");

const refreshTokenSchema = new mongoose.Schema(
    {
        tokenHash: {
            type: String,
            required: true,
        },

        expiresAt: {
            type: Date,
            required: true,
        },

        createdAt: {
            type: Date,
            default: Date.now,
        },
    },
    { _id: false }
);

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
    },

    refreshTokens : {
        type: [refreshTokenSchema],
        default: [],
    }
},
    {
        timestamps : true,
        versionKey : false
    }
);

userSchema.index({ email: 1 }, { unique: true });

const userModel = mongoose.model("users", userSchema);

module.exports = userModel