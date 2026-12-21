import User from "../models/userModel.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import nodemailer from "nodemailer";
import crypto from "crypto";



// SIGNUP CONTROLLER
export const signup = async(req, res) => {
    try {
        const { username, email, password, role } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            username,
            email,
            password: hashedPassword,
            role,
            profileImage: req.file ? req.file.filename : null
        });

        await newUser.save();

        return res.status(201).json({
            message: "User registered successfully",
            user: {
                id: newUser._id,
                username: newUser.username,
                email: newUser.email,
                role: newUser.role,
                profileImage: newUser.profileImage
            }
        });

    } catch (error) {
        console.error("Signup Error:", error);

        return res.status(500).json({
            message: error.message
        });
    }
};





// LOGIN CONTROLLER
export const login = async(req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        if (user.isSuspended) {
            return res.status(403).json({
                success: false,
                message: "Your account has been suspended. Please contact the administrator."
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is missing");
        }

        // Generate JWT token
        const token = jwt.sign({ id: user._id },
            process.env.JWT_SECRET, {
                expiresIn: process.env.JWT_EXPIRES_IN || "1h"
            }
        );

        // Store token in MongoDB
        user.token = token;
        await user.save();

        return res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                profileImage: user.profileImage
            }
        });

    } catch (error) {
        console.error("Login Error:", error);

        return res.status(500).json({
            message: error.message
        });
    }
};


export const getProfile = async(req, res) => {
    try {
        const userId = req.user._id;

        const found_user = await User.findById(userId);

        if (!found_user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile fetched successfully",
            user: {
                username: found_user.username,
                email: found_user.email,
                profileImage: found_user.profileImage
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Something went wrong",
            error: error.message
        });
    }
};



// Email configuration
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Generate OTP
const generateOTP = () => {
    return crypto.randomInt(100000, 1000000).toString();
};

// Forgot Password API
// export const forgotPassword = async (req, res) => {
//     try {
//         const { email } = req.body;

//         if (!email) {
//             return res.status(400).json({
//                 message: "Email is required"
//             });
//         }

//         const user = await User.findOne({
//             email: email.toLowerCase().trim()
//         });

//         if (!user) {
//             return res.json({
//                 message: "If the account exists, an OTP has been sent."
//             });
//         }

//         const otp = generateOTP();

//         user.resetOTP = await bcrypt.hash(otp, 10);
//         user.resetOTPExpires = new Date(Date.now() + 5 * 60 * 1000);
//         user.resetOTPVerified = false;
//         user.resetOTPAttempts = 0;

//         await user.save();

//         await transporter.sendMail({
//             from: process.env.EMAIL_USER,
//             to: user.email,
//             subject: "Password Reset OTP",
//             text: `Your password reset OTP is ${otp}. It expires in 5 minutes.`
//         });

//         return res.json({
//             message: " An OTP has been sent.",
// 						otp
//         });

//     } catch (error) {
//         console.error("Forgot Password Error:", error);

//         return res.status(500).json({
//             message: "Something went wrong"
//         });
//     }
// };

// Verify OTP API
// export const verifyOTP = async (req, res) => {
//     try {
//         const { email, otp } = req.body;

//         if (!email || !otp) {
//             return res.status(400).json({
//                 message: "Email and OTP are required"
//             });
//         }

//         const user = await User.findOne({
//             email: email.toLowerCase().trim()
//         });

//         if (!user || !user.resetOTP) {
//             return res.status(400).json({
//                 message: "Invalid or expired OTP"
//             });
//         }

//         if (user.resetOTPExpires <= new Date()) {
//             user.resetOTP = null;
//             user.resetOTPExpires = null;
//             user.resetOTPVerified = false;
//             await user.save();

//             return res.status(400).json({
//                 message: "OTP expired"
//             });
//         }

//         if (user.resetOTPVerified || user.resetOTPAttempts >= 5) {
//             return res.status(400).json({
//                 message: "OTP cannot be used"
//             });
//         }

//         const isValid = await bcrypt.compare(
//             String(otp),
//             user.resetOTP
//         );

//         if (!isValid) {
//             user.resetOTPAttempts += 1;
//             await user.save();

