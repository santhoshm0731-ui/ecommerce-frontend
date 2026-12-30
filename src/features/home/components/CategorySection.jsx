import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { homeCategories } from "../categories";

function CategorySection() {
    return (
        <section className="home-categories" id="home-categories">
            <div className="home-section-heading">
                <h2>Shop by category</h2>
            </div>
            <div className="home-category-grid">
                {homeCategories.map((category) => (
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
