import express from "express";
import { signup, login, getProfile } from "../controllers/userController.js";
import verifyToken from "../middlewares/authMiddleware.js";
import upload from "../middlewares/uploadMiddleware.js";
import { updateProfileImage } from "../controllers/userController.js";
// import {
//     forgotPassword,
//     verifyOTP,
//     resetPassword
// } from "../controllers/userController.js";
import { forgotPasswordUrl } from "../controllers/userController.js";
import { resetPasswordUrl } from "../controllers/userController.js";
const router = express.Router();

router.post("/signup", upload.single("profileImage"), signup);

router.post("/login", login);

router.get("/getprofile", verifyToken, getProfile);
router.put(
    "/updateprofileimage",
    verifyToken,
    upload.single("profileImage"),
    updateProfileImage
);

//router.post("/forgotpassword", forgotPassword);
router.post("/forgotpasswordurl", forgotPasswordUrl);
//router.post("/verifyotp", verifyOTP);
//router.post("/resetpassword", resetPassword);
router.post("/resetpasswordurl", resetPasswordUrl);



export default router;