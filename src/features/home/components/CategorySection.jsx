import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

function CategorySection() {
    const categories = [
        { id: 2, name: "Men", image: "/images/men.png" },
        { id: 4, name: "Women", image: "/images/women.png" },
        { id: 3, name: "Kids", image: "/images/kids.png" }
    ];

    return (
        <section className="home-categories" id="home-categories">
            <div className="home-section-heading">
                <div>
                    <span className="home-eyebrow">
                        MADE FOR YOUR EVERYDAY
                    </span>
                    <h2>Find your kind of style.</h2>
                </div>
                <p>
                    Good outfits start with pieces that feel like you.
                    Explore the collections.
                </p>
            </div>

            <div className="home-category-grid">
                {categories.map((category) => (
                    <Link
                        key={category.id}
                        to={`/products?category=${category.id}`}
                        className="home-category-card"
                    >
                        <div className="home-category-card__image">
                            <img src={category.image} alt="" loading="lazy" />
                            <span className="home-category-card__tag">
                                DISCOVER
                            </span>
                        </div>
                        <div className="home-category-card__footer">
                            <div>
                                <span>THE COLLECTION</span>
                                <h3>{category.name}</h3>
                            </div>
                            <ArrowUpRight size={21} aria-hidden="true" />
                        </div>
                    </Link>
                ))}
            </div>
        </section>
    );
}

export default CategorySection;