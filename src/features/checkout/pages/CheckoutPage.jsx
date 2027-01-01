
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useCart } from "../../cart/hooks/useCart";
import { getAddresses } from "../../accounts/api/addressApi";

import useCheckout from "../hooks/useCheckout";

import AddressSelection from "../components/AddressSelection";
import OrderReview from "../components/OrderReview";
import PaymentMethod from "../components/PaymentMethod";
import CheckoutSummary from "../components/CheckoutSummary";
import PendingCheckout from "../components/PendingCheckout";
import LoadError from "../../../components/LoadError";

import "../styles/Checkout.css";

const CheckoutPage = () => {
    const navigate = useNavigate();

    const {
        items,
        cartCount,
        cartTotal,
        loading: cartLoading,
        error: cartError,
        retryCart,
    } = useCart();

    const {
        placeOrder,
        resumePayment,
        checkPaymentStatus,
        recoverCheckout,
        processing: checkoutProcessing,
        error: checkoutError,
        createdOrder,
        checkoutSession,
        submissionUncertain,
    } = useCheckout();

    const [addresses, setAddresses] = useState([]);
    const [selectedAddressId, setSelectedAddressId] = useState(null);
    const [paymentMethod, setPaymentMethod] = useState("");

    const [loading, setLoading] = useState(true);
    const [recovering, setRecovering] = useState(true);
    const [error, setError] = useState(null);
    const [addressAttempt, setAddressAttempt] = useState(0);

    const [checkoutSnapshot, setCheckoutSnapshot] = useState(null);

    const recoveryStartedRef = useRef(false);

    // Load delivery addresses

    useEffect(() => {
        let active = true;

        const loadAddresses = async () => {
            try {
                setLoading(true);
                setError(null);

                const data = await getAddresses();

                const addressList = data.results ?? data;

                if (!active) return;

                setAddresses(addressList);

                const defaultAddress = addressList.find(
                    (address) => address.is_default
                );

                setSelectedAddressId(
                    defaultAddress?.id ??
                    addressList[0]?.id ??
                    null
                );

            } catch (err) {
                if (active) {
                    setError(err);
                }

            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadAddresses();

        return () => {
            active = false;
        };
    }, [addressAttempt]);

    // Recover existing checkout on page load

    useEffect(() => {
        if (recoveryStartedRef.current) return;

        recoveryStartedRef.current = true;

        const initializeCheckout = async () => {
            try {
                setRecovering(true);

                await recoverCheckout();

            } finally {
                setRecovering(false);
            }
        };

        initializeCheckout();
    }, [recoverCheckout]);

    // Navigate only after actual order creation

    useEffect(() => {
        if (!createdOrder?.order_id) return;

        navigate(
            `/orders/${createdOrder.order_id}/confirmation`,
            {
                replace: true,
            }
        );
    }, [createdOrder, navigate]);

    // Checkout eligibility

    const checkoutLocked =
        checkoutProcessing ||
        recovering ||
        Boolean(checkoutSession) ||
        Boolean(createdOrder) ||
        submissionUncertain;

    const canPlaceOrder =
        selectedAddressId !== null &&
        addresses.some(
            (address) => address.id === selectedAddressId
        ) &&
        ["COD", "ONLINE"].includes(paymentMethod) &&
        items.length > 0 &&
        !cartLoading &&
        !loading &&
        !cartError &&
        !error &&
        !checkoutLocked;

    // Add delivery address

    const handleAddAddress = () => {
        navigate("/account", {
            state: {
                from: "/checkout",
            },
        });
    };

    // Submit checkout

    const handlePlaceOrder = async () => {
        if (!canPlaceOrder) return;

        setCheckoutSnapshot({
            items: [...items],
            cartCount,
            cartTotal,
        });

        await placeOrder(
            selectedAddressId,
            paymentMethod
        );

        setCheckoutSnapshot(null);
    };

    // Resume online payment

    const handleResumePayment = async () => {
        await resumePayment();
    };

    // Retrieve latest checkout status

    const handleCheckPaymentStatus = async () => {
        await checkPaymentStatus();
    };

    // Recover checkout after uncertain request

    const handleRecoverCheckout = async () => {
        await recoverCheckout();
    };

    // Loading state

    if (recovering) {
        return (
            <div className="checkout-message">
                Checking existing checkout...
            </div>
        );
    }

    // Actual order created

    if (createdOrder) {
        return (
            <div className="checkout-message">
                Redirecting to order confirmation...
            </div>
        );
    }

    // Existing checkout session

    if (checkoutSession) {
        return (
            <main className="checkout-page">

                <div className="checkout-heading">
                    <p>Bag / Checkout / Payment</p>
                    <h1>Checkout</h1>
                </div>

                <div className="checkout-recovery-layout">

                    {checkoutError && (
                        <div
                            className="checkout-error-alert"
                            role="alert"
                        >
                            {checkoutError}
                        </div>
                    )}

                    <PendingCheckout
                        session={checkoutSession}
                        processing={checkoutProcessing}
                        onResumePayment={handleResumePayment}
                        onCheckStatus={handleCheckPaymentStatus}
                    />

                    <button
                        type="button"
                        className="text-action checkout-text-btn"
                        disabled={checkoutProcessing}
                        onClick={() => navigate("/cart")}
                    >
                        Back to bag
                    </button>

                </div>

            </main>
        );
    }

    // Uncertain checkout submission

    if (submissionUncertain) {
        return (
            <main className="checkout-page">

                <div className="checkout-heading">
                    <h1>Checkout status</h1>
                </div>

                <section className="surface checkout-section checkout-recovery-layout">

                    <h2>Checkout confirmation pending</h2>

                    <p>
                        {checkoutError ||
                            "We could not confirm your checkout status."}
                    </p>

                    <p>
                        Please check your existing checkout or orders
                        before placing another order.
                    </p>

                    <div className="pending-checkout-actions">

                        <button
                            type="button"
                            className="button button--primary checkout-primary-btn"
                            disabled={checkoutProcessing}
                            onClick={handleRecoverCheckout}
                        >
                            {checkoutProcessing
                                ? "Checking..."
                                : "Check existing checkout"}
                        </button>

                        <button
                            type="button"
                            className="button pending-checkout-secondary-btn"
                            disabled={checkoutProcessing}
                            onClick={() => navigate("/orders")}
                        >
                            Check my orders
                        </button>

                    </div>

                </section>

            </main>
        );
    }

    // Normal checkout loading

    if (
        (cartLoading || loading) &&
        !checkoutProcessing
    ) {
        return (
            <div className="checkout-message">
                Loading checkout...
            </div>
        );
    }

    // Loading error

    if (
        (error || cartError) &&
        !checkoutProcessing
    ) {
        return (
            <main>
                <LoadError
                    error={error || cartError}
                    title="We couldn’t load checkout"
                    onRetry={() => {
                        if (cartError) retryCart();
                        if (error) setAddressAttempt(value => value + 1);
                    }}
                />
            </main>
        );
    }

    // Empty cart

    if (
        items.length === 0 &&
        !checkoutProcessing
    ) {
        return (
            <div className="checkout-message">

                <h2>Your bag is empty</h2>

                <button
                    className="button button--primary checkout-primary-btn"
                    onClick={() => navigate("/cart")}
                >
                    Back to bag
                </button>

            </div>
        );
    }

    // Preserve displayed cart during submission

    const displayItems =
        checkoutSnapshot?.items ?? items;

    const displayCartCount =
        checkoutSnapshot?.cartCount ?? cartCount;

    const displayCartTotal =
        checkoutSnapshot?.cartTotal ?? cartTotal;

    return (
        <main className="checkout-page">

            <div className="checkout-heading">
                <p>Bag / Checkout / Confirmation</p>
                <h1>Checkout</h1>
            </div>

            {checkoutError && (
                <div
                    className="checkout-error-alert"
                    role="alert"
                >
                    {checkoutError}
                </div>
            )}

            <div className="checkout-layout">

                <div className="surface checkout-main">

                    <AddressSelection
                        addresses={addresses}
                        selectedAddressId={selectedAddressId}
                        onSelectAddress={setSelectedAddressId}
                        onAddAddress={handleAddAddress}
                        disabled={checkoutLocked}
                    />

                    <OrderReview
                        items={displayItems}
                        onEditCart={() => navigate("/cart")}
                        disabled={checkoutLocked}
                    />

                    <PaymentMethod
                        paymentMethod={paymentMethod}
                        onSelectPaymentMethod={setPaymentMethod}
                        disabled={checkoutLocked}
                    />

                </div>

                <CheckoutSummary
                    cartCount={displayCartCount}
                    cartTotal={displayCartTotal}
                    paymentMethod={paymentMethod}
                    disabled={!canPlaceOrder}
                    processing={checkoutProcessing}
                    onPlaceOrder={handlePlaceOrder}
                />

            </div>

        </main>
    );
};

export default CheckoutPage;
