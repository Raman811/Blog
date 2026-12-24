import "./homepage.css";

import blogslogo from "../assets/Blogslogo.png";
import Kath from "../assets/Kath.jpg";
import Blog from "../Component/Blog";
import Footer from "../Component/Footer";
import Exit from "../assets/exit.png";

import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { getAllBlogs } from "../api/blogApi";

function HomePage() {

    const navigate = useNavigate();
    const { user, setUser } = useAuth();

    const [showDropdown, setShowDropdown] = useState(false);
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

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

    // Fetch blogs
    useEffect(() => {

        let isMounted = true;

        const fetchBlogs = async () => {

            try {

                setLoading(true);
                setError("");

                const response = await getAllBlogs();

                if (!isMounted) return;

                // Filter blogs based on blog and author status
                const availableBlogs = (response.blogs || []).filter(
                    (blog) => {

                        // Hide banned blogs
                        const isBlogBanned =
                            blog.isBanned === true;

                        // Hide blogs of suspended authors
                        const isAuthorSuspended =
                            blog.userId?.isSuspended === true;

                        return !isBlogBanned && !isAuthorSuspended;

                    }
                );

                setBlogs(availableBlogs);

                console.log("Available blogs:", availableBlogs);

            } catch (error) {

                console.error("Fetch Blogs Error:", error);

                if (isMounted) {

                    setError(
                        error.response?.data?.message ||
                        "Unable to fetch blogs"
                    );

                }

            } finally {

                if (isMounted) {
                    setLoading(false);
                }

            }

        };

        fetchBlogs();

        return () => {
            isMounted = false;
        };

    }, []);

    // Calculate time ago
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

    return (

        <div className="homepage_info">

            {/* Header */}
            <div className="header">

                <div className="logo_img">

                    <img
                        src={blogslogo}
                        alt="Logo"
                    />

                </div>

                <div className="header_links">

                    <span onClick={handleHome}>
                        Home
                    </span>

                    {user && (

                        <span onClick={handleMyBlogs}>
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

            {/* Header Bottom */}
            <div className="header_bottom">

                <h3>All Blogs</h3>

                {user && (

                    <button
                        className="bottombtn"
                        onClick={handleAddBlog}
                    >
                        Add Blog
                    </button>

                )}

            </div>

            {/* Blogs Section */}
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

                    <p>No blogs available.</p>

                )}

                {!loading && !error && blogs.map((blog) => (

                    <div
                        className="blog_card_wrapper"
                        key={blog._id}
                        onClick={() =>
                            navigate(`/singleblogpage/${blog._id}`)
                        }
                    >

                        <Blog

                            profile={getImageUrl(
                                blog.userId?.profileImage
                            )}

                            name={
                                blog.userId?.username ||
                                "Unknown User"
                            }

                            time={getTimeAgo(blog.createdAt)}

                            device="android"

                            image={getImageUrl(blog.image)}

                            description={blog.description}

                            title={blog.title}

                            showDelete={false}

                        />

                    </div>

                ))}

            </div>

            {/* Footer */}
            <Footer />

        </div>

    );

}

export default HomePage;