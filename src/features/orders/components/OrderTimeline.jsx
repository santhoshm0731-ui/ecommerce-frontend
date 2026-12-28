const ORDER_STEPS = [
    { status: "CONFIRMED", label: "Order confirmed" },
    { status: "PROCESSING", label: "Processing" },
    { status: "SHIPPED", label: "Shipped" },
    { status: "DELIVERED", label: "Delivered" },
];

const OrderTimeline = ({ status }) => {
    if (status === "CANCELLED") {
        return (
            <div className="order-timeline-cancelled">
                <h3>Order cancelled</h3>
                <p>This order will not be delivered.</p>
            </div>
        );
    }

    if (status === "PENDING") {
        return (
            <div className="order-timeline-pending">
                <h3>Order pending</h3>
                <p>Your order is awaiting confirmation.</p>
            </div>
        );
    }

    const currentIndex = ORDER_STEPS.findIndex(
        (step) => step.status === status
    );

    if (currentIndex === -1) {
        return <p>Tracking information is unavailable.</p>;
    }

    return (
        <div className="order-timeline">

            {ORDER_STEPS.map((step, index) => {
                const completed = index < currentIndex;
                const current = index === currentIndex;

                return (
                    <div
                        key={step.status}
                        className={`order-timeline-step ${
                            completed ? "completed" : ""
                        } ${current ? "current" : ""}`}
                        aria-current={current ? "step" : undefined}
                    >
                        <div className="order-timeline-dot">
                            {completed ||
                            (current && status === "DELIVERED")
                                ? "✓"
                                : index + 1}
                        </div>

                        <div className="order-timeline-content">
                            <h4>{step.label}</h4>

                            <span>
                                {completed ||
                                (current && status === "DELIVERED")
                                    ? "Completed"
                                    : current
                                        ? "Current status"
                                        : "Upcoming"}
                            </span>
                        </div>
                    </div>
                );
            })}

        </div>
    );
};

export default OrderTimeline;