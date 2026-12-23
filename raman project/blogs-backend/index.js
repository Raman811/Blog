import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import connectDB from "./src/configs/db.config.js";
import userRoutes from "./src/routes/userRoutes.js";
import blogRoutes from "./src/routes/blogRoutes.js";
import adminRoutes from "./src/routes/adminRoutes.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;

app.use(cors({
    origin: [
        "http://localhost:5173",
        "http://localhost:5174",
        "https://blog-zjwg.netlify.app",
        "https://blog-ejpz.netlify.app"
    ],
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    credentials: true
}));

app.use(express.json());

app.use("/api/users", userRoutes);
app.use("/api/blogs", blogRoutes);
app.use("/api/admin", adminRoutes);
app.use("/uploads", express.static(path.join(process.cwd(), "public/uploads")));
app.get("/", (req, res) => {
    res.send("Hello World!");
});

await connectDB();

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});