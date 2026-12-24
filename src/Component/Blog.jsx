
import "./blog.css";

import garbage from "../assets/garbage.png";
import Kath from "../assets/Kath.jpg";

function Blog(props) {
    // Handle image loading errors
    const handleImageError = (event) => {
        console.error(
            "Image failed to load:",
            event.currentTarget.src
        );

        event.currentTarget.onerror = null;
        event.currentTarget.src = Kath;
    };

    return (
        <div
            className="container"
            onClick={props.onClick}
        >
            {/* Profile Section */}
            <div className="container_profile">

                <img
                    src={props.profile || Kath}
                    alt={props.name || "Profile"}
                    className="profile_pic"
                    onError={handleImageError}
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

                                if (props.onDelete) {
                                    props.onDelete();
                                }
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
                    src={props.image || Kath}
                    alt={props.title || "Blog"}
                    className="container_pic"
                    onError={handleImageError}
                />

                <p className="blog_description">
                    {props.description}
                </p>

            </div>

        </div>
    );
}

export default Blog;
