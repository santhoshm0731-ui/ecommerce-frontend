import { Link } from "react-router-dom";
import { ArrowDown, ArrowRight } from "lucide-react";

function HeroBanner() {
    return (
        <section className="home-hero">
            <div className="home-hero__copy">
                <h1>Everyday wear for the family</h1>
                <p>Shop clothing for men, women and kids.</p>
                <div className="home-hero__actions">
                    <Link to="/products" className="button button--primary">
                        Shop all styles
                        <ArrowRight size={17} aria-hidden="true" />
                    </Link>
                    <a className="text-action" href="#home-categories">
                        Categories
                        <ArrowDown size={16} aria-hidden="true" />
                    </a>
                </div>
            </div>
            <div className="home-hero__visual">
                <img
                    src="/images/banner.png"
                    alt="A family in relaxed shirts, a green top and a pleated skirt"
                    fetchPriority="high"
                />
            </div>
        </section>
    );
}

export default HeroBanner;
