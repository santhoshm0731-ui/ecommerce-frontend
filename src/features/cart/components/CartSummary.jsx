import { ShieldCheck } from "lucide-react";

function CartSummary({
  items,
  cartCount,
  cartTotal,
  processing = false,
  onCheckout,
}) {
  const formatPrice = (price) => {
    const numericPrice = Number(price);
    return (Number.isFinite(numericPrice) ? numericPrice : 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
    });
  };

  const hasUnavailableItems = items.some(
    (item) =>
      item.product_details?.is_active === false ||
      item.variant_details?.is_active === false ||
      (Number(item.quantity) || 0) >
        (Number(item.variant_details?.stock) || 0)
  );

  return (
    <aside className="surface cart-summary">
      <h2 className="cart-summary-title">
        Bag summary
      </h2>

      <div className="cart-summary-details">
        <div className="cart-summary-row">
          <span>Total items</span>
          <span>{cartCount}</span>
        </div>

        <div className="cart-summary-row">
          <span>Subtotal</span>
          <span>{formatPrice(cartTotal)}</span>
        </div>

        <div className="cart-summary-row">
          <span>Delivery charges</span>
          <span>Calculated at checkout</span>
        </div>
      </div>

      <div className="cart-summary-total">
        <span>Bag total</span>
        <strong>{formatPrice(cartTotal)}</strong>
      </div>

      {hasUnavailableItems && (
        <p className="cart-summary-error">
          Some items in your bag are unavailable
          or exceed available stock. Please update
          your bag before checkout.
        </p>
      )}

      <button
        type="button"
        className="button button--primary cart-checkout-button"
        disabled={
          items.length === 0 ||
          processing ||
          hasUnavailableItems
        }
        onClick={onCheckout}
      >
        Proceed to checkout
      </button>

      <div className="cart-secure-checkout">
        <ShieldCheck size={16} />
        <span>Secure checkout</span>
      </div>
    </aside>
  );
}

export default CartSummary;