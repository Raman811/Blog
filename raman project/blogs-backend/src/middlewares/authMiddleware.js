import jwt from "jsonwebtoken";
import User from "../models/userModel.js";

const verifyToken = async(req, res, next) => {
    try {
        const token = req.headers.authorization;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Token is required"
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const userId = decoded.id;

        const user = await User.findById(userId);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User not found"
            });
        }

        // Check whether the user is suspended
        if (user.isSuspended) {
            return res.status(403).json({
                success: false,
                message: "Your account has been suspended. Please contact the administrator."
            });
        }

        req.user = user;

        next();

    } catch (error) {
        console.error("Verify Token Error:", error);

        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
};

export default verifyToken;