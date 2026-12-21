
import "./viewblog.css";

import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import SinglePageImage from "../assets/singlepageimage.jpg";

import {
    getBlogById,
    updateBlogBanStatus,
    deleteBlog
} from "../api/userApi";

function ViewBlog() {
    const { blogId } = useParams();
    const navigate = useNavigate();

    const [blog, setBlog] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [actionLoading, setActionLoading] = useState(false);

    // Delete confirmation states
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [deleteMessage, setDeleteMessage] = useState("");
    const [deleteError, setDeleteError] = useState(false);

    // Ban / Unban confirmation states
    const [showStatusConfirm, setShowStatusConfirm] = useState(false);
    const [statusMessage, setStatusMessage] = useState("");
    const [statusError, setStatusError] = useState(false);

    // Fetch selected blog using POST API
    useEffect(() => {
        const fetchBlog = async () => {
            try {
                setLoading(true);
                setError("");
                setBlog(null);

                const response = await getBlogById(blogId);

                if (response.success && response.blog) {
                    setBlog(response.blog);
                } else {
                    setError(response.message || "Blog not found.");
                }
            } catch (err) {
                console.error("Fetch Blog Error:", err);

                setError(
                    err.response?.data?.message ||
                    err.message ||
                    "Unable to load blog details."
                );
            } finally {
                setLoading(false);
            }
        };

        if (blogId) {
            fetchBlog();
        } else {
            setError("Blog ID not found.");
            setLoading(false);
        }
    }, [blogId]);

    // Get uploaded blog image URL
    const getImageUrl = (image) => {
        if (!image) {
            return SinglePageImage;
        }

        if (
            image.startsWith("http://") ||
            image.startsWith("https://")
        ) {
            return image;
        }

        if (image.startsWith("/uploads/")) {
            return `http://localhost:4000${image}`;
        }

        if (image.startsWith("uploads/")) {
            return `http://localhost:4000/${image}`;
        }

        return `http://localhost:4000/uploads/${image}`;
    };

    // Open Ban / Unban confirmation
    const handleStatusClick = () => {
        setStatusMessage("");
        setStatusError(false);
        setShowStatusConfirm(true);
    };

    // Cancel Ban / Unban
    const handleCancelStatus = () => {
        setShowStatusConfirm(false);
        setStatusMessage("");
        setStatusError(false);
    };

    // Confirm Ban / Unban Blog
    const handleBanBlog = async () => {
        if (!blog?._id || actionLoading) {
            return;
        }

        const newStatus = !blog.isBanned;

        try {
            setActionLoading(true);
            setStatusMessage("");
            setStatusError(false);

            const response = await updateBlogBanStatus(
                blog._id,
                newStatus
            );

            if (!response.success) {
                throw new Error(
                    response.message || "Unable to update blog status."
                );
            }

            setBlog((prev) => ({
                ...prev,
                isBanned: newStatus
            }));

            setShowStatusConfirm(false);

            setStatusMessage(
                newStatus
                    ? "Blog banned successfully."
                    : "Blog unbanned successfully."
            );

        } catch (err) {
            console.error("Ban Blog Error:", err);

            setStatusError(true);

            setStatusMessage(
                err.response?.data?.message ||
                err.message ||
                "Unable to update blog status."
            );
        } finally {
            setActionLoading(false);
        }
    };

    // Open Delete confirmation
    const handleDeleteClick = () => {
        setDeleteMessage("");
        setDeleteError(false);
        setShowDeleteConfirm(true);
    };

    // Cancel deletion
    const handleCancelDelete = () => {
        setShowDeleteConfirm(false);
        setDeleteMessage("");
        setDeleteError(false);
    };

    // Delete Blog
    const handleDeleteBlog = async () => {
        if (!blog?._id || actionLoading) {
            setDeleteError(true);
            setDeleteMessage("Blog ID not found.");
            return;
        }

        try {
            setActionLoading(true);
            setDeleteMessage("");
            setDeleteError(false);

            const response = await deleteBlog(blog._id);

            if (!response.success) {
                throw new Error(
                    response.message || "Blog deletion failed."
                );
            }

            setDeleteMessage("Blog deleted successfully!");

            setTimeout(() => {
                navigate("/admindashboard/blogs", {
                    replace: true
                });
            }, 1500);

        } catch (err) {
            console.error("Delete Blog Error:", err);

            setDeleteError(true);

            setDeleteMessage(
                err.response?.data?.message ||
                err.message ||
                "Unable to delete blog."
            );
        } finally {
            setActionLoading(false);
        }
    };

    // Back to Dashboard
    const handleBack = () => {
        navigate("/admindashboard/blogs");
    };

    // Loading screen
    if (loading) {
        return (
            <div className="view_blog_page">
                <div className="view_blog_header">
                    <button
                        className="blog_back_icon"
                        onClick={handleBack}
                        title="Back to Blogs"
                    >
                        <ArrowLeft size={24} />
                    </button>
                </div>

                <p className="view_blog_loading">
                    Loading blog details...
                </p>
            </div>
        );
    }

    // Blog not found or API error
    if (!blog) {
        return (
            <div className="view_blog_page">
                <div className="view_blog_header">
                    <button
                        className="blog_back_icon"
                        onClick={handleBack}
                        title="Back to Blogs"
                    >
                        <ArrowLeft size={24} />
                    </button>
                </div>

                <p className="view_blog_error">
                    {error || "Blog not found."}
                </p>
            </div>
        );
    }

    // Blog details
    return (
        <div className="view_blog_page">

            {/* Back Icon */}
            <div className="view_blog_header">
                <button
                    className="blog_back_icon"
                    onClick={handleBack}
                    disabled={actionLoading}
                    title="Back to Blogs"
                >
                    <ArrowLeft size={24} />
                </button>
            </div>

            {/* Main Blog Content */}
            <div className="view_blog_content">

                {/* Left Side - Blog Details */}
                <div className="view_blog_left">

                    <div className="view_blog_title_section">
                        <h2>
                            Blog Title : {blog.title || "Untitled Blog"}
                        </h2>

                        <h5>
                            Written By : {blog.userId?.username || "Unknown User"}
                        </h5>

                        <p>
                            <strong>Author Email :</strong>{" "}
                            {blog.userId?.email || "N/A"}
                        </p>
                    </div>

                    {/* Blog Image */}
                    <div className="view_blog_image">
                        <img
                            src={getImageUrl(blog.image)}
                            alt={blog.title || "Blog"}
                            onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = SinglePageImage;
                            }}
                        />
                    </div>

                    {/* Blog Description */}
                    <div className="view_blog_description_section">
                        <h3>Blog Description :</h3>

                        <p>
                            {blog.description || "No description available."}
                        </p>
                    </div>

                </div>

                {/* Right Side - Admin Actions */}
                <div className="view_blog_right">

                    <h3>Blog Management</h3>

                    {/* Blog Status */}
                    <div className="blog_status_card">
                        <strong>Blog Status</strong>

                        <span className={
                            blog.isBanned
                                ? "banned_status"
                                : "active_status"
                        }>
                            {blog.isBanned ? "Banned" : "Active"}
                        </span>
                    </div>

                    {/* Ban and Delete Buttons */}
                    <div className="view_blog_actions">

                        <button
                            className={`btn_blog_ban ${
                                blog.isBanned ? "unban_blog" : ""
                            }`}
                            onClick={handleStatusClick}
                            disabled={
                                actionLoading ||
                                showDeleteConfirm ||
                                showStatusConfirm
                            }
                        >
                            {blog.isBanned ? "Unban Blog" : "Ban Blog"}
                        </button>

                        <button
                            className="btn_blog_delete"
                            onClick={handleDeleteClick}
                            disabled={
                                actionLoading ||
                                showDeleteConfirm ||
                                showStatusConfirm
                            }
                        >
                            Delete Blog
                        </button>

                    </div>

                    {/* Ban / Unban Success or Error Message */}
                    {statusMessage && (
                        <p className={
                            statusError
                                ? "blog_action_message error_text"
                                : "blog_action_message success_text"
                        }>
                            {statusMessage}
                        </p>
                    )}

                    {/* Ban / Unban Confirmation */}
                    {showStatusConfirm && (
                        <div className="delete_confirm_box">

                            <h3>
                                {blog.isBanned
                                    ? "Confirm Unban"
                                    : "Confirm Ban"}
                            </h3>

                            <p>
                                {blog.isBanned
                                    ? "Are you sure you want to unban this blog? It will become visible to users again."
                                    : "Are you sure you want to ban this blog? It will no longer be visible to users."}
                            </p>

                            <div className="delete_confirm_actions">

                                <button
                                    className="confirm_status_btn"
                                    onClick={handleBanBlog}
                                    disabled={actionLoading}
                                >
                                    {actionLoading
                                        ? "Please wait..."
                                        : blog.isBanned
                                            ? "Yes, Unban"
                                            : "Yes, Ban"}
                                </button>

                                <button
                                    className="cancel_delete_btn"
                                    onClick={handleCancelStatus}
                                    disabled={actionLoading}
                                >
                                    Cancel
                                </button>

                            </div>

                        </div>
                    )}

                    {/* Delete Confirmation */}
                    {showDeleteConfirm && (
                        <div className="delete_confirm_box">

                            <h3>Confirm Delete</h3>

                            <p>
                                Are you sure you want to permanently
                                delete this blog?
                            </p>

                            <div className="delete_confirm_actions">

                                <button
                                    className="confirm_delete_btn"
                                    onClick={handleDeleteBlog}
                                    disabled={actionLoading}
                                >
                                    {actionLoading
                                        ? "Deleting..."
                                        : "Yes, Delete"}
                                </button>

                                <button
                                    className="cancel_delete_btn"
                                    onClick={handleCancelDelete}
                                    disabled={actionLoading}
                                >
                                    Cancel
                                </button>

                            </div>

                        </div>
                    )}

                    {/* Delete Success or Error Message */}
                    {deleteMessage && (
                        <p className={
                            deleteError
                                ? "blog_action_message error_text"
                                : "blog_action_message success_text"
                        }>
                            {deleteMessage}
                        </p>
                    )}

                </div>

            </div>

        </div>
    );
}

export default ViewBlog;
