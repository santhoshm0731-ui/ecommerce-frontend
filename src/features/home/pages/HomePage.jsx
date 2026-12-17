import HeroBanner from "../components/HeroBanner";
import CategorySection from "../components/CategorySection";
import FeaturedProducts from "../components/FeaturedProducts";
import { ArrowRight, Heart, PackageCheck, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import "../styles/HomePage.css";

function HomePage() {
    return (
        <main className="homepage">
            <HeroBanner />
            <section className="home-promises" aria-label="The Vasthraa approach">
                <div>
                    <Sparkles size={20} aria-hidden="true" />
                    <span>Considered everyday style</span>
                </div>
                <div>
                    <Heart size={20} aria-hidden="true" />
                    <span>For the whole family</span>
                </div>
                <div>
                    <PackageCheck size={20} aria-hidden="true" />
                    <span>Made to feel like you</span>
                </div>
            </section>
            <CategorySection />
            <FeaturedProducts />
            <section className="home-last-call">
                <div>
                    <span className="home-eyebrow">YOUR NEXT FAVOURITE</span>
                    <h2>Start with what feels right.</h2>
                    <p>Explore the full Vasthraa collection.</p>
                </div>
                <Link to="/products" className="home-button home-button--light">
                    Shop all styles
                    <ArrowRight size={17} aria-hidden="true" />
                </Link>
            </section>
        </main>
    );
}

export default HomePage;