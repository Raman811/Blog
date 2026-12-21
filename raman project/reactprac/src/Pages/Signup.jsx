
import { signupUser } from "../api/userApi.js";
import "./signup.css";

import { useState } from "react";
import { Eye, EyeOff, Upload } from "lucide-react";
import blogslogo from "../assets/Blogslogo.png";
import { useNavigate } from "react-router-dom";

function Signup() {
    const [showPassword, setShowPassword] = useState(false);

    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [profileImage, setProfileImage] = useState(null);

    const [agree, setAgree] = useState(false);

    const [usernameError, setUsernameError] = useState("");
    const [emailError, setEmailError] = useState("");
    const [passwordError, setPasswordError] = useState("");
    const [profileImageError, setProfileImageError] = useState("");
    const [agreeError, setAgreeError] = useState("");

    const [loading, setLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");

    const navigate = useNavigate();

    // Handle profile image selection
    const handleImageChange = (e) => {
        const file = e.target.files[0];

        setProfileImageError("");

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setProfileImageError("Please select a valid image file");
            setProfileImage(null);
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setProfileImageError("Image size must be less than 5MB");
            setProfileImage(null);
            e.target.value = "";
            return;
        }

        setProfileImage(file);
    };

    // SIGNUP LOGIC
    const handleSignup = async () => {
        setUsernameError("");
        setEmailError("");
        setPasswordError("");
        setProfileImageError("");
        setAgreeError("");
        setSuccessMessage("");

        const trimmedUsername = username.trim();
        const trimmedEmail = email.trim().toLowerCase();

        // Username validation
        if (trimmedUsername === "") {
            setUsernameError("Username is required");
            return;
        }

        const usernameRegex = /^[a-zA-Z_ ]+$/;

        if (!usernameRegex.test(trimmedUsername)) {
            setUsernameError("Username must contain letters");
            return;
        }

        // Email validation
        if (trimmedEmail === "") {
            setEmailError("Email is required");
            return;
        }

        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

        if (!emailRegex.test(trimmedEmail)) {
            setEmailError("Enter a valid email");
            return;
        }

        // Password validation
        if (password.trim() === "") {
            setPasswordError("Password is required");
            return;
        }

        if (password.length < 8) {
            setPasswordError(
                "Password must contain at least 8 characters"
            );
            return;
        }

        // Privacy Policy validation
        if (!agree) {
            setAgreeError(
                "Please accept privacy policy and terms"
            );
            return;
        }

        try {
            setLoading(true);

            // Create FormData
            const signupData = new FormData();

            signupData.append("username", trimmedUsername);
            signupData.append("email", trimmedEmail);
            signupData.append("password", password);
            signupData.append("agree", agree);
            signupData.append("role", "user");

            // Append profile image if selected
            if (profileImage) {
                signupData.append("profileImage", profileImage);
            }

            const response = await signupUser(signupData);

            console.log("Signup successful:", response);

            setSuccessMessage(
                "Signup successful! Redirecting to login..."
            );

            // Redirect to login page
            setTimeout(() => {
                navigate("/login");
            }, 1500);

        } catch (error) {
            console.error(
                "Signup Error:",
                error.response?.data || error.message
            );

            const data = error.response?.data;

            if (data?.field === "username") {
                setUsernameError(data.message);
            }
            else if (data?.field === "email") {
                setEmailError(data.message);
            }
            else if (data?.field === "password") {
                setPasswordError(data.message);
            }
            else if (data?.field === "agree") {
                setAgreeError(data.message);
            }
            else {
                setEmailError(
                    data?.message ||
                    "Unable to connect to server. Please try again."
                );
            }

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="signup_info">

            {/* Logo */}
            <div className="logo_img">
                <img src={blogslogo} alt="Logo" />
            </div>

            {/* Header */}
            <div className="header">
                <h3>Adventure starts here 🚀</h3>
            </div>

            <div className="header_data">
                <p>
                    Please sign-Up to your account and start the adventure
                </p>
            </div>

            {/* Username */}
            <div className="username_info">
                <p>Username</p>

                <input
                    type="text"
                    placeholder="Enter your username"
                    value={username}
                    className={usernameError ? "input_error" : ""}
                    onChange={(e) => {
                        setUsername(e.target.value);
                        setUsernameError("");
                    }}
                />

                {usernameError && (
                    <p className="error_message">
                        {usernameError}
                    </p>
                )}
            </div>

            {/* Email */}
            <div className="email_info">
                <p>Email</p>

                <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    className={emailError ? "input_error" : ""}
                    onChange={(e) => {
                        setEmail(e.target.value);
                        setEmailError("");
                    }}
                />

                {emailError && (
                    <p className="error_message">
                        {emailError}
                    </p>
                )}
            </div>

            {/* Password */}
            <div className="password_info">
                <p>Password</p>

                <div className={`password_input ${passwordError ? "input_error" : ""}`}>
                    <input
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter password"
                        value={password}
                        onChange={(e) => {
                            setPassword(e.target.value);
                            setPasswordError("");
                        }}
                    />

                    {password.length > 0 && (
                        <button
                            type="button"
                            className="eye_button"
                            onClick={() =>
                                setShowPassword(!showPassword)
                            }
                        >
                            {showPassword ? (
                                <Eye size={20} />
                            ) : (
                                <EyeOff size={20} />
                            )}
                        </button>
                    )}
                </div>

                {passwordError && (
                    <p className="error_message">
                        {passwordError}
                    </p>
                )}
            </div>

            {/* Profile Picture */}
            <div className="profile_image_info">
                <p>Choose Profile Picture (Optional)</p>

                <label
                    htmlFor="profileImage"
                    className={`profile_upload ${profileImageError ? "input_error" : ""}`}
                >
                    <Upload size={20} />

                    <span>
                        {profileImage
                            ? profileImage.name
                            : "Choose Profile Picture"}
                    </span>
                </label>

                <input
                    type="file"
                    id="profileImage"
                    accept="image/*"
                    onChange={handleImageChange}
                    hidden
                />

                {profileImageError && (
                    <p className="error_message">
                        {profileImageError}
                    </p>
                )}

                <small>
                    JPG, PNG or other image formats (Max 5MB)
                </small>
            </div>

            {/* Privacy Policy */}
            <div className="checkbox">
                <div className="checkbox1">
                    <input
                        type="checkbox"
                        id="first"
                        checked={agree}
                        onChange={(e) => {
                            setAgree(e.target.checked);
                            setAgreeError("");
                        }}
                    />

                    <label htmlFor="first">
                        I agree to <p>privacy policy &amp; terms</p>
                    </label>
                </div>

                {agreeError && (
                    <p className="error_message">
                        {agreeError}
                    </p>
                )}
            </div>

            {/* Success Message */}
            {successMessage && (
                <p className="success_message">
                    {successMessage}
                </p>
            )}

            {/* Signup Button */}
            <button
                type="button"
                className="signup_btn"
                onClick={handleSignup}
                disabled={loading || !!successMessage}
            >
                {loading
                    ? "Creating Account..."
                    : successMessage
                        ? "Signup Successful"
                        : "Sign Up"}
            </button>

            {/* Footer */}
            <div className="footer">
                Already have an account?

                <p onClick={() => navigate("/login")}>
                    Login
                </p>
            </div>

        </div>
    );
}

export default Signup;
