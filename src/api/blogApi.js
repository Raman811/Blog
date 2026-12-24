import axiosInstance from "./axiosInstance";

export const addBlog = async(blogData) => {
    const token = localStorage.getItem("token");

    const response = await axiosInstance.post(
        "/blogs/addblog",
        blogData, {
            headers: {
                Authorization: token,
            },
        }
    );

    return response.data;
};

export const getAllBlogs = async() => {
    const response = await axiosInstance.get("/blogs/getallblogs");
    return response.data;
};

export const getMyBlog = async() => {
    const token = localStorage.getItem("token");

    const response = await axiosInstance.get(
        "/blogs/getmyblog", {
            headers: {
                Authorization: token,
            },
        }
    );

    return response.data;
};

export const deleteMyBlog = async(blogId) => {
    const token = localStorage.getItem("token");

    const response = await axiosInstance.delete(
        `/blogs/deletemyblog/${blogId}`, {
            headers: {
                Authorization: token
            }
        }
    );

    return response.data;
};