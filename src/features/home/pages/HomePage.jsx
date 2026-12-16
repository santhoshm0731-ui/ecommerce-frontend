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
        </main>
    );
}

export default HomePage;