import axiosInstance from "./axiosInstance";

// SIGNUP API
export const signupUser = async(userData) => {

    const response = await axiosInstance.post(
        "/users/signup",
        userData
    );

    return response.data;
};


export const loginUser = async(loginData) => {
    const response = await axiosInstance.post(
        "/users/login",
        loginData
    );

    return response.data;
};



export const getProfile = async() => {
    const token = localStorage.getItem("token");

    const response = await axiosInstance.get(
        "/users/getprofile", {
            headers: {
                Authorization: token
            }
        });

    return response.data;
};

export const updateProfileImage = async(formData) => {
    const response = await axiosInstance.put(
        "/users/updateprofileimage",
        formData, {
            headers: {
                Authorization: localStorage.getItem("token")
            }
        }
    );

    return response.data;
};

// FORGOT PASSWORD API
export const forgotPasswordUser = async(email) => {
    const response = await axiosInstance.post(
        "/users/forgotpasswordurl", { email }
    );

    return response.data;
};