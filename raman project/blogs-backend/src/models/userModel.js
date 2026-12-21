import mongoose from "mongoose";
import bcrypt from "bcrypt";

const userSchema = new mongoose.Schema({

    username: {

        type: String,
        default: null
    },
    email: {
        type: String,
        default: null
    },
    password: {
        type: String,
        default: null
    },
    profileImage: {
        type: String,
        default: null
    },
    token: {
        type: String,
        default: null
    },
    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user"
    },
    otpHash: {
        type: String,
        default: null
    },
    resetOTP: {
        type: String,
        default: null
    },

    resetOTPExpires: {
        type: Date,
        default: null
    },

    resetOTPVerified: {
        type: Boolean,
        default: false
    },

    resetOTPAttempts: {
        type: Number,
        default: 0
    },
    resetPasswordToken: {
        type: String,
        default: null
    },
    resetPasswordExpires: {
        type: Date,
        default: null
    },
    isSuspended: {
        type: Boolean,
        default: false
    }


}, { timestamps: true })


const User = mongoose.model("User", userSchema);

export default User;