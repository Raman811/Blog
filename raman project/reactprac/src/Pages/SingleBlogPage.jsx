
import "./singleblogpage.css";

import blogslogo from "../assets/Blogslogo.png";
import SinglePageImage from "../assets/singlepageimage.jpg";
import Footer from "../Component/Footer";

import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Kath from "../assets/Kath.jpg";
import Exit from "../assets/exit.png";

import { useAuth } from "../context/AuthContext";
import { getAllBlogs } from "../api/blogApi";

function SingleBlogPage() {

    const BACKEND_URL = (
        import.meta.env.VITE_API_URL || "http://localhost:4000/api"
    ).replace(/\/api\/?$/, "");

    const [showDropdown, setShowDropdown] = useState(false);
    const navigate = useNavigate();

    const { user, setUser } = useAuth();

    // Get selected blog ID from URL
    const { id } = useParams();

    const [blog, setBlog] = useState(null);
    const [relatedBlogs, setRelatedBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch selected blog and random blogs
    useEffect(() => {

        const fetchBlog = async () => {

            try {

                setLoading(true);
                setError("");

                const response = await getAllBlogs();

                const blogs = response.blogs || [];

                // Find selected blog
                const selectedBlog = blogs.find(
                    (item) => item._id === id
                );

                if (!selectedBlog) {
                    setBlog(null);
                    setRelatedBlogs([]);
                    setError("Blog not found");
                    return;
                }

                // Hide selected blog if it is banned or author is suspended
                if (
                    selectedBlog.isBanned === true ||
                    selectedBlog.userId?.isSuspended === true
                ) {
                    setBlog(null);
                    setRelatedBlogs([]);
                    setError("This blog is not available.");
                    return;
                }

                setBlog(selectedBlog);

                // Remove banned blogs and blogs from suspended authors
                const otherBlogs = blogs.filter(
                    (item) =>
                        item._id !== id &&
                        item.isBanned !== true &&
                        item.userId?.isSuspended !== true
                );

                // Randomly select two other blogs
                const randomBlogs = [...otherBlogs]
                    .sort(() => Math.random() - 0.5)
                    .slice(0, 2);

                setRelatedBlogs(randomBlogs);

            } catch (error) {

                console.error("Fetch Single Blog Error:", error);

                setError(
                    error.response?.data?.message ||
                    "Unable to fetch blog"
                );

            } finally {

                setLoading(false);

            }

        };

        fetchBlog();

    }, [id]);

    // Get correct image URL
    const getImageUrl = (image) => {

        if (!image) {
            return Kath;
        }

        // If image is already a complete URL or data URL
        if (
            image.startsWith("http://") ||
            image.startsWith("https://") ||
            image.startsWith("data:")
        ) {
            return image;
        }

        // Remove leading slashes
        const imagePath = image.replace(/^\/+/, "");

        // If image already contains uploads/
        if (imagePath.startsWith("uploads/")) {
            return `${BACKEND_URL}/${imagePath}`;
        }

        // Otherwise add uploads/
        return `${BACKEND_URL}/uploads/${imagePath}`;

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

    const handleLogout = () => {

        localStorage.removeItem("token");
        localStorage.removeItem("rememberUser");

        setUser(null);
        setShowDropdown(false);

        navigate("/login");

    };

    // Open another blog
    const handleRelatedBlog = (blogId) => {
        navigate(`/singleblogpage/${blogId}`);
    };

    if (loading) {
        return <p>Loading blog...</p>;
    }

    if (error || !blog) {
        return <p>{error || "Blog not found"}</p>;
    }

    return (

        <div className="singleblogpage">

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
                                onError={(e) => {
                                    e.currentTarget.onerror = null;
                                    e.currentTarget.src = Kath;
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

                                    <p onClick={handleMyBlogs}>
                                        My Blogs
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

            {/* Blog Content */}
            <div className="singleblogpage_data">

                {/* Left Side - Selected Blog */}
                <div className="singleblogpage_data_left">

                    <div className="singleblogpage_data_left_upper">

                        <h3>
                            Blog title: {blog.title}
                        </h3>

                        <br />

                        <h5>
                            Written By{" "}
                            {blog.userId?.username || "Unknown User"}
                        </h5>

                        <br />

                    </div>

                    {/* Selected Blog Image */}
                    <img
                        src={getImageUrl(blog.image)}
                        alt={blog.title}
                        onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = SinglePageImage;
                        }}
                    />

                    <br />

                    <p>
                        <b>Blog Description</b>: {blog.description}
                    </p>

                </div>

                {/* Right Side - Related Blogs */}
                <div className="singleblogpage_data_right">

                    <h4>More like this</h4>

                    {relatedBlogs.length > 0 ? (

                        relatedBlogs.map((relatedBlog) => (

                            <div
                                className="related_blog_card"
                                key={relatedBlog._id}
                                onClick={() =>
                                    handleRelatedBlog(relatedBlog._id)
                                }
                            >

                                <img
                                    src={getImageUrl(relatedBlog.image)}
                                    alt={relatedBlog.title}
                                    onError={(e) => {
                                        e.currentTarget.onerror = null;
                                        e.currentTarget.src = SinglePageImage;
                                    }}
                                />

                                <h5>
                                    {relatedBlog.title}
                                </h5>

                                <p>
                                    {relatedBlog.description.length > 100
                                        ? relatedBlog.description.substring(0, 100) + "..."
                                        : relatedBlog.description}
                                </p>

                                <small>
                                    By {relatedBlog.userId?.username || "Unknown User"}
                                </small>

                            </div>

                        ))

                    ) : (

                        <p>No other blogs available.</p>

                    )}

                </div>

            </div>

            {/* Footer */}
            <Footer />

        </div>
    );

}

export default SingleBlogPage;
