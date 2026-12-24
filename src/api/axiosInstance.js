import axios from "axios";

const axiosInstance = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:4000/api",
    headers: {
        "Content-Type": "application/json"
    },
    timeout: 30000
});

export default axiosInstance;