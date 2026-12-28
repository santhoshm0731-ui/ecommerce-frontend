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
                <h2>Shop by category</h2>
            </div>
            <div className="home-category-grid">
                {categories.map((category) => (
                    <Link
                        key={category.id}
                        to={`/products?category=${category.id}`}
                        className="home-category-card"
                    >
                        <img src={category.image} alt="" loading="lazy" />
                        <div className="home-category-card__footer">
                            <h3>{category.name}</h3>
                            <ArrowUpRight size={21} aria-hidden="true" />
                        </div>
                    </Link>
                ))}
            </div>
        </section>
    );
}

export default CategorySection;