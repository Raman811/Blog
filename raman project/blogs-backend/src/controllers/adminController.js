import User from "../models/userModel.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import Blog from "../models/blogModel.js";



// Escape special characters before using search text in a regex
const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

export const adminLogin = async(req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Username/email and password are required"
            });
        }

        const identifier = email.trim();

        const admin = await User.findOne({
            $or: [
                { email: identifier.toLowerCase() },
                { username: identifier }
            ]
        });

        if (!admin) {
            return res.status(401).json({
                success: false,
                message: "Admin account not found"
            });
        }

        if (admin.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Access denied. Only admins can log in."
            });
        }

        if (admin.isSuspended === true) {
            return res.status(403).json({
                success: false,
                message: "Your admin account has been suspended."
            });
        }

        const isPasswordCorrect = await bcrypt.compare(
            password,
            admin.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Invalid username/email or password"
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is missing from .env");
        }

        const token = jwt.sign({
                id: admin._id,
                role: admin.role
            },
            process.env.JWT_SECRET, {
                expiresIn: process.env.JWT_EXPIRES_IN || "1h"
            }
        );

        return res.status(200).json({
            success: true,
            message: "Admin login successful",
            token,
            admin: {
                id: admin._id,
                username: admin.username,
                email: admin.email,
                role: admin.role
            }
        });

    } catch (error) {
        console.error("Admin Login Error:", error);

        return res.status(500).json({
            success: false,
            message: "Error in admin login"
        });
    }
};

// Get total users and blogs count
export const getDashboardCounts = async (req, res) => {

    try {

        // Count all users in MongoDB
        const totalUsers = await User.countDocuments();

        // Count all blogs in MongoDB
        const totalBlogs = await Blog.countDocuments();

        return res.status(200).json({
            success: true,
            message: "Dashboard counts fetched successfully",

            totalUsers,
            totalBlogs
        });

    } catch (error) {

        console.error("Dashboard Counts Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch dashboard counts."
        });

    }
};





export const getAllUsers = async (req, res) => {
    try {
        // Get search text and status from frontend
        const search = String(req.query.search || "").trim();
        const status = req.query.status || "all";

        // Conditions for MongoDB
        const conditions = [];

        // Search by username, email or User ID
        if (search) {
            const safeSearch = escapeRegex(search);

            conditions.push({
                $or: [
                    {
                        username: {
                            $regex: `^${safeSearch}`,
                            $options: "i"
                        }
                    },
                    {
                        email: {
                            $regex: `^${safeSearch}`,
                            $options: "i"
                        }
                    },
                    {
                        $expr: {
                            $regexMatch: {
                                input: { $toString: "$_id" },
                                regex: `^${safeSearch}|^.{18}${safeSearch}`,
                                options: "i"
                            }
                        }
                    }
                ]
            });
        }

        // Filter by account status
        if (status === "active") {
            conditions.push({
                $or: [
                    { isSuspended: false },
                    { isSuspended: { $exists: false } }
                ]
            });
        }

        else if (status === "suspended") {
            conditions.push({
                isSuspended: true
            });
        }

        // Build final MongoDB query
        const userFilter = conditions.length > 0
            ? { $and: conditions }
            : {};

        // Fetch matching users from MongoDB
        const users = await User.find(userFilter)
            .select("-password -token")
            .sort({ createdAt: -1 })
            .lean();

        // Get the number of blogs created by each user
        const blogCounts = await Blog.aggregate([
            {
                $group: {
                    _id: "$userId",
                    totalBlogs: { $sum: 1 }
                }
            }
        ]);

        // Store blog counts for quick lookup
        const blogCountMap = {};

        blogCounts.forEach((item) => {
            blogCountMap[String(item._id)] = item.totalBlogs;
        });

        // Prepare user response
        const formattedUsers = users.map((user) => ({
            ...user,
            userId: user._id,
            totalBlogs: blogCountMap[String(user._id)] || 0
        }));

        return res.status(200).json({
            success: true,
            message: "Users fetched successfully.",
            users: formattedUsers
        });

    } catch (error) {
        console.error("Get All Users Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch users."
        });
    }
};




