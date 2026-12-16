import { Link } from "react-router-dom";

const categories = [
    { id: 1, name: "Men", slug: "men", image: "/images/men.png" },
    { id: 2, name: "Women", slug: "women", image: "/images/women.png" },
    { id: 3, name: "Kids", slug: "kids", image: "/images/kids.png" }
];

function CategorySection() {
    return (
        <section className="category-section">
            <div className="category-section__heading">
                <span>THE VASTHRAA EDIT</span>
                <h2>Find your fit</h2>
                <p>Distinctive styles for every generation.</p>
            </div>

            <div className="category-grid">
                {categories.map(category => (
                    <Link
                        key={category.id}
                        to={`/products?category=${category.slug}`}
                        className="category-card"
                    >
                        <img
                            src={category.image}
                            alt={`${category.name} fashion collection`}
                        />
                        <div className="category-card__content">
                            <span>EXPLORE COLLECTION</span>
                            <h3>{category.name}</h3>
                            <span className="category-card__action">
                                Discover <span aria-hidden="true">&rarr;</span>
                            </span>
                        </div>
                    </Link>
                ))}
            </div>
        </section>
    );
}

export default CategorySection;