
import { useRef, useState } from "react";

import {
    checkout,
    getCheckoutSession,
    getCheckoutSessions,
    reconcileCheckout,
} from "../api/checkoutApi";

import { useCart } from "../../cart/hooks/useCart";
import useRazorpay from "../../payments/hooks/useRazorpay";

const useCheckout = () => {
    const { reloadCartItems } = useCart();
    const { initiatePayment } = useRazorpay();

    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState("");
    const [createdOrder, setCreatedOrder] = useState(null);
    const [checkoutSession, setCheckoutSession] = useState(null);
    const [submissionUncertain, setSubmissionUncertain] =
        useState(false);

    const processingRef = useRef(false);
    const orderRef = useRef(null);
    const sessionRef = useRef(null);
    const uncertainRef = useRef(false);

    // Store checkout session

    const storeSession = (session) => {
        sessionRef.current = session;
        setCheckoutSession(session);
    };

    // Store uncertain submission status

    const markUncertain = (value) => {
        uncertainRef.current = value;
        setSubmissionUncertain(value);
    };

    // Refresh cart safely

    const refreshCart = async () => {
        try {
            await reloadCartItems();
        } catch (error) {
            console.error("Cart synchronization failed.", error);
        }
    };

    // Handle successful order creation

    const completeOrder = async (order) => {
        orderRef.current = order;
        setCreatedOrder(order);

        await refreshCart();

        return {
            status: "CONFIRMED",
            orderId: order.order_id,
        };
    };

    // Retrieve and process latest session status

    const resolveSession = async (sessionId, fetchSession = getCheckoutSession) => {
        const session = await fetchSession(sessionId);

        storeSession(session);

        if (session.status === "COMPLETED" && session.order_id) {
            return await completeOrder({
                order_id: session.order_id,
                total_amount: session.total_amount,
            });
        }

        if (session.status === "REFUND_REQUIRED") {
            setError(
                "Payment received. Refund reconciliation is required."
            );

            return {
                status: "REFUND_REQUIRED",
                checkoutSessionId: sessionId,
            };
        }

        if (
            session.status === "EXPIRED" ||
            session.status === "CANCELLED"
        ) {
            storeSession(null);

            await refreshCart();

            setError(
                "Your checkout session has ended. Please checkout again."
            );

            return {
                status: session.status,
            };
        }

        return {
            status: session.status,
            checkoutSessionId: sessionId,
            canResume: session.can_resume,
        };
    };

    // Handle online payment

    const processOnlinePayment = async (sessionId) => {
        const paymentResult = await initiatePayment(sessionId);

        try {
            const result = await resolveSession(sessionId, reconcileCheckout);

            if (result.status !== "PENDING") {
                return result;
            }

            if (sessionRef.current?.verification_pending) {
                return result;
            }
            if (paymentResult.status === "DISMISSED") {
                setError(
                    "Payment window closed. You can check or resume your checkout."
                );
            } else if (paymentResult.status === "ERROR") {
                setError(
                    paymentResult.message ||
                    "Unable to initiate payment."
                );
            } else {
                setError(
                    "Payment confirmation is pending. Check your payment status."
                );
            }

            return result;

        } catch {
            storeSession({
                ...sessionRef.current,
                can_resume: false,
                verification_pending: true,
            });
            setError(
                "Unable to confirm payment status. Please check again."
            );

            return {
                status: "UNKNOWN",
                checkoutSessionId: sessionId,
            };
        }
    };

    const findPendingSession = async () => {
        const data = await getCheckoutSessions();
        const sessions = data.results ?? data;

        if (!Array.isArray(sessions)) {
            throw new Error("Invalid checkout session response.");
        }

        const pending = sessions.find(session => session.status === "PENDING");
        if (!pending) return null;
        if (!pending.id) throw new Error("Missing checkout session ID.");

        storeSession(pending);
        return await resolveSession(pending.id);
    };

    // Place new order or create checkout session

    const placeOrder = async (addressId, paymentMethod) => {
        if (
            processingRef.current ||
            orderRef.current ||
            sessionRef.current ||
            uncertainRef.current
        ) {
            return null;
        }

        if (!addressId) {
            setError("Please select a delivery address.");
            return null;
        }

        if (!["COD", "ONLINE"].includes(paymentMethod)) {
            setError("Please select a payment method.");
            return null;
        }

        processingRef.current = true;
        setProcessing(true);
        setError("");

        try {
            if (paymentMethod === "ONLINE") {
                try {
                    const existing = await findPendingSession();
                    if (existing) return existing;
                } catch {
                    setError("Unable to check for pending payments. Please try again.");
                    return null;
                }
            }

            const data = await checkout(
                addressId,
                paymentMethod
            );

            // COD checkout

            if (paymentMethod === "COD") {
                if (!data.order_id) {
                    markUncertain(true);

                    throw new Error(
                        "Unable to confirm order creation."
                    );
                }

                return await completeOrder(data);
            }

            // ONLINE checkout

            if (!data.checkout_session_id) {
                markUncertain(true);

                throw new Error(
                    "Unable to confirm checkout session creation."
                );
            }

            const session = {
                id: data.checkout_session_id,
                status: data.status,
                total_amount: data.total_amount,
                expires_at: data.expires_at,
                can_resume: false,
            };

            storeSession(session);

            // Verify the reservation and payment status before opening Razorpay.
            let latest;
            try {
                latest = await resolveSession(session.id);
            } catch {
                setError("Unable to verify checkout. Check payment status before paying.");
                return null;
            }
            if (latest.status !== "PENDING" || !latest.canResume) {
                return latest;
            }

            return await processOnlinePayment(session.id);

        } catch (error) {
            const responseData = error.response?.data;

            // Backend reports an existing checkout session

            if (responseData?.checkout_session_id) {
                const sessionId = Number(
                    responseData.checkout_session_id
                );

                storeSession({
                    id: sessionId,
                    status: "PENDING",
                    can_resume: false,
                });

                setError("An existing checkout session was found.");

                return {
                    status: "PENDING",
                    checkoutSessionId: sessionId,
                };
            }

            // Request may have succeeded on the backend

            if (
                !error.response ||
                error.response.status >= 500
            ) {
                markUncertain(true);

                setError(
                    "Checkout status is uncertain. Check your orders or existing checkout before trying again."
                );

                return null;
            }

            const message =
                responseData?.message ||
                responseData?.detail ||
                "Unable to complete checkout.";

            setError(
                typeof message === "string"
                    ? message
                    : "Unable to complete checkout."
            );

            return null;

        } finally {
            processingRef.current = false;
            setProcessing(false);
        }
    };

    // Resume existing checkout session

    const resumePayment = async () => {
        const sessionId = sessionRef.current?.id;

        if (
            processingRef.current ||
            orderRef.current ||
            !sessionId
        ) {
            return null;
        }

        processingRef.current = true;
        setProcessing(true);
        setError("");

        try {
            const result = await resolveSession(sessionId, reconcileCheckout);

            if (
                result.status !== "PENDING" ||
                !result.canResume
            ) {
                return result;
            }

            return await processOnlinePayment(sessionId);

        } catch {
            setError("Unable to resume payment.");

            return null;

        } finally {
            processingRef.current = false;
            setProcessing(false);
        }
    };

    // Check current payment status

    const checkPaymentStatus = async () => {
        const sessionId = sessionRef.current?.id;

        if (processingRef.current || !sessionId) {
            return null;
        }

        processingRef.current = true;
        setProcessing(true);
        setError("");

        try {
            const result = await resolveSession(sessionId, reconcileCheckout);
            if (result.canResume) {
                setError("No completed payment found. Resume only if you have not been charged.");
            }
            return result;

        } catch {
            setError("Unable to retrieve payment status.");

            return null;

        } finally {
            processingRef.current = false;
            setProcessing(false);
        }
    };

    // Recover pending checkout after page reload

    const recoverCheckout = async () => {
        if (processingRef.current || orderRef.current) {
            return null;
        }

        processingRef.current = true;
        setProcessing(true);
        setError("");

        try {
            if (sessionRef.current?.id) {
                const result = await resolveSession(sessionRef.current.id);
                markUncertain(false);
                return result;
            }

            const result = await findPendingSession();
            markUncertain(false);
            return result;

        } catch {
            setError("Unable to recover checkout session.");

            markUncertain(true);

            return null;

        } finally {
            processingRef.current = false;
            setProcessing(false);
        }
    };

    return {
        placeOrder,
        resumePayment,
        checkPaymentStatus,
        recoverCheckout,
        processing,
        error,
        createdOrder,
        checkoutSession,
        submissionUncertain,
    };
};

export default useCheckout;