export const getUserById = async (req, res) => {

    try {

        const { userId } = req.body;

        if (!userId) {
            return res.status(400).json({
                success: false,
                message: "User ID is required."
            });
        }

        const user = await User.findById(userId)
            .select("-password -token");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        const totalBlogs = await Blog.countDocuments({
            userId: user._id
        });

        return res.status(200).json({
            success: true,
            message: "User details fetched successfully.",
            user: {
                userId: user._id,
                username: user.username,
                email: user.email,
                profileImage: user.profileImage,
                totalBlogs,
                isSuspended: user.isSuspended
            }
        });

    } catch (error) {

        console.error("Get User By ID Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch user details."
        });

    }

};





export const updateUserSuspension = async (req, res) => {
    try {

        // Check admin authorization
        if (!req.user || req.user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Unauthorized access."
            });
        }

        const { userId } = req.params;
        const { isSuspended } = req.body;

        // Validate suspension value
        if (typeof isSuspended !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "Invalid suspension status."
            });
        }

        // Find user in MongoDB
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        // Do not suspend admin accounts
        if (user.role === "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin accounts cannot be suspended."
            });
        }

        // Update MongoDB field
        user.isSuspended = isSuspended;

        await user.save();

        return res.status(200).json({
            success: true,
            message: isSuspended
                ? "User suspended successfully."
                : "User activated successfully.",

            user: {
                userId: user._id,
                username: user.username,
                email: user.email,
                isSuspended: user.isSuspended
            }
        });

    } catch (error) {

        console.error("Update Suspension Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update user status."
        });
    }
};


export const updateBlogBanStatus = async (req, res) => {
    try {
        const { blogId } = req.params;
        const { isBanned } = req.body;

        if (typeof isBanned !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "Invalid ban status"
            });
        }

        const blog = await Blog.findById(blogId);

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found"
            });
        }

        blog.isBanned = isBanned;
        await blog.save();

        res.status(200).json({
            success: true,
            message: isBanned
                ? "Blog banned successfully"
                : "Blog unbanned successfully",
            blog
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};




export const getAllBlogsAdmin = async (req, res) => {
    try {
        const search = String(req.query.search || "").trim();
        const status = String(req.query.status || "all");

        const conditions = [];

        // Search by blog title or Blog ID
        if (search) {
            const safeSearch = escapeRegex(search);

            conditions.push({
                $or: [
                    {
                        title: {
                            $regex: `^${safeSearch}`,
                            $options: "i"
                        }
                    },
                    {
                        $expr: {
                            $regexMatch: {
                                input: { $toString: "$_id" },
                                regex: `^${safeSearch}|^.{18}${safeSearch}`,
                                options: "i"
                            }
                        }
                    }
                ]
            });
        }

        // Filter blogs by ban status
        if (status === "banned") {
            conditions.push({
                isBanned: true
            });
        } else if (status === "unbanned") {
            conditions.push({
                $or: [
                    { isBanned: false },
                    { isBanned: { $exists: false } }
                ]
            });
        }

        const blogFilter = conditions.length > 0
            ? { $and: conditions }
            : {};

        const blogs = await Blog.find(blogFilter)
            .populate("userId", "username email profileImage")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Blogs fetched successfully.",
            blogs
        });

    } catch (error) {
        console.error("Get All Blogs Admin Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch blogs."
        });
    }
};



export const deleteBlogAdmin = async (req, res) => {
    try {
        const { blogId } = req.params;

        const deletedBlog = await Blog.findByIdAndDelete(blogId);

        if (!deletedBlog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Blog deleted successfully."
        });

    } catch (error) {
        console.error("Delete Blog Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to delete blog.",
            error: error.message
        });
    }
};


// Get individual blog details
export const getBlogById = async (req, res) => {

    try {

        const { blogId } = req.body;

        if (!blogId) {
            return res.status(400).json({
                success: false,
                message: "Blog ID is required."
            });
        }

        const blog = await Blog.findById(blogId)
            .populate("userId", "username email profileImage");

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Blog details fetched successfully.",
            blog
        });

    } catch (error) {

        console.error("Get Blog By ID Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch blog details."
        });

    }

};

