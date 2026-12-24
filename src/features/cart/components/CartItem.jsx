import { Minus, Plus, Trash2 } from "lucide-react";

function CartItem({
  item,
  onUpdateQuantity,
  onRemove,
  processing = false,
}) {
  const product = item.product_details || {};
  const variant = item.variant_details || {};

  const images = product.images || [];

  const selectedImage =
    images.find(
      (image) =>
        image.alt_text?.toLowerCase().trim() ===
        variant.color?.toLowerCase().trim()
    ) ||
    images.find((image) => image.is_primary) ||
    images[0];

  const isAvailable =
    product.is_active !== false &&
    variant.is_active !== false &&
    Number(variant.stock) > 0;

  const quantity = Number(item.quantity) || 1;
  const stock = Number(variant.stock) || 0;
  const subtotal =
    Number(item.subtotal) ||
    Number(variant.price) * quantity;

  const formatPrice = (price) => {
    const numericPrice = Number(price);
    return (Number.isFinite(numericPrice) ? numericPrice : 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
    });
  };

  return (
    <article className="cart-item">
      <div className="cart-item-main">
        <div className="cart-item-image">
          {selectedImage ? (
            <img
              src={selectedImage.image}
              alt={`${product.name} - ${variant.color}`}
              loading="lazy"
            />
          ) : (
            <span>No image available</span>
          )}
        </div>

        <div className="cart-item-details">
          <h3 className="cart-item-name">
            {product.name}
          </h3>

          <p className="cart-item-attribute">
            Colour: {variant.color}
          </p>

          <p className="cart-item-attribute">
            Size: {variant.size}
          </p>

          <p className="cart-item-price">
            {formatPrice(variant.price)}
          </p>

          <div className="cart-item-actions">
            <div className="cart-quantity-control">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={
                  processing ||
                  quantity <= 1 ||
                  !isAvailable ||
                  quantity - 1 > stock
                }
                onClick={() =>
                  onUpdateQuantity(
                    item.id,
                    quantity - 1
                  )
                }
              >
                <Minus size={16} />
              </button>

              <span>{quantity}</span>

              <button
                type="button"
                aria-label="Increase quantity"
                disabled={
                  processing ||
                  !isAvailable ||
                  quantity >= stock
                }
                onClick={() =>
                  onUpdateQuantity(
                    item.id,
                    quantity + 1
                  )
                }
              >
                <Plus size={16} />
              </button>
            </div>

            <button
              type="button"
              className="cart-remove-button"
              aria-label={`Remove ${product.name}`}
              disabled={processing}
              onClick={() => onRemove(item.id)}
            >
              <Trash2 size={19} />
            </button>
          </div>

          {!isAvailable ? (
            <p className="cart-stock-error">
              Currently unavailable
            </p>
          ) : quantity > stock ? (
            <p className="cart-stock-error">
              Only {stock} available.
            </p>
          ) : (
            <p className="cart-stock-success">
              In stock
            </p>
          )}
        </div>
      </div>

      <div className="cart-item-subtotal">
        <span>Item subtotal</span>

        <strong>
          {formatPrice(subtotal)}
        </strong>
      </div>
    </article>
  );
}

export default CartItem;