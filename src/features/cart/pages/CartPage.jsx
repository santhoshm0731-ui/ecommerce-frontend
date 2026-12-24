import { useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingBag } from "lucide-react";

import { useCart } from "../hooks/useCart";
import CartItem from "../components/CartItem";
import CartSummary from "../components/CartSummary";

import "../styles/Cart.css";

function CartPage() {
  const {
    items,
    loading,
    processing,
    error,
    cartCount,
    cartTotal,
    updateQuantity,
    removeItem,
  } = useCart();

  const [actionError, setActionError] = useState("");

  async function handleUpdateQuantity(itemId, quantity) {
    setActionError("");

    try {
      await updateQuantity(itemId, quantity);
    } catch (err) {
      const data = err.response?.data;

      setActionError(
        data?.quantity?.[0] ||
        data?.variant?.[0] ||
        data?.detail ||
        "Unable to update quantity."
      );
    }
  }

  async function handleRemoveItem(itemId) {
    setActionError("");

    try {
      await removeItem(itemId);
    } catch (err) {
      setActionError(
        err.response?.data?.detail ||
        "Unable to remove item from your bag."
      );
    }
  }

  function handleCheckout() {
    // Checkout integration will be implemented later.
    console.log("Proceed to checkout");
  }

  if (loading) {
    return (
      <main className="cart-page">
        <div className="cart-loading" role="status">
          <div className="cart-spinner"></div>
          <p>Loading your shopping bag...</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="cart-page">
        <div className="cart-error-state">
          <h2>Unable to load your bag</h2>

          <p>{error}</p>

          <button
            type="button"
            onClick={() => window.location.reload()}
          >
            TRY AGAIN
          </button>
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="cart-page">
        <div className="cart-empty">
          <ShoppingBag size={64} strokeWidth={1} />

          <h2>Your shopping bag is empty</h2>

          <p>
            Discover your favourite styles and add
            them to your bag.
          </p>

          <Link
            to="/"
            className="cart-continue-shopping"
          >
            CONTINUE SHOPPING
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="cart-page">
      <div className="cart-container">
        <header className="cart-header">
          <h1>Shopping Bag</h1>

          <p>
            {cartCount} {cartCount === 1 ? "item" : "items"}
          </p>
        </header>

        {actionError && (
          <div className="cart-action-error" role="alert">
            {actionError}
          </div>
        )}

        <div className="cart-layout">
          <section className="cart-items">
            {items.map((item) => (
              <CartItem
                key={item.id}
                item={item}
                processing={processing}
                onUpdateQuantity={handleUpdateQuantity}
                onRemove={handleRemoveItem}
              />
            ))}

            <Link
              to="/"
              className="cart-continue-link"
            >
              Continue Shopping
            </Link>
          </section>

          <CartSummary
            items={items}
            cartCount={cartCount}
            cartTotal={cartTotal}
            processing={processing}
            onCheckout={handleCheckout}
          />
        </div>
      </div>
    </main>
  );
}

export default CartPage;