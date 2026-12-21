
import "./viewuser.css";

import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import photo from "../assets/photo.png";

import {
    getUserById,
    updateUserSuspension
} from "../api/userApi";

function ViewUser() {

    const { userId } = useParams();
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [isSuspended, setIsSuspended] = useState(false);

    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [error, setError] = useState("");

    // Confirmation popup state
    const [showConfirmation, setShowConfirmation] = useState(false);

    // Get user profile image




    const getProfileImage = (imagePath) => {

        if (!imagePath) {
            return photo;
        }

        imagePath = String(imagePath).replace(/\\/g, "/");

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

    // Fetch selected user's details
    useEffect(() => {

        let isMounted = true;

        const fetchUser = async () => {

            try {

                setLoading(true);
                setError("");
                setUser(null);

                if (!userId) {
                    setError("User ID is missing.");
                    return;
                }

                const response = await getUserById(userId);

                if (!isMounted) return;

                if (response.success && response.user) {

                    setUser(response.user);

                    setIsSuspended(
                        response.user.isSuspended === true
                    );

                } else {

                    setError(
                        response.message || "User not found."
                    );

                }

            } catch (err) {

                if (!isMounted) return;

                console.error("Fetch User Error:", err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load user details."
                );

            } finally {

                if (isMounted) {
                    setLoading(false);
                }

            }

        };

        fetchUser();

        return () => {
            isMounted = false;
        };

    }, [userId]);


    // Open confirmation popup
    const handleSuspension = () => {

        if (!user || updating) {
            return;
        }

        setShowConfirmation(true);

    };


    // Confirm suspend or activate
    const confirmSuspension = async () => {

        if (!user || updating) {
            return;
        }

        const newStatus = !isSuspended;

        try {

            setUpdating(true);
            setError("");

            const response = await updateUserSuspension(
                user.userId || user._id || userId,
                newStatus
            );

            if (response.success) {

                const updatedStatus =
                    response.user?.isSuspended ?? newStatus;

                setIsSuspended(updatedStatus);

                setUser((previousUser) => ({
                    ...previousUser,
                    ...(response.user || {}),
                    isSuspended: updatedStatus
                }));

                setShowConfirmation(false);

            } else {

                setError(
                    response.message ||
                    "Unable to update account status."
                );

            }

        } catch (err) {

            console.error("Suspension Update Error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to update account status."
            );

        } finally {

            setUpdating(false);

        }

    };


    // Cancel confirmation
    const cancelConfirmation = () => {

        if (updating) {
            return;
        }

        setShowConfirmation(false);

    };


    // Loading screen
    if (loading) {

        return (
            <div className="view_user_page">

                <button
                    className="back_icon"
                    onClick={() => navigate("/admindashboard/users")}
                    title="Back to Users"
                >
                    <ArrowLeft size={24} />
                </button>

                <p>Loading user details...</p>

            </div>
        );

    }


    // User not found
    if (!user) {

        return (
            <div className="view_user_page">

                <button
                    className="back_icon"
                    onClick={() => navigate("/admindashboard/users")}
                    title="Back to Users"
                >
                    <ArrowLeft size={24} />
                </button>

                <p className="error_message">
                    {error || "User not found."}
                </p>

            </div>
        );

    }


    // Display user details
    return (

        <div className="view_user_page">

            <div className="view_user_header">

                <button
                    className="back_icon"
                    onClick={() => navigate("/admindashboard/users")}
                    disabled={updating}
                    title="Back to Users"
                >
                    <ArrowLeft size={24} />
                </button>

            </div>

            <h2>User Details</h2>

            <div className="view_user_container">

                {/* User Profile Image */}
                <div className="view_user_image">

                    <img
                        src={getProfileImage(user.profileImage)}
                        alt={user.username || "User"}
                        onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = photo;
                        }}
                    />

                </div>

                {/* User Information */}
                <div className="view_user_content">

                    <p>
                        <strong>User ID:</strong>{" "}
                        {String(
                            user.userId || user._id || ""
                        ).slice(-6)}
                    </p>

                    <p>
                        <strong>Username:</strong>{" "}
                        {user.username || "N/A"}
                    </p>

                    <p>
                        <strong>Email:</strong>{" "}
                        {user.email || "N/A"}
                    </p>

                    <p>
                        <strong>Total Blogs:</strong>{" "}
                        {user.totalBlogs ?? 0}
                    </p>

                    <p>
                        <strong>Account Status:</strong>{" "}

                        <span
                            className={
                                isSuspended
                                    ? "status_suspended"
                                    : "status_active"
                            }
                        >
                            {isSuspended ? "Suspended" : "Active"}
                        </span>

                    </p>

                    {error && (
                        <p className="error_message">
                            {error}
                        </p>
                    )}

                    <button
                        className={`btn_suspend ${isSuspended ? "suspended" : "active"}`}
                        onClick={handleSuspension}
                        disabled={updating}
                    >
                        {isSuspended ? "Activate" : "Suspend"}
                    </button>

                </div>

            </div>


            {/* Confirmation Popup */}
            {showConfirmation && (

                <div className="confirmation_overlay">

                    <div className="confirmation_box">

                        <h3>
                            Confirm Account Status
                        </h3>

                        <p>
                            {isSuspended
                                ? "Are you sure you want to activate this user's account?"
                                : "Are you sure you want to suspend this user's account?"}
                        </p>

                        <div className="confirmation_buttons">

                            <button
                                className="cancel_confirmation"
                                onClick={cancelConfirmation}
                                disabled={updating}
                            >
                                Cancel
                            </button>

                            <button
                                className={
                                    isSuspended
                                        ? "confirm_activate"
                                        : "confirm_suspend"
                                }
                                onClick={confirmSuspension}
                                disabled={updating}
                            >
                                {updating
                                    ? "Updating..."
                                    : isSuspended
                                    ? "Confirm Activate"
                                    : "Confirm Suspend"}




                            </button>

                        </div>

                    </div>

                </div>

            )}

        </div>

    );

}

export default ViewUser;
