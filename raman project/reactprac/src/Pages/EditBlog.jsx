import "./editblog.css";
import blogslogo from "../assets/Blogslogo.png";
import { useState } from "react";
import Footer from "../Component/Footer";
import { useNavigate } from "react-router-dom";

function EditBlog(){
const navigate = useNavigate();
const [user] = useState(() => {
return JSON.parse(localStorage.getItem("loggedInUser") || null);});
return (

<div className="edit_blog">

<div className="header">

								{/* Logo */}
								<div className="logo_img">
										<img src={blogslogo} alt="Logo" />
								</div>

								{/* Navigation Links */}
								<div className="header_links">
										<a href="/">Home</a>
										<a href="/myblogs">My Blogs</a>
										<a href="/contact">Contact Us</a>
										
										
<div className="user_profile">


{user ? (
  <span>{user.username}</span>
) : (
  <button className="editblogsign_in"
onClick={() => navigate("/login")}>Sign In</button>
)}


</div>
</div>
</div>

<div className="editblogdata"> 
<div className="editblog_container">

<h3> Edit Blog</h3>

 <label htmlFor="title">Title</label>
    <input
        type="text"
        id="title"
        name="title"
        placeholder="Write here"
      
    />

    <label htmlFor="description">Description</label>
    <textarea
        
        id="description"
				name="description"
        placeholder= " Write here"
        
    /><br>
</br>
   <label htmlFor="Upload Image">Upload Image</label>
    <input
        type="text"
        id="upload"
				name="upload"
        placeholder= "Upload here"
        
    /><br>
</br>

<button className="edit_button">Update</button>
</div>

</div>
{/* Footer */}
            <Footer /></div>)}

export default EditBlog;