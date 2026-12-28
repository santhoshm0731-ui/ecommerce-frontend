import { Package } from "lucide-react";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { getOrders } from "../api/orderApi";
import OrderCard from "../components/OrderCard";

import "../styles/Orders.css";

const ORDER_FILTERS = [
    { value: "ALL", label: "All orders" },
    { value: "PENDING", label: "Pending" },
    { value: "CONFIRMED", label: "Confirmed" },
    { value: "PROCESSING", label: "Processing" },
    { value: "SHIPPED", label: "Shipped" },
    { value: "DELIVERED", label: "Delivered" },
    { value: "CANCELLED", label: "Cancelled" },
];

const OrdersPage = () => {
    const navigate = useNavigate();

    const [orders, setOrders] = useState([]);
    const [selectedStatus, setSelectedStatus] = useState("ALL");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        let active = true;

        const loadOrders = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await getOrders();

                const orderList = data.results ?? data;

                if (!Array.isArray(orderList)) {
                    throw new Error("Invalid order response.");
                }

                if (active) {
                    setOrders(orderList);
                }

            } catch {
                if (active) {
                    setError("Unable to load your orders.");
                }

            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadOrders();

        return () => {
            active = false;
        };
    }, [reloadKey]);

    // Filter orders

    const filteredOrders =
        selectedStatus === "ALL"
            ? orders
            : orders.filter(
                (order) => order.status === selectedStatus
            );

    // Loading state

    if (loading) {
        return (
            <div className="orders-message">
                Loading your orders...
            </div>
        );
    }

    // Error state

    if (error) {
        return (
            <div className="orders-message">

                <h2>Unable to load orders</h2>

                <p>{error}</p>

                <button
                    className="button button--primary orders-primary-btn"
                    onClick={() =>
                        setReloadKey((previous) => previous + 1)
                    }
                >
                    Try again
                </button>

            </div>
        );
    }

    return (
        <main className="orders-page">

            <div className="orders-page-heading">

                <p>Account / My orders</p>

                <h1>My orders</h1>

                <span>
                    Track deliveries and review past orders.
                </span>

            </div>

            {orders.length === 0 ? (

                <section className="orders-empty">

                    <div className="orders-empty-icon">
                        <Package size={32} strokeWidth={1.5} aria-hidden="true" />
                    </div>

                    <h2>No orders yet</h2>

                    <p>
                        Your orders will appear here once
                        you complete your first purchase.
                    </p>

                    <button
                        className="button button--primary orders-primary-btn"
                        onClick={() => navigate("/")}
                    >
                        Start shopping
                    </button>

                </section>

            ) : (

                <>

                    <div className="orders-filters">

                        {ORDER_FILTERS.map((filter) => (
                            <button
                                key={filter.value}
                                type="button"
                                aria-pressed={
                                    selectedStatus === filter.value
                                }
                                className={`orders-filter-btn ${
                                    selectedStatus === filter.value
                                        ? "active"
                                        : ""
                                }`}
                                onClick={() =>
                                    setSelectedStatus(filter.value)
                                }
                            >
                                {filter.label}
                            </button>
                        ))}

                    </div>

                    <p className="orders-result-count">
                        Showing {filteredOrders.length}{" "}
                        {filteredOrders.length === 1
                            ? "order"
                            : "orders"}
                    </p>

                    {filteredOrders.length === 0 ? (

                        <section className="orders-empty">

                            <h2>No matching orders</h2>

                            <p>
                                There are no orders with
                                the selected status.
                            </p>

                            <button
                                className="button orders-secondary-btn"
                                onClick={() =>
                                    setSelectedStatus("ALL")
                                }
                            >
                                View all orders
                            </button>

                        </section>

                    ) : (

                        <div className="orders-list">

                            {filteredOrders.map((order) => (
                                <OrderCard
                                    key={order.id}
                                    order={order}
                                />
                            ))}

                        </div>

                    )}

                </>

            )}

        </main>
    );
};

export default OrdersPage;
