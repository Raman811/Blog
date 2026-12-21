import axiosInstance from "./axiosInstance";



// Admin login API
export const adminLogin = async(adminData) => {
    const response = await axiosInstance.post(
        "/admin/adminlogin",
        adminData
    );

    return response.data;
};

// Get total users and blogs count for Admin Dashboard
export const getDashboardCounts = async () => {
    const token = localStorage.getItem("token");

    const response = await axiosInstance.get(
        "/admin/getDashboardCounts",
        {
            headers: {
                Authorization: token
            }
        }
    );

    return response.data;
};



// Get users with backend search and status filtering
export const getAllUsers = async (search = "", status = "all") => {
    const token = localStorage.getItem("token");

    const response = await axiosInstance.get(
        "/admin/users",
        {
            params: {
                search: search,
                status: status
            },
            headers: {
                Authorization: token
            }
        }
    );

    return response.data;
};


export const getUserById = async (userId) => {

    const token = localStorage.getItem("token");

    const response = await axiosInstance.post(
        "/admin/users/viewuser",
        {
            userId: userId
        },
        {
            headers: {
                Authorization: token
            }
        }
    );

    return response.data;
};

export const updateUserSuspension = async (userId, isSuspended) => {

    const token = localStorage.getItem("token");

    const response = await axiosInstance.patch(
        `/admin/users/${userId}/suspend`,

        {
            isSuspended: isSuspended
        },

        {
            headers: {
                Authorization: token
            }
        }
    );

    return response.data;
};

export const getAllBlogs = async () => {
    const token = localStorage.getItem("token");

    const response = await axiosInstance.get("/blogs/getallblogs", {
        headers: {
            Authorization: token
        }
    });

    return response.data;
};

// Get all blogs for Admin Dashboard, including banned blogs

export const getAllBlogsAdmin = async (search = "", status = "all") => {
    const token = localStorage.getItem("token");

    const response = await axiosInstance.get("/admin/blogs", {
        params: {
            search,
            status
        },
        headers: {
            Authorization: token
        }
    });

    return response.data;
};


// Get individual blog details
// Get individual blog details
export const getBlogById = async (blogId) => {

    const token = localStorage.getItem("token");

    const response = await axiosInstance.post(
        "/admin/blogs/viewblog",
        {
            blogId: blogId
        },
        {
            headers: {
                Authorization: token
            }
        }
    );

    return response.data;
};



// Update Blog Ban Status API
// Ban or Unban Blog
export const updateBlogBanStatus = async (blogId, isBanned) => {
    const token = localStorage.getItem("token");

    const response = await axiosInstance.patch(
        `/admin/blogs/${blogId}/ban`,
        {
            isBanned: isBanned
        },
        {
            headers: {
                Authorization: token
            }
        }
    );

    return response.data;
};
// Delete Blog API

export const deleteBlog = async (blogId) => {
    const token = localStorage.getItem("token");

    const response = await axiosInstance.delete(
        `/admin/blogs/${blogId}`,
        {
            headers: {
                Authorization: token
            }
        }
    );

    return response.data;
};