//             return res.status(400).json({
//                 message: "Invalid OTP"
//             });
//         }

//         user.resetOTPVerified = true;
//         await user.save();

//         return res.json({
//             message: "OTP verified successfully"
//         });

//     } catch (error) {
//         console.error("Verify OTP Error:", error);

//         return res.status(500).json({
//             message: "Something went wrong"
//         });
//     }
// };

// Reset Password API
// export const resetPassword = async (req, res) => {
//     try {
//         const {
//             email,
//             newPassword,
//             confirmPassword
//         } = req.body;

//         if (!email || !newPassword || !confirmPassword) {
//             return res.status(400).json({
//                 message: "All fields are required"
//             });
//         }

//         if (newPassword !== confirmPassword) {
//             return res.status(400).json({
//                 message: "Passwords do not match"
//             });
//         }

//         if (newPassword.length < 8) {
//             return res.status(400).json({
//                 message: "Password must be at least 8 characters"
//             });
//         }

//         const user = await User.findOne({
//             email: email.toLowerCase().trim(),
//             resetOTPVerified: true
//         });

//         if (!user || !user.resetOTP) {
//             return res.status(400).json({
//                 message: "Please verify OTP again"
//             });
//         }

//         if (user.resetOTPExpires <= new Date()) {
//             return res.status(400).json({
//                 message: "OTP expired"
//             });
//         }

//         user.password = await bcrypt.hash(newPassword, 10);

//         user.resetOTP = null;
//         user.resetOTPExpires = null;
//         user.resetOTPVerified = false;
//         user.resetOTPAttempts = 0;

//         await user.save();

//         return res.json({
//             message: "Password reset successfully"
//         });

//     } catch (error) {
//         console.error("Reset Password Error:", error);

//         return res.status(500).json({
//             message: "Something went wrong"
//         });
//     }
// };


export const forgotPasswordUrl = async(req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: "Email is required"
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (!user) {
            return res.status(400).json({
                message: "User does not exist."
            });
        }

        // Generate secure random token
        const resetToken = crypto.randomBytes(32).toString("hex");

        // Hash token before saving in database
        user.resetPasswordToken = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        // Token expires in 5 minutes
        user.resetPasswordExpires = new Date(
            Date.now() + 5 * 60 * 1000
        );

        await user.save();

        // Create reset password URL
        const url = `http://localhost:5173/resetpassword/${resetToken}`;

        // Send email
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: user.email,
            subject: "Reset Your Password",
            html: `
                <h2>Password Reset Request</h2>
                <p>Click the link below to reset your password.</p>
                <a href="${url}">Reset Password</a>
                <p>This link expires in 5 minutes.</p>
            `
        });

        return res.status(200).json({
            message: "Reset link has been sent."
        });

    } catch (error) {
        console.error("Forgot Password Error:", error);

        return res.status(500).json({
            message: "Something went wrong"
        });
    }
};



export const resetPasswordUrl = async(req, res) => {
    try {
        const { token } = req.params;

        const {
            newPassword,
            confirmPassword
        } = req.body;

        // Check required fields
        if (!token || !newPassword || !confirmPassword) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        // Check password match
        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                message: "Passwords do not match"
            });
        }

        // Check password length
        if (newPassword.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            });
        }

        // Hash received token
        const hashedToken = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        // Find user using token and expiration
        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpires: { $gt: new Date() }
        });

        if (!user) {
            return res.status(400).json({
                message: "Invalid or expired reset link"
            });
        }

        // Hash new password
        user.password = await bcrypt.hash(newPassword, 10);

        // Clear reset token
        user.resetPasswordToken = null;
        user.resetPasswordExpires = null;

        await user.save();

        return res.status(200).json({
            message: "Password reset successfully"
        });

    } catch (error) {
        console.error("Reset Password Error:", error);

        return res.status(500).json({
            message: "Something went wrong"
        });
    }
};


export const updateProfileImage = async(req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select a profile image."
            });
        }

        const user = await User.findByIdAndUpdate(
            req.user._id, {
                profileImage: req.file.filename
            }, {
                new: true,
                runValidators: true
            }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile image updated successfully.",
            user
        });

    } catch (error) {
        console.error("Update Profile Image Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update profile image."
        });
    }
};