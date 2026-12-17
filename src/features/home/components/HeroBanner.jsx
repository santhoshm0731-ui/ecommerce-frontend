import { Link } from "react-router-dom";
import { ArrowDown, ArrowRight } from "lucide-react";

function HeroBanner() {
    return (
        <section className="home-hero">
            <div className="home-hero__copy">
                <span className="home-eyebrow">
                    <span className="home-eyebrow__line" />
                    THE VASTHRAA EDIT
                </span>
                <h1>
                    A little more
                    <em> you.</em>
                </h1>
                <p>
                    Everyday pieces, thoughtfully picked for every side of
                    your story.
                </p>
                <div className="home-hero__actions">
                    <Link to="/products" className="home-button">
                        Explore the collection
                        <ArrowRight size={17} aria-hidden="true" />
                    </Link>
                    <a className="home-text-link" href="#home-categories">
                        Find your fit
                        <ArrowDown size={15} aria-hidden="true" />
                    </a>
                </div>
                <div className="home-hero__note">
                    <span>MEN</span>
                    <i />
                    <span>WOMEN</span>
                    <i />
                    <span>KIDS</span>
                </div>
            </div>
            <div className="home-hero__visual">
                <img
                    src="/images/banner.png"
                    alt="A family sharing a moment in relaxed Vasthraa styles"
                    fetchPriority="high"
                />
                <div className="home-hero__stamp">
                    <span>STYLE FOR</span>
                    <strong>Every chapter</strong>
                </div>
            </div>
        </section>
    );
}

export default HeroBanner;