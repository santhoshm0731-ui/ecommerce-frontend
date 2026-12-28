import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import HeroBanner from "../components/HeroBanner";
import CategorySection from "../components/CategorySection";
import FeaturedProducts from "../components/FeaturedProducts";
import "../styles/HomePage.css";

function HomePage() {
    return (
        <main className="homepage">
            <HeroBanner />
            <CategorySection />
            <FeaturedProducts />
            <div className="home-last-call">
                <Link to="/products" className="text-action">
                    Browse the full collection
                    <ArrowRight size={17} aria-hidden="true" />
                </Link>
            </div>
        </main>
    );
}

export default HomePage;
