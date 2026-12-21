
import "./blog.css";

import garbage from "../assets/garbage.png";

function Blog(props) {

    return (

        <div
            className="container"
            onClick={props.onClick}
        >

            {/* Profile Section */}
            <div className="container_profile">

                <img
                    src={props.profile}
                    alt={props.name}
                    className="profile_pic"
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
                    src={props.image}
                    alt="Blog"
                    className="container_pic"
                />

                <p className="blog_description">
                    {props.description}
                </p>

            </div>

        </div>

    );

}

export default Blog;
