
import "./adminlogin.css";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

import blogslogo from "../assets/Blogslogo.png";
import wavingHand from "../assets/wavinghand.png";

import { useNavigate } from "react-router-dom";
import { adminLogin } from "../api/userApi";

function AdminLogin() {
    const navigate = useNavigate();

    const [email, setEmail] = useState(
        () => localStorage.getItem("rememberUser") || ""
    );

    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    const handleLogin = async (e) => {
        e.preventDefault();

        let newErrors = {};

        if (!email.trim()) {
            newErrors.email = "Username or email is required";
        }

        if (!password) {
            newErrors.password = "Password is required";
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setErrors({});
        setLoading(true);

        try {
            const response = await adminLogin({
                email: email.trim(),
                password
            });

            if (
                response.success &&
                response.token &&
                response.admin &&
                response.admin.role === "admin"
            ) {
                localStorage.setItem("token", response.token);

                navigate("/admindashboard", {
                    replace: true
                });
            } else {
                setErrors({
                    general: response.message || "Admin login failed"
                });
            }

        } catch (error) {
    console.log("Error message:", error.message);
    console.log("Error response:", error.response);
    console.log("Error request:", error.request);

    if (error.response) {
        setErrors({
            general: error.response.data?.message || "Login failed"
        });
    } else {
        setErrors({
            general: error.message
        });
    }
} finally {
            setLoading(false);
        }
    };

    return (
        <div className="login_info">

            <div className="login_header">
                <img
                    src={blogslogo}
                    alt="Blogs Logo"
                    className="blogs_logo"
                />

                <img
                    src={wavingHand}
                    alt="Welcome"
                    className="waving_hand"
                />
            </div>

            <div className="login_container">

                <div className="login_welcome">
                    <h2>Welcome Admin!</h2>
                    <p>Login to access your admin dashboard</p>
                </div>

                <form onSubmit={handleLogin}>

                    {errors.general && (
                        <p className="error_message">
                            {errors.general}
                        </p>
                    )}

                    <div className="login_input">
                        <label htmlFor="email">
                            Username or Email
                        </label>

                        <input
                            id="email"
                            type="text"
                            placeholder="Enter admin username or email"
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);


                                setErrors(prev => ({
                                    ...prev,
                                    email: "",
                                    general: ""
                                }));
                            }}
                        />

                        {errors.email && (
                            <p className="error_message">
                                {errors.email}
                            </p>
                        )}
                    </div>

                    <div className="login_input">
                        <label htmlFor="password">Password</label>

                        <div className="password_input">
                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                placeholder="Enter admin password"
                                value={password}
                                onChange={(e) => {
                                    setPassword(e.target.value);
                                    setErrors(prev => ({
                                        ...prev,
                                        password: "",
                                        general: ""
                                    }));
                                }}
                            />

                            <span
                                className="password_toggle"
                                onClick={() =>
                                    setShowPassword(prev => !prev)
                                }
                            >
                                {showPassword ? <EyeOff /> : <Eye />}
                            </span>
                        </div>

                        {errors.password && (
                            <p className="error_message">
                                {errors.password}
                            </p>
                        )}
                    </div>

                    <button type="submit" disabled={loading}>
                        {loading ? "Logging in..." : "Admin Login"}
                    </button>

                </form>
            </div>
        </div>
    );
}

export default AdminLogin;
