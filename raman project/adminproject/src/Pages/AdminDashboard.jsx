
import "./admindashboard.css";

import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import blogslogo from "../assets/Blogslogo.png";
import photo from "../assets/photo.png";

import {
    getDashboardCounts,
    getAllUsers,
    getAllBlogsAdmin
} from "../api/userApi";

function AdminDashboard() {
    const navigate = useNavigate();
    const location = useLocation();

    const [activeSection, setActiveSection] = useState("");

    // Users search input and applied search
    const [searchTerm, setSearchTerm] = useState(
        () => localStorage.getItem("adminUsersSearchTerm") || ""
    );

    const [appliedSearchTerm, setAppliedSearchTerm] = useState(
        () => localStorage.getItem("adminUsersSearchTerm") || ""
    );

    const [statusFilter, setStatusFilter] = useState(
        () => localStorage.getItem("adminUsersStatusFilter") || "all"
    );

    const [appliedStatusFilter, setAppliedStatusFilter] = useState(
        () => localStorage.getItem("adminUsersStatusFilter") || "all"
    );

    // Blogs search input and applied search
    const [blogSearchTerm, setBlogSearchTerm] = useState(
        () => localStorage.getItem("adminBlogsSearchTerm") || ""
    );

    const [appliedBlogSearchTerm, setAppliedBlogSearchTerm] = useState(
        () => localStorage.getItem("adminBlogsSearchTerm") || ""
    );

    const [blogStatusFilter, setBlogStatusFilter] = useState(
        () => localStorage.getItem("adminBlogsStatusFilter") || "all"
    );

    const [appliedBlogStatusFilter, setAppliedBlogStatusFilter] = useState(
        () => localStorage.getItem("adminBlogsStatusFilter") || "all"
    );

    const [users, setUsers] = useState([]);
    const [blogs, setBlogs] = useState([]);

    const [totalUsers, setTotalUsers] = useState(0);
    const [totalBlogs, setTotalBlogs] = useState(0);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [showDropdown, setShowDropdown] = useState(false);

    // Save applied Users search and filters
    useEffect(() => {
        localStorage.setItem("adminUsersSearchTerm", appliedSearchTerm);
        localStorage.setItem("adminUsersStatusFilter", appliedStatusFilter);
    }, [appliedSearchTerm, appliedStatusFilter]);

    // Save applied Blogs search and filters
    useEffect(() => {
        localStorage.setItem("adminBlogsSearchTerm", appliedBlogSearchTerm);
        localStorage.setItem("adminBlogsStatusFilter", appliedBlogStatusFilter);
    }, [appliedBlogSearchTerm, appliedBlogStatusFilter]);

    // Convert profile image path into browser-accessible URL
    const getProfileImage = (profileImage) => {
        if (!profileImage) {
            return photo;
        }

        const imagePath = String(profileImage).replace(/\\/g, "/");

        if (
            imagePath.startsWith("http://") ||
            imagePath.startsWith("https://") ||
            imagePath.startsWith("data:")
        ) {
            return imagePath;
        }

        if (imagePath.startsWith("/uploads/")) {
            return `http://localhost:4000${imagePath}`;
        }

        if (imagePath.startsWith("uploads/")) {
            return `http://localhost:4000/${imagePath}`;
        }

        return `http://localhost:4000/uploads/${imagePath}`;
    };

    // Fetch dashboard data when route or applied filters change
    useEffect(() => {
        let isMounted = true;

        if (location.pathname === "/admindashboard") {
            setActiveSection("");
        } else if (location.pathname === "/admindashboard/users") {
            setActiveSection("users");
        } else if (location.pathname === "/admindashboard/blogs") {
            setActiveSection("blogs");
        }

        const fetchPageData = async () => {
            try {
                setLoading(true);
                setError("");

                // Dashboard home
                if (location.pathname === "/admindashboard") {
                    const response = await getDashboardCounts();

                    if (isMounted) {
                        setTotalUsers(response.totalUsers || 0);
                        setTotalBlogs(response.totalBlogs || 0);
                    }
                }

                // Users page
                else if (location.pathname === "/admindashboard/users") {
                    const response = await getAllUsers(
                        appliedSearchTerm.trim(),
                        appliedStatusFilter
                    );

                    if (isMounted) {
                        setUsers(
                            (response.users || []).map((user) => ({
                                ...user,
                                profileImage: user.profileImage || null
                            }))
                        );
                    }
                }

                // Blogs page
                else if (location.pathname === "/admindashboard/blogs") {
                    const response = await getAllBlogsAdmin(
                        appliedBlogSearchTerm.trim(),
                        appliedBlogStatusFilter
                    );


                    if (isMounted) {
                        setBlogs(response.blogs || []);
                    }
                }

            } catch (err) {
                console.error("Admin Dashboard API Error:", err);

                if (isMounted) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to load dashboard data."
                    );
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchPageData();

        return () => {
            isMounted = false;
        };

    }, [
        location.pathname,
        appliedSearchTerm,
        appliedStatusFilter,
        appliedBlogSearchTerm,
        appliedBlogStatusFilter
    ]);

    // Apply Users search and status filter
    const handleUserSearch = () => {
        setAppliedSearchTerm(searchTerm);
        setAppliedStatusFilter(statusFilter);
    };

    // Apply Blogs search and status filter
    const handleBlogSearch = () => {
        setAppliedBlogSearchTerm(blogSearchTerm);
        setAppliedBlogStatusFilter(blogStatusFilter);
    };

    // Clear Users search and filters
    const handleClearFilters = () => {
        setSearchTerm("");
        setStatusFilter("all");

        setAppliedSearchTerm("");
        setAppliedStatusFilter("all");
    };

    // Clear Blogs search and filters
    const handleClearBlogFilters = () => {
        setBlogSearchTerm("");
        setBlogStatusFilter("all");

        setAppliedBlogSearchTerm("");
        setAppliedBlogStatusFilter("all");
    };

    // Logout admin
    const handleLogout = () => {
        localStorage.removeItem("token");

        localStorage.removeItem("adminUsersSearchTerm");
        localStorage.removeItem("adminUsersStatusFilter");

        localStorage.removeItem("adminBlogsSearchTerm");
        localStorage.removeItem("adminBlogsStatusFilter");

        setShowDropdown(false);

        navigate("/adminlogin", { replace: true });
    };

    // Navigate to individual user
    const handleViewUser = (user) => {
        const id = user.userId || user._id;
        navigate(`/admindashboard/users/viewuser/${id}`);
    };

    // Navigate to individual blog
    const handleViewBlog = (blog) => {
        navigate(`/admindashboard/blogs/viewblog/${blog._id}`);
    };

    return (
        <div className="admin_dashboard">

            {/* Header */}
            <header className="admin_header">

                <div className="admin_logo">
                    <img src={blogslogo} alt="Blogs Logo" />
                </div>

                <div className="admin_header_right">

                    <span className="admin_title">
                        Admin
                    </span>

                    <div className="admin_profile">

                        <img
                            src={photo}
                            alt="Admin Profile"
                            onClick={() => setShowDropdown(!showDropdown)}
                        />

                        {showDropdown && (
                            <div className="admin_dropdown">
                                <button onClick={handleLogout}>
                                    Logout
                                </button>
                            </div>
                        )}

                    </div>

                </div>

            </header>

            {/* Dashboard Layout */}
            <div className="admin_dashboard_body">

                {/* Sidebar */}
                <aside className="dashboard_sidebar">

                    <button
                        className={
                            activeSection === "users"
                                ? "sidebar_button active"
                                : "sidebar_button"
                        }
                        onClick={() => navigate("/admindashboard/users")}
                        disabled={loading}
                    >
                        Users
                    </button>

                    <button
                        className={
                            activeSection === "blogs"
                                ? "sidebar_button active"
                                : "sidebar_button"
                        }
                        onClick={() => navigate("/admindashboard/blogs")}
                        disabled={loading}
                    >
                        Blogs
                    </button>

                </aside>

                {/* Main Content */}
                <main className="dashboard_right">

                    {loading && (
                        <div className="dashboard_message">
                            Loading...
                        </div>
                    )}

                    {!loading && error && (
                        <div className="dashboard_error">
                            {error}
                        </div>
                    )}

                    {/* Dashboard Summary */}
                    {!error &&
                        activeSection === "" &&
                        location.pathname === "/admindashboard" && (

                            <div className="dashboard_summary">

                                <div className="summary_card">
                                    <h3>Total Blogs</h3>
                                    <p>{totalBlogs}</p>
                                </div>

                                <div className="summary_card">
                                    <h3>Total Users</h3>
                                    <p>{totalUsers}</p>
                                </div>

                            </div>
                        )}

                    {/* Users Section */}
                    {!error && activeSection === "users" && (

                        <div className="dashboard_table_container">

                            <h2>Users Management</h2>

                            {/* Users Search and Filters */}
                            <div className="dashboard_filters">

                                <input
                                    type="text"
                                    placeholder="Search by User ID, Username or Email"
                                    value={searchTerm}
                                    onChange={(e) =>
                                        setSearchTerm(e.target.value)
                                    }
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                            handleUserSearch();
                                        }
                                    }}
                                />

                                <select
                                    value={statusFilter}
                                    onChange={(e) =>
                                        setStatusFilter(e.target.value)
                                    }
onClick={handleUserSearch}
                                >
                                    <option value="all">All Status</option>
                                    <option value="active">Active</option>
                                    <option value="suspended">Suspended</option>
                                </select>

                                <button
                                    type="button"
                                    className="search_button"
                                    onClick={handleUserSearch}
                                    disabled={loading}
                                >
                                    Search
                                </button>

                                <button
                                    type="button"
                                    className="clear_button"
                                    onClick={handleClearFilters}
                                    disabled={loading}
                                >
                                    Clear
                                </button>

                            </div>

                            {/* Users Table */}
                            <div className="table_wrapper">

                                <table className="admin_table">

                                    <thead>
                                        <tr>
                                            <th>Profile</th>
                                            <th>User ID</th>
                                            <th>Username</th>
                                            <th>Email</th>
                                            <th>Total Blogs</th>
                                            <th>Status</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>

                                    <tbody>

                                        {users.length > 0 ? (
                                            users.map((user) => (
                                                <tr key={user.userId || user._id}>

                                                    <td>
                                                        <img
                                                            className="user_profile_image"
                                                            src={getProfileImage(user.profileImage)}
                                                            alt={user.username || "User"}
                                                            onError={(e) => {
                                                                e.currentTarget.src = photo;
                                                            }}
                                                        />
                                                    </td>

                                                    <td>
                                                        {String(
                                                            user.userId || user._id || ""
                                                        ).slice(-6)}
                                                    </td>

                                                    <td>
                                                        {user.username || "N/A"}
                                                    </td>

                                                    <td>
                                                        {user.email || "N/A"}
                                                    </td>

                                                    <td>
                                                        {user.totalBlogs ?? 0}
                                                    </td>

                                                    <td>
                                                        <span
                                                            className={
                                                                user.isSuspended === true
                                                                    ? "status suspended"
                                                                    : "status active"
                                                            }
                                                        >
                                                            {user.isSuspended === true
                                                                ? "Suspended"
                                                                : "Active"}
                                                        </span>
                                                    </td>

                                                    <td>
                                                        <button
                                                            className="view_button"
                                                            onClick={() => handleViewUser(user)}
                                                        >
                                                            View
                                                        </button>
                                                    </td>

                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="7" className="no_data">
                                                    {loading
                                                        ? "Loading users..."
                                                        : "No users found."}
                                                </td>
                                            </tr>
                                        )}

                                    </tbody>

                                </table>

                            </div>

                        </div>
                    )}

                    {/* Blogs Section */}
                    {!error && activeSection === "blogs" && (

                        <div className="dashboard_table_container">

                            <h2>Blogs Management</h2>

                            {/* Blogs Search and Filters */}
                            <div className="dashboard_filters">

                                <input
                                    type="text"
                                    placeholder="Search by Blog ID or Blog Title"
                                    value={blogSearchTerm}
                                    onChange={(e) =>
                                        setBlogSearchTerm(e.target.value)
                                    }
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                            handleBlogSearch();
                                        }
                                    }}
                                />

                                <select
                                    value={blogStatusFilter}
                                    onChange={(e) =>
                                        setBlogStatusFilter(e.target.value)
                                    }

 onClick={handleBlogSearch}
                                >
                                    <option value="all">All Status</option>
                                    <option value="unbanned">Unbanned</option>
                                    <option value="banned">Banned</option>
                                </select>

                                <button
                                    type="button"
                                    className="search_button"
                                    onClick={handleBlogSearch}
                                    disabled={loading}
                                >
                                    Search
                                </button>

                                <button
                                    type="button"
                                    className="clear_button"
                                    onClick={handleClearBlogFilters}
                                    disabled={loading}
                                >
                                    Clear
                                </button>

                            </div>

                            {/* Blogs Table */}
                            <div className="table_wrapper">

                                <table className="admin_table">

                                    <thead>
                                        <tr>
                                            <th>Blog ID</th>
                                            <th>Title</th>
                                            <th>Author</th>
                                            <th>Status</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>

                                    <tbody>

                                        {blogs.length > 0 ? (
                                            blogs.map((blog) => (
                                                <tr key={blog._id}>

                                                    <td>
                                                        {String(blog._id || "").slice(-6)}
                                                    </td>

                                                    <td>
                                                        {blog.title || "Untitled"}
                                                    </td>

                                                    <td>
                                                        {blog.userId?.username || "Unknown"}
                                                    </td>

                                                    <td>
                                                        <span
                                                            className={
                                                                blog.isBanned === true
                                                                    ? "status suspended"
                                                                    : "status active"
                                                            }
                                                        >
                                                            {blog.isBanned === true
                                                                ? "Banned"
                                                                : "Unbanned"}
                                                        </span>
                                                    </td>

                                                    <td>
                                                        <button
                                                            className="view_button"
                                                            onClick={() => handleViewBlog(blog)}
                                                        >
                                         
                   View
                                                        </button>
                                                    </td>

                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="5" className="no_data">
                                                    {loading
                                                        ? "Loading blogs..."
                                                        : "No blogs found."}
                                                </td>
                                            </tr>
                                        )}

                                    </tbody>

                                </table>

                            </div>

                        </div>
                    )}

                </main>

            </div>

        </div>
    );
}

export default AdminDashboard;
