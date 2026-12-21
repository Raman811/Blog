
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

    // Fetch Profile
    useEffect(() => {
        if (!user) {
            navigate("/login");
            setLoading(false);
            return;
        }

        const fetchProfile = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getProfile();

                if (response.success && response.user) {
                    setProfile(response.user);
                } else {
                    setError(
                        response.message || "Unable to fetch profile"
                    );
                }
            } catch (error) {
                console.error("Fetch Profile Error:", error);

                setError(
                    error.response?.data?.message ||
                    "Unable to fetch profile"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();

    }, [user, navigate]);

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

        if (previewImage) {
            URL.revokeObjectURL(previewImage);
        }

        setSelectedImage(file);
        setPreviewImage(URL.createObjectURL(file));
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

                setUser((prev) => ({
                    ...prev,
                    ...response.user
                }));

                setSelectedImage(null);

                if (previewImage) {
                    URL.revokeObjectURL(previewImage);
                    setPreviewImage("");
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
                                src={
                                    user?.profileImage
                                        ? `http://localhost:4000/uploads/${user.profileImage}`
                                        : profilePhoto
                                }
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
{/* 
                                    <p
                                        onClick={() => {
                                            setShowDropdown(false);
                                            navigate("/myprofile");
                                        }}
                                    >
                                        My Profile
                                    </p>

                                    <hr className="dropdown_line" />

                                    <p
                                        onClick={() => {
                                            setShowDropdown(false);
                                            navigate("/myblogs");
                                        }}
                                    >
                                        My Blogs
                                    </p>

                                    <hr className="dropdown_line" /> */}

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
                                (profile?.profileImage
                                    ? `http://localhost:4000/uploads/${profile.profileImage}`
                                    : profilePhoto)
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
