import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import User from "../models/userModel.js"; // Adjust this path to your User model

dotenv.config();

const createAdmin = async() => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB connected");

        const username = process.env.ADMIN_USERNAME;
        const email = process.env.ADMIN_EMAIL ?.toLowerCase().trim();
        const password = process.env.ADMIN_PASSWORD;

        if (!username || !email || !password) {
            throw new Error("Admin credentials are missing from .env");
        }

        // Check whether admin already exists
        const existingAdmin = await User.findOne({ email });

        if (existingAdmin) {
            console.log("An account with this email already exists.");
            return;
        }

        // Hash password before saving
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create admin in MongoDB
        const admin = await User.create({
            username,
            email,
            password: hashedPassword,
            role: "admin",
            isSuspended: false
        });

        console.log("Admin created successfully!");
        console.log("Admin email:", admin.email);
    } catch (error) {
        console.error("Admin creation failed:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();