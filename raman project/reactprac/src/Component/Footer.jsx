import Blogs from "../assets/Blogslogo.png";
import Location from "../assets/location.png";
import Phone from "../assets/phone.png";
import Email from "../assets/email.png";
import "./footer.css";
function Footer(){


return(
<div className="footer_info">
<div className="footer">
<div className="footer_left">
<img src={Blogs} alt="Logo"></img>
<p> Most developer friendly & highly <br></br>
customisable Admin Dashboard Template.</p></div>
<div className="footer_middle">
<h3>Company</h3><br></br>
<p>About us</p><br></br>
<p>Blogs</p></div>

<div className="footer_middle_right">
<h3>Quick Links</h3><br></br>
<p>Terms of Service</p><br></br>
<p>Policy Privacy</p><br></br>
<p>Get In Touch</p></div>


<div className="footer_right">
<h3>Contact<br></br>
Us</h3>
<div className="footer_right_links">
<img src={Email} alt="email"></img>
<p>info@companyname.com</p></div>
<div className="footer_right_links">
<img src={Phone} alt="phone"></img>
<p>(123)456-789</p></div>
<div className="footer_right_links">
<img src={Location} alt="location"></img>
<p>1234 Street Name, State, Zip Code</p></div>

</div>

</div>
<hr></hr>
<p>© 2026 Blogs, All rights reserved</p>
</div>);
}

export default Footer;