
import express from "express";

import {
    adminLogin,getDashboardCounts,
    getAllUsers,
getUserById,
    updateUserSuspension,
    getAllBlogsAdmin,
getBlogById,
    updateBlogBanStatus,deleteBlogAdmin
} from "../controllers/adminController.js";

import verifyToken from "../middlewares/authMiddleware.js";

const router = express.Router();

console.log("Admin routes loaded");

// Admin authorization middleware
const verifyAdmin = (req, res, next) => {
    if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({
            success: false,
            message: "Access denied. Admin only."
        });
    }

    next();
};

// Admin login
router.post("/adminlogin", adminLogin);

// Get all users
router.get("/users", verifyToken, verifyAdmin, getAllUsers);

// Suspend or unsuspend user
router.patch(
    "/users/:userId/suspend",
    verifyToken,
    verifyAdmin,
    updateUserSuspension
);

// Get all blogs, including banned blogs
router.get(
    "/blogs",
    verifyToken,
    verifyAdmin,
    getAllBlogsAdmin
);

// Ban or unban blog
router.patch(
    "/blogs/:blogId/ban",
    verifyToken,
    verifyAdmin,
    updateBlogBanStatus
);

router.delete(
    "/blogs/:blogId",
    verifyToken,
    verifyAdmin,
    deleteBlogAdmin
);

// Get individual user details
// Get individual user details
router.post(
    "/users/viewuser",
    verifyToken,
    verifyAdmin,
    getUserById
);

// Get dashboard counts
router.get(
    "/getDashboardCounts",
    verifyToken,
    verifyAdmin,
    getDashboardCounts
);

// Get individual blog details
router.post(
    "/blogs/viewblog",
    verifyToken,
    verifyAdmin,
    getBlogById
);

export default router;
