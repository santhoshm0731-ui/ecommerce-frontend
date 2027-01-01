import { useRef, useState } from "react";

import {
    createPayment,
    verifyPayment,
} from "../api/paymentApi";

import loadRazorpay from "../utils/loadRazorpay";

const useRazorpay = () => {
    const [processing, setProcessing] = useState(false);

    const processingRef = useRef(false);

    const initiatePayment = async (checkoutSessionId) => {
        if (processingRef.current) {
            return {
                status: "BUSY",
                checkoutSessionId,
            };
        }

        processingRef.current = true;
        setProcessing(true);

        try {
            // Load Razorpay SDK

            const loaded = await loadRazorpay();

            if (!loaded || !window.Razorpay) {
                throw new Error("Unable to load Razorpay.");
            }

            // Create or retrieve Razorpay order

            const paymentData = await createPayment(
                checkoutSessionId
            );

            // Validate payment response

            if (
                !paymentData.razorpay_order_id ||
                !paymentData.key ||
                !Number.isInteger(paymentData.amount) ||
                paymentData.amount <= 0 ||
                paymentData.currency !== "INR" ||
                paymentData.checkout_session_id !== checkoutSessionId
            ) {
                throw new Error("Invalid payment details.");
            }

            return await new Promise((resolve) => {
                let settled = false;
                let verificationStarted = false;

                const finish = (result) => {
                    if (settled) return;

                    settled = true;

                    resolve({
                        checkoutSessionId,
                        ...result,
                    });
                };

                const options = {
                    key: paymentData.key,
                    amount: paymentData.amount,
                    currency: paymentData.currency,

                    name: "VASTHRAA",
                    description: "Order Payment",

                    order_id: paymentData.razorpay_order_id,

                    // Payment success callback

                    handler: async (response) => {
                        if (verificationStarted || settled) {
                            return;
                        }

                        verificationStarted = true;

                        try {
                            const result = await verifyPayment({
                                razorpay_order_id:
                                    response.razorpay_order_id,

                                razorpay_payment_id:
                                    response.razorpay_payment_id,

                                razorpay_signature:
                                    response.razorpay_signature,
                            });

                            if (result.refund_required) {
                                finish({
                                    status: "REFUND_REQUIRED",
                                    orderId: result.order_id ?? null,
                                });

                                return;
                            }

                            if (
                                result.order_id &&
                                result.order_status === "CONFIRMED" &&
                                result.payment_status === "SUCCESS" &&
                                result.checkout_status === "COMPLETED"
                            ) {
                                finish({
                                    status: "SUCCESS",
                                    orderId: result.order_id,
                                    orderNumber: result.order_number,
                                });

                                return;
                            }

                            finish({
                                status: "VERIFICATION_PENDING",
                            });

                        } catch {
                            finish({
                                status: "VERIFICATION_PENDING",
                                message:
                                    "Payment status could not be confirmed.",
                            });
                        }
                    },

                    // Customer closes Razorpay

                    modal: {
                        ondismiss: () => {
                            if (!verificationStarted) {
                                finish({
                                    status: "DISMISSED",
                                });
                            }
                        },
                    },

                    theme: {
                        color: getComputedStyle(document.documentElement)
                            .getPropertyValue("--accent-primary").trim(),
                    },
                };

                const razorpay = new window.Razorpay(options);

                // Failed payment attempt

                razorpay.on("payment.failed", (response) => {
                    console.warn(
                        "Payment attempt failed:",
                        response.error?.code
                    );
                });

                razorpay.open();
            });

        } catch (error) {
            return {
                status: "ERROR",
                checkoutSessionId,
                message:
                    error.response?.data?.message ||
                    "We couldn’t open the payment window. Check your connection and try again.",
            };

        } finally {
            processingRef.current = false;
            setProcessing(false);
        }
    };

    return {
        initiatePayment,
        processing,
    };
};

export default useRazorpay;
