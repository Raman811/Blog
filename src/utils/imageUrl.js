import Kath from "../assets/Kath.jpg";

// Use Render URL in production and localhost during local development.
const API_URL =
    import.meta.env.VITE_API_URL ||
    (
        import.meta.env.PROD ?
        "https://blog-backend-4zdo.onrender.com/api" :
        "http://localhost:4000/api");

const BACKEND_URL = API_URL
    .replace(/\/api\/?$/, "")
    .replace(/\/$/, "");

export const getImageUrl = (image) => {
    if (!image || typeof image !== "string") {
        return Kath;
    }

    image = image.trim();

    if (!image) {
        return Kath;
    }

    // Base64 images
    if (image.startsWith("data:")) {
        return image;
    }

    // Handle absolute URLs
    if (
        image.startsWith("http://") ||
        image.startsWith("https://")
    ) {
        try {
            const imageUrl = new URL(image);

            // Convert old localhost image URLs to the deployed backend.
            if (
                imageUrl.hostname === "localhost" ||
                imageUrl.hostname === "127.0.0.1"
            ) {
                return `${BACKEND_URL}${imageUrl.pathname}${imageUrl.search}`;
            }

            return image;
        } catch (error) {
            console.error("Invalid image URL:", image);
            return Kath;
        }
    }

    // Handle uploads/filename.jpg
    const imagePath = image.replace(/^\/+/, "");

    if (imagePath.startsWith("uploads/")) {
        return `${BACKEND_URL}/${imagePath}`;
    }

    // Handle filename.jpg
    return `${BACKEND_URL}/uploads/${imagePath}`;
};