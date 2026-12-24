import { BrowserRouter, Routes, Route } from "react-router-dom";
import Signup from "./Pages/Signup";
import Login from "./Pages/Login";
import ForgotPassword from "./Pages/ForgotPassword";
import HomePage from "./Pages/HomePage";
import MyBlogs from "./Pages/Myblogs";
import Footer from "./Component/Footer";
import SingleBlogPage from "./Pages/SingleBlogPage";
import AddBlog from "./Pages/AddBlog";
import MyProfile from "./Pages/MyProfile";
import EditBlog from "./Pages/EditBlog";

function App() {
  return (
    <BrowserRouter>
            <Routes>
                <Route path="/signup" element={<Signup />} />
                <Route path="/login" element={<Login />} />
<Route path="/forgotpassword" element ={<ForgotPassword/>}/>
<Route path="/homepage" element = {<HomePage/>}/>
<Route path="/" element = {<HomePage/>}/>
<Route path="/myblogs" element = {<MyBlogs/>}/>
<Route path="/footer" element = {<Footer/>}/>
<Route path="/singleblogpage/:id" element = {<SingleBlogPage/>}/>
<Route path="/addblog" element = {<AddBlog/>}/>
<Route path="/myprofile" element = {<MyProfile/>}/>
<Route path="/editblog" element = {<EditBlog />}/>
            </Routes>
        </BrowserRouter>
   );
 }

 export default App;
