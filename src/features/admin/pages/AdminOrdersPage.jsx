import { useEffect, useMemo, useState } from "react";
import { RefreshCw, Search } from "lucide-react";
import { getAdminOrders, getAdminErrorMessage, updateAdminOrderStatus } from "../api/adminApi";

const statusOptions = {
    CONFIRMED: ["SHIPPED"],
    SHIPPED: ["DELIVERED"],
    PENDING: [],
    DELIVERED: [],
    CANCELLED: []
};

const money = value => Number(value || 0).toLocaleString("en-IN", { style: "currency", currency: "INR" });

function AdminOrdersPage() {
    const [orders, setOrders] = useState([]);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [updatingId, setUpdatingId] = useState(null);
    const [retry, setRetry] = useState(0);

    useEffect(() => {
        let active = true;
        getAdminOrders()
            .then(data => {
                if (!Array.isArray(data)) throw new Error("The server returned an invalid orders list.");
                if (active) setOrders(data);
            })
            .catch(requestError => {
                if (active) setError(getAdminErrorMessage(requestError, "Could not load orders."));
            })
            .finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, [retry]);

    const filteredOrders = useMemo(() => orders.filter(order => {
        const matchesStatus = statusFilter === "ALL" || order.status === statusFilter;
        const query = search.trim().toLowerCase();
        const matchesSearch = !query || [order.order_number, order.customer_email, order.customer_name, order.customer]
            .some(value => String(value ?? "").toLowerCase().includes(query));
        return matchesStatus && matchesSearch;
    }), [orders, search, statusFilter]);

    async function changeStatus(order, status) {
        setUpdatingId(order.id);
        setError("");
        setNotice("");
        try {
            const updated = await updateAdminOrderStatus(order.id, status);
            setOrders(current => current.map(item => item.id === order.id ? { ...item, ...updated } : item));
            setNotice(`Order #${order.order_number} marked ${status.toLowerCase()}.`);
        } catch (requestError) {
            setError(getAdminErrorMessage(requestError, "Could not update this order."));
        } finally {
            setUpdatingId(null);
        }
    }

    return (
        <main className="admin-page">
            <div className="admin-page-heading">
                <div><p className="admin-eyebrow">FULFILLMENT</p><h1>Orders</h1><p className="admin-page-heading__sub">Review order details and move shipments through their next stage.</p></div>
                <button className="admin-button admin-button--secondary" onClick={() => {
                    setLoading(true);
                    setError("");
                    setRetry(value => value + 1);
                }} disabled={loading}>
                    <RefreshCw size={16} /> Refresh
                </button>
            </div>

            <section className="admin-panel">
                <div className="admin-toolbar">
                    <label className="admin-search"><Search size={17} /><span className="admin-sr-only">Search orders</span><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search order or customer" /></label>
                    <label className="admin-select-label">Status
                        <select value={statusFilter} onChange={event => setStatusFilter(event.target.value)}>
                            {["ALL", "PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"].map(status => <option key={status} value={status}>{status === "ALL" ? "All statuses" : status}</option>)}
                        </select>
                    </label>
                    <span className="admin-toolbar__count">{filteredOrders.length} orders</span>
                </div>

                {error && <div className="admin-alert" role="alert">{error}</div>}
                {notice && <div className="admin-notice" role="status">{notice}</div>}
                {loading ? <div className="admin-empty">Loading orders…</div> : filteredOrders.length ? (
                    <div className="admin-table-wrap">
                        <table className="admin-table">
                            <thead><tr><th>Order</th><th>Customer</th><th>Placed</th><th>Payment</th><th>Total</th><th>Status</th><th>Next step</th></tr></thead>
                            <tbody>{filteredOrders.map(order => {
                                const nextStatuses = statusOptions[order.status] ?? [];
                                return (
                                    <tr key={order.id}>
                                        <td><span className="admin-table__primary">#{order.order_number}</span></td>
                                        <td>{order.customer_email || order.customer_name || `Customer ${order.customer}`}</td>
                                        <td>{new Date(order.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</td>
                                        <td>{order.payment_method === "COD" ? "Cash on delivery" : "Online"}</td>
                                        <td>{money(order.total_amount)}</td>
                                        <td><span className={`admin-status admin-status--${order.status.toLowerCase()}`}>{order.status}</span></td>
                                        <td>{nextStatuses.length ? <button className="admin-button admin-button--small" disabled={updatingId === order.id} onClick={() => changeStatus(order, nextStatuses[0])}>{updatingId === order.id ? "Saving…" : `Mark ${nextStatuses[0].toLowerCase()}`}</button> : <span className="admin-muted">—</span>}</td>
                                    </tr>
                                );
                            })}</tbody>
                        </table>
                    </div>
                ) : <div className="admin-empty">{error ? "Orders could not be loaded." : orders.length ? "No orders match those filters." : "No orders have been placed yet."}</div>}
            </section>
        </main>
    );
}

export default AdminOrdersPage;