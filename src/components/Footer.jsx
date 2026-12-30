import { ArrowUp, Clock, Mail, MessageCircle, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import title from "../assets/title.png";
import { policies } from "../features/policies/policies";
import { supportEmail } from "../shared/support";
import "../styles/Footer.css";

const supportPhone = "+91 63646 82217";
const phoneDigits = supportPhone.replace(/\D/g, "");

function FooterLink({ to, children, ...props }) {
    function handleClick(event) {
        if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
        window.scrollTo(0, 0);
    }

    return <Link to={to} onClick={handleClick} {...props}>{children}</Link>;
}

function Footer() {
    return (
        <footer className="site-footer">
            <div className="site-footer__inner">
                <div className="site-footer__columns">
                    <FooterLink to="/" className="site-footer__brand" aria-label="Vasthraa home">
                        <img src={title} alt="Vasthraa" />
                    </FooterLink>

                    <nav aria-labelledby="footer-shop">
                        <h2 id="footer-shop">Shop</h2>
                        <FooterLink to="/products">All products</FooterLink>
                        <FooterLink to="/products?category=2">Men</FooterLink>
                        <FooterLink to="/products?category=4">Women</FooterLink>
                        <FooterLink to="/products?category=3">Kids</FooterLink>
                    </nav>

                    <nav aria-labelledby="footer-account">
                        <h2 id="footer-account">Account</h2>
                        <FooterLink to="/account">My account</FooterLink>
                        <FooterLink to="/orders">My orders</FooterLink>
                        <FooterLink to="/wishlist">Wishlist</FooterLink>
                        <FooterLink to="/cart">Shopping bag</FooterLink>
                    </nav>

                    <section className="site-footer__support" id="customer-support">
                        <h2>Customer support</h2>
                        <address>
                            <a href={`mailto:${supportEmail}`}>
                                <Mail size={17} aria-hidden="true" />
                                {supportEmail}
                            </a>
                            <a href={`tel:+${phoneDigits}`}>
                                <Phone size={17} aria-hidden="true" />
                                {supportPhone}
                            </a>
                            <a href={`https://wa.me/${phoneDigits}`} target="_blank" rel="noopener noreferrer">
                                <MessageCircle size={17} aria-hidden="true" />
                                Chat on WhatsApp
                            </a>
                        </address>
                        <p>
                            <Clock size={17} aria-hidden="true" />
                            Daily, 10 AM – 10 PM IST
                        </p>
                    </section>
                </div>

                <div className="site-footer__bottom">
                    <small>© {new Date().getFullYear()} Vasthraa</small>
                    <nav aria-label="Store policies">
                        {policies.map(({ path, title }) => (
                            <FooterLink key={path} to={path}>{title}</FooterLink>
                        ))}
                    </nav>
                    <a href="#top" className="site-footer__top">
                        Back to top <ArrowUp size={16} aria-hidden="true" />
                    </a>
                </div>
            </div>
        </footer>
    );
}

export default Footer;
