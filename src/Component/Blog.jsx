import "./blog.css";

import garbage from "../assets/garbage.png";
import Kath from "../assets/Kath.jpg";

const BACKEND_URL = (
    import.meta.env.VITE_API_URL || "http://localhost:4000/api"
).replace(/\/api\/?$/, "");

const getImageUrl = (image) => {
    if (!image || typeof image !== "string") {
        return Kath;
    }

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

function Blog(props) {
    return (
        <div
            className="container"
            onClick={props.onClick}
        >
            {/* Profile Section */}
            <div className="container_profile">

                <img
                    src={getImageUrl(props.profile)}
                    alt={props.name || "Profile"}
                    className="profile_pic"
                    onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src = Kath;
                    }}
                />

                <div className="profile_info">
                    <h3>{props.title}</h3>

                    <p className="profile_data">
                        Posted {props.time}. via {props.device}
                    </p>
                </div>

                {/* Delete Button */}
                {props.showDelete && (
                    <div className="blog_delete">

                        <button
                            type="button"
                            className="delete_button"
                            onClick={(event) => {
                                event.stopPropagation();
                                props.onDelete?.();
                            }}
                        >
                            <img
                                src={garbage}
                                alt="Delete"
                            />
                        </button>

                    </div>
                )}

            </div>

            {/* Blog Image and Description */}
            <div className="container_data">

                <img
                    src={getImageUrl(props.image)}
                    alt="Blog"
                    className="container_pic"
                    onError={(event) => {
                        console.error(
                            "Blog image failed:",
                            event.currentTarget.src
                        );

                        event.currentTarget.onerror = null;
                        event.currentTarget.src = Kath;
                    }}
                />

                <p className="blog_description">
                    {props.description}
                </p>

            </div>

        </div>
    );
}

export default Blog;