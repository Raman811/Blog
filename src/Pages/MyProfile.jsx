
import "./myprofile.css";

import blogslogo from "../assets/Blogslogo.png";
import Footer from "../Component/Footer";
import Exit from "../assets/exit.png";
import profilePhoto from "../assets/photo.png";

import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getProfile, updateProfileImage } from "../api/userApi";

function MyProfile() {
    const BACKEND_URL = (
        import.meta.env.VITE_API_URL || "http://localhost:4000/api"
    ).replace(/\/api\/?$/, "");

    const navigate = useNavigate();
    const { user, setUser } = useAuth();

    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [showDropdown, setShowDropdown] = useState(false);

    const [selectedImage, setSelectedImage] = useState(null);
    const [previewImage, setPreviewImage] = useState("");
    const [saving, setSaving] = useState(false);

    const fileInputRef = useRef(null);

    // Get correct image URL
    const getImageUrl = (image) => {
        if (!image || typeof image !== "string") {
            return profilePhoto;
        }

        // Handle data URLs
        if (image.startsWith("data:")) {
            return image;
        }

        // Handle absolute URLs
        if (
            image.startsWith("http://") ||
            image.startsWith("https://")
        ) {
            try {
                const imageUrl = new URL(image);

                // Replace localhost URLs with deployed backend URL
                if (
                    imageUrl.hostname === "localhost" ||
                    imageUrl.hostname === "127.0.0.1"
                ) {
                    return `${BACKEND_URL}${imageUrl.pathname}${imageUrl.search}`;
                }

                return image;
            } catch {
                return profilePhoto;
            }
        }

        // Handle relative image paths
        const imagePath = image.replace(/^\/+/, "");

        if (imagePath.startsWith("uploads/")) {
            return `${BACKEND_URL}/${imagePath}`;
        }

        return `${BACKEND_URL}/uploads/${imagePath}`;
    };

    // Fetch Profile
    useEffect(() => {
        if (!user) {
            navigate("/login");
            setLoading(false);
            return;
        }

        let isMounted = true;

        const fetchProfile = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getProfile();

                if (!isMounted) return;

                if (response.success && response.user) {
                    setProfile(response.user);
                } else {
                    setError(
                        response.message || "Unable to fetch profile"
                    );
                }
            } catch (error) {
                console.error("Fetch Profile Error:", error);

                if (isMounted) {
                    setError(
                        error.response?.data?.message ||
                        "Unable to fetch profile"
                    );
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchProfile();

        return () => {
            isMounted = false;
        };
    }, [user, navigate]);

    // Clean up temporary preview URL
    useEffect(() => {
        return () => {
            if (previewImage) {
                URL.revokeObjectURL(previewImage);
            }
        };
    }, [previewImage]);

    // Open File Picker
    const handleUpload = () => {
        fileInputRef.current?.click();
    };

    // Select Profile Image
    const handleImageChange = (e) => {
        const file = e.target.files?.[0];

        setError("");
        setSuccessMessage("");

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setError("Please select a valid image file.");
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("Image size must be less than 5MB.");
            e.target.value = "";
            return;
        }

        setSelectedImage(file);

        const imagePreview = URL.createObjectURL(file);
        setPreviewImage(imagePreview);
    };

    // Save Profile Image
    const handleSave = async () => {
        if (!selectedImage) {
            setError("Please select a profile image first.");
            return;
        }

        try {
            setSaving(true);
            setError("");
            setSuccessMessage("");

            const formData = new FormData();
            formData.append("profileImage", selectedImage);

            const response = await updateProfileImage(formData);

            if (response.success && response.user) {
                setProfile(response.user);

                // Update AuthContext
                setUser((prev) => ({
                    ...prev,
                    ...response.user
                }));

                setSelectedImage(null);

                setPreviewImage("");

                // Reset file input
                if (fileInputRef.current) {
                    fileInputRef.current.value = "";
                }

                setSuccessMessage(
                    "Profile image updated successfully!"
                );

                setTimeout(() => {
                    navigate("/");
                }, 1200);
            } else {
                setError(
                    response.message ||
                    "Unable to update profile image."
                );
            }
        } catch (error) {
            console.error("Update Profile Error:", error);

            setError(
                error.response?.data?.message ||
                "Unable to update profile image."
            );
        } finally {
            setSaving(false);
        }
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
        <div className="my_profile">

            {/* Header */}
            <div className="header">

                <div className="logo_img">
                    <img src={blogslogo} alt="Logo" />
                </div>

                <div className="header_links">

                    <span onClick={() => navigate("/")}>
                        Home
                    </span>

                    <span onClick={() => navigate("/myblogs")}>
                        My Blogs
                    </span>

                    {user && (
                        <div className="user_profile">

                            <img
                                src={getImageUrl(
                                    profile?.profileImage ||
                                    user?.profileImage
                                )}
                                alt="Profile"
                                className="header_profile_image"
                                onError={(e) => {
                                    e.currentTarget.onerror = null;
                                    e.currentTarget.src = profilePhoto;
                                }}
                            />

                            <span
                                onClick={() =>
                                    setShowDropdown(!showDropdown)
                                }
                            >
                                {profile?.username || user.username} ▼
                            </span>

                            {showDropdown && (
                                <div className="profile_dropdown">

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

            {/* Profile Details */}
            <div className="my_profiledata">

                <div className="profiledata_container">

                    <h3>My Profile</h3>

                    <div className="profile_image">

                        <img
                            src={
                                previewImage ||
                                getImageUrl(
                                    profile?.profileImage ||
                                    user?.profileImage
                                )
                            }
                            alt="Profile"
                            onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = profilePhoto;
                            }}
                        />

                        {/* Hidden File Input */}
                        <input
                            type="file"
                            accept="image/*"
                            ref={fileInputRef}
                            onChange={handleImageChange}
                            style={{ display: "none" }}
                        />

                        <button
                            type="button"
                            className="upload"
                            onClick={handleUpload}
                        >
                            Upload Profile
                        </button>

                    </div>

                    {loading && (
                        <p>Loading profile...</p>
                    )}

                    {!loading && error && (
                        <p className="error_message">
                            {error}
                        </p>
                    )}

                    {successMessage && (
                        <p className="success_message">
                            {successMessage}
                        </p>
                    )}

                    {!loading && !error && profile && (
                        <>
                            <label htmlFor="username">
                                Username
                            </label>

                            <input
                                type="text"
                                id="username"
                                value={profile.username || ""}
                                readOnly
                            />

                            <label htmlFor="email">
                                Email
                            </label>

                            <input
                                type="email"
                                id="email"
                                value={profile.email || ""}
                                readOnly
                            />

                            <button
                                className="profile_savebtn1"
                                type="button"
                                onClick={handleSave}
                                disabled={saving || !selectedImage}
                            >
                                {saving ? "Saving..." : "Save"}
                            </button>
                        </>
                    )}

                    {!loading && !error && !profile && (
                        <p>Profile details are unavailable.</p>
                    )}

                </div>
            </div>

            <Footer />

        </div>
    );
}

export default MyProfile;
