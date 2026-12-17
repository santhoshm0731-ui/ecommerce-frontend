import { Link } from "react-router-dom";

function CategorySection() {
    const categories = [
        { id: 2, name: "Men", image: "/images/men.png" },
        { id: 4, name: "Women", image: "/images/women.png" },
        { id: 3, name: "Kids", image: "/images/kids.png" }
    ];

    return (
        <section className="category-section">
            <h2>Shop by Category</h2>

            <div className="category-grid">
                {categories.map((category) => (
                    <Link
                        key={category.id}
                        to={`/products?category=${category.id}`}
                        className="category-card"
                    >
                        <img
                            src={category.image}
                            alt={category.name}
                        />
                        <h3>{category.name}</h3>
                    </Link>
                ))}
            </div>
        </section>
    );
}

export default CategorySection;