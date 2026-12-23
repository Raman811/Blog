import axios from "axios";

const axiosInstance = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:4000/api",
    timeout: 10000,
});

console.log("Axios Base URL:", axiosInstance.defaults.baseURL);

export default axiosInstance;