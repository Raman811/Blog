import Blog from "../models/blogModel.js";
import User from "../models/userModel.js";

import mongoose from "mongoose";



export const addBlog = async (req, res) => {
    try {
        console.log("Request body:", req.body);
        console.log("Uploaded file:", req.file);

        const { title, description } = req.body;

        if (!title || !description) {
            return res.status(400).json({
                message: "Title and description are required"
            });
        }

        const blog = await Blog.create({
            title,
            description,
            image: req.file ? req.file.filename : null,
            userId: req.user?._id
        });

        return res.status(201).json({
            message: "Blog created successfully",
            blog
        });

    } catch (error) {
        console.error("Add Blog Error:", error);

        return res.status(500).json({
            message: error.message
        });
    }
};





export const getMyBlog = async (req, res) => {
    try {
        const userId = req.user._id;

        const blogs = await Blog.find({ userId })
            .populate("userId", "username email profileImage")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: blogs.length ? "Your blogs fetched successfully" : "No blogs found",
            blogs
        });

    } catch (error) {
        console.error("Get My Blogs Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


export const getAllBlogs = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 50;
        const skip = (page - 1) * limit;

        const blogs = await Blog.find({})
            .populate("userId", "username email profileImage")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        return res.status(200).json({
            success: true,
            message: blogs.length ? "All blogs fetched successfully" : "No blogs found",
            blogs
        });

    } catch (error) {
        console.error("Get All Blogs Error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong",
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



export const deleteBlog = async (req, res) => {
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
            message: "Unable to delete blog."
        });
    }
};


export const deleteMyBlog = async(req, res) => {
    try {
        const { blogId } = req.params;
        const userId = req.user._id;
        const role = req.user.role;

        // Validate Blog ID
        if (!mongoose.Types.ObjectId.isValid(blogId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Blog ID"
            });
        }

        // Find blog first
        const blog = await Blog.findById(blogId);

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found"
            });
        }

        // Check authorization
        if (role !== "admin" && blog.userId.toString() !== userId.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to delete this blog"
            });
        }

        // Delete blog
        await Blog.findByIdAndDelete(blogId);

        return res.status(200).json({
            success: true,
            message: "Blog deleted successfully",
            deletedBlog: blog
        });

    } catch (error) {
        console.error("Delete Blog Error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        });
    }
};


export const updateMyBlog = async(req, res) => {
    try {
        const { blogId } = req.params;
        const userId = req.user._id;
        const role = req.user.role;

        // 1. Check whether blog exists
        const found_blog = await Blog.findById(blogId);

        if (!found_blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found"
            });
        }

        // 2. Check whether user exists
        const found_user = await User.findById(userId);

        if (!found_user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // 3. Check blog ownership
        if (role !== "admin" && found_blog.userId.toString() !== userId.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this blog"
            });
        }

        // 4. Prepare update data
        const updateData = {...req.body };

        ["title", "description"].forEach((field) => {
            if (typeof updateData[field] === "string" && !updateData[field].trim()) {
                delete updateData[field];
            }
        });
        // 5. Update blog
        const updatedBlog = await Blog.findByIdAndUpdate(
            blogId, { $set: updateData }, {
                returnDocument: "after",
                runValidators: true
            }
        );

        // 6. Return updated blog
        return res.status(200).json({
            success: true,
            message: "Blog updated successfully",
            updatedBlog
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Something went wrong",
            error: error.message
        });
    }
};



export const updateBlogBanStatus = async (req, res) => {
    try {
        const { blogId } = req.params;
        const { isBanned } = req.body;

        if (!mongoose.Types.ObjectId.isValid(blogId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Blog ID"
            });
        }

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

        return res.status(200).json({
            success: true,
            message: isBanned
                ? "Blog banned successfully"
                : "Blog unbanned successfully",
            blog
        });

    } catch (error) {
        console.error("Update Blog Ban Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update blog status"
        });
    }
};