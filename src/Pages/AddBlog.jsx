
import "./addblog.css";

import blogslogo from "../assets/Blogslogo.png";
import Footer from "../Component/Footer";
import Exit from "../assets/exit.png";
import Kath from "../assets/Kath.jpg";

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { addBlog } from "../api/blogApi";

// Backend URL for local development and deployment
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

function AddBlog() {
    const navigate = useNavigate();
    const { user, setUser } = useAuth();

    // Form states
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [image, setImage] = useState(null);
    const [imagePreview, setImagePreview] = useState("");

    const [loading, setLoading] = useState(false);
    const [imageKey, setImageKey] = useState(0);

    // Header state
    const [showDropdown, setShowDropdown] = useState(false);

    // Message states
    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [imageError, setImageError] = useState("");
    const [titleError, setTitleError] = useState("");
    const [descriptionError, setDescriptionError] = useState("");

    // Clean up preview URL
    useEffect(() => {
        return () => {
            if (imagePreview) {
                URL.revokeObjectURL(imagePreview);
            }
        };
    }, [imagePreview]);

    // Header functions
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

    // Handle image selection
    const handleImageChange = (e) => {
        const selectedFile = e.target.files?.[0];

        setImageError("");
        setErrorMessage("");
        setSuccessMessage("");

        if (!selectedFile) return;

        if (!selectedFile.type.startsWith("image/")) {
            setImageError("Please select a valid image file.");
            setImage(null);
            setImagePreview("");
            e.target.value = "";
            return;
        }

        if (selectedFile.size > 10 * 1024 * 1024) {
            setImageError("Image size must be less than 10MB.");
            setImage(null);
            setImagePreview("");
            e.target.value = "";
            return;
        }

        setImage(selectedFile);

        // Create preview
        const previewUrl = URL.createObjectURL(selectedFile);
        setImagePreview(previewUrl);
    };

    // Submit blog
    const handleSubmit = async (e) => {
        e.preventDefault();

        setSuccessMessage("");
        setErrorMessage("");
        setTitleError("");
        setDescriptionError("");
        setImageError("");

        let isValid = true;

        if (!title.trim()) {
            setTitleError("Title is required.");
            isValid = false;
        }

        if (!description.trim()) {
            setDescriptionError("Description is required.");
            isValid = false;
        }

        if (!isValid) return;

        try {
            setLoading(true);

            const formData = new FormData();

            formData.append("title", title.trim());
            formData.append("description", description.trim());

            if (image) {
                formData.append("file", image);
            }

            const response = await addBlog(formData);

            if (response.success) {
                setSuccessMessage(
                    response.message || "Blog added successfully!"
                );

                // Clear form
                setTitle("");
                setDescription("");
                setImage(null);
                setImagePreview("");
                setImageKey((prev) => prev + 1);

                // Redirect after success
                setTimeout(() => {
                    navigate("/");
                }, 1500);
            } else {
                setErrorMessage(
                    response.message || "Unable to add blog."
                );
            }

        } catch (error) {
            console.error("Add Blog Error:", error);

            if (
                error.response?.status === 401 ||
                error.response?.status === 403
            ) {
                setErrorMessage(
                    "Your session has expired. Please login again."
                );

                setTimeout(() => {
                    localStorage.removeItem("token");
                    localStorage.removeItem("rememberUser");
                    setUser(null);
                    navigate("/login");
                }, 1500);

            } else {
                setErrorMessage(
                    error.response?.data?.message ||
                    "Unable to add blog. Please try again."
                );
            }

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="add_blog">

            {/* Header */}
            <div className="header">

                <div className="logo_img">
                    <img src={blogslogo} alt="Logo" />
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

                    {user && (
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
                    )}

                </div>
            </div>

            {/* Add Blog Form */}
            <div className="addblogdata">

                <div className="addblog_container">

                    <h3>Add Blog</h3>

                    <form onSubmit={handleSubmit}>

                        {/* Title */}
                        <label htmlFor="title">
                            Title
                        </label>

                        <input
                            type="text"
                            id="title"
                            name="title"
                            placeholder="Write here"
                            value={title}
                            className={titleError ? "input_error" : ""}
                            onChange={(e) => {
                                setTitle(e.target.value);
                                setTitleError("");
                                setErrorMessage("");
                            }}
                        />

                        {titleError && (
                            <p className="error_message">
                                {titleError}
                            </p>
                        )}

                        {/* Description */}
                        <label htmlFor="description">
                            Description
                        </label>

                        <textarea
                            id="description"
                            name="description"
                            placeholder="Write here"
                            value={description}
                            className={
                                descriptionError ? "input_error" : ""
                            }
                            onChange={(e) => {
                                setDescription(e.target.value);
                                setDescriptionError("");
                                setErrorMessage("");
                            }}
                        />

                        {descriptionError && (
                            <p className="error_message">
                                {descriptionError}
                            </p>
                        )}

                        {/* Upload Image */}
                        <div className="image_upload_info">

                            <p>Upload Image</p>

                            <div
                                className={`image_upload_area ${
                                    imageError ? "input_error" : ""
                                }`}
                            >

                                <input
                                    key={imageKey}
                                    type="file"
                                    id="upload"
                                    name="file"
                                    accept="image/*"
                                    onChange={handleImageChange}
                                    hidden
                                />

                                <label
                                    htmlFor="upload"
                                    className="image_upload_button"
                                >
                                    Upload Image
                                </label>

                                {image && (
                                    <span className="selected_image_name">
                                        {image.name}
                                    </span>
                                )}

                            </div>

                            {/* Image Preview */}
                            {imagePreview && (
                                <div className="image_preview">
                                    <img
                                        src={imagePreview}
                                        alt="Selected blog"
                                        onError={(e) => {
                                            e.currentTarget.onerror = null;
                                            e.currentTarget.src = Kath;
                                        }}
                                    />
                                </div>
                            )}

                            {imageError && (
                                <p className="error_message">
                                    {imageError}
                                </p>
                            )}

                        </div>

                        {/* Error Message */}
                        {errorMessage && (
                            <p className="error_message">
                                {errorMessage}
                            </p>
                        )}

                        {/* Success Message */}
                        {successMessage && (
                            <p className="success_message">
                                {successMessage}
                            </p>
                        )}

                        {/* Save Button */}
                        <button
                            type="submit"
                            className="add_button"
                            disabled={loading || !!successMessage}
                        >
                            {loading
                                ? "Saving..."
                                : successMessage
                                    ? "Saved Successfully"
                                    : "Save"}
                        </button>

                    </form>

                </div>
            </div>

            <Footer />

        </div>
    );
}

export default AddBlog;
