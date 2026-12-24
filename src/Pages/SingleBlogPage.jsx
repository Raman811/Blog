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

    const [showDropdown, setShowDropdown] = useState(false);

    const navigate = useNavigate();

    const { user, setUser } = useAuth();

    // Get selected blog ID from URL
    const { id } = useParams();

    const [blog, setBlog] = useState(null);
    const [relatedBlogs, setRelatedBlogs] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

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

    // Fetch selected blog and related blogs
    useEffect(() => {

        let isMounted = true;

        const fetchBlog = async () => {

            try {

                setLoading(true);
                setError("");

                setBlog(null);
                setRelatedBlogs([]);

                const response = await getAllBlogs();

                if (!isMounted) return;

                const blogs = response.blogs || [];

                // Find selected blog
                const selectedBlog = blogs.find(
                    (item) => item._id === id
                );

                // Blog not found
                if (!selectedBlog) {

                    setBlog(null);
                    setRelatedBlogs([]);
                    setError("Blog not found");

                    return;

                }

                // Check selected blog status
                const isBlogBanned =
                    selectedBlog.isBanned === true;

                const isAuthorSuspended =
                    selectedBlog.userId?.isSuspended === true;

                // Hide banned blog or suspended author's blog
                if (isBlogBanned || isAuthorSuspended) {

                    setBlog(null);
                    setRelatedBlogs([]);

                    setError("This blog is not available.");

                    return;

                }

                setBlog(selectedBlog);

                // Filter other available blogs
                const otherBlogs = blogs.filter(
                    (item) => {

                        const isSameBlog = item._id === id;

                        const isBanned =
                            item.isBanned === true;

                        const isSuspended =
                            item.userId?.isSuspended === true;

                        return (
                            !isSameBlog &&
                            !isBanned &&
                            !isSuspended
                        );

                    }
                );

                // Randomly select two related blogs
                const randomBlogs = [...otherBlogs]
                    .sort(() => Math.random() - 0.5)
                    .slice(0, 2);

                setRelatedBlogs(randomBlogs);

                console.log("Selected blog:", selectedBlog);
                console.log("Related blogs:", randomBlogs);

            } catch (error) {

                console.error("Fetch Single Blog Error:", error);

                if (isMounted) {

                    setError(
                        error.response?.data?.message ||
                        "Unable to fetch blog"
                    );

                }

            } finally {

                if (isMounted) {
                    setLoading(false);
                }

            }

        };

        fetchBlog();

        return () => {
            isMounted = false;
        };

    }, [id]);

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

    // Logout
    const handleLogout = () => {

        localStorage.removeItem("token");
        localStorage.removeItem("rememberUser");

        setUser(null);
        setShowDropdown(false);

        navigate("/login");

    };

    // Open another blog
    const handleRelatedBlog = (blogId) => {

        setShowDropdown(false);

        navigate(`/singleblogpage/${blogId}`);

    };

    // Loading state
    if (loading) {

        return <p>Loading blog...</p>;

    }

    // Error state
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
                        alt={blog.title || "Blog image"}
                        onLoad={() => {
                            console.log("Selected blog image loaded");
                        }}
                        onError={(event) => {

                            console.error(
                                "Selected blog image failed:",
                                event.currentTarget.src
                            );

                            event.currentTarget.onerror = null;
                            event.currentTarget.src = SinglePageImage;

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

                                {/* Related Blog Image */}
                                <img
                                    src={getImageUrl(relatedBlog.image)}
                                    alt={relatedBlog.title || "Related blog"}
                                    onError={(event) => {

                                        console.error(
                                            "Related blog image failed:",
                                            event.currentTarget.src
                                        );

                                        event.currentTarget.onerror = null;
                                        event.currentTarget.src = SinglePageImage;

                                    }}
                                />

                                <h5>
                                    {relatedBlog.title}
                                </h5>

                                <p>
                                    {(relatedBlog.description || "").length > 100
                                        ? relatedBlog.description.substring(0, 100) + "..."
                                        : relatedBlog.description || ""}
                                </p>

                                <small>
                                    By{" "}
                                    {relatedBlog.userId?.username || "Unknown User"}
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