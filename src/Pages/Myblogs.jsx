import "./myblogs.css";

import blogslogo from "../assets/Blogslogo.png";
import Kath from "../assets/Kath.jpg";
import Exit from "../assets/exit.png";

import Blog from "../Component/Blog";
import Footer from "../Component/Footer";

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import { getMyBlog, deleteMyBlog } from "../api/blogApi";

function MyBlogs() {

    const navigate = useNavigate();
    const { user, setUser } = useAuth();

    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showDropdown, setShowDropdown] = useState(false);

    // Delete popup states
    const [showDeletePopup, setShowDeletePopup] = useState(false);
    const [selectedBlogId, setSelectedBlogId] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState("");

    // Backend URL
   const BACKEND_URL = (
    import.meta.env.VITE_API_URL || "http://localhost:4000/api"
).replace(/\/api\/?$/, "");

const getImageUrl = (image) => {
    if (!image) return Kath;

    if (image.startsWith("data:")) {
        return image;
    }

    if (
        image.startsWith("http://") ||
        image.startsWith("https://")
    ) {
        try {
            const imageUrl = new URL(image);

            if (
                imageUrl.hostname === "localhost" ||
                imageUrl.hostname === "127.0.0.1"
            ) {
                return `${BACKEND_URL}${imageUrl.pathname}${imageUrl.search}`;
            }

            return image;
        } catch {
            return Kath;
        }
    }

    const imagePath = image.replace(/^\/+/, "");

    if (imagePath.startsWith("uploads/")) {
        return `${BACKEND_URL}/${imagePath}`;
    }

    return `${BACKEND_URL}/uploads/${imagePath}`;
};

    // Fetch logged-in user's blogs
    useEffect(() => {

        let isMounted = true;

        if (!user) {

            navigate("/login");
            setLoading(false);

            return () => {
                isMounted = false;
            };

        }

        const fetchMyBlogs = async () => {

            try {

                setLoading(true);
                setError("");

                const response = await getMyBlog();

                if (!isMounted) return;

                if (response.success) {

                    // Hide banned blogs
                    const availableBlogs = (response.blogs || []).filter(
                        (blog) => blog.isBanned !== true
                    );

                    setBlogs(availableBlogs);

                    console.log("My available blogs:", availableBlogs);

                } else {

                    setBlogs([]);

                    setError(
                        response.message || "Unable to fetch blogs"
                    );

                }

            } catch (error) {

                console.error("Fetch My Blogs Error:", error);

                if (isMounted) {

                    setError(
                        error.response?.data?.message ||
                        "Unable to load your blogs. Please try again."
                    );

                }

            } finally {

                if (isMounted) {
                    setLoading(false);
                }

            }

        };

        fetchMyBlogs();

        return () => {
            isMounted = false;
        };

    }, [user, navigate]);

    // Calculate time since blog was posted
    const getTimeAgo = (date) => {

        if (!date) return "";

        const seconds = Math.floor(
            (Date.now() - new Date(date).getTime()) / 1000
        );

        const days = Math.floor(seconds / 86400);

        if (days > 0) {
            return `${days} ${days === 1 ? "day" : "days"} ago`;
        }

        const hours = Math.floor(seconds / 3600);

        if (hours > 0) {
            return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
        }

        const minutes = Math.floor(seconds / 60);

        if (minutes > 0) {
            return `${minutes} ${minutes === 1 ? "minute" : "minutes"} ago`;
        }

        return "Just now";

    };

    // Navigation functions
    const handleHome = () => {

        setShowDropdown(false);
        navigate("/");

    };

    const handleMyBlogs = () => {

        setShowDropdown(false);
        navigate("/myblogs");

    };

    const handleMyProfile = () => {

        setShowDropdown(false);
        navigate("/myprofile");

    };

    const handleAddBlog = () => {

        setShowDropdown(false);
        navigate("/addblog");

    };

    // Logout
    const handleLogout = () => {

        localStorage.removeItem("token");
        localStorage.removeItem("rememberUser");

        setUser(null);
        setShowDropdown(false);

        navigate("/login");

    };

    // Open delete confirmation popup
    const handleDeleteBlog = (blogId) => {

        setSelectedBlogId(blogId);
        setDeleteError("");
        setShowDeletePopup(true);

    };

    // Cancel delete
    const handleCancelDelete = () => {

        if (deleting) return;

        setShowDeletePopup(false);
        setSelectedBlogId(null);
        setDeleteError("");

    };

    // Confirm and delete blog
    const handleConfirmDelete = async () => {

        if (!selectedBlogId || deleting) return;

        try {

            setDeleting(true);
            setDeleteError("");

            const response = await deleteMyBlog(selectedBlogId);

            if (response.success) {

                setBlogs((previousBlogs) =>
                    previousBlogs.filter(
                        (blog) => blog._id !== selectedBlogId
                    )
                );

                setShowDeletePopup(false);
                setSelectedBlogId(null);

            } else {

                setDeleteError(
                    response.message || "Unable to delete blog"
                );

            }

        } catch (error) {

            console.error("Delete Blog Error:", error);

            setDeleteError(
                error.response?.data?.message ||
                "Unable to delete blog. Please try again."
            );

        } finally {

            setDeleting(false);

        }

    };

    return (

        <div className="homepage_info">

            {/* Header */}
            <div className="header">

                <div className="logo_img">

                    <img
                        src={blogslogo}
                        alt="Logo"
                        onClick={handleHome}
                    />

                </div>

                <div className="header_links">

                    <span onClick={handleHome}>
                        Home
                    </span>

                    {user && (

                        <span
                            className="active_tab"
                            onClick={handleMyBlogs}
                        >
                            My Blogs
                        </span>

                    )}

                    {user ? (

                        <div className="user_profile">

                            <img
                                src={getImageUrl(user?.profileImage)}
                                alt="Profile"
                                className="header_profile_image"
                                onError={(event) => {

                                    console.error(
                                        "Profile image failed:",
                                        event.currentTarget.src
                                    );

                                    event.currentTarget.onerror = null;
                                    event.currentTarget.src = Kath;

                                }}
                            />

                            <span
                                onClick={() =>
                                    setShowDropdown(!showDropdown)
                                }
                            >
                                {user.username} ▼
                            </span>

                            {showDropdown && (

                                <div className="profile_dropdown">

                                    <p onClick={handleMyProfile}>
                                        My Profile
                                    </p>

                                    <hr className="dropdown_line" />

                                    <p
                                        className="logout_option"
                                        onClick={handleLogout}
                                    >
                                        Logout

                                        <img
                                            src={Exit}
                                            alt="exit_logo"
                                        />

                                    </p>

                                </div>

                            )}

                        </div>

                    ) : (

                        <button
                            className="btn"
                            onClick={() => navigate("/login")}
                        >
                            Sign In
                        </button>

                    )}

                </div>

            </div>

            {/* My Blogs Heading and Add Blog Button */}
            <div className="header_bottom">

                <h3>My Blogs</h3>

                {user && (

                    <button
                        className="bottombtn"
                        onClick={handleAddBlog}
                    >
                        Add Blog
                    </button>

                )}

            </div>

            {/* Blog Section */}
            <div className="blogs_wrapper">

                {loading && (
                    <p>Loading blogs...</p>
                )}

                {error && (

                    <p className="error_message">
                        {error}
                    </p>

                )}

                {!loading && !error && blogs.length === 0 && (

                    <div className="empty_blogs">

                        <p>You haven't added any active blogs yet.</p>

                        <button
                            type="button"
                            onClick={handleAddBlog}
                        >
                            Add Your First Blog
                        </button>

                    </div>

                )}

                {!loading && !error && blogs.map((blog) => (

                    <div
                        className="blog_card_wrapper"
                        key={blog._id}
                    >

                        <Blog

                            profile={getImageUrl(
                                blog.userId?.profileImage || user?.profileImage
                            )}

                            name={
                                blog.userId?.username ||
                                user?.username ||
                                "Unknown User"
                            }

                            time={getTimeAgo(blog.createdAt)}

                            device="android"

                            image={getImageUrl(blog.image)}

                            description={blog.description}

                            title={blog.title}

                            showDelete={true}

                            onClick={() =>
                                navigate(`/singleblogpage/${blog._id}`)
                            }

                            onDelete={() =>
                                handleDeleteBlog(blog._id)
                            }

                        />

                    </div>

                ))}

            </div>

            {/* Delete Confirmation Popup */}
            {showDeletePopup && (

                <div
                    className="delete_popup_overlay"
                    onClick={handleCancelDelete}
                >

                    <div
                        className="delete_popup"
                        onClick={(event) => event.stopPropagation()}
                    >

                        <h3>Delete Blog?</h3>

                        <p>
                            Are you sure you want to delete this blog?
                            This action cannot be undone.
                        </p>

                        {deleteError && (

                            <p className="error_message">
                                {deleteError}
                            </p>

                        )}

                        <div className="delete_popup_buttons">

                            <button
                                type="button"
                                className="cancel_delete"
                                onClick={handleCancelDelete}
                                disabled={deleting}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="confirm_delete"
                                onClick={handleConfirmDelete}
                                disabled={deleting}
                            >
                                {deleting ? "Deleting..." : "Delete"}
                            </button>

                        </div>

                    </div>

                </div>

            )}

            {/* Footer */}
            <Footer />

        </div>

    );

}

export default MyBlogs;