
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import AdminDashboard from "./Pages/AdminDashboard";
import AdminLogin from "./Pages/AdminLogin";
import ViewUser from "./Pages/ViewUser";
import ViewBlog from "./Pages/ViewBlog";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route
                    path="/"
                    element={<Navigate to="/adminlogin" replace />}
                />

                <Route
                    path="/adminlogin"
                    element={<AdminLogin />}
                />

                <Route
                    path="/admindashboard"
                    element={<AdminDashboard />}
                />

<Route path="/admindashboard/users" element={<AdminDashboard />} />

<Route path="/admindashboard/blogs" element={<AdminDashboard />} />
<Route path="/admindashboard/users/viewuser/:userId" 
element = {<ViewUser/>}
/>

<Route path="/admindashboard/blogs/viewblog/:blogId" 
element = {<ViewBlog/>}
/>
{/* <Route
    path="/admindashboard/viewuser/:userId"
    element={<ViewUser />}
/>

<Route
    path="/admindashboard/viewblog/:blogId"
    element={<ViewBlog />}
/> */}
            </Routes>
        </BrowserRouter>
    );
}

export default App;
