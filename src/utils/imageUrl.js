import Kath from "../assets/Kath.jpg";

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

    if (!image) return Kath;

    if (image.startsWith("data:")) {
        return image;
    }

    if (
        image.startsWith("http://") ||
        image.startsWith("https://")
    ) {
        try {
            const imageUrl = new URL(image);

            if (
                imageUrl.hostname === "localhost" ||
                imageUrl.hostname === "127.0.0.1"
            ) {
                return `${BACKEND_URL}${imageUrl.pathname}${imageUrl.search}`;
            }

            return image;
        } catch {
            return Kath;
        }
    }

    const imagePath = image.replace(/^\/+/, "");

    if (imagePath.startsWith("uploads/")) {
        return `${BACKEND_URL}/${imagePath}`;
    }

    return `${BACKEND_URL}/uploads/${imagePath}`;
};