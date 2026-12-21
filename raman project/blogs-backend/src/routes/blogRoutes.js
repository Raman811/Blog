import express from "express";
import verifyToken from "../middlewares/authMiddleware.js";
import upload from "../middlewares/uploadMiddleware.js";
import { addBlog } from "../controllers/blogController.js";
import { getMyBlog } from "../controllers/blogController.js";
import { getAllBlogs } from "../controllers/blogController.js";
import { deleteMyBlog } from "../controllers/blogController.js";
import { updateMyBlog } from "../controllers/blogController.js";
import { updateBlogBanStatus } from "../controllers/blogController.js";


const router = express.Router();

router.post("/addblog", verifyToken, upload.single("file"), addBlog);
router.get("/getmyblog", verifyToken, getMyBlog);
// router.get("/getallblogs", verifyToken, getAllBlogs);
router.get("/getallblogs", getAllBlogs);
router.delete("/deletemyblog/:blogId", verifyToken, deleteMyBlog);
router.patch("/updatemyblog/:blogId", verifyToken, updateMyBlog);
router.patch("/:blogId/ban", verifyToken, updateBlogBanStatus);


export default router;