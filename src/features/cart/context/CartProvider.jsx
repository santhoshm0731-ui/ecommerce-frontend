import { useState, useEffect } from "react";
import CartContext from "./CartContext";
import { useAuth } from "../../auth/hooks/useAuth";

import {
    getCart,
    createCart,
    getCartItems,
    addCartItem,
    updateCartItem,
    removeCartItem
} from "../api/cartApi";

function CartProvider({ children }) {
    const { isAuthenticated, user } = useAuth();

    const [cart, setCart] = useState(null);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState(null);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let ignore = false;

        queueMicrotask(() => {
            if (ignore) return;
            setCart(null);
            setItems([]);
            setError(null);
        });

        if (!isAuthenticated) {
            queueMicrotask(() => {
                if (!ignore) setLoading(false);
            });
            return;
        }

        queueMicrotask(() => {
            if (!ignore) setLoading(true);
        });

        async function initializeCart() {
            try {
                const data = await getCart();
                const carts = data?.results ?? data;
                const cartList = Array.isArray(carts) ? carts : carts ? [carts] : [];

                let currentCart = cartList[0];

                if (ignore) return;

                if (!currentCart) {
                    currentCart = await createCart();
                }

                const itemsData = await getCartItems();

                if (!ignore) {
                    setCart(currentCart);
                    setItems(itemsData.results ?? itemsData);
                }
            } catch (err) {
                if (!ignore) {
                    setError(err);
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        }

        initializeCart();

        return () => {
            ignore = true;
        };
    }, [isAuthenticated, user?.email, attempt]);

    async function reloadCartItems() {
        const data = await getCartItems();
        setItems(data.results ?? data);
    }

    async function addItem(variantId, quantity = 1) {
        if (!cart || loading || processing) return;

        setProcessing(true);

        try {
            await addCartItem(variantId, quantity);
            await reloadCartItems();
        } finally {
            setProcessing(false);
        }
    }

    async function updateQuantity(itemId, quantity) {
        if (!cart || loading || processing || quantity < 1) return;

        setProcessing(true);

        try {
            await updateCartItem(itemId, quantity);
            await reloadCartItems();
        } finally {
            setProcessing(false);
        }
    }

    async function removeItem(itemId) {
        if (!cart || loading || processing) return;

        setProcessing(true);

        try {
            await removeCartItem(itemId);
            await reloadCartItems();
        } finally {
            setProcessing(false);
        }
    }

    const cartCount = items.reduce(
        (total, item) => total + (Number(item.quantity) || 0),
        0
    );

    const cartTotal = items.reduce(
        (total, item) => total + (Number(item.subtotal) || 0),
        0
    );

    return (
        <CartContext.Provider
            value={{
                cart,
                items,
                loading,
                processing,
                error,
                retryCart: () => setAttempt(value => value + 1),
                cartCount,
                cartTotal,
                addItem,
                updateQuantity,
                removeItem,
                reloadCartItems
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

export default CartProvider;
