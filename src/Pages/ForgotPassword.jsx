// import "./forgotpassword.css";
// import { useState } from "react";
// import blogslogo from "../assets/Blogslogo.png";

// function ForgotPassword() {
//     const [email, setEmail] = useState("");

//     const handleSubmit = () => {
//         if (email.trim() === "") {
//             alert("Email is required");
//             return;
//         }

//         if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
//             alert("Please enter a valid email");
//             return;
//         }

//         alert("Email submitted successfully");
//     };

//     return (
//         <div className="forgot_info">

//             <div className="logo_img">
//                 <img src={blogslogo} alt="Logo" />
//             </div>

//             <div className="header">
//                 <h3>Forgot Password</h3>
//             </div>

//             <div className="header_data">
//                 <p>Please enter your email</p>
//             </div>

//             <div className="email_info">
//                 <p>Email</p>
//                 <input
//                     type="email"
//                     placeholder="Enter your email"
//                     value={email}
//                     onChange={(e) => setEmail(e.target.value)}
//                 />
//             </div>

//             <button
//                 type="button"
//                 className="send_btn"
//                 onClick={handleSubmit}
//             >
//                 Send
//             </button>

//         </div>
//     );
// }

// export default ForgotPassword;



import "./forgotpassword.css";
import { useState } from "react";
import blogslogo from "../assets/Blogslogo.png";
import { forgotPasswordUser } from "../api/userApi.js";

function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [emailError, setEmailError] = useState("");
    const [loading, setLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");

    const handleSubmit = async () => {
        setEmailError("");
        setSuccessMessage("");

        const trimmedEmail = email.trim().toLowerCase();

        // Email validation
        if (trimmedEmail === "") {
            setEmailError("Email is required");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
            setEmailError("Please enter a valid email");
            return;
        }

        try {
            setLoading(true);

            // Call backend API
            const response = await forgotPasswordUser(trimmedEmail);

            console.log("Forgot Password Response:", response);

            setSuccessMessage(
                response.message || "Password reset link sent successfully!"
            );

            setEmail("");

        } catch (error) {
            console.error(
                "Forgot Password Error:",
                error.response?.data || error.message
            );

            setEmailError(
                error.response?.data?.message ||
                "Unable to send reset link. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="forgot_info">

            {/* Logo */}
            <div className="logo_img">
                <img src={blogslogo} alt="Logo" />
            </div>

            {/* Header */}
            <div className="header">
                <h3>Forgot Password</h3>
            </div>

            <div className="header_data">
                <p>Please enter your email</p>
            </div>

            {/* Email */}
            <div className="email_info">
                <p>Email</p>

                <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => {
                        setEmail(e.target.value);
                        setEmailError("");
                        setSuccessMessage("");
                    }}
                />
            </div>

            {emailError && (
                <p className="error_message">
                    {emailError}
                </p>
            )}

            {successMessage && (
                <p className="success_message">
                    {successMessage}
                </p>
            )}

            {/* Submit Button */}
            <button
                type="button"
                className="send_btn"
                onClick={handleSubmit}
                disabled={loading}
            >
                {loading ? "Sending..." : "Send"}
            </button>

        </div>
    );
}

export default ForgotPassword;
