import { useEffect, useState } from "react";
import { ArrowRight, Boxes, IndianRupee, PackageCheck, ShoppingCart } from "lucide-react";
import { Link } from "react-router-dom";
import { getAdminOrders, getAdminProducts, getAdminErrorMessage } from "../api/adminApi";

const money = value => Number(value || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
});

function AdminDashboardPage() {
    const [stats, setStats] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [retry, setRetry] = useState(0);

    useEffect(() => {
        let active = true;
        Promise.all([getAdminProducts({ page: 1 }), getAdminOrders()])
            .then(([products, orders]) => {
                if (!active) return;
                const ordersList = Array.isArray(orders) ? orders : [];
                setStats({
                    productCount: products.count ?? products.results?.length ?? 0,
                    orders: ordersList,
                    revenue: ordersList.reduce((total, order) =>
                        order.status !== "CANCELLED" ? total + Number(order.total_amount || 0) : total, 0)
                });
            })
            .catch(requestError => {
                if (active) setError(getAdminErrorMessage(requestError, "Could not load your store overview."));
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => { active = false; };
    }, [retry]);

    if (loading) return <div className="admin-state">Loading your store overview…</div>;
    if (error) {
        return (
            <section className="admin-state__panel" role="alert">
                <h1>Overview unavailable</h1><p>{error}</p>
                <button className="admin-button admin-button--secondary" onClick={() => { setError(""); setLoading(true); setRetry(value => value + 1); }}>Try again</button>
            </section>
        );
    }

    const orders = stats.orders;
    const cards = [
        { label: "Products in catalog", value: stats.productCount, icon: Boxes, tone: "sand" },
        { label: "All-time orders", value: orders.length, icon: ShoppingCart, tone: "blue" },
        { label: "Awaiting fulfillment", value: orders.filter(order => ["PENDING", "CONFIRMED"].includes(order.status)).length, icon: PackageCheck, tone: "green" },
        { label: "Order value", value: money(stats.revenue), icon: IndianRupee, tone: "rose" }
    ];
    const recentOrders = orders.slice(0, 5);

    return (
        <main className="admin-page">
            <div className="admin-page-heading">
                <div>
                    <p className="admin-eyebrow">YOUR STORE, AT A GLANCE</p>
                    <h1>Good day, {new Date().getHours() < 12 ? "let’s get started" : "here’s your overview"}</h1>
                    <p className="admin-page-heading__sub">A clear view of your catalog and recent orders.</p>
                </div>
                <Link className="admin-button admin-button--primary" to="/adminsanthosh/products">Manage products <ArrowRight size={16} /></Link>
            </div>

            <section className="admin-stat-grid" aria-label="Store statistics">
                {cards.map(({ label, value, icon: Icon, tone }) => (
                    <article className="admin-stat-card" key={label}>
                        <span className={`admin-stat-card__icon admin-stat-card__icon--${tone}`}><Icon size={19} /></span>
                        <p>{label}</p><strong>{value}</strong>
                    </article>
                ))}
            </section>

            <section className="admin-panel">
                <div className="admin-panel__heading">
                    <div><p className="admin-eyebrow">LATEST ACTIVITY</p><h2>Recent orders</h2></div>
                    <Link className="admin-link" to="/adminsanthosh/orders">View all orders <ArrowRight size={15} /></Link>
                </div>
                {recentOrders.length ? (
                    <div className="admin-table-wrap">
                        <table className="admin-table">
                            <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th></tr></thead>
                            <tbody>{recentOrders.map(order => (
                                <tr key={order.id}>
                                    <td><Link className="admin-table__primary" to="/adminsanthosh/orders">#{order.order_number}</Link></td>
                                    <td>{order.customer_email || order.customer_name || `Customer ${order.customer}`}</td>
                                    <td>{new Date(order.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</td>
                                    <td>{money(order.total_amount)}</td>
                                    <td><span className={`admin-status admin-status--${order.status.toLowerCase()}`}>{order.status}</span></td>
                                </tr>
                            ))}</tbody>
                        </table>
                    </div>
                ) : <div className="admin-empty">Your order activity will appear here.</div>}
            </section>
        </main>
    );
}

export default AdminDashboardPage;