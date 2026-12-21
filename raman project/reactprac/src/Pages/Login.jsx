
import "../Pages/login.css";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import wavingHand from "../assets/wavinghand.png";
import blogslogo from "../assets/Blogslogo.png";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../api/userApi.js";
import { useAuth } from "../context/AuthContext";

function Login() {

    const [showPassword, setShowPassword] = useState(false);
    const [password, setPassword] = useState("");
    const [username, setUsername] = useState("");
    const [remember, setRemember] = useState(false);

    const [usernameError, setUsernameError] = useState("");
    const [passwordError, setPasswordError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();
    const { setUser } = useAuth();

    // LOGIN LOGIC
    const handleLogin = async () => {

        setUsernameError("");
        setPasswordError("");
        setSuccessMessage("");

        const enteredEmail = username.trim().toLowerCase();

        // Email validation
        if (enteredEmail === "") {
            setUsernameError("Email is required");
            return;
        }

        const emailRegex =
            /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

        if (!emailRegex.test(enteredEmail)) {
            setUsernameError("Enter a valid email address");
            return;
        }

        // Password validation
        if (password.trim() === "") {
            setPasswordError("Password is required");
            return;
        }

        if (password.length < 8) {
            setPasswordError("Password must be at least 8 characters");
            return;
        }

        try {

            setLoading(true);

            // Call Login API
            const response = await loginUser({
                email: enteredEmail,
                password: password
            });

            // Check response
            if (!response || !response.token || !response.user) {
                setUsernameError(
                    response?.message || "Invalid login response."
                );
                return;
            }

            // Extra frontend check for suspended users
            if (response.user.isSuspended === true) {
                setUsernameError(
                    "Your account has been suspended. Please contact the administrator."
                );
                return;
            }

            console.log("Login successful:", response);

            // Save JWT token only after successful login
            localStorage.setItem("token", response.token);

            // Save user details in AuthContext
            setUser(response.user);

            // Remember Me
            if (remember) {
                localStorage.setItem("rememberUser", "true");
            } else {
                localStorage.removeItem("rememberUser");
            }

            // Success message
            setSuccessMessage(
                "Login successful! Redirecting to homepage..."
            );

            // Navigate to homepage
            setTimeout(() => {
                navigate("/homepage");
            }, 1500);

        } catch (error) {

            console.log("LOGIN ERROR:", error);
            console.log("STATUS:", error.response?.status);
            console.log("BACKEND RESPONSE:", error.response?.data);

            const message =
                error.response?.data?.message ||
                error.message ||
                "Unable to login. Please try again.";

            // Display backend error message
            setUsernameError(message);

        } finally {

            setLoading(false);

        }
    };

    return (
        <div className="login_info">

            {/* Logo */}
            <div className="logo_img">
                <img src={blogslogo} alt="Logo" />
            </div>

            {/* Header */}
            <div className="header">
                <h2>Welcome to Blogs!</h2>
                <img src={wavingHand} alt="waving-hand" />
            </div>

            <div className="header_data">
                <p>
                    Please sign-in to your account and start the adventure
                </p>
            </div>

            {/* Email */}
            <div className="username_info">
                <p>Email:</p>

                <input
                    type="email"
                    placeholder="Enter your email"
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

            {/* Password */}
            <div className="password_info">
                <p>Password:</p>

                <div className={`password_input ${passwordError ? "input_error" : ""}`}>

                    <input
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => {
                            setPassword(e.target.value);
                            setPasswordError("");
                        }}
                        placeholder="Password Here!"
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

            {/* Remember Me / Forgot Password */}
            <div className="remember_me">

                <div className="remember_label">

                    <input
                        type="checkbox"
                        id="remember"
                        checked={remember}
                        onChange={(e) =>
                            setRemember(e.target.checked)
                        }
                    />

                    <label htmlFor="remember">
                        Remember Me?
                    </label>

                </div>

                <p onClick={() => navigate("/forgotpassword")}>
                    Forgot Password?
                </p>

            </div>

            {/* Success Message */}
            {successMessage && (
                <p className="success_message">
                    {successMessage}
                </p>
            )}

            {/* Login Button */}
            <button
                type="button"
                className="login_btn"
                onClick={handleLogin}
                disabled={loading || !!successMessage}
            >
                {loading
                    ? "Logging in..."
                    : successMessage
                        ? "Login Successful"
                        : "Login"}
            </button>

            {/* Footer */}
            <div className="footer">

                New on our platform?

                <p onClick={() => navigate("/signup")}>
                    Create an account
                </p>

            </div>

        </div>
    );
}

export default Login;
