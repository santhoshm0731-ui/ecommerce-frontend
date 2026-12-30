import { useEffect, useState } from "react";
import { preload } from "react-dom";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import HeroBanner from "../components/HeroBanner";
import CategorySection from "../components/CategorySection";
import FeaturedProducts from "../components/FeaturedProducts";
import CollectionStatus from "../components/CollectionStatus";
import { getProducts } from "../../products/api/productApi";
import { homeCategories } from "../categories";
import "../styles/HomePage.css";

async function loadCategory({ id }, signal) {
    const { results } = await getProducts({ category: id, page_size: 2 }, signal);
    const active = results.filter(product => product.is_active).slice(0, 2);
    if (active.some(product => !Array.isArray(product.images) || !Array.isArray(product.variants))) {
        throw new Error("Incomplete featured product");
    }
    return active;
}

function HomePage() {
    const [attempt, setAttempt] = useState(0);
    const [collection, setCollection] = useState({ status: "loading" });

    // Start the hero download alongside the product requests.
    preload("/images/banner.png", { as: "image", fetchPriority: "high" });

    function retry() {
        setCollection({ status: "loading" });
        setAttempt(previous => previous + 1);
    }

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;
        const slowTimer = setTimeout(() => setCollection({ status: "slow" }), 10000);

        function offline() {
            controller.abort();
            setCollection({ status: "offline" });
        }

        function stopWaiting() {
            clearTimeout(slowTimer);
            window.removeEventListener("offline", offline);
        }

        async function loadCollection() {
            try {
                if (!navigator.onLine) return offline();
                const groups = await Promise.all(homeCategories.map(category => loadCategory(category, signal)));
                if (signal.aborted) return;
                const products = groups.flat();
                setCollection({ status: products.length ? "ready" : "empty", products });
            } catch {
                if (signal.aborted) return;
                controller.abort();
                setCollection({ status: navigator.onLine ? "error" : "offline" });
            } finally {
                stopWaiting();
            }
        }

        window.addEventListener("offline", offline);
        loadCollection();
        return () => {
            stopWaiting();
            controller.abort();
        };
    }, [attempt]);

    if (collection.status !== "ready") {
        return <CollectionStatus status={collection.status} onRetry={retry} />;
    }

    return (
        <main className="homepage">
            <HeroBanner />
            <CategorySection />
            <FeaturedProducts products={collection.products} />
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
